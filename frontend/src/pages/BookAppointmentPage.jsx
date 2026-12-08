import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

const slots = [
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30",
];

export default function BookAppointmentPage() {
  const { token } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState("");
  const [date, setDate] = useState("");
  const [timeSlot, setTimeSlot] = useState("09:00");
  const [visitType, setVisitType] = useState("in-person");
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL}/doctors`)
      .then((res) => res.json())
      .then((data) => setDoctors(data.doctors || []))
      .catch(() => setMessage("Unable to load doctors"));
  }, []);

  const doctor = doctors.find((d) => d._id === doctorId);
  const fee = doctor
    ? Math.round(doctor.consultationFee * (visitType === "video" ? 0.8 : 1))
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/appointments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ doctorId, date, timeSlot, visitType }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Booking failed");

      setMessage(`Appointment booked: ${data.appointment.appointmentNo}`);
    } catch (err) {
      setMessage(err.message);
    }
  };

  return (
    <div>
      <h1>Book Appointment</h1>
      <form onSubmit={handleSubmit}>
        <select
          value={doctorId}
          onChange={(e) => setDoctorId(e.target.value)}
          required
        >
          <option value="">Select Doctor</option>
          {doctors.map((d) => (
            <option key={d._id} value={d._id}>
              {d.name} - {d.specialization}
            </option>
          ))}
        </select>
        <br />
        <br />

        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
        />
        <br />
        <br />

        <select value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)}>
          {slots.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <br />
        <br />

        <select
          value={visitType}
          onChange={(e) => setVisitType(e.target.value)}
        >
          <option value="in-person">In-person</option>
          <option value="video">Video</option>
        </select>
        <p>Consultation Fee: ₹{fee}</p>
        <button type="submit">Book Appointment</button>
      </form>
      <p>{message}</p>
    </div>
  );
}
