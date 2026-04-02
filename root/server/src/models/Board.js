const mongoose = require('mongoose');

const boardSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    status: {
      type: String,
      enum: ['todo', 'in-progress', 'done'],
      required: true,
    },
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
    },
    order: {
      type: Number,
      required: true,
      default: 0,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

boardSchema.index({ projectId: 1, order: 1 });
boardSchema.index({ projectId: 1, status: 1 }, { unique: true });

module.exports = mongoose.model('Board', boardSchema);
