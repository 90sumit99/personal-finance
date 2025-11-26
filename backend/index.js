const express = require('express');
const cors = require('cors');
const { readTransactions, writeTransactions } = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

// Get all transactions
app.get('/transactions', (req, res) => {
  const txs = readTransactions();
  // latest first
  txs.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  res.json(txs);
});

// Add a transaction
app.post('/transactions', (req, res) => {
  const { description, amount, type } = req.body;

  if (!description || typeof amount !== 'number' || !['income', 'expense'].includes(type)) {
    return res.status(400).json({ error: 'Invalid payload' });
  }

  const txs = readTransactions();
  const newTx = {
    id: txs.length ? txs[txs.length - 1].id + 1 : 1,
    description,
    amount,
    type,
    created_at: new Date().toISOString()
  };

  txs.push(newTx);
  writeTransactions(txs);

  res.status(201).json(newTx);
});

// Delete a transaction
app.delete('/transactions/:id', (req, res) => {
  const id = Number(req.params.id);
  let txs = readTransactions();
  const before = txs.length;
  txs = txs.filter(t => t.id !== id);
  writeTransactions(txs);

  const removed = before !== txs.length;
  res.json({ success: removed });
});

// Summary: total income, expense, balance
app.get('/summary', (req, res) => {
  const txs = readTransactions();
  let income = 0;
  let expense = 0;

  txs.forEach(t => {
    if (t.type === 'income') income += t.amount;
    if (t.type === 'expense') expense += t.amount;
  });

  res.json({
    income,
    expense,
    balance: income - expense
  });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
});
