// File: manifesta-backend/models/FavoriteAffirmation.js

const mongoose = require('mongoose');

const favoriteAffirmationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    affirmationId: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { timestamps: true }
);

// Ek user ek affirmation ko sirf ek baar favorite kar sake
favoriteAffirmationSchema.index({ user: 1, affirmationId: 1 }, { unique: true });

module.exports = mongoose.model('FavoriteAffirmation', favoriteAffirmationSchema);