const express = require('express');
const router = express.Router();
const Habit = require('../models/Habit');
const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
  const token = req.headers['authorization'];
  if (!token) return res.status(403).send("Token required");
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) { return res.status(401).send("Invalid Token"); }
};

router.use(verifyToken);

router.get('/', async (req, res) => {
  const habits = await Habit.find({ userId: req.user.id });
  res.json(habits);
});

router.post('/', async (req, res) => {
  const newHabit = new Habit({ ...req.body, userId: req.user.id });
  await newHabit.save();
  res.json(newHabit);
});

router.put('/:id/toggle', async (req, res) => {
  const { date } = req.body;
  const habit = await Habit.findById(req.params.id);
  if (habit.completedDates.includes(date)) {
    habit.completedDates = habit.completedDates.filter(d => d !== date);
  } else {
    habit.completedDates.push(date);
  }
  await habit.save();
  res.json(habit);
});

router.delete('/:id', async (req, res) => {
  await Habit.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

module.exports = router;