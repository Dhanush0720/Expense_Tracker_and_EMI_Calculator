// server.js — FinTrack Backend (Node.js + Express + MongoDB)
// Run: npm install && node server.js

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('.'));   // Serve index.html from same folder

/* ── MongoDB Connection ── */
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/fintrack';

mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('✅ MongoDB connected at', MONGO_URI))
  .catch(err => console.error('❌ MongoDB error:', err.message));

/* ── Schemas ── */
const expenseSchema = new mongoose.Schema({
  id:     { type: Number, default: Date.now },
  desc:   { type: String, required: true },
  amount: { type: Number, required: true },
  cat:    { type: String, enum: ['Food','Transport','Shopping','Health','Utility','EMI','Other'], default: 'Other' },
  date:   { type: String, required: true },
  mode:   { type: String, default: 'Cash' },
  type:   { type: String, enum: ['expense','income'], default: 'expense' },
  note:   { type: String, default: '' },
}, { timestamps: true });

const emiSchema = new mongoose.Schema({
  id:        { type: Number, default: Date.now },
  name:      { type: String, required: true },
  principal: { type: Number, required: true },
  rate:      { type: Number, required: true },
  tenure:    { type: Number, required: true },
  emi:       { type: Number, required: true },
  total:     { type: Number, required: true },
  start:     { type: String, default: '' },
}, { timestamps: true });

const Expense = mongoose.model('Expense', expenseSchema);
const EMI     = mongoose.model('EMI', emiSchema);

/* ─────────────────────────────────────
   EXPENSE ROUTES
───────────────────────────────────── */

// Health check
app.get('/api/health', (req, res) => {
  const state = mongoose.connection.readyState; // 1 = connected
  res.json({ ok: state === 1, db: state === 1 ? 'connected' : 'disconnected' });
});

// GET all expenses (with optional filters)
app.get('/api/expenses', async (req, res) => {
  try {
    const { cat, month, type, search } = req.query;
    const query = {};
    if (cat)    query.cat  = cat;
    if (type)   query.type = type;
    if (month)  query.date = { $regex: `^${month}` };
    if (search) query.desc = { $regex: search, $options: 'i' };

    const data = await Expense.find(query).sort({ date: -1, createdAt: -1 });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create expense
app.post('/api/expenses', async (req, res) => {
  try {
    const exp = new Expense(req.body);
    await exp.save();
    res.status(201).json(exp);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE expense by id (numeric id field)
app.delete('/api/expenses/:id', async (req, res) => {
  try {
    await Expense.deleteOne({ id: Number(req.params.id) });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET summary stats for dashboard
app.get('/api/expenses/summary', async (req, res) => {
  try {
    const now    = new Date();
    const month  = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}`;

    const [thisMonth, byCategory] = await Promise.all([
      Expense.find({ date: { $regex: `^${month}` } }),
      Expense.aggregate([
        { $match: { date: { $regex: `^${month}` }, type: 'expense' } },
        { $group: { _id: '$cat', total: { $sum: '$amount' } } },
        { $sort: { total: -1 } }
      ])
    ]);

    const income  = thisMonth.filter(e => e.type === 'income').reduce((s,e)  => s+e.amount, 0);
    const expense = thisMonth.filter(e => e.type === 'expense').reduce((s,e) => s+e.amount, 0);

    res.json({ income, expense, byCategory, month });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ─────────────────────────────────────
   EMI ROUTES
───────────────────────────────────── */

// GET all EMIs
app.get('/api/emis', async (req, res) => {
  try {
    const data = await EMI.find().sort({ createdAt: -1 });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create EMI
app.post('/api/emis', async (req, res) => {
  try {
    const emi = new EMI(req.body);
    await emi.save();
    res.status(201).json(emi);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE EMI
app.delete('/api/emis/:id', async (req, res) => {
  try {
    await EMI.deleteOne({ id: Number(req.params.id) });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── Start Server ── */
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n🚀 FinTrack server running at http://localhost:${PORT}`);
  console.log(`📂 Open http://localhost:${PORT}/index.html in your browser\n`);
});
