// File: manifesta-backend/models/Manifestation.js

const mongoose = require('mongoose');

const manifestationSchema = new mongoose.Schema(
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
    color: {
      type: String,
      default: '#F9E6EC',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Manifestation', manifestationSchema);