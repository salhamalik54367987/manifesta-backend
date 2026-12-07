// File: manifesta-backend/routes/visionboard.js

const express = require('express');
const jwt = require('jsonwebtoken');
const VisionBoardItem = require('../models/VisionBoardItem');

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

// Demo photos (pehli baar board khali ho to ye add hoti hain)
const DEMO_ITEMS = [
  {
    image: 'https://picsum.photos/id/10/400/600',
    caption: 'Peaceful mornings',
    rotation: -3,
    height: 260,
  },
  {
    image: 'https://picsum.photos/id/15/400/500',
    caption: null,
    rotation: 2,
    height: 200,
  },
  {
    image: 'https://picsum.photos/id/28/400/600',
    caption: 'Adventure is calling',
    rotation: -2,
    height: 280,
  },
  {
    image: 'https://picsum.photos/id/29/400/500',
    caption: null,
    rotation: 3,
    height: 220,
  },
  {
    image: 'https://picsum.photos/id/42/400/600',
    caption: 'Cozy and calm',
    rotation: -1.5,
    height: 250,
  },
  {
    image: 'https://picsum.photos/id/57/400/500',
    caption: null,
    rotation: 2.5,
    height: 210,
  },
];

function randomRotation() {
  // -3 se 3 ke beech, ek decimal tak
  return Math.round((Math.random() * 6 - 3) * 10) / 10;
}

function randomHeight() {
  // 200 se 280 ke beech
  return 200 + Math.floor(Math.random() * 81);
}

// GET /api/visionboard - is user ki saari photos
router.get('/', auth, async (req, res) => {
  try {
    let items = await VisionBoardItem.find({ user: req.userId }).sort({
      createdAt: -1,
    });

    if (items.length === 0) {
      const docs = DEMO_ITEMS.map((d) => ({ ...d, user: req.userId }));
      await VisionBoardItem.insertMany(docs);
      items = await VisionBoardItem.find({ user: req.userId }).sort({
        createdAt: -1,
      });
    }

    res.json(items);
  } catch (err) {
    console.log('Get vision board error:', err.message);
    res.status(500).json({ message: 'Server error loading vision board' });
  }
});

// POST /api/visionboard - nayi photo
router.post('/', auth, async (req, res) => {
  try {
    const { image, caption, rotation, height } = req.body;

    if (!image || !image.trim()) {
      return res.status(400).json({ message: 'Image URL is required' });
    }

    const cleanCaption = caption && caption.trim() ? caption.trim() : null;

    const item = await VisionBoardItem.create({
      user: req.userId,
      image: image.trim(),
      caption: cleanCaption,
      rotation: typeof rotation === 'number' ? rotation : randomRotation(),
      height: typeof height === 'number' ? height : randomHeight(),
    });

    res.status(201).json(item);
  } catch (err) {
    console.log('Create vision board item error:', err.message);
    res.status(500).json({ message: 'Server error adding photo' });
  }
});

// PUT /api/visionboard/:id - edit (caption, image, rotation, height)
router.put('/:id', auth, async (req, res) => {
  try {
    const { image, caption, rotation, height } = req.body;
    const update = {};

    if (image && image.trim()) {
      update.image = image.trim();
    }

    if (caption !== undefined) {
      update.caption = caption && caption.trim() ? caption.trim() : null;
    }

    if (typeof rotation === 'number') {
      update.rotation = rotation;
    }

    if (typeof height === 'number') {
      update.height = height;
    }

    const item = await VisionBoardItem.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      update,
      { new: true }
    );

    if (!item) {
      return res.status(404).json({ message: 'Photo not found' });
    }

    res.json(item);
  } catch (err) {
    console.log('Update vision board item error:', err.message);
    res.status(500).json({ message: 'Server error updating photo' });
  }
});

// DELETE /api/visionboard/:id - hatao
router.delete('/:id', auth, async (req, res) => {
  try {
    const item = await VisionBoardItem.findOneAndDelete({
      _id: req.params.id,
      user: req.userId,
    });

    if (!item) {
      return res.status(404).json({ message: 'Photo not found' });
    }

    res.json({ message: 'Photo deleted' });
  } catch (err) {
    console.log('Delete vision board item error:', err.message);
    res.status(500).json({ message: 'Server error deleting photo' });
  }
});

module.exports = router;