import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { useNavigate } from "react-router-dom";

export default function Notifications() {
  const navigate = useNavigate();

  const [list, setList] = useState([]);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {

    const { data: userData } =
      await supabase.auth.getUser();

    const user = userData.user;

    const { data } =
      await supabase
        .from("notifications")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", {
          ascending: false,
        });

    setList(data || []);
  };

  return (
    <div className="page-container">
      <header className="page-header">
        <button className="btn-back" onClick={() => navigate(-1)}>
          ← Back
        </button>
        <h1 style={{ margin: 0, fontSize: '1.8rem' }}>Notifications</h1>
      </header>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {list.length === 0 ? (
          <div className="glass-card" style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>No new notifications.</div>
        ) : list.map((n) => (
          <div key={n.id} className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1.2rem' }}>
            <div style={{ fontSize: '1.5rem', background: 'rgba(67, 24, 255, 0.1)', padding: '0.5rem', borderRadius: '50%' }}>🔔</div>
            <div style={{ fontWeight: 500, color: 'var(--text-main)' }}>{n.message}</div>
          </div>
        ))}
      </div>
    </div>
  );
}