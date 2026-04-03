const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Habit = require('../models/Habit');
const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
  const token = req.headers['authorization'];
  if (!token) return res.status(403).send("Token required");
  try { req.user = jwt.verify(token, process.env.JWT_SECRET); next(); } 
  catch (err) { return res.status(401).send("Invalid Token"); }
};

router.use(verifyToken);

router.put('/visibility', async (req, res) => {
  const user = await User.findById(req.user.id);
  user.isPublic = !user.isPublic;
  await user.save();
  res.json({ isPublic: user.isPublic });
});

router.get('/:username/habits', async (req, res) => {
  try {
    const targetUser = await User.findOne({ username: req.params.username });
    if (!targetUser) return res.status(404).json({ error: "User not found" });
    if (!targetUser.isPublic && targetUser._id.toString() !== req.user.id) {
      return res.status(403).json({ error: "This account is private." });
    }
    const habits = await Habit.find({ userId: targetUser._id });
    res.json({ habits });
  } catch (err) { res.status(500).json({ error: "Server error" }); }
});

module.exports = router;