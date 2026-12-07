// File: manifesta-backend/routes/notes.js

const express = require('express');
const jwt = require('jsonwebtoken');
const Note = require('../models/Note');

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

// GET /api/notes - is user ke saare notes (naye pehle)
router.get('/', auth, async (req, res) => {
  try {
    const notes = await Note.find({ user: req.userId }).sort({ createdAt: -1 });
    res.json(notes);
  } catch (err) {
    console.log('Get notes error:', err.message);
    res.status(500).json({ message: 'Server error loading notes' });
  }
});

// POST /api/notes - naya note save
router.post('/', auth, async (req, res) => {
  try {
    const { title, description, content } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'Title is required' });
    }

    if (!content || !content.trim()) {
      return res.status(400).json({ message: 'Please write something first' });
    }

    const note = await Note.create({
      user: req.userId,
      title: title.trim(),
      description: description ? description.trim() : '',
      content: content.trim(),
    });

    res.status(201).json(note);
  } catch (err) {
    console.log('Create note error:', err.message);
    res.status(500).json({ message: 'Server error saving note' });
  }
});

// DELETE /api/notes/:id - hatao
router.delete('/:id', auth, async (req, res) => {
  try {
    const note = await Note.findOneAndDelete({
      _id: req.params.id,
      user: req.userId,
    });

    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    res.json({ message: 'Note deleted' });
  } catch (err) {
    console.log('Delete note error:', err.message);
    res.status(500).json({ message: 'Server error deleting note' });
  }
});

module.exports = router;