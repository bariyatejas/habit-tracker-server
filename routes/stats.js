const express = require('express');
const router = express.Router();
const Habit = require('../models/Habit');
const User = require('../models/User');

router.get('/leaderboard', async (req, res) => {
  try {
    const leaderboard = await Habit.aggregate([
      { $unwind: "$completedDates" },
      { $group: { 
          _id: "$userId", 
          totalHabits: { $sum: 1 }, 
          totalMinutes: { $sum: "$duration" }, 
          uniqueDays: { $addToSet: "$completedDates" } 
      }},
      { $project: { 
          totalHabits: 1, 
          totalMinutes: 1, 
          daysCount: { $size: "$uniqueDays" }, 
          score: { $add: [{ $multiply: ["$totalHabits", 10] }, "$totalMinutes", { $multiply: [{ $size: "$uniqueDays" }, 50] }] }
      }},
      { $sort: { score: -1 } },
      { $limit: 20 }
    ]);

    const results = await Promise.all(leaderboard.map(async (entry) => {
        const user = await User.findById(entry._id);
        if (!user) return null;
        return { 
          username: user.username, 
          score: Math.round(entry.score),
          details: { habits: entry.totalHabits, hours: Math.round(entry.totalMinutes / 60), days: entry.daysCount }
        };
    }));
    res.json(results.filter(r => r !== null));
  } catch (err) { res.status(500).json({ error: "Server error" }); }
});

module.exports = router;