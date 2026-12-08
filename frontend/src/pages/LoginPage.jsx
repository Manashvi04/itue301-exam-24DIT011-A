import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/auth/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "We couldn’t sign you in. Check your details and try again.");
      login(data.user, data.token);
      navigate(data.user.role === "doctor" ? "/doctor" : "/book");
    } catch (err) { setError(err.message || "Unable to connect. Please try again."); }
    finally { setLoading(false); }
  };

  return <main className="login-page">
    <section className="login-visual"><div className="visual-content"><div className="visual-icon" aria-hidden="true">✚</div><span className="eyebrow">YOUR HEALTH, IN GOOD HANDS</span><h1>Care that fits<br />your life.</h1><p>Find the right specialist and book the care you need, all in one simple place.</p><div className="visual-note"><span className="note-check">✓</span><span><strong>Thoughtful care starts here</strong><small>Appointments made simple and stress-free.</small></span></div></div><div className="visual-orb orb-one" /><div className="visual-orb orb-two" /></section>
    <section className="login-main"><div className="login-card"><div className="mobile-brand"><span className="brand-mark">M</span><strong>Medi<span>Slot</span></strong></div><span className="eyebrow">WELCOME BACK</span><h2>Sign in to MediSlot</h2><p className="muted">Access your appointments and continue your care journey.</p>
      <form className="login-form" onSubmit={handleLogin}>
        <label htmlFor="email">Email address</label><input id="email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <label htmlFor="password">Password</label><div className="password-wrap"><input id="password" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} required /><button type="button" className="password-toggle" onClick={() => setShowPassword((shown) => !shown)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? "Hide" : "Show"}</button></div>
        {error && <div className="alert alert-error" role="alert">{error}</div>}
        <button type="submit" disabled={loading}>{loading && <span className="spinner" aria-hidden="true" />}{loading ? "Signing in…" : "Sign in"}<span aria-hidden="true">→</span></button>
      </form><p className="login-footnote">Secure access to your personal care portal</p></div></section>
  </main>;
}
