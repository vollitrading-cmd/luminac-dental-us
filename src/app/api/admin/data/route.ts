import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getDb, getClinicSettings } from "@/lib/db";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDb();
  const appointments = db
    .prepare(
      `SELECT a.*, s.name as service_name, d.name as dentist_name
       FROM appointments a
       LEFT JOIN services s ON a.service_id = s.id
       LEFT JOIN dentists d ON a.dentist_id = d.id
       ORDER BY a.appointment_date DESC, a.appointment_time DESC`
    )
    .all();

  const services = db
    .prepare("SELECT * FROM services ORDER BY sort_order ASC")
    .all();
  const dentists = db.prepare("SELECT * FROM dentists ORDER BY id ASC").all();
  const testimonials = db
    .prepare("SELECT * FROM testimonials ORDER BY id ASC")
    .all();
  const settings = getClinicSettings();

  return NextResponse.json({
    appointments,
    services,
    dentists,
    testimonials,
    settings,
  });
}

export async function PATCH(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const db = getDb();

    if (body.type === "appointment_status") {
      db.prepare("UPDATE appointments SET status = ? WHERE id = ?").run(
        body.status,
        Number(body.id)
      );
      return NextResponse.json({ success: true });
    }

    if (body.type === "service_price") {
      db.prepare(
        "UPDATE services SET price_from = ?, price_to = ? WHERE id = ?"
      ).run(Number(body.price_from), Number(body.price_to), Number(body.id));
      return NextResponse.json({ success: true });
    }

    if (body.type === "dentist") {
      db.prepare(
        "UPDATE dentists SET name = ?, specialty = ?, qualifications = ?, bio = ? WHERE id = ?"
      ).run(
        body.name,
        body.specialty,
        body.qualifications,
        body.bio,
        Number(body.id)
      );
      return NextResponse.json({ success: true });
    }

    if (body.type === "settings") {
      const stmt = db.prepare(
        "INSERT OR REPLACE INTO clinic_settings (key, value) VALUES (?, ?)"
      );
      for (const [k, v] of Object.entries(body.settings || {})) {
        stmt.run(k, String(v));
      }
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Unknown update type." }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Update failed." }, { status: 500 });
  }
}
