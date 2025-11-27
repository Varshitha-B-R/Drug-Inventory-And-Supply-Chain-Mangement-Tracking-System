const mongoose = require('mongoose');

const drugRequestSchema = new mongoose.Schema({
  drug: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "Drug", 
    required: true 
  },
  requestedBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User", 
    required: true 
  },
  quantity: { 
    type: Number, 
    required: true,
    min: 1
  },
  status: { 
    type: String, 
    enum: ["pending", "approved", "rejected", "fulfilled"],
    default: "pending"
  },
  priority: {
    type: String,
    enum: ["low", "medium", "high", "critical"],
    default: "medium"
  },
  notes: {
    type: String,
    default: ""
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },
  approvedAt: {
    type: Date
  }
}, { timestamps: true });

module.exports = mongoose.model('DrugRequest', drugRequestSchema);

