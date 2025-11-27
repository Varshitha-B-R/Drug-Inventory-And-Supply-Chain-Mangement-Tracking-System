const mongoose = require('mongoose');

const drugSchema = new mongoose.Schema({
  name: { type: String, required: true },
  batchNumber: { type: String, required: true },
  expiryDate: { type: Date, required: true },
  quantity: { type: Number, required: true },
  minStockLevel: { type: Number, default: 10 },   // ⚡ Alert threshold
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
}, { timestamps: true });


module.exports = mongoose.model('Drug', drugSchema);