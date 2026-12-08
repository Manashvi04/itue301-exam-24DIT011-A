import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import AppointmentCard from "../components/AppointmentCard";
import { useAuth } from "../context/AuthContext";

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("All");
  const [type, setType] = useState("All");
  const [cancelling, setCancelling] = useState("");

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL}/appointments/my`, { headers: { Authorization: `Bearer ${token}` } })
      .then(async (res) => { if (res.status === 401) { logout(); navigate("/"); throw new Error("Your session expired. Please sign in again."); } if (!res.ok) throw new Error("Unable to load your appointments. Please try again."); return res.json(); })
      .then((data) => setAppointments(data.appointments || []))
      .catch((err) => setError(err.message)).finally(() => setLoading(false));
  }, [token, logout, navigate]);

  const filtered = useMemo(() => appointments.filter((a) => (status === "All" || a.status === status) && (type === "All" || a.visitType === type)), [appointments, status, type]);
  const cancelAppointment = async (appointmentNo) => {
    const appointment = appointments.find((a) => a.appointmentNo === appointmentNo);
    if (!appointment || !window.confirm(`Cancel appointment ${appointmentNo}? This action cannot be undone.`)) return;
    setCancelling(appointmentNo); setError("");
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/appointments/${appointment._id}/cancel`, { method: "PATCH", headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Cancellation failed. Please try again.");
      setAppointments((old) => old.map((a) => a._id === appointment._id ? { ...a, ...data.appointment, doctorId: a.doctorId } : a));
    } catch (err) { setError(err.message); }
    finally { setCancelling(""); }
  };

  if (loading) return <main className="page-container"><div className="loading-state"><span className="spinner" />Loading your appointments…</div></main>;
  const upcoming = appointments.filter((a) => ["booked", "checked-in", "in-consultation"].includes(a.status)).length;
  return <main className="page-container appointments-page"><div className="page-heading"><div><span className="eyebrow">YOUR CARE, ALL IN ONE PLACE</span><h1>My appointments</h1><p className="muted">Keep track of your upcoming and past visits.</p></div><a className="button-primary link-button" href="/book">+ Book appointment</a></div>
    <div className="stats-row"><div className="stat-card"><span className="stat-icon">▦</span><div><strong>{appointments.length}</strong><span>Total appointments</span></div></div><div className="stat-card"><span className="stat-icon teal-icon">◷</span><div><strong>{upcoming}</strong><span>Upcoming visits</span></div></div><div className="stat-card"><span className="stat-icon green-icon">✓</span><div><strong>{appointments.filter((a) => a.status === "completed").length}</strong><span>Completed visits</span></div></div></div>
    {error && <div className="alert alert-error" role="alert">{error}</div>}
    <section className="appointments-section"><div className="section-title"><div><h2>Appointment history</h2><p className="muted">{filtered.length} {filtered.length === 1 ? "appointment" : "appointments"} shown</p></div><div className="filters"><label><span>Status</span><select value={status} onChange={(e) => setStatus(e.target.value)}>{[["All", "All statuses"], ["booked", "Booked"], ["checked-in", "Checked in"], ["in-consultation", "In consultation"], ["completed", "Completed"], ["cancelled", "Cancelled"]].map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label><label><span>Visit type</span><select value={type} onChange={(e) => setType(e.target.value)}><option value="All">All types</option><option value="in-person">In person</option><option value="video">Video</option></select></label></div></div>
      {!filtered.length ? <div className="empty-state"><span className="empty-icon">▦</span><h3>{appointments.length ? "No matching appointments" : "No appointments yet"}</h3><p>{appointments.length ? "Try changing your filters to see more visits." : "When you book an appointment, it will show up here."}</p>{!appointments.length && <a className="button-primary link-button" href="/book">Find a doctor</a>}</div> : <div className="appointment-grid">{filtered.map((a) => <div className={cancelling === a.appointmentNo ? "is-cancelling" : ""} key={a._id}><AppointmentCard appointmentNo={a.appointmentNo} doctorName={a.doctorId?.name} specialization={a.doctorId?.specialization} date={a.date} timeSlot={a.timeSlot} visitType={a.visitType} status={a.status} fee={a.fee} onCancel={cancelAppointment} /></div>)}</div>}
    </section>
  </main>;
}
