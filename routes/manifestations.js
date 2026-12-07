// File: manifesta-backend/routes/manifestations.js

const express = require('express');
const jwt = require('jsonwebtoken');
const Manifestation = require('../models/Manifestation');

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

// GET /api/manifestations - is user ki saari manifestations
router.get('/', auth, async (req, res) => {
  try {
    const items = await Manifestation.find({ user: req.userId }).sort({
      createdAt: -1,
    });
    res.json(items);
  } catch (err) {
    console.log('Get manifestations error:', err.message);
    res.status(500).json({ message: 'Server error loading manifestations' });
  }
});

// POST /api/manifestations - nayi manifestation
router.post('/', auth, async (req, res) => {
  try {
    const { text, color } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ message: 'Text is required' });
    }

    const item = await Manifestation.create({
      user: req.userId,
      text: text.trim(),
      color: color || undefined,
    });

    res.status(201).json(item);
  } catch (err) {
    console.log('Create manifestation error:', err.message);
    res.status(500).json({ message: 'Server error creating manifestation' });
  }
});

// PUT /api/manifestations/:id - edit
router.put('/:id', auth, async (req, res) => {
  try {
    const { text, color } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ message: 'Text is required' });
    }

    const update = { text: text.trim() };
    if (color) {
      update.color = color;
    }

    const item = await Manifestation.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      update,
      { new: true }
    );

    if (!item) {
      return res.status(404).json({ message: 'Manifestation not found' });
    }

    res.json(item);
  } catch (err) {
    console.log('Update manifestation error:', err.message);
    res.status(500).json({ message: 'Server error updating manifestation' });
  }
});

// DELETE /api/manifestations/:id - hatao
router.delete('/:id', auth, async (req, res) => {
  try {
    const item = await Manifestation.findOneAndDelete({
      _id: req.params.id,
      user: req.userId,
    });

    if (!item) {
      return res.status(404).json({ message: 'Manifestation not found' });
    }

    res.json({ message: 'Manifestation deleted' });
  } catch (err) {
    console.log('Delete manifestation error:', err.message);
    res.status(500).json({ message: 'Server error deleting manifestation' });
  }
});

module.exports = router;