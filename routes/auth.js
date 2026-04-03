const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Register
router.post('/register', async (req, res) => {
  const { username, password } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);
  try {
    const user = new User({ username, password: hashedPassword });
    console.log(`{ username : ${user}\n  Password : ${password} }`)
    await user.save();
    res.json({ message: 'User created' });
  } catch (err) { res.status(400).json(err);
    console.log("Error on 16th line register ")
   }
});

// Login
router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username });
  if (!user) return res.status(400).json({ error: 'User not found' });

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) return res.status(400).json({ error: 'Invalid credentials' });

  const token = jwt.sign({ id: user._id, username: user.username }, process.env.JWT_SECRET);
  res.json({ 
    token, 
    username: user.username, 
    createdAt: user.createdAt, 
    isPublic: user.isPublic,
    role: user.role
  });
});

module.exports = router;