import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

const slots = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30"];

export default function BookAppointmentPage() {
  const { token } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState("");
  const [date, setDate] = useState("");
  const [timeSlot, setTimeSlot] = useState("09:00");
  const [visitType, setVisitType] = useState("in-person");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL}/doctors`).then(async (res) => {
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Unable to load doctors");
      setDoctors(data.doctors || []);
    }).catch((err) => { setMessage(err.message || "Unable to load doctors"); setMessageType("error"); }).finally(() => setLoadingDoctors(false));
  }, []);

  const doctor = doctors.find((d) => d._id === doctorId);
  const fee = doctor ? Math.round(doctor.consultationFee * (visitType === "video" ? 0.8 : 1)) : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setSubmitting(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/appointments`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ doctorId, date, timeSlot, visitType }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Booking failed. Please try again.");
      setMessage(`Your appointment is confirmed. Appointment number: ${data.appointment.appointmentNo}`);
      setMessageType("success");
    } catch (err) { setMessage(err.message || "Booking failed. Please try again."); setMessageType("error"); }
    finally { setSubmitting(false); }
  };

  return <main className="page-container booking-page"><div className="page-heading"><div><span className="eyebrow">CARE, ON YOUR SCHEDULE</span><h1>Book an appointment</h1><p className="muted">Choose a specialist and a time that works for you.</p></div><div className="heading-icon" aria-hidden="true">✚</div></div>
    {message && <div className={`alert alert-${messageType}`} role="status">{message}</div>}
    <div className="booking-layout"><form className="panel booking-form" onSubmit={handleSubmit}>
      <div className="form-section"><div className="step-heading"><span>1</span><div><h2>Choose your doctor</h2><p>Browse our available specialists.</p></div></div>
        {loadingDoctors ? <div className="inline-loading"><span className="spinner" />Loading specialists…</div> : <div className="doctor-grid">{doctors.map((d) => <button key={d._id} type="button" className={`doctor-option ${doctorId === d._id ? "selected" : ""} ${!d.isAvailable ? "unavailable" : ""}`} disabled={!d.isAvailable} onClick={() => setDoctorId(d._id)}><span className="doctor-avatar large">✚</span><span className="doctor-option-copy"><strong>Dr. {d.name}</strong><span>{d.specialization}</span><small>{d.isAvailable ? "Accepting appointments" : "Currently unavailable"}</small></span><span className="doctor-fee">₹{d.consultationFee}</span></button>)}</div>}
      </div>
      <div className="form-divider" />
      <div className="form-section"><div className="step-heading"><span>2</span><div><h2>Pick a date and time</h2><p>Select your preferred appointment slot.</p></div></div><div className="form-row"><div className="field"><label htmlFor="date">Appointment date</label><input id="date" type="date" min={new Date().toISOString().slice(0, 10)} value={date} onChange={(e) => setDate(e.target.value)} required /></div><div className="field"><label htmlFor="timeSlot">Available time</label><select id="timeSlot" value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)}>{slots.map((s) => <option key={s} value={s}>{s}</option>)}</select></div></div></div>
      <div className="form-divider" />
      <div className="form-section"><div className="step-heading"><span>3</span><div><h2>How would you like to meet?</h2><p>Video consultations include a 20% fee reduction.</p></div></div><div className="visit-options"><label className={`visit-option ${visitType === "in-person" ? "selected" : ""}`}><input type="radio" name="visitType" value="in-person" checked={visitType === "in-person"} onChange={(e) => setVisitType(e.target.value)} /><span className="visit-icon">⌂</span><span><strong>In person</strong><small>Visit the clinic</small></span></label><label className={`visit-option ${visitType === "video" ? "selected" : ""}`}><input type="radio" name="visitType" value="video" checked={visitType === "video"} onChange={(e) => setVisitType(e.target.value)} /><span className="visit-icon">▣</span><span><strong>Video call</strong><small>Meet from anywhere</small></span></label></div></div>
      <button className="submit-booking" type="submit" disabled={submitting || !doctor?.isAvailable}>{submitting && <span className="spinner" />}{submitting ? "Confirming appointment…" : "Confirm appointment"}<span aria-hidden="true">→</span></button>
    </form>
    <aside className="booking-aside"><div className="summary-card"><span className="eyebrow">YOUR BOOKING</span><h2>Appointment summary</h2><p className="muted">Review your details before confirming.</p><div className="summary-divider" />{doctor ? <div className="summary-doctor"><span className="doctor-avatar">✚</span><div><strong>Dr. {doctor.name}</strong><span>{doctor.specialization}</span></div></div> : <p className="summary-placeholder">Select a doctor to see your booking details.</p>}<div className="summary-items"><div><span>Appointment date</span><strong>{date ? new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "Choose a date"}</strong></div><div><span>Time</span><strong>{timeSlot}</strong></div><div><span>Visit type</span><strong>{visitType === "video" ? "Video consultation" : "In-person"}</strong></div></div><div className="fee-total"><span>Consultation fee</span><strong>₹{fee}</strong></div><div className="secure-note"><span>✓</span> Your health information stays private</div></div><div className="help-card"><span className="help-icon">i</span><div><strong>Need help?</strong><p>Choose a specialist to view their fee and availability before booking.</p></div></div></aside></div>
  </main>;
}
