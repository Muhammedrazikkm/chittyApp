import { useState } from "react";
import { supabase } from "../lib/supabase";
import { useNavigate, Link } from "react-router-dom";
import "./Auth.css";
import toastr from "toastr";

export default function Signup() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Check if the name is already taken
    const { data: existingProfile } = await supabase
      .from("profiles")
      .select("id")
      .ilike("name", name)
      .maybeSingle();

    if (existingProfile) {
      setLoading(false);
      toastr.error("Name is already taken. Please choose another one.");
      return;
    }

    const { data: authData, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name: name,
        },
      },
    });

    if (error) {
      setLoading(false);
      toastr.error(error.message);
      return;
    }

    // Manually insert the user's name and email into your profiles table
    if (authData?.user) {
      await supabase.from("profiles").insert([
        { id: authData.user.id, name: name, email: email }
      ]);
    }

    setLoading(false);
    toastr.success("Check your email for the confirmation link!");
    navigate("/");
  };

  return (
    <div className="auth-container">
      <div className="auth-form-container">
        <h2>Create Account</h2>
        <p className="auth-subtitle">Join us to start managing your chitties.</p>
        <form className="auth-form" onSubmit={handleSignup}>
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
            <label>Email Address</label>
            <input
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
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
            {loading ? "Creating account..." : "Sign Up"}
          </button>
        </form>
        <p className="auth-link">
          Already have an account? <Link to="/">Login</Link>
        </p>
      </div>
    </div>
  );
}