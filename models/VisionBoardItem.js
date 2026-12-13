// File: manifesta-backend/models/VisionBoardItem.js

const mongoose = require('mongoose');

const visionBoardItemSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    // Photo optional hai. Photo na ho to sirf caption dikhega.
    image: {
      type: String,
      required: false,
      default: null,
      trim: true,
    },
    caption: {
      type: String,
      required: false,
      default: null,
      trim: true,
    },
    rotation: {
      type: Number,
      default: 0,
    },
    height: {
      type: Number,
      default: 200,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('VisionBoardItem', visionBoardItemSchema);