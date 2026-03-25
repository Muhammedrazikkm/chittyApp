import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { useNavigate } from "react-router-dom";
import toastr from "toastr";

export default function AddChitty() {

  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [months, setMonths] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [users, setUsers] = useState([]);
  const [selected, setSelected] = useState([]);
  const [monthlyAmount, setMonthlyAmount] = useState(0);

  useEffect(() => {
    loadUsers();
  }, []);

  useEffect(() => {
    if (amount > 0 && months > 0) {
      const monthly = (parseFloat(amount) / parseInt(months)).toFixed(2);
      setMonthlyAmount(monthly);
    } else {
      setMonthlyAmount(0);
    }
  }, [amount, months]);

  const loadUsers = async () => {

    const { data } = await supabase
      .from("profiles")
      .select("*");

    setUsers(data || []);
  };

  const handleAdd = async () => {

    if (!name.trim()) {
      toastr.error("Please enter a chitty name.");
      return;
    }
    if (!amount || parseFloat(amount) <= 0) {
      toastr.error("Please enter a valid total amount.");
      return;
    }
    if (!months || parseInt(months) <= 0) {
      toastr.error("Please enter a valid duration in months.");
      return;
    }
    if (!startDate) {
      toastr.error("Please select a start date.");
      return;
    }
    if (!endDate) {
      toastr.error("Please select an end date.");
      return;
    }
    if (selected.length === 0) {
      toastr.error("Please select at least one participant.");
      return;
    }

    // Validate that the gap between start and end date equals the selected months
    const d1 = new Date(startDate);
    const d2 = new Date(endDate);
    if (d1 >= d2) {
      toastr.error("End date must be after the start date.");
      return;
    }
    const diffMonths = (d2.getFullYear() - d1.getFullYear()) * 12 + (d2.getMonth() - d1.getMonth());
    if (diffMonths !== parseInt(months)) {
      toastr.error(`The gap between start date and end date must be exactly ${months} months.`);
      return;
    }

    const { data: userData } =
      await supabase.auth.getUser();

    const user = userData.user;

    const monthly = amount / months;

    const { data, error } =
      await supabase
        .from("chitties")
        .insert([
          {
            name,
            total_amount: amount,
            total_months: months,
            monthly_amount: monthly,
            creator_id: user.id,
            start_date: startDate,
            end_date: endDate,
          },
        ])
        .select()
        .single();

    if (error) {
      toastr.error(error.message);
      return;
    }

    // add participants

   for (let uid of selected) {

  await supabase
    .from("participants")
    .insert({
      chitty_id: data.id,
      user_id: uid,
    });

  await supabase
    .from("notifications")
    .insert({
      user_id: uid,
      message:
        "You added to new chitty: " + name,
    });

}

    toastr.success("Chitty added");

    navigate("/dashboard");
  };

  const toggleUser = (id) => {

    if (selected.includes(id)) {
      setSelected(
        selected.filter((x) => x !== id)
      );
    } else {
      setSelected([...selected, id]);
    }
  };

  return (
    <div className="page-container">
      <header className="page-header">
        <button className="btn-back" onClick={() => navigate(-1)}>
          ← Back
        </button>
        <h1 style={{ margin: 0, fontSize: '1.8rem' }}>Create Chitty</h1>
      </header>

      <div className="glass-card" style={{ maxWidth: '600px', margin: '0 auto' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, color: 'var(--text-secondary)' }}>Chitty Name</label>
            <input
              style={{ width: '100%', padding: '0.8rem', borderRadius: '10px', border: '1px solid var(--card-border)', background: 'rgba(255,255,255,0.8)', fontSize: '1rem', boxSizing: 'border-box' }}
              placeholder="e.g. Vacation Fund"
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <div style={{ flex: '1 1 200px' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, color: 'var(--text-secondary)' }}>Total Amount</label>
              <input
                type="number"
                style={{ width: '100%', padding: '0.8rem', borderRadius: '10px', border: '1px solid var(--card-border)', background: 'rgba(255,255,255,0.8)', fontSize: '1rem', boxSizing: 'border-box' }}
                placeholder="0.00"
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
            <div style={{ flex: '1 1 200px' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, color: 'var(--text-secondary)' }}>Duration (Months)</label>
              <input
                type="number"
                style={{ width: '100%', padding: '0.8rem', borderRadius: '10px', border: '1px solid var(--card-border)', background: 'rgba(255,255,255,0.8)', fontSize: '1rem', boxSizing: 'border-box' }}
                placeholder="12"
                onChange={(e) => setMonths(e.target.value)}
              />
            </div>
            <div style={{ flex: '1 1 200px' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, color: 'var(--text-secondary)' }}>Calculated Monthly Amount</label>
              <div style={{ width: '100%', padding: '0.8rem', borderRadius: '10px', border: '1px solid var(--card-border)', background: 'rgba(240, 240, 240, 0.7)', fontSize: '1rem', boxSizing: 'border-box', color: 'var(--text-main)', fontWeight: 600 }}>
                ₹{monthlyAmount}
              </div>
            </div>
            <div style={{ flex: '1 1 200px' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, color: 'var(--text-secondary)' }}>Start Date</label>
              <input
                type="date"
                style={{ width: '100%', padding: '0.8rem', borderRadius: '10px', border: '1px solid var(--card-border)', background: 'rgba(255,255,255,0.8)', fontSize: '1rem', boxSizing: 'border-box' }}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div style={{ flex: '1 1 200px' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, color: 'var(--text-secondary)' }}>End Date</label>
              <input
                type="date"
                style={{ width: '100%', padding: '0.8rem', borderRadius: '10px', border: '1px solid var(--card-border)', background: 'rgba(255,255,255,0.8)', fontSize: '1rem', boxSizing: 'border-box' }}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, color: 'var(--text-secondary)' }}>Select Participants</label>
            <div style={{ maxHeight: '200px', overflowY: 'auto', border: '1px solid var(--card-border)', borderRadius: '10px', padding: '0.5rem', background: 'rgba(255,255,255,0.5)' }}>
              {users.map((u) => (
                <label key={u.id} style={{ display: 'flex', alignItems: 'center', padding: '0.8rem 0.5rem', cursor: 'pointer', borderBottom: '1px solid var(--card-border)' }}>
                  <input type="checkbox" style={{ marginRight: '1rem', width: '1.2rem', height: '1.2rem' }} onChange={() => toggleUser(u.id)} />
                  <span style={{ fontWeight: 500 }}>{u.name || u.email}</span>
                </label>
              ))}
            </div>
          </div>

          <button className="btn-primary" style={{ marginTop: '1rem' }} onClick={handleAdd}>Save Chitty</button>
        </div>
      </div>
    </div>
  );
}