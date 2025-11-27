const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const cors = require("cors");
const path = require("path");

const authRoutes = require("./routes/authRoutes");
const drugRoutes = require("./routes/drugRoutes");

// Load environment variables
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();

// CORS configuration - Allow all origins in development
app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps, Postman, or file://)
    // In production, you should restrict this to specific origins
    if (!origin || 
        origin.includes('localhost') || 
        origin.includes('127.0.0.1') ||
        origin.startsWith('file://') ||
        origin === 'null') {
      callback(null, true);
    } else {
      callback(null, true); // Allow all for development - restrict in production
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API routes (must be before static file serving)
app.use("/api/auth", authRoutes);
app.use("/api/drugs", drugRoutes);

// Serve static files from the frontend directory (CSS, JS, images, etc.)
app.use(express.static(path.join(__dirname, '../Drug Inventory and supply chain management')));

// Serve specific HTML files
const frontendPath = path.join(__dirname, '../Drug Inventory and supply chain management');

app.get("/", (req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'));
});

app.get("/index.html", (req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'));
});

app.get("/signup.html", (req, res) => {
  res.sendFile(path.join(frontendPath, 'signup.html'));
});

app.get("/AdminHome.html", (req, res) => {
  res.sendFile(path.join(frontendPath, 'AdminHome.html'));
});

app.get("/HospitalHome.html", (req, res) => {
  res.sendFile(path.join(frontendPath, 'HospitalHome.html'));
});

app.get("/VendorHome.html", (req, res) => {
  res.sendFile(path.join(frontendPath, 'VendorHome.html'));
});

// Serve other HTML files dynamically (ForgotPassword, Otp, etc.)
// This route will catch any .html file requests
app.get(/\.html$/, (req, res) => {
  const fileName = req.path.substring(1); // Remove leading /
  const filePath = path.join(frontendPath, fileName);
  const fs = require('fs');
  
  // Check if file exists
  if (fs.existsSync(filePath)) {
    res.sendFile(filePath);
  } else {
    // If file doesn't exist, send index.html
    res.sendFile(path.join(frontendPath, 'index.html'));
  }
});

// Catch-all handler for client-side routing (only for routes without file extensions)
app.get('*', (req, res) => {
  // Skip API routes
  if (req.path.startsWith('/api')) {
    return res.status(404).json({ message: 'API endpoint not found' });
  }
  
  // Skip routes with file extensions (handled by static middleware or HTML routes above)
  if (req.path.includes('.')) {
    return res.status(404).send('File not found');
  }
  
  // For routes without extensions, send index.html for client-side routing
  res.sendFile(path.join(frontendPath, 'index.html'));
});

// Connect to MongoDB
const connectDB = async () => {
  try {
    if (!process.env.MONGO_URL) {
      console.error("ERROR: MONGO_URL is not defined in environment variables!");
      console.error("Please create a .env file in the backend directory with MONGO_URL and JWT_SECRET");
      process.exit(1);
    }
    
    const conn = await mongoose.connect(process.env.MONGO_URL, { 
      useNewUrlParser: true, 
      useUnifiedTopology: true 
    });
    
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error("MongoDB connection error:", error.message);
    process.exit(1);
  }
};

// Check for JWT_SECRET
if (!process.env.JWT_SECRET) {
  console.warn("WARNING: JWT_SECRET is not defined in environment variables!");
  console.warn("Authentication tokens will not work without JWT_SECRET");
}

// Start server
const startServer = async () => {
  await connectDB();
  
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Access the app at: http://localhost:${PORT}`);
  });
};

startServer().catch(err => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
