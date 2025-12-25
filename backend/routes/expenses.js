const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Expense = require('../models/Expense');
const mongoose = require('mongoose');

router.get('/', auth, async (req, res) => {
  try {
    const expenses = await Expense.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(expenses);
  } catch (err) {
    res.status(500).send('Server error');
  }
});

router.post('/', auth, async (req, res) => {
  const { category, amount, comments } = req.body;
  try {
    const newExpense = new Expense({
      user: req.user.id,
      category,
      amount,
      comments
    });
    const expense = await newExpense.save();
    res.json(expense);
  } catch (err) {
    res.status(500).send('Server error');
  }
});

router.put('/:id', auth, async (req, res) => {
  const { category, amount, comments } = req.body;
  try {
    let expense = await Expense.findById(req.params.id);
    if (!expense) return res.status(404).json({ msg: 'Expense not found' });
    if (expense.user.toString() !== req.user.id) return res.status(401).json({ msg: 'Not authorized' });

    expense = await Expense.findByIdAndUpdate(req.params.id, { category, amount, comments, updatedAt: Date.now() }, { new: true });
    res.json(expense);
  } catch (err) {
    res.status(500).send('Server error');
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    let expense = await Expense.findById(req.params.id);
    if (!expense) return res.status(404).json({ msg: 'Expense not found' });
    if (expense.user.toString() !== req.user.id) return res.status(401).json({ msg: 'Not authorized' });

    await expense.deleteOne();
    res.json({ msg: 'Expense removed' });
  } catch (err) {
    res.status(500).send('Server error');
  }
});

router.get('/categories', auth, async (req, res) => {
  try {
    const categories = await Expense.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(req.user.id) } },  // <-- This converts string to ObjectId
      { $group: { _id: '$category', total: { $sum: '$amount' } } },
      { $sort: { total: -1 } }  // Optional: highest first
    ]);
    res.json(categories);
  } catch (err) {
    console.error('Category aggregation error:', err);
    res.status(500).json({ msg: 'Server error' });
  }
});
module.exports = router;