"use client";

import { useState, useEffect } from "react";
import { Lock, LogOut, Calendar, DollarSign, Users, Settings } from "lucide-react";
import type { Appointment, Service, Dentist, ClinicSettings } from "@/lib/db";

export default function AdminClient({
  initialAuthenticated,
}: {
  initialAuthenticated: boolean;
}) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  const [tab, setTab] = useState<"appointments" | "pricing" | "dentists" | "settings">(
    "appointments"
  );
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [dentists, setDentists] = useState<Dentist[]>([]);
  const [settings, setSettings] = useState<ClinicSettings | null>(null);
  const [statusMsg, setStatusMsg] = useState("");

  async function loadData() {
    const res = await fetch("/api/admin/data");
    if (res.ok) {
      const data = await res.json();
      setAppointments(data.appointments || []);
      setServices(data.services || []);
      setDentists(data.dentists || []);
      setSettings(data.settings || null);
    }
  }

  useEffect(() => {
    if (authenticated) {
      loadData();
    }
  }, [authenticated]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (res.ok) {
      setAuthenticated(true);
    } else {
      const data = await res.json();
      setLoginError(data.error || "Invalid password.");
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/login", { method: "DELETE" });
    setAuthenticated(false);
    setPassword("");
  }

  async function updateAppointmentStatus(id: number, status: string) {
    await fetch("/api/admin/data", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "appointment_status", id, status }),
    });
    setStatusMsg("Appointment status updated.");
    loadData();
  }

  async function updateServicePrice(id: number, price_from: number, price_to: number) {
    await fetch("/api/admin/data", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "service_price", id, price_from, price_to }),
    });
    setStatusMsg("Service pricing saved.");
    loadData();
  }

  async function updateDentist(d: Dentist) {
    await fetch("/api/admin/data", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "dentist", ...d }),
    });
    setStatusMsg("Dentist profile updated.");
    loadData();
  }

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    if (!settings) return;
    await fetch("/api/admin/data", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "settings", settings }),
    });
    setStatusMsg("Clinic settings saved.");
  }

  if (!authenticated) {
    return (
      <div className="max-w-md mx-auto bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
        <div className="w-12 h-12 rounded-2xl bg-[#EAF4FC] text-[#2878C7] flex items-center justify-center mb-4">
          <Lock className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-bold text-[#10243A]">Admin Portal</h1>
        <p className="text-sm text-slate-500 mt-1 mb-6">
          Sign in to manage appointments, pricing, dentists, and clinic hours.
          (Default dev password: <code className="bg-slate-100 px-1.5 py-0.5 rounded">admin1234</code>)
        </p>
        {loginError && (
          <p className="text-xs text-red-600 bg-red-50 p-3 rounded-xl mb-4">
            {loginError}
          </p>
        )}
        <form onSubmit={handleLogin} className="space-y-4">
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Administrator Password"
            className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm"
          />
          <button
            type="submit"
            className="w-full py-3.5 rounded-full text-sm font-semibold text-white bg-[#10243A] hover:bg-[#2878C7] transition-colors"
          >
            Sign In
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-[#10243A]">
            Practice Admin Dashboard
          </h1>
          {statusMsg && (
            <p className="text-xs text-teal-600 font-semibold mt-1">{statusMsg}</p>
          )}
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "appointments", label: "Appointments", icon: Calendar },
          { id: "pricing", label: "Services & Pricing", icon: DollarSign },
          { id: "dentists", label: "Dentists", icon: Users },
          { id: "settings", label: "Clinic Settings", icon: Settings },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-colors ${
              tab === t.id
                ? "bg-[#2878C7] text-white"
                : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
            }`}
          >
            <t.icon className="w-4 h-4" />
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {tab === "appointments" && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F5F7FA] text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Ref</th>
                <th className="px-5 py-3.5">Patient</th>
                <th className="px-5 py-3.5">Service</th>
                <th className="px-5 py-3.5">Date & Time</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {appointments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-slate-500">
                    No appointments booked yet.
                  </td>
                </tr>
              ) : (
                appointments.map((a) => (
                  <tr key={a.id}>
                    <td className="px-5 py-4 font-mono text-xs font-bold">
                      {a.booking_ref}
                    </td>
                    <td className="px-5 py-4">
                      <div className="font-semibold text-[#10243A]">
                        {a.patient_name}
                      </div>
                      <div className="text-xs text-slate-500">
                        {a.patient_email} • {a.patient_phone}
                      </div>
                    </td>
                    <td className="px-5 py-4">{a.service_name}</td>
                    <td className="px-5 py-4">
                      {a.appointment_date} at {a.appointment_time}
                    </td>
                    <td className="px-5 py-4">
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#EAF4FC] text-[#2878C7]">
                        {a.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 space-x-2">
                      <button
                        type="button"
                        onClick={() => updateAppointmentStatus(a.id, "confirmed")}
                        className="text-xs font-semibold text-teal-600 hover:underline"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => updateAppointmentStatus(a.id, "cancelled")}
                        className="text-xs font-semibold text-red-600 hover:underline"
                      >
                        Cancel
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {tab === "pricing" && (
        <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
          {services.map((s) => (
            <div
              key={s.id}
              className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <p className="font-bold text-[#10243A]">{s.name}</p>
                <p className="text-xs text-slate-500">{s.category}</p>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  defaultValue={s.price_from}
                  id={`from-${s.id}`}
                  className="w-24 px-3 py-2 rounded-lg border border-slate-200 text-sm"
                />
                <span className="text-slate-400">–</span>
                <input
                  type="number"
                  defaultValue={s.price_to}
                  id={`to-${s.id}`}
                  className="w-24 px-3 py-2 rounded-lg border border-slate-200 text-sm"
                />
                <button
                  type="button"
                  onClick={() => {
                    const fromEl = document.getElementById(
                      `from-${s.id}`
                    ) as HTMLInputElement;
                    const toEl = document.getElementById(
                      `to-${s.id}`
                    ) as HTMLInputElement;
                    updateServicePrice(
                      s.id,
                      Number(fromEl.value),
                      Number(toEl.value)
                    );
                  }}
                  className="px-4 py-2 rounded-lg text-xs font-semibold text-white bg-[#2878C7]"
                >
                  Save
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "dentists" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {dentists.map((d) => (
            <div
              key={d.id}
              className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3"
            >
              <input
                value={d.name}
                onChange={(e) =>
                  setDentists(
                    dentists.map((item) =>
                      item.id === d.id ? { ...item, name: e.target.value } : item
                    )
                  )
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-bold"
              />
              <input
                value={d.specialty}
                onChange={(e) =>
                  setDentists(
                    dentists.map((item) =>
                      item.id === d.id
                        ? { ...item, specialty: e.target.value }
                        : item
                    )
                  )
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
              />
              <input
                value={d.qualifications}
                onChange={(e) =>
                  setDentists(
                    dentists.map((item) =>
                      item.id === d.id
                        ? { ...item, qualifications: e.target.value }
                        : item
                    )
                  )
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
              />
              <textarea
                rows={3}
                value={d.bio}
                onChange={(e) =>
                  setDentists(
                    dentists.map((item) =>
                      item.id === d.id ? { ...item, bio: e.target.value } : item
                    )
                  )
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
              />
              <button
                type="button"
                onClick={() => updateDentist(d)}
                className="px-5 py-2 rounded-full text-xs font-semibold text-white bg-[#2878C7]"
              >
                Save Profile
              </button>
            </div>
          ))}
        </div>
      )}

      {tab === "settings" && settings && (
        <form
          onSubmit={saveSettings}
          className="bg-white rounded-2xl border border-slate-200 p-6 grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          {(
            [
              ["clinic_name", "Clinic Name"],
              ["city", "City"],
              ["state", "State"],
              ["phone", "Phone"],
              ["whatsapp_number", "WhatsApp Number (digits only)"],
              ["email", "Email"],
              ["address", "Street Address"],
              ["hours_mon_thu", "Mon–Thu Hours"],
              ["hours_fri", "Friday Hours"],
              ["hours_sat", "Saturday Hours"],
              ["hours_sun", "Sunday Hours"],
            ] as const
          ).map(([key, label]) => (
            <div key={key}>
              <label className="block text-xs font-semibold text-slate-500 mb-1">
                {label}
              </label>
              <input
                value={settings[key]}
                onChange={(e) =>
                  setSettings({ ...settings, [key]: e.target.value })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
              />
            </div>
          ))}
          <div className="sm:col-span-2 pt-2">
            <button
              type="submit"
              className="px-6 py-3 rounded-full text-sm font-semibold text-white bg-[#2878C7]"
            >
              Save Clinic Settings
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
