import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { getDb } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      serviceId,
      dentistId,
      appointmentDate,
      appointmentTime,
      patientName,
      patientEmail,
      patientPhone,
      notes,
    } = body;

    if (
      !serviceId ||
      !appointmentDate ||
      !appointmentTime ||
      !patientName?.trim() ||
      !patientEmail?.trim() ||
      !patientPhone?.trim()
    ) {
      return NextResponse.json(
        { error: "Please complete all required booking fields." },
        { status: 400 }
      );
    }

    const db = getDb();

    // Server-side double-booking prevention inside a transaction
    const result = db.transaction(() => {
      let assignedDentistId: number | null =
        dentistId && dentistId !== "any" ? Number(dentistId) : null;

      if (assignedDentistId) {
        const conflict = db
          .prepare(
            `SELECT id FROM appointments
             WHERE appointment_date = ? AND appointment_time = ? AND dentist_id = ? AND status != 'cancelled'`
          )
          .get(appointmentDate, appointmentTime, assignedDentistId);

        if (conflict) {
          throw new Error("SLOT_TAKEN");
        }
      } else {
        // Assign first available dentist
        const dentists = db
          .prepare("SELECT id FROM dentists ORDER BY id ASC")
          .all() as { id: number }[];
        const bookedDentists = db
          .prepare(
            `SELECT dentist_id FROM appointments
             WHERE appointment_date = ? AND appointment_time = ? AND status != 'cancelled' AND dentist_id IS NOT NULL`
          )
          .all(appointmentDate, appointmentTime) as { dentist_id: number }[];
        const bookedSet = new Set(bookedDentists.map((b) => b.dentist_id));
        const freeDentist = dentists.find((d) => !bookedSet.has(d.id));
        if (!freeDentist) {
          throw new Error("SLOT_TAKEN");
        }
        assignedDentistId = freeDentist.id;
      }

      const bookingRef = `LDS-${crypto
        .randomBytes(3)
        .toString("hex")
        .toUpperCase()}`;

      const info = db
        .prepare(
          `INSERT INTO appointments
           (booking_ref, service_id, dentist_id, appointment_date, appointment_time, patient_name, patient_email, patient_phone, notes, status)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'confirmed')`
        )
        .run(
          bookingRef,
          Number(serviceId),
          assignedDentistId,
          appointmentDate,
          appointmentTime,
          patientName.trim(),
          patientEmail.trim().toLowerCase(),
          patientPhone.trim(),
          (notes || "").trim()
        );

      return { id: info.lastInsertRowid, bookingRef, dentistId: assignedDentistId };
    })();

    return NextResponse.json(
      {
        success: true,
        bookingRef: result.bookingRef,
        appointmentDate,
        appointmentTime,
      },
      { status: 201 }
    );
  } catch (err: unknown) {
    if (err instanceof Error && err.message === "SLOT_TAKEN") {
      return NextResponse.json(
        {
          error:
            "That time slot was just reserved. Please select another available time.",
        },
        { status: 409 }
      );
    }
    console.error("POST /api/appointments error:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? `Unable to save appointment: ${err.message}`
            : "Unable to save appointment. Please try again.",
      },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { bookingRef, patientEmail, action, newDate, newTime } = body;

    if (!bookingRef || !patientEmail) {
      return NextResponse.json(
        { error: "Booking reference and email are required." },
        { status: 400 }
      );
    }

    const db = getDb();
    const existing = db
      .prepare(
        `SELECT * FROM appointments WHERE booking_ref = ? AND LOWER(patient_email) = LOWER(?)`
      )
      .get(bookingRef.trim().toUpperCase(), patientEmail.trim()) as
      | { id: number; dentist_id: number | null; status: string }
      | undefined;

    if (!existing) {
      return NextResponse.json(
        { error: "No matching appointment found." },
        { status: 404 }
      );
    }

    if (action === "cancel") {
      db.prepare("UPDATE appointments SET status = 'cancelled' WHERE id = ?").run(
        existing.id
      );
      return NextResponse.json({ success: true, status: "cancelled" });
    }

    if (action === "reschedule") {
      if (!newDate || !newTime) {
        return NextResponse.json(
          { error: "New date and time are required." },
          { status: 400 }
        );
      }
      const conflict = db
        .prepare(
          `SELECT id FROM appointments
           WHERE appointment_date = ? AND appointment_time = ? AND dentist_id = ? AND status != 'cancelled' AND id != ?`
        )
        .get(newDate, newTime, existing.dentist_id, existing.id);

      if (conflict) {
        return NextResponse.json(
          { error: "Selected time slot is unavailable." },
          { status: 409 }
        );
      }

      db.prepare(
        `UPDATE appointments SET appointment_date = ?, appointment_time = ?, status = 'rescheduled' WHERE id = ?`
      ).run(newDate, newTime, existing.id);

      return NextResponse.json({
        success: true,
        status: "rescheduled",
        appointmentDate: newDate,
        appointmentTime: newTime,
      });
    }

    return NextResponse.json({ error: "Invalid action." }, { status: 400 });
  } catch {
    return NextResponse.json(
      { error: "Unable to update appointment." },
      { status: 500 }
    );
  }
}
