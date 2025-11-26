import React, { useEffect, useState } from 'react';

const API = 'http://localhost:4000';

export default function App() {
  const [txs, setTxs] = useState([]);
  const [form, setForm] = useState({
    description: '',
    amount: '',
    type: 'expense'
  });
  const [summary, setSummary] = useState({
    income: 0,
    expense: 0,
    balance: 0
  });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    await Promise.all([fetchTransactions(), fetchSummary()]);
  }

  async function fetchTransactions() {
    const res = await fetch(`${API}/transactions`);
    const data = await res.json();
    setTxs(data);
  }

  async function fetchSummary() {
    const res = await fetch(`${API}/summary`);
    const data = await res.json();
    setSummary(data);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const amountNumber = parseFloat(form.amount);

    if (isNaN(amountNumber)) {
      alert('Please enter a valid amount');
      return;
    }

    const payload = {
      description: form.description,
      amount: amountNumber,
      type: form.type
    };

    await fetch(`${API}/transactions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    setForm({ description: '', amount: '', type: 'expense' });
    await loadData();
  }

  async function handleDelete(id) {
    await fetch(`${API}/transactions/${id}`, { method: 'DELETE' });
    await loadData();
  }

  return (
    <div className="container">
      <h1>Personal Finance Tracker</h1>

      <div className="summary">
        <div className="card income">
          <h3>Income</h3>
          <p>₹{summary.income.toFixed(2)}</p>
        </div>
        <div className="card expense">
          <h3>Expense</h3>
          <p>₹{summary.expense.toFixed(2)}</p>
        </div>
        <div className="card balance">
          <h3>Balance</h3>
          <p>₹{summary.balance.toFixed(2)}</p>
        </div>
      </div>

      <form className="form" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Description"
          value={form.description}
          onChange={e => setForm({ ...form, description: e.target.value })}
          required
        />
        <input
          type="number"
          placeholder="Amount"
          value={form.amount}
          onChange={e => setForm({ ...form, amount: e.target.value })}
          required
          step="0.01"
        />
        <select
          value={form.type}
          onChange={e => setForm({ ...form, type: e.target.value })}
        >
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </select>
        <button type="submit">Add</button>
      </form>

      <h2>Transactions</h2>
      <ul className="list">
        {txs.length === 0 && <li>No transactions yet.</li>}
        {txs.map(t => (
          <li key={t.id} className={t.type}>
            <div>
              <strong>{t.description}</strong> — {t.type} — ₹{t.amount.toFixed(2)}
              <div className="date">
                {new Date(t.created_at).toLocaleString()}
              </div>
            </div>
            <button onClick={() => handleDelete(t.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
