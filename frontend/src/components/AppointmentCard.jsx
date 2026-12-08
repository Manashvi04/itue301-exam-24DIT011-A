const statusLabels = { booked: "Booked", "checked-in": "Checked in", "in-consultation": "In consultation", completed: "Completed", cancelled: "Cancelled" };

export default function AppointmentCard({ appointmentNo, doctorName, specialization, date, timeSlot, visitType, status, fee, onCancel }) {
  const formattedDate = new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  return <article className="appointment-card">
    <div className="appointment-top"><div><span className="eyebrow">APPOINTMENT</span><h2>{appointmentNo}</h2></div><span className={`status-badge status-${status}`}>{statusLabels[status] || status}</span></div>
    <div className="doctor-line"><span className="doctor-avatar" aria-hidden="true">+</span><div><strong>Dr. {doctorName || "Doctor"}</strong>{specialization && <span>{specialization}</span>}</div></div>
    <div className="appointment-details"><div><span>Date</span><strong>{formattedDate}</strong></div><div><span>Time</span><strong>{timeSlot}</strong></div><div><span>Visit type</span><strong>{visitType === "video" ? "Video consultation" : "In-person"}</strong></div><div><span>Consultation fee</span><strong>₹{fee}</strong></div></div>
    {status === "booked" && <button className="button-outline cancel-button" onClick={() => onCancel(appointmentNo)}>Cancel appointment</button>}
  </article>;
}
