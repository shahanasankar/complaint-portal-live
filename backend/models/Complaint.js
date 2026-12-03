const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['Sanitation', 'Roads', 'Water Supply', 'Electricity', 'Public Safety', 'Other'],
      default: 'Other',
    },
    priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
    status: {
      type: String,
      enum: ['Pending', 'In Progress', 'Resolved', 'Rejected'],
      default: 'Pending',
    },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    agent: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

// Indexes on frequently queried fields
complaintSchema.index({ status: 1 });
complaintSchema.index({ user: 1, createdAt: -1 });
complaintSchema.index({ agent: 1, createdAt: -1 });

module.exports = mongoose.model('Complaint', complaintSchema);
