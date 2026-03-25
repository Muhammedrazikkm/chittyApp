import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { useNavigate } from "react-router-dom";

export default function ChittyList() {
  const navigate = useNavigate();

  const [list, setList] = useState([]);
  const [currentUserId, setCurrentUserId] = useState(null);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {

    const { data: userData } =
      await supabase.auth.getUser();

    const user = userData.user;

    if (!user) return;
    
    setCurrentUserId(user.id);

    // created
    const { data: created } =
      await supabase
        .from("chitties")
        .select("*")
        .eq("creator_id", user.id);

    // participating
    const { data: parts } =
      await supabase
        .from("participants")
        .select("chitty_id")
        .eq("user_id", user.id);

    let partIds =
      parts?.map((p) => p.chitty_id) || [];

    let partChitty = [];

    if (partIds.length > 0) {

      const { data } =
        await supabase
          .from("chitties")
          .select("*")
          .in("id", partIds);

      partChitty = data || [];
    }

    const all =
      [...(created || []), ...partChitty];

    const uniqueChitties = Array.from(new Map(all.map(item => [item.id, item])).values());

    setList(uniqueChitties);
  };

  return (
    <div className="page-container">
      
      <header className="page-header">
        <button className="btn-back" onClick={() => navigate(-1)}>
          ← Back
        </button>
        <h1 style={{ margin: 0, fontSize: '1.8rem' }}>My Chitties</h1>
      </header>

      <div className="glass-card" style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid var(--card-border)' }}>
              <th style={{ padding: '1rem' }}>Name</th>
              <th style={{ padding: '1rem' }}>Total</th>
              <th style={{ padding: '1rem' }}>Months</th>
              <th style={{ padding: '1rem' }}>Monthly</th>
              <th style={{ padding: '1rem' }}>Start Date</th>
              <th style={{ padding: '1rem' }}>End Date</th>
              <th style={{ padding: '1rem' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {list.map((c) => (
              <tr key={c.id} style={{ borderBottom: '1px solid var(--card-border)' }}>
                <td style={{ padding: '1rem', fontWeight: 500 }}>{c.name}</td>
                <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>₹{c.total_amount}</td>
                <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>{c.total_months}</td>
                <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>₹{c.monthly_amount}</td>
                <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>{c.start_date ? new Date(c.start_date).toLocaleDateString() : 'N/A'}</td>
                <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>{c.end_date ? new Date(c.end_date).toLocaleDateString() : 'N/A'}</td>
                <td style={{ padding: '1rem' }}>
                  {c.creator_id === currentUserId ? (
                    <button className="btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }} onClick={() => navigate("/pay/" + c.id)}>Manage</button>
                  ) : (
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: 500 }}>Participant</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}