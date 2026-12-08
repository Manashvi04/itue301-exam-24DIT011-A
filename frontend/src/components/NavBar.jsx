import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function NavBar() {
  const { user, logout } = useAuth();

  return (
    <nav style={{ padding: 15, background: "#172554", color: "white" }}>
      <strong>MediSlot</strong>
      {" | "}
      <Link to="/book" style={{ color: "white" }}>
        Book Appointment
      </Link>
      {" | "}
      <Link to="/my-appointments" style={{ color: "white" }}>
        My Appointments
      </Link>
      {user?.role === "doctor" && (
        <>
          {" "}
          |{" "}
          <Link to="/doctor" style={{ color: "white" }}>
            Doctor Panel
          </Link>
        </>
      )}
      <button onClick={logout} style={{ float: "right" }}>
        Logout
      </button>
    </nav>
  );
}
