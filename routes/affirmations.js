// File: manifesta-backend/routes/affirmations.js

const express = require('express');
const jwt = require('jsonwebtoken');
const FavoriteAffirmation = require('../models/FavoriteAffirmation');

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

// GET /api/affirmations/favorites - is user ki favorite affirmations ke ids
router.get('/favorites', auth, async (req, res) => {
  try {
    const favorites = await FavoriteAffirmation.find({ user: req.userId });
    res.json(favorites.map((f) => f.affirmationId));
  } catch (err) {
    console.log('Get favorites error:', err.message);
    res.status(500).json({ message: 'Server error loading favorites' });
  }
});

// POST /api/affirmations/favorites - favorite karo
router.post('/favorites', auth, async (req, res) => {
  try {
    const { affirmationId } = req.body;

    if (!affirmationId || !String(affirmationId).trim()) {
      return res.status(400).json({ message: 'affirmationId is required' });
    }

    const id = String(affirmationId).trim();

    const existing = await FavoriteAffirmation.findOne({
      user: req.userId,
      affirmationId: id,
    });

    if (!existing) {
      await FavoriteAffirmation.create({
        user: req.userId,
        affirmationId: id,
      });
    }

    res.status(201).json({ affirmationId: id });
  } catch (err) {
    console.log('Add favorite error:', err.message);
    res.status(500).json({ message: 'Server error saving favorite' });
  }
});

// DELETE /api/affirmations/favorites/:affirmationId - favorite hatao
router.delete('/favorites/:affirmationId', auth, async (req, res) => {
  try {
    await FavoriteAffirmation.findOneAndDelete({
      user: req.userId,
      affirmationId: req.params.affirmationId,
    });

    res.json({ message: 'Favorite removed' });
  } catch (err) {
    console.log('Remove favorite error:', err.message);
    res.status(500).json({ message: 'Server error removing favorite' });
  }
});

module.exports = router;