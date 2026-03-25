import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { useNavigate } from "react-router-dom";

export default function Reports() {
  const navigate = useNavigate();

  const [rows, setRows] = useState([]);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {

    const { data: userData } =
      await supabase.auth.getUser();

    const user = userData.user;

    if (!user) return;

    // get payments

    const { data, error } =
      await supabase
        .from("payments")
        .select(
          "*, chitties(name)"
        )
        .eq("user_id", user.id);

    if (error) {
      console.error("Error fetching payments:", error.message, error.details);
    }

    setRows(data || []);
  };

  return (
    <div className="page-container">
      <header className="page-header">
        <button className="btn-back" onClick={() => navigate(-1)}>
          ← Back
        </button>
        <h1 style={{ margin: 0, fontSize: '1.8rem' }}>Payment Reports</h1>
      </header>

      <div className="glass-card" style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid var(--card-border)' }}>
              <th style={{ padding: '1rem' }}>Chitty</th>
              <th style={{ padding: '1rem' }}>Month</th>
              <th style={{ padding: '1rem' }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} style={{ borderBottom: '1px solid var(--card-border)' }}>
                <td style={{ padding: '1rem', fontWeight: 500 }}>{r.chitties?.name}</td>
                <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>{r.month}</td>
                <td style={{ padding: '1rem' }}>
                  <span style={{
                    padding: '0.4rem 0.8rem',
                    borderRadius: '20px',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    backgroundColor: r.status === 'paid' ? '#C6F6D5' : '#FED7D7',
                    color: r.status === 'paid' ? '#22543D' : '#822727'
                  }}>
                    {r.status === 'paid' ? 'Paid' : 'Not Paid'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}