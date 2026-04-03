const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Habit = require('../models/Habit');
const SystemMessage = require('../models/SystemMessage');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

// Middleware: Verify Admin
const verifyAdmin = async (req, res, next) => {
  const token = req.headers['authorization'];
  if (!token) return res.status(403).send("Token required");
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user || user.role !== 'admin') return res.status(403).send("Access Denied");
    req.user = decoded;
    next();
  } catch (err) { return res.status(401).send("Invalid Token"); }
};

router.use(verifyAdmin);

// 1. GET ALL USERS
router.get('/users', async (req, res) => {
  try {
    const users = await User.find({ role: { $ne: 'admin' } }).select('-password').sort({ createdAt: -1 });
    const usersWithStats = await Promise.all(users.map(async (u) => {
        const count = await Habit.countDocuments({ userId: u._id });
        return { ...u.toObject(), habitCount: count };
    }));
    res.json(usersWithStats);
  } catch (err) { res.status(500).json({ error: "Server Error" }); }
});

// 2. INSPECT USER HABITS
router.get('/users/:id/inspect', async (req, res) => {
  try {
    const habits = await Habit.find({ userId: req.params.id });
    res.json(habits);
  } catch (err) { res.status(500).json({ error: "Could not fetch data" }); }
});

// 3. UPDATE USER DETAILS (Username, Join Date, Role, Privacy)
router.put('/users/:id', async (req, res) => {
  try {
    const { username, createdAt, role, isPublic, password } = req.body;
    const updates = { username, createdAt, role, isPublic };
    
    // Only hash/update password if provided
    if (password && password.trim() !== "") {
      updates.password = await bcrypt.hash(password, 10);
    }

    const updatedUser = await User.findByIdAndUpdate(req.params.id, updates, { new: true }).select('-password');
    res.json(updatedUser);
  } catch (err) { 
    if (err.code === 11000) return res.status(400).json({ error: "Username taken" });
    res.status(500).json({ error: "Update failed" }); 
  }
});

// 4. UPDATE SPECIFIC HABIT
router.put('/habits/:id', async (req, res) => {
  try {
    const { name, duration, completedDates } = req.body;
    const updatedHabit = await Habit.findByIdAndUpdate(
      req.params.id, 
      { name, duration, completedDates }, 
      { new: true }
    );
    res.json(updatedHabit);
  } catch (err) { res.status(500).json({ error: "Habit update failed" }); }
});

// 5. BROADCAST
router.post('/broadcast', async (req, res) => {
  try {
    await SystemMessage.updateMany({}, { active: false });
    const msg = new SystemMessage({ ...req.body, createdBy: req.user.id });
    await msg.save();
    res.json(msg);
  } catch (err) { res.status(500).json({ error: "Broadcast failed" }); }
});

// 6. DELETE USER
router.delete('/users/:id', async (req, res) => {
  try {
    await Habit.deleteMany({ userId: req.params.id });
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "User deleted" });
  } catch (err) { res.status(500).json({ error: "Could not delete" }); }
});

module.exports = router;