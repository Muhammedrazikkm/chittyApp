import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { useParams, useNavigate } from "react-router-dom";
import toastr from "toastr";

export default function ManagePayment() {

  const { id } = useParams();
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [month, setMonth] = useState(1);
  const [totalMonths, setTotalMonths] = useState(1);
  const [payments, setPayments] = useState([]);

  useEffect(() => {
    load();
    loadChittyDetails();
  }, []);

  useEffect(() => {
    loadPayments();
  }, [month]);

  const loadChittyDetails = async () => {
    const { data } = await supabase.from("chitties").select("total_months").eq("id", id).single();
    if (data) setTotalMonths(data.total_months);
  };

  const loadPayments = async () => {
    const { data } = await supabase.from("payments").select("user_id, status").eq("chitty_id", id).eq("month", month);
    setPayments(data || []);
  };

  const load = async () => {

    const { data, error } =
      await supabase
        .from("participants")
        .select("user_id, profiles(name, email)")
        .eq("chitty_id", id);

    if (error) {
      console.error("Error fetching participants:", error.message, error.details);
    }

    setUsers(data || []);
  };

  const toggle = async (uid) => {

    await supabase
      .from("payments")
      .upsert({
        chitty_id: id,
        user_id: uid,
        month: month,
        year: new Date().getFullYear(),
        status: "paid",
      });

    toastr.success("Saved");
    loadPayments(); // Refresh payments to show "Paid" immediately
  };

  return (
    <div className="page-container">
      <header className="page-header">
        <button className="btn-back" onClick={() => navigate(-1)}>
          ← Back
        </button>
        <h1 style={{ margin: 0, fontSize: '1.8rem' }}>Manage Payments</h1>
      </header>

      <div className="glass-card" style={{ maxWidth: '600px', margin: '0 auto 2rem' }}>
        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, color: 'var(--text-secondary)' }}>Select Month</label>
        <select
          style={{ width: '100%', padding: '0.8rem', borderRadius: '10px', border: '1px solid var(--card-border)', background: 'rgba(255,255,255,0.8)', fontSize: '1rem', boxSizing: 'border-box' }}
          value={month}
          onChange={(e) => setMonth(parseInt(e.target.value))}
        >
          {Array.from({ length: totalMonths }, (_, i) => i + 1).map((m) => (
            <option key={m} value={m}>Month {m}</option>
          ))}
        </select>
      </div>

      <div className="glass-card" style={{ maxWidth: '600px', margin: '0 auto' }}>
        <h3 style={{ marginTop: 0, marginBottom: '1rem', color: 'var(--text-main)' }}>Participants</h3>
        {users.map((u) => {
          const isPaid = payments.some(p => p.user_id === u.user_id && p.status === 'paid');
          return (
            <div key={u.user_id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 0', borderBottom: '1px solid var(--card-border)' }}>
            <div style={{ fontWeight: 500 }}>{u.profiles?.name || u.profiles?.email}</div>
            {isPaid ? (
              <span style={{ color: '#22543D', backgroundColor: '#C6F6D5', padding: '0.4rem 0.8rem', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 600 }}>Paid</span>
            ) : (
              <button className="btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }} onClick={() => toggle(u.user_id)}>Mark Paid</button>
            )}
            </div>
          );
        })}
      </div>
    </div>
  );
}