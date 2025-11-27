const express = require("express");
const router = express.Router();
const Drug = require("../models/Drug");
const DrugRequest = require("../models/DrugRequest");
const User = require("../models/user");
const protect = require("../middleware/authmiddleware");

// Add drug (Admin/Vendor)
router.post("/add", protect, async (req, res) => {
  try {
    console.log("=== Add Drug Endpoint Called ===");
    console.log("User:", req.user);
    console.log("User Role:", req.user.role);
    console.log("Request Body:", req.body);

    // Check if user is admin or vendor
    if (req.user.role !== "admin" && req.user.role !== "Vendor") {
      console.log("Access denied - User role is not admin or Vendor:", req.user.role);
      return res.status(403).json({ message: "Only admin and vendors can add drugs" });
    }

    const { name, batchNumber, expiryDate, quantity } = req.body;

    // Validate required fields
    if (!name || !batchNumber || !expiryDate || quantity === undefined) {
      console.log("Missing required fields:", { name, batchNumber, expiryDate, quantity });
      return res.status(400).json({ 
        message: "Missing required fields", 
        error: "Name, batchNumber, expiryDate, and quantity are required" 
      });
    }

    // Validate quantity
    if (quantity < 0) {
      console.log("Invalid quantity:", quantity);
      return res.status(400).json({ message: "Quantity must be 0 or greater" });
    }

    console.log("Creating drug with data:", {
      name,
      batchNumber,
      expiryDate,
      quantity,
      createdBy: req.user._id
    });

    const newDrug = await Drug.create({ 
      name, 
      batchNumber, 
      expiryDate, 
      quantity, 
      createdBy: req.user._id 
    });

    console.log("Drug created successfully:", newDrug._id);
    console.log("Drug details:", {
      id: newDrug._id,
      name: newDrug.name,
      batchNumber: newDrug.batchNumber,
      quantity: newDrug.quantity
    });

    // Populate createdBy for response
    await newDrug.populate('createdBy', 'name email role');

    res.status(201).json({
      message: "Drug added successfully",
      drug: newDrug
    });
  } catch (error) {
    console.error("Error adding drug:", error);
    console.error("Error stack:", error.stack);
    res.status(500).json({ 
      message: "Error adding drug", 
      error: error.message,
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Request drug (Hospital) - Creates a request that admin can approve
router.post("/request/:id", protect, async (req, res) => {
  try {
    console.log("=== Drug Request Endpoint Called ===");
    console.log("User:", req.user);
    console.log("Drug ID:", req.params.id);
    console.log("Request Body:", req.body);

    // Check if user is hospital
    if (req.user.role !== "Hospital") {
      console.log("Access denied - User role is not Hospital:", req.user.role);
      return res.status(403).json({ message: "Only hospitals can request drugs" });
    }

    const drug = await Drug.findById(req.params.id);
    if (!drug) {
      console.log("Drug not found with ID:", req.params.id);
      return res.status(404).json({ message: "Drug not found" });
    }
    console.log("Drug found:", drug.name);

    const { quantity, priority = "medium", notes = "" } = req.body;

    if (!quantity || quantity < 1) {
      console.log("Invalid quantity:", quantity);
      return res.status(400).json({ message: "Invalid quantity" });
    }

    console.log("Creating drug request with data:", {
      drug: req.params.id,
      requestedBy: req.user._id,
      quantity,
      priority,
      notes,
      status: "pending"
    });

    // Create drug request
    const drugRequest = await DrugRequest.create({
      drug: req.params.id,
      requestedBy: req.user._id,
      quantity,
      priority,
      notes,
      status: "pending"
    });

    console.log("Drug request created successfully:", drugRequest._id);

    // Populate drug and requestedBy details
    await drugRequest.populate('drug');
    await drugRequest.populate('requestedBy', 'name email');

    console.log("Drug request populated:", {
      drug: drugRequest.drug?.name,
      requestedBy: drugRequest.requestedBy?.name || drugRequest.requestedBy?.email
    });

    res.status(201).json({ 
      message: "Drug request submitted successfully", 
      request: drugRequest 
    });
  } catch (error) {
    console.error("Error creating drug request:", error);
    console.error("Error stack:", error.stack);
    res.status(500).json({ 
      message: "Request error", 
      error: error.message,
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Purchase drug (Hospital) - Legacy endpoint, now creates a request
router.post("/purchase/:id", protect, async (req, res) => {
  try {
    console.log("=== Purchase Drug Endpoint Called (Legacy) ===");
    console.log("User:", req.user);
    console.log("Drug ID:", req.params.id);
    console.log("Request Body:", req.body);

    // Check if user is hospital
    if (req.user.role !== "Hospital") {
      console.log("Access denied - User role is not Hospital:", req.user.role);
      return res.status(403).json({ message: "Only hospitals can request drugs" });
    }

    const drug = await Drug.findById(req.params.id);
    if (!drug) {
      console.log("Drug not found with ID:", req.params.id);
      return res.status(404).json({ message: "Drug not found" });
    }

    const { quantity, priority = "medium", notes = "" } = req.body;

    if (!quantity || quantity < 1) {
      console.log("Invalid quantity:", quantity);
      return res.status(400).json({ message: "Invalid quantity" });
    }

    console.log("Creating drug request via purchase endpoint");

    // Create drug request
    const drugRequest = await DrugRequest.create({
      drug: req.params.id,
      requestedBy: req.user._id,
      quantity,
      priority,
      notes,
      status: "pending"
    });

    console.log("Drug request created successfully:", drugRequest._id);

    // Populate drug and requestedBy details
    await drugRequest.populate('drug');
    await drugRequest.populate('requestedBy', 'name email');

    res.status(201).json({ 
      message: "Drug request submitted successfully", 
      request: drugRequest 
    });
  } catch (error) {
    console.error("Error in purchase endpoint:", error);
    console.error("Error stack:", error.stack);
    res.status(500).json({ 
      message: "Request error", 
      error: error.message,
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// View all drugs (with createdBy user info)
router.get("/", protect, async (req, res) => {
  try {
    console.log("=== Getting All Drugs ===");
    console.log("User:", req.user.email || req.user.name);
    console.log("User Role:", req.user.role);

    const drugs = await Drug.find().populate('createdBy', 'name email role').sort({ createdAt: -1 });
    
    console.log(`Found ${drugs.length} drugs in database`);
    
    if (drugs.length > 0) {
      console.log("Sample drugs:", drugs.slice(0, 3).map(d => ({
        id: d._id,
        name: d.name,
        batchNumber: d.batchNumber,
        quantity: d.quantity,
        createdBy: d.createdBy?.name || d.createdBy?.email || 'Unknown'
      })));
    }

    res.json(drugs);
  } catch (error) {
    console.error("Error fetching drugs:", error);
    res.status(500).json({ 
      message: "Error fetching drugs", 
      error: error.message,
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Get drugs added by vendors (Admin only)
router.get("/vendor-drugs", protect, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Only admin can view vendor drugs" });
    }

    // Find all drugs created by vendors
    const vendors = await User.find({ role: "Vendor" });
    const vendorIds = vendors.map(v => v._id);

    const drugs = await Drug.find({ createdBy: { $in: vendorIds } })
      .populate('createdBy', 'name email role')
      .sort({ createdAt: -1 });

    res.json(drugs);
  } catch (error) {
    res.status(500).json({ message: "Error fetching vendor drugs", error: error.message });
  }
});
// Get stock alerts
router.get("/alerts", protect, async (req, res) => {
  try {
    const today = new Date();

    const lowStock = await Drug.find({ quantity: { $lte: 10 } });
    const expired = await Drug.find({ expiryDate: { $lte: today } });

    res.json({
      lowStock,
      expired
    });

  } catch (error) {
    res.status(500).json({ message: "Error fetching stock alerts", error: error.message });
  }
});

// Get all drug requests (Admin only)
router.get("/requests", protect, async (req, res) => {
  try {
    console.log("=== Getting Drug Requests ===");
    console.log("User role:", req.user.role);
    console.log("Status filter:", req.query.status);

    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Only admin can view drug requests" });
    }

    const { status } = req.query;
    const query = {};
    if (status) {
      query.status = status;
    }

    console.log("Query:", query);

    // First, check if collection exists and count total
    const totalCount = await DrugRequest.countDocuments({});
    console.log(`Total drug requests in database: ${totalCount}`);

    const requests = await DrugRequest.find(query)
      .populate('drug')
      .populate('requestedBy', 'name email')
      .populate('approvedBy', 'name email')
      .sort({ createdAt: -1 });

    console.log(`Found ${requests.length} drug requests matching query`);

    // Log first few requests for debugging
    if (requests.length > 0) {
      console.log("Sample requests:", requests.slice(0, 3).map(r => ({
        id: r._id,
        drug: r.drug?.name || r.drug,
        requestedBy: r.requestedBy?.name || r.requestedBy,
        quantity: r.quantity,
        status: r.status
      })));
    }

    res.json(requests);
  } catch (error) {
    console.error("Error fetching drug requests:", error);
    console.error("Error stack:", error.stack);
    res.status(500).json({ 
      message: "Error fetching drug requests", 
      error: error.message,
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Get drug requests by hospital (Hospital only)
router.get("/my-requests", protect, async (req, res) => {
  try {
    if (req.user.role !== "Hospital") {
      return res.status(403).json({ message: "Only hospitals can view their requests" });
    }

    const requests = await DrugRequest.find({ requestedBy: req.user._id })
      .populate('drug')
      .populate('approvedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: "Error fetching drug requests", error: error.message });
  }
});

// Update drug (Admin/Vendor - only the creator can update)
router.put("/:id", protect, async (req, res) => {
  try {
    console.log("=== Update Drug Endpoint Called ===");
    console.log("User:", req.user);
    console.log("Drug ID:", req.params.id);
    console.log("Request Body:", req.body);

    // Check if user is admin or vendor
    if (req.user.role !== "admin" && req.user.role !== "Vendor") {
      console.log("Access denied - User role is not admin or Vendor:", req.user.role);
      return res.status(403).json({ message: "Only admin and vendors can update drugs" });
    }

    const drug = await Drug.findById(req.params.id);
    if (!drug) {
      console.log("Drug not found with ID:", req.params.id);
      return res.status(404).json({ message: "Drug not found" });
    }

    // Check if user is the creator or admin
    if (req.user.role !== "admin" && drug.createdBy.toString() !== req.user._id.toString()) {
      console.log("Access denied - User is not the creator of this drug");
      return res.status(403).json({ message: "You can only update drugs you created" });
    }

    const { name, batchNumber, expiryDate, quantity } = req.body;

    // Validate quantity if provided
    if (quantity !== undefined && quantity < 0) {
      console.log("Invalid quantity:", quantity);
      return res.status(400).json({ message: "Quantity must be 0 or greater" });
    }

    // Update drug fields
    if (name !== undefined) drug.name = name;
    if (batchNumber !== undefined) drug.batchNumber = batchNumber;
    if (expiryDate !== undefined) drug.expiryDate = expiryDate;
    if (quantity !== undefined) drug.quantity = quantity;

    await drug.save();
    await drug.populate('createdBy', 'name email role');

    console.log("Drug updated successfully:", drug._id);

    res.json({
      message: "Drug updated successfully",
      drug: drug
    });
  } catch (error) {
    console.error("Error updating drug:", error);
    res.status(500).json({ 
      message: "Error updating drug", 
      error: error.message 
    });
  }
});

// Delete drug (Admin/Vendor - only the creator can delete)
router.delete("/:id", protect, async (req, res) => {
  try {
    console.log("=== Delete Drug Endpoint Called ===");
    console.log("User:", req.user);
    console.log("Drug ID:", req.params.id);

    // Check if user is admin or vendor
    if (req.user.role !== "admin" && req.user.role !== "Vendor") {
      console.log("Access denied - User role is not admin or Vendor:", req.user.role);
      return res.status(403).json({ message: "Only admin and vendors can delete drugs" });
    }

    const drug = await Drug.findById(req.params.id);
    if (!drug) {
      console.log("Drug not found with ID:", req.params.id);
      return res.status(404).json({ message: "Drug not found" });
    }

    // Check if user is the creator or admin
    if (req.user.role !== "admin" && drug.createdBy.toString() !== req.user._id.toString()) {
      console.log("Access denied - User is not the creator of this drug");
      return res.status(403).json({ message: "You can only delete drugs you created" });
    }

    await Drug.findByIdAndDelete(req.params.id);

    console.log("Drug deleted successfully:", req.params.id);

    res.json({
      message: "Drug deleted successfully"
    });
  } catch (error) {
    console.error("Error deleting drug:", error);
    res.status(500).json({ 
      message: "Error deleting drug", 
      error: error.message 
    });
  }
});

// Approve/Reject drug request (Admin only)
router.put("/requests/:id/approve", protect, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Only admin can approve requests" });
    }

    const { action } = req.body; // "approve" or "reject"
    const request = await DrugRequest.findById(req.params.id)
      .populate('drug')
      .populate('requestedBy', 'name email');

    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    if (action === "approve") {
      // Check if enough stock is available
      if (request.drug.quantity < request.quantity) {
        return res.status(400).json({ 
          message: `Insufficient stock. Available: ${request.drug.quantity}, Requested: ${request.quantity}` 
        });
      }

      // Reduce drug quantity
      request.drug.quantity -= request.quantity;
      await request.drug.save();

      // Update request status
      request.status = "approved";
      request.approvedBy = req.user._id;
      request.approvedAt = new Date();
    } else if (action === "reject") {
      request.status = "rejected";
      request.approvedBy = req.user._id;
      request.approvedAt = new Date();
    } else {
      return res.status(400).json({ message: "Invalid action. Use 'approve' or 'reject'" });
    }

    await request.save();
    await request.populate('approvedBy', 'name email');

    res.json({ 
      message: `Request ${action}d successfully`, 
      request 
    });
  } catch (error) {
    res.status(500).json({ message: "Error processing request", error: error.message });
  }
});


module.exports = router;
