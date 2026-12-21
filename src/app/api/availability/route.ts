import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

const ALL_SLOTS = [
  "08:30",
  "09:30",
  "10:30",
  "11:30",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
];

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const date = searchParams.get("date");
  const dentistId = searchParams.get("dentistId");

  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json(
      { error: "Valid date (YYYY-MM-DD) is required." },
      { status: 400 }
    );
  }

  const db = getDb();

  // Check if Sunday (0)
  const dayOfWeek = new Date(`${date}T12:00:00`).getDay();
  if (dayOfWeek === 0) {
    return NextResponse.json({ date, availableSlots: [] });
  }

  let bookedRows: { appointment_time: string }[];
  if (dentistId && dentistId !== "any") {
    bookedRows = db
      .prepare(
        `SELECT appointment_time FROM appointments
         WHERE appointment_date = ? AND dentist_id = ? AND status != 'cancelled'`
      )
      .all(date, Number(dentistId)) as { appointment_time: string }[];
  } else {
    // If "any" dentist, a slot is only unavailable if all dentists are booked
    const dentistCount = (
      db.prepare("SELECT COUNT(*) as c FROM dentists").get() as { c: number }
    ).c;
    const rows = db
      .prepare(
        `SELECT appointment_time, COUNT(*) as c FROM appointments
         WHERE appointment_date = ? AND status != 'cancelled'
         GROUP BY appointment_time`
      )
      .all(date) as { appointment_time: string; c: number }[];

    bookedRows = rows
      .filter((r) => r.c >= Math.max(1, dentistCount))
      .map((r) => ({ appointment_time: r.appointment_time }));
  }

  const bookedSet = new Set(bookedRows.map((r) => r.appointment_time));
  const availableSlots = ALL_SLOTS.filter((slot) => !bookedSet.has(slot));

  return NextResponse.json({ date, availableSlots });
}
