const statusColors = {
  booked: "blue",
  "checked-in": "teal",
  "in-consultation": "orange",
  completed: "green",
  cancelled: "grey",
};

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const formattedDate = new Date(date).toLocaleDateString("en-GB");

  return (
    <div style={{ border: "1px solid #ccc", padding: 15, margin: 10 }}>
      <h3>{appointmentNo}</h3>
      <p>Doctor: {doctorName}</p>
      <p>Date: {formattedDate}</p>
      <p>Time: {timeSlot}</p>
      <p>Visit Type: {visitType}</p>
      {visitType === "video" && <strong>VIDEO</strong>}
      <p>
        Status:{" "}
        <span style={{ color: statusColors[status] || "black" }}>{status}</span>
      </p>
      <p>Fee: ₹{fee}</p>

      {status === "booked" && (
        <button onClick={() => onCancel(appointmentNo)}>Cancel</button>
      )}
    </div>
  );
}
