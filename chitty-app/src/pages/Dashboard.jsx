import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const navigate = useNavigate();

  const [created, setCreated] = useState(0);
  const [participating, setParticipating] = useState(0);
  const [due, setDue] = useState(0);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const loadData = async () => {

    const { data: userData } = await supabase.auth.getUser();

    const user = userData.user;

    if (!user) return;

    // created chitty
    const { data: createdData } = await supabase
      .from("chitties")
      .select("*")
      .eq("creator_id", user.id);

    setCreated(createdData?.length || 0);

    // participating
    const { data: partData } = await supabase
      .from("participants")
      .select("*")
      .eq("user_id", user.id);

    setParticipating(partData?.length || 0);

    // due payments
    const { data: dueData } = await supabase
      .from("payments")
      .select("*")
      .eq("user_id", user.id)
      .eq("status", "not_paid");

    setDue(dueData?.length || 0);

  };

  useEffect(() => {
    loadData();
  }, []);

  const logout = async () => {
    await supabase.auth.signOut();
    navigate("/");
  };

  return (
    <div className="page-container">

      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '2rem', color: 'var(--text-main)' }}>Dashboard</h1>
          <p style={{ margin: '0.5rem 0 0', color: 'var(--text-secondary)' }}>Welcome back to your overview</p>
        </div>
        <button className="btn-primary" onClick={() => setShowLogoutModal(true)}>Logout</button>
      </header>

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.6)',
          backdropFilter: 'blur(4px)',
          zIndex: 1000,
          display: 'flex', justifyContent: 'center', alignItems: 'center',
          padding: '1rem'
        }}>
          <div className="glass-card" style={{ maxWidth: '400px', width: '100%', textAlign: 'center', background: 'rgba(255, 255, 255, 0.95)' }}>
            <h3 style={{ marginTop: 0, fontSize: '1.5rem', color: 'var(--text-main)' }}>Confirm Logout</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', lineHeight: '1.5' }}>
              Are you sure you want to log out of your account? You will need to sign in again to access your chitties.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
              <button className="btn-back" onClick={() => setShowLogoutModal(false)}>Cancel</button>
              <button className="btn-primary" style={{ backgroundColor: '#E53E3E' }} onClick={logout}>Yes, Logout</button>
            </div>
          </div>
        </div>
      )}

      <div className="bento-grid">
        <div className="glass-card">
          <h3 style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '1rem', fontWeight: 500 }}>Created Chitties</h3>
          <h2 style={{ margin: '1rem 0 0', fontSize: '2.5rem', color: 'var(--primary-color)' }}>{created}</h2>
        </div>

        <div className="glass-card">
          <h3 style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '1rem', fontWeight: 500 }}>Participating</h3>
          <h2 style={{ margin: '1rem 0 0', fontSize: '2.5rem', color: 'var(--primary-color)' }}>{participating}</h2>
        </div>

        <div className="glass-card">
          <h3 style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '1rem', fontWeight: 500 }}>Payments Due</h3>
          <h2 style={{ margin: '1rem 0 0', fontSize: '2.5rem', color: '#E53E3E' }}>{due}</h2>
        </div>
      </div>

      <h2 style={{ marginTop: '3rem', marginBottom: '1rem', fontSize: '1.5rem' }}>Quick Actions</h2>
      
      <div className="bento-grid">
        <div className="glass-card action-card" onClick={() => navigate("/add")}>
          <h3 style={{ margin: 0 }}>➕ Add Chitty</h3>
        </div>
        <div className="glass-card action-card" onClick={() => navigate("/list")}>
          <h3 style={{ margin: 0 }}>📋 My Chitties</h3>
        </div>
        <div className="glass-card action-card" onClick={() => navigate("/notify")}>
          <h3 style={{ margin: 0 }}>🔔 Notifications</h3>
        </div>
        <div className="glass-card action-card" onClick={() => navigate("/reports")}>
          <h3 style={{ margin: 0 }}>📊 Reports</h3>
        </div>
      </div>
    </div>
  );
}