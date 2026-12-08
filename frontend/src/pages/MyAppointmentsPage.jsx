import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AppointmentCard from "../components/AppointmentCard";
import { useAuth } from "../context/AuthContext";

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL}/appointments/my`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        if (res.status === 401) {
          logout();
          navigate("/");
          throw new Error("Session expired");
        }
        if (!res.ok)
          throw new Error(
            "Unable to load your appointments. Please try again.",
          );
        return res.json();
      })
      .then((data) => setAppointments(data.appointments || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [token]);

  const [status, setStatus] = useState("All");
  const [type, setType] = useState("All");

  const filtered = appointments.filter(
    (a) =>
      (status === "All" || a.status === status) &&
      (type === "All" || a.visitType === type),
  );

  const cancelAppointment = async (appointmentNo) => {
    const appointment = appointments.find(
      (a) => a.appointmentNo === appointmentNo,
    );
    if (!appointment) return;

    const res = await fetch(
      `${import.meta.env.VITE_API_URL}/appointments/${appointment._id}/cancel`,
      {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      },
    );

    const data = await res.json();

    if (res.ok) {
      setAppointments((old) =>
        old.map((a) => (a._id === appointment._id ? data.appointment : a)),
      );
    } else {
      setError(data.message || "Cancellation failed");
    }
  };

  if (loading) return <p>Loading appointments...</p>;

  return (
    <div>
      <h1>My Appointments</h1>
      {error && <p>{error}</p>}

      <select value={status} onChange={(e) => setStatus(e.target.value)}>
        {[
          "All",
          "booked",
          "checked-in",
          "in-consultation",
          "completed",
          "cancelled",
        ].map((s) => (
          <option key={s}>{s}</option>
        ))}
      </select>

      <select value={type} onChange={(e) => setType(e.target.value)}>
        <option>All</option>
        <option value="in-person">in-person</option>
        <option value="video">video</option>
      </select>

      {filtered.map((a) => (
        <AppointmentCard
          key={a._id}
          appointmentNo={a.appointmentNo}
          doctorName={a.doctorId?.name}
          date={a.date}
          timeSlot={a.timeSlot}
          visitType={a.visitType}
          status={a.status}
          fee={a.fee}
          onCancel={cancelAppointment}
        />
      ))}
    </div>
  );
}
