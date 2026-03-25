import { useState } from "react";
import { supabase } from "../lib/supabase";
import { useNavigate, Link } from "react-router-dom";
import "./Auth.css";
import toastr from "toastr";

export default function Login() {
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    // 1. Find the email associated with the entered name
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("email")
      .ilike("name", name)
      .maybeSingle();

    if (profileError || !profile || !profile.email) {
      setLoading(false);
      toastr.error("User not found with this name.");
      return;
    }

    // 2. Login with the retrieved email
    const { error } = await supabase.auth.signInWithPassword({
      email: profile.email,
      password,
    });
    setLoading(false);

    if (error) {
      toastr.error(error.message);
    } else {
      navigate("/dashboard");
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-form-container">
        <h2>Welcome Back</h2>
        <p className="auth-subtitle">Enter your details to access your dashboard.</p>
        <form className="auth-form" onSubmit={handleLogin}>
          <div className="input-group">
            <label>Name</label>
            <input
              type="text"
              placeholder="John Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="input-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" disabled={loading}>
            {loading ? "Logging in..." : "Login to Dashboard"}
          </button>
        </form>
        <p className="auth-link">
          New user? <Link to="/signup">Signup</Link>
        </p>
      </div>
    </div>
  );
}