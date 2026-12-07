// File: manifesta-backend/routes/gratitude.js

const express = require('express');
const jwt = require('jsonwebtoken');
const GratitudeEntry = require('../models/GratitudeEntry');

const router = express.Router();

// Auth middleware: Bearer token verify karke req.userId set karta hai
function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ message: 'No token, access denied' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

// GET /api/gratitude - is user ki saari entries (naye pehle)
router.get('/', auth, async (req, res) => {
  try {
    const entries = await GratitudeEntry.find({ user: req.userId }).sort({
      createdAt: -1,
    });
    res.json(entries);
  } catch (err) {
    console.log('Get gratitude error:', err.message);
    res.status(500).json({ message: 'Server error loading gratitude entries' });
  }
});

// POST /api/gratitude - nayi entry (keepForever user khud decide karta hai)
router.post('/', auth, async (req, res) => {
  try {
    const { text, keepForever } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ message: 'Please write what you are grateful for' });
    }

    const entry = await GratitudeEntry.create({
      user: req.userId,
      text: text.trim(),
      keepForever: keepForever === true,
    });

    res.status(201).json(entry);
  } catch (err) {
    console.log('Create gratitude error:', err.message);
    res.status(500).json({ message: 'Server error saving gratitude entry' });
  }
});

// DELETE /api/gratitude/:id - hatao
router.delete('/:id', auth, async (req, res) => {
  try {
    const entry = await GratitudeEntry.findOneAndDelete({
      _id: req.params.id,
      user: req.userId,
    });

    if (!entry) {
      return res.status(404).json({ message: 'Entry not found' });
    }

    res.json({ message: 'Entry deleted' });
  } catch (err) {
    console.log('Delete gratitude error:', err.message);
    res.status(500).json({ message: 'Server error deleting gratitude entry' });
  }
});

module.exports = router;