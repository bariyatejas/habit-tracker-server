const mongoose = require('mongoose');

const HabitSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  duration: { type: Number, default: 20 },
  completedDates: [{ type: String }]
});

module.exports = mongoose.model('Habit', HabitSchema);