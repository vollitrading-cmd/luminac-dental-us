"use client";

import { useState, useEffect } from "react";
import { Calendar, Clock, CheckCircle2, User, AlertCircle } from "lucide-react";
import type { Service, Dentist } from "@/lib/db";

export default function BookingClient({
  services,
  dentists,
  whatsappNumber,
  initialServiceSlug,
  initialDentistId,
}: {
  services: Service[];
  dentists: Dentist[];
  whatsappNumber: string;
  initialServiceSlug?: string;
  initialDentistId?: string;
}) {
  const [mode, setMode] = useState<"book" | "manage">("book");
  const [step, setStep] = useState(1);

  const matchedService = services.find((s) => s.slug === initialServiceSlug);
  const [serviceId, setServiceId] = useState<string>(
    matchedService ? String(matchedService.id) : String(services[0]?.id || "")
  );
  const [dentistId, setDentistId] = useState<string>(
    initialDentistId || "any"
  );

  const todayStr = new Date().toISOString().split("T")[0];
  const [appointmentDate, setAppointmentDate] = useState<string>(todayStr);
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [appointmentTime, setAppointmentTime] = useState<string>("");

  const [patientName, setPatientName] = useState("");
  const [patientEmail, setPatientEmail] = useState("");
  const [patientPhone, setPatientPhone] = useState("");
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmedRef, setConfirmedRef] = useState("");

  // Manage existing booking state
  const [manageRef, setManageRef] = useState("");
  const [manageEmail, setManageEmail] = useState("");
  const [manageAction, setManageAction] = useState<"reschedule" | "cancel">("reschedule");
  const [newDate, setNewDate] = useState(todayStr);
  const [newTime, setNewTime] = useState("09:30");
  const [manageMsg, setManageMsg] = useState("");

  useEffect(() => {
    if (!appointmentDate) return;
    setLoadingSlots(true);
    setAppointmentTime("");
    fetch(
      `/api/availability?date=${encodeURIComponent(
        appointmentDate
      )}&dentistId=${encodeURIComponent(dentistId)}`
    )
      .then((r) => r.json())
      .then((data) => {
        setAvailableSlots(data.availableSlots || []);
      })
      .catch(() => setAvailableSlots([]))
      .finally(() => setLoadingSlots(false));
  }, [appointmentDate, dentistId]);

  const selectedService = services.find((s) => String(s.id) === serviceId);
  const selectedDentist = dentists.find((d) => String(d.id) === dentistId);
  const depositAmount = selectedService
    ? Math.round(selectedService.price_from * 0.5)
    : 0;

  function getWhatsAppUrl(ref: string) {
    const cleanPhone = whatsappNumber.replace(/[^\d]/g, "");
    const message = `Hello! I just booked an appointment.\n\nBooking Ref: ${ref}\nService: ${selectedService?.name}\nDate & Time: ${appointmentDate} at ${appointmentTime}\nPatient: ${patientName}\n50% Deposit Due: $${depositAmount}\n\nPlease share the payment details to complete my 50% deposit.`;
    return `https://wa.me/${cleanPhone}?s=p&text=${encodeURIComponent(message)}`;
  }

  async function handleConfirm(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId,
          dentistId,
          appointmentDate,
          appointmentTime,
          patientName,
          patientEmail,
          patientPhone,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to complete booking.");
      } else {
        setConfirmedRef(data.bookingRef);
        const waUrl = getWhatsAppUrl(data.bookingRef);
        window.location.assign(waUrl);
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleManage(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setManageMsg("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/appointments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingRef: manageRef,
          patientEmail: manageEmail,
          action: manageAction,
          newDate,
          newTime,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to update appointment.");
      } else {
        setManageMsg(
          manageAction === "cancel"
            ? "Your appointment has been cancelled."
            : `Your appointment has been rescheduled to ${data.appointmentDate} at ${data.appointmentTime}.`
        );
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmedRef) {
    return (
      <div className="max-w-xl mx-auto bg-white rounded-3xl border border-slate-200 p-8 sm:p-10 text-center space-y-5 shadow-sm">
        <div className="w-16 h-16 rounded-full bg-teal-50 text-teal-600 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-9 h-9" />
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold text-[#10243A]">
          Appointment Confirmed
        </h2>
        <p className="text-slate-600 text-sm">
          Thank you, <strong>{patientName}</strong>. Your visit is reserved.
        </p>
        <div className="bg-[#EAF4FC] rounded-2xl p-5 text-left space-y-2 text-sm">
          <p>
            <span className="text-slate-500">Booking Reference:</span>{" "}
            <strong className="text-[#10243A]">{confirmedRef}</strong>
          </p>
          <p>
            <span className="text-slate-500">Service:</span>{" "}
            <strong>{selectedService?.name}</strong>
          </p>
          <p>
            <span className="text-slate-500">Date & Time:</span>{" "}
            <strong>
              {appointmentDate} at {appointmentTime}
            </strong>
          </p>
          <p>
            <span className="text-slate-500">50% Deposit Required:</span>{" "}
            <strong className="text-[#2878C7]">${depositAmount} USD</strong>
          </p>
        </div>
        <a
          href={getWhatsAppUrl(confirmedRef)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center w-full px-6 py-4 rounded-full text-sm font-semibold text-white bg-[#25D366] hover:bg-[#1ebe5d] shadow-md transition-colors"
        >
          Continue to WhatsApp to Pay 50% (${depositAmount})
        </a>
        <button
          type="button"
          onClick={() => {
            setConfirmedRef("");
            setStep(1);
          }}
          className="px-6 py-3 rounded-full text-sm font-semibold text-[#10243A] bg-slate-100 hover:bg-slate-200"
        >
          Book Another Appointment
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      {/* Mode Switcher */}
      <div className="flex justify-center gap-2 mb-8">
        <button
          type="button"
          onClick={() => {
            setMode("book");
            setError("");
          }}
          className={`px-5 py-2.5 rounded-full text-sm font-semibold transition-colors ${
            mode === "book"
              ? "bg-[#10243A] text-white"
              : "bg-[#F5F7FA] text-slate-600 hover:bg-slate-200"
          }`}
        >
          New Appointment
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("manage");
            setError("");
          }}
          className={`px-5 py-2.5 rounded-full text-sm font-semibold transition-colors ${
            mode === "manage"
              ? "bg-[#10243A] text-white"
              : "bg-[#F5F7FA] text-slate-600 hover:bg-slate-200"
          }`}
        >
          Reschedule / Cancel
        </button>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2.5">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {mode === "manage" ? (
        <form
          onSubmit={handleManage}
          className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-5 shadow-xs"
        >
          <h2 className="text-xl font-bold text-[#10243A]">
            Manage Existing Appointment
          </h2>
          {manageMsg && (
            <div className="p-4 rounded-xl bg-teal-50 text-teal-800 text-sm font-medium">
              {manageMsg}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Booking Reference
              </label>
              <input
                required
                value={manageRef}
                onChange={(e) => setManageRef(e.target.value)}
                placeholder="e.g. LDS-A1B2C3"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Patient Email
              </label>
              <input
                required
                type="email"
                value={manageEmail}
                onChange={(e) => setManageEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div className="flex gap-4">
            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="radio"
                checked={manageAction === "reschedule"}
                onChange={() => setManageAction("reschedule")}
              />
              Reschedule
            </label>
            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="radio"
                checked={manageAction === "cancel"}
                onChange={() => setManageAction("cancel")}
              />
              Cancel Appointment
            </label>
          </div>

          {manageAction === "reschedule" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  New Date
                </label>
                <input
                  type="date"
                  min={todayStr}
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  New Time
                </label>
                <select
                  value={newTime}
                  onChange={(e) => setNewTime(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm"
                >
                  {["08:30", "09:30", "10:30", "11:30", "13:00", "14:00", "15:00", "16:00"].map(
                    (t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    )
                  )}
                </select>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 rounded-full text-sm font-semibold text-white bg-[#2878C7] hover:bg-[#1e63a8] disabled:opacity-50"
          >
            {submitting ? "Updating..." : "Update Appointment"}
          </button>
        </form>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          {/* Step Indicator */}
          <div className="flex items-center justify-between mb-8 text-xs font-semibold text-slate-400">
            {[
              "1. Service & Dentist",
              "2. Date & Time",
              "3. Your Details",
              "4. Confirm",
            ].map((label, idx) => (
              <span
                key={label}
                className={
                  step === idx + 1
                    ? "text-[#2878C7]"
                    : step > idx + 1
                    ? "text-teal-600"
                    : ""
                }
              >
                {label}
              </span>
            ))}
          </div>

          {step === 1 && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-[#10243A] mb-2">
                  Select Dental Service
                </label>
                <select
                  value={serviceId}
                  onChange={(e) => setServiceId(e.target.value)}
                  className="w-full px-4 py-3.5 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} (Est. ${s.price_from}–${s.price_to})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-[#10243A] mb-2">
                  Preferred Dentist
                </label>
                <select
                  value={dentistId}
                  onChange={(e) => setDentistId(e.target.value)}
                  className="w-full px-4 py-3.5 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  <option value="any">First Available Dentist</option>
                  {dentists.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} — {d.specialty}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={() => setStep(2)}
                className="w-full py-4 rounded-full text-sm font-semibold text-white bg-[#2878C7] hover:bg-[#1e63a8]"
              >
                Continue to Date & Time
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-[#10243A] mb-2">
                  <Calendar className="w-4 h-4 inline mr-1.5 text-[#2878C7]" />
                  Choose Appointment Date
                </label>
                <input
                  type="date"
                  min={todayStr}
                  value={appointmentDate}
                  onChange={(e) => setAppointmentDate(e.target.value)}
                  className="w-full px-4 py-3.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-[#10243A] mb-2">
                  <Clock className="w-4 h-4 inline mr-1.5 text-[#2878C7]" />
                  Available Times
                </label>
                {loadingSlots ? (
                  <p className="text-sm text-slate-500">Checking availability...</p>
                ) : availableSlots.length === 0 ? (
                  <p className="text-sm text-amber-700 bg-amber-50 p-4 rounded-xl">
                    No open slots on this date (Sundays are closed for routine
                    visits). Please choose another date.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {availableSlots.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setAppointmentTime(slot)}
                        className={`py-3 rounded-xl text-sm font-semibold border transition-colors ${
                          appointmentTime === slot
                            ? "bg-[#2878C7] text-white border-[#2878C7]"
                            : "bg-white text-[#10243A] border-slate-200 hover:border-[#2878C7]"
                        }`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="w-1/3 py-4 rounded-full text-sm font-semibold text-slate-600 bg-slate-100"
                >
                  Back
                </button>
                <button
                  type="button"
                  disabled={!appointmentTime}
                  onClick={() => setStep(3)}
                  className="w-2/3 py-4 rounded-full text-sm font-semibold text-white bg-[#2878C7] hover:bg-[#1e63a8] disabled:opacity-40"
                >
                  Continue to Details
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  <User className="w-3.5 h-3.5 inline mr-1" />
                  Full Name *
                </label>
                <input
                  required
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  placeholder="Jane Doe"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Email Address *
                  </label>
                  <input
                    required
                    type="email"
                    value={patientEmail}
                    onChange={(e) => setPatientEmail(e.target.value)}
                    placeholder="jane@example.com"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Phone Number *
                  </label>
                  <input
                    required
                    type="tel"
                    value={patientPhone}
                    onChange={(e) => setPatientPhone(e.target.value)}
                    placeholder="(512) 555-0100"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Notes (Optional — please avoid sharing sensitive medical details)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="New patient, morning preference, etc."
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="w-1/3 py-4 rounded-full text-sm font-semibold text-slate-600 bg-slate-100"
                >
                  Back
                </button>
                <button
                  type="button"
                  disabled={!patientName || !patientEmail || !patientPhone}
                  onClick={() => setStep(4)}
                  className="w-2/3 py-4 rounded-full text-sm font-semibold text-white bg-[#2878C7] hover:bg-[#1e63a8] disabled:opacity-40"
                >
                  Review Booking
                </button>
              </div>
            </div>
          )}

          {step === 4 && (
            <form onSubmit={handleConfirm} className="space-y-6">
              <div className="bg-[#F5F7FA] rounded-2xl p-6 space-y-3 text-sm">
                <h3 className="font-bold text-[#10243A] text-base">
                  Review Your Appointment
                </h3>
                <p>
                  <span className="text-slate-500">Service:</span>{" "}
                  <strong>{selectedService?.name}</strong>
                </p>
                <p>
                  <span className="text-slate-500">Dentist:</span>{" "}
                  <strong>
                    {selectedDentist
                      ? selectedDentist.name
                      : "First Available Dentist"}
                  </strong>
                </p>
                <p>
                  <span className="text-slate-500">Date & Time:</span>{" "}
                  <strong>
                    {appointmentDate} at {appointmentTime}
                  </strong>
                </p>
                <p>
                  <span className="text-slate-500">Patient:</span>{" "}
                  <strong>
                    {patientName} ({patientEmail}, {patientPhone})
                  </strong>
                </p>
                <div className="pt-3 border-t border-slate-200">
                  <p className="text-[#10243A] font-semibold">
                    50% Deposit Required: ${depositAmount} USD
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    After confirming, you will be redirected to WhatsApp to
                    complete your 50% deposit payment.
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="w-1/3 py-4 rounded-full text-sm font-semibold text-slate-600 bg-slate-100"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-2/3 py-4 rounded-full text-sm font-semibold text-white bg-[#2878C7] hover:bg-[#1e63a8] disabled:opacity-50"
                >
                  {submitting ? "Confirming..." : "Confirm Appointment"}
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
