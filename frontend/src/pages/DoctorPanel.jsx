import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

const nextStatuses = { booked: "checked-in", "checked-in": "in-consultation", "in-consultation": "completed" };
const prettyStatus = { booked: "Booked", "checked-in": "Checked in", "in-consultation": "In consultation", completed: "Completed", cancelled: "Cancelled" };

export default function DoctorPanel() {
  const { user, token } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState("");
  const doctor = doctors.find((item) => item.name === user?.name) || doctors[0];

  const loadDoctors = async () => {
    const response = await fetch(`${import.meta.env.VITE_API_URL}/doctors`);
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Unable to load doctor information.");
    setDoctors(data.doctors || []);
  };

  useEffect(() => { loadDoctors().catch((err) => setError(err.message)).finally(() => setLoading(false)); }, []);

  const toggleAvailability = async () => {
    if (!doctor) return;
    setUpdating("availability"); setError("");
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/doctors/${doctor._id}`, { method: "PATCH", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ isAvailable: !doctor.isAvailable }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to update availability.");
      setDoctors((old) => old.map((item) => item._id === doctor._id ? data.doctor : item));
    } catch (err) { setError(err.message); }
    finally { setUpdating(""); }
  };

  const updateStatus = async (appointment) => {
    const status = nextStatuses[appointment.status];
    if (!status) return;
    setUpdating(appointment._id); setError("");
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/appointments/${appointment._id}/status`, { method: "PATCH", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ status }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to update appointment status.");
      setAppointments((old) => old.map((item) => item._id === appointment._id ? { ...item, ...data.appointment } : item));
    } catch (err) { setError(err.message); }
    finally { setUpdating(""); }
  };

  const activeCount = appointments.filter((item) => !["completed", "cancelled"].includes(item.status)).length;
  return <main className="page-container doctor-page"><div className="doctor-welcome"><div><span className="eyebrow">DOCTOR WORKSPACE</span><h1>Welcome{user?.name ? `, Dr. ${user.name}` : " back"}</h1><p>Your clinic at a glance. Keep your availability and appointments up to date.</p></div><div className="welcome-symbol">✚</div></div>
    {error && <div className="alert alert-error" role="alert">{error}</div>}
    {loading ? <div className="loading-state"><span className="spinner" />Loading your dashboard…</div> : <>
      <div className="stats-row doctor-stats"><div className="stat-card"><span className="stat-icon teal-icon">▦</span><div><strong>{appointments.length}</strong><span>Total appointments</span></div></div><div className="stat-card"><span className="stat-icon">◷</span><div><strong>{activeCount}</strong><span>Needs attention</span></div></div><div className="stat-card availability-stat"><span className={`availability-dot ${doctor?.isAvailable ? "available" : "away"}`} /><div><strong>{doctor?.isAvailable ? "Available" : "Unavailable"}</strong><span>Appointment status</span></div>{doctor && <button className="button-outline" onClick={toggleAvailability} disabled={updating === "availability"}>{updating === "availability" ? "Saving…" : doctor.isAvailable ? "Go unavailable" : "Go available"}</button>}</div></div>
      <section className="appointments-section doctor-appointments"><div className="section-title"><div><h2>Appointment management</h2><p className="muted">Progress each visit through its supported status steps.</p></div></div>
        {!appointments.length ? <div className="empty-state"><span className="empty-icon">▦</span><h3>Appointments will appear here</h3><p>New patient bookings will be ready to manage in this space.</p></div> : <div className="doctor-table-wrap"><table className="doctor-table"><thead><tr><th>Appointment</th><th>Patient</th><th>Date &amp; time</th><th>Visit</th><th>Status</th><th>Action</th></tr></thead><tbody>{appointments.map((item) => <tr key={item._id}><td><strong>{item.appointmentNo}</strong></td><td>{item.patientId?.name || "Patient"}</td><td>{new Date(item.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })}<small>{item.timeSlot}</small></td><td>{item.visitType === "video" ? "Video" : "In person"}</td><td><span className={`status-badge status-${item.status}`}>{prettyStatus[item.status] || item.status}</span></td><td>{nextStatuses[item.status] ? <button className="table-action" disabled={updating === item._id} onClick={() => updateStatus(item)}>{updating === item._id ? "Saving…" : `Mark ${prettyStatus[nextStatuses[item.status]].toLowerCase()}`}</button> : <span className="muted">—</span>}</td></tr>)}</tbody></table></div>}
      </section><div className="doctor-note"><span>i</span><p>Appointment status actions follow the clinic’s workflow: booked → checked in → in consultation → completed.</p></div>
    </>}
  </main>;
}
