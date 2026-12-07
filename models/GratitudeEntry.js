// File: manifesta-backend/models/GratitudeEntry.js

const mongoose = require('mongoose');

const gratitudeEntrySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    text: {
      type: String,
      required: true,
      trim: true,
    },
    keepForever: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('GratitudeEntry', gratitudeEntrySchema);