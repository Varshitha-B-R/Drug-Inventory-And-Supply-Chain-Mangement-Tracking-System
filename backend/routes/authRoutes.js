const express = require("express");
const router = express.Router();
const User = require("../models/user");
const jwt = require("jsonwebtoken");
const { generateVerificationCode, sendVerificationEmail } = require("../utils/emailService");

// Token generator
const generateToken = (user) => {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "1d" });
};

// Signup (without email/phone verification for now)
router.post("/register", async (req, res) => {
  const { name, email, phone, password, role } = req.body;
  
  // Log received data for debugging
  console.log("Registration request received:", { name, email, phone, role: role, passwordLength: password?.length });
  
  try {
    // Validate required fields
    if (!name || !email || !phone || !password) {
      return res.status(400).json({ 
        message: "Missing required fields", 
        error: "Name, email, phone, and password are required" 
      });
    }

    // Validate role
    const validRoles = ["admin", "Hospital", "Vendor"];
    if (role && !validRoles.includes(role)) {
      return res.status(400).json({ 
        message: "Invalid role", 
        error: `Role must be one of: ${validRoles.join(", ")}` 
      });
    }

    // Check if user already exists
    const userExists = await User.findOne({ $or: [{ email }, { phone }] });
    if (userExists) {
      return res.status(400).json({ 
        message: userExists.email === email ? "Email already exists" : "Phone number already exists"
      });
    }

    // Create user with normalized role (default to Hospital if not provided)
    const userData = {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.toString().trim(),
      password,
      role: role || "Hospital"
    };

    console.log("Creating user with data:", { ...userData, password: "[HIDDEN]" });

    // Generate verification code
    const verificationCode = generateVerificationCode();
    const verificationCodeExpiry = new Date();
    verificationCodeExpiry.setMinutes(verificationCodeExpiry.getMinutes() + 10); // Code expires in 10 minutes

    // Add verification code to user data
    userData.verificationCode = verificationCode;
    userData.verificationCodeExpiry = verificationCodeExpiry;
    userData.isVerified = false; // User is not verified until they verify email

    const user = await User.create(userData);

    // Send verification email
    const emailResult = await sendVerificationEmail(user.email, verificationCode);
    
    if (!emailResult.success && !emailResult.code) {
      // If email sending failed and code wasn't logged, return error
      await User.findByIdAndDelete(user._id); // Clean up user if email fails
      return res.status(500).json({ 
        message: "Failed to send verification email", 
        error: emailResult.error 
      });
    }

    // Check if JWT_SECRET is configured
    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET is not configured in environment variables");
      return res.status(500).json({ 
        message: "Server configuration error", 
        error: "JWT_SECRET is not configured" 
      });
    }

    // Don't send token on registration - user must verify email first
    res.status(201).json({ 
      message: "User registered successfully. Please check your email for verification code.", 
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
      requiresVerification: true,
      emailSent: emailResult.success
    });

  } catch (error) {
    console.error("Registration error:", error);
    
    // Handle Mongoose validation errors
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ 
        message: "Validation error", 
        error: errors.join(", ") 
      });
    }
    
    // Handle duplicate key error
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      return res.status(400).json({ 
        message: `${field} already exists`,
        error: `A user with this ${field} already exists`
      });
    }

    // Generic error
    res.status(500).json({ 
      message: "Error registering user", 
      error: error.message,
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Login
router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email }).select("+password");
    if (!user) return res.status(400).json({ message: "Invalid credentials" });

    // Check if email is verified
    if (!user.isVerified) {
      return res.status(403).json({ 
        message: "Please verify your email address before logging in",
        requiresVerification: true,
        email: user.email
      });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

    res.json({ token: generateToken(user), role: user.role });

  } catch (error) {
    res.status(500).json({ message: "Login error", error: error.message });
  }
});

// Verify email with code
router.post("/verify-email", async (req, res) => {
  const { email, code } = req.body;
  
  try {
    if (!email || !code) {
      return res.status(400).json({ 
        message: "Email and verification code are required" 
      });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Check if already verified
    if (user.isVerified) {
      return res.status(400).json({ 
        message: "Email is already verified",
        isVerified: true
      });
    }

    // Check if code matches
    if (user.verificationCode !== code) {
      return res.status(400).json({ 
        message: "Invalid verification code" 
      });
    }

    // Check if code has expired
    if (user.verificationCodeExpiry && new Date() > user.verificationCodeExpiry) {
      return res.status(400).json({ 
        message: "Verification code has expired. Please request a new one." 
      });
    }

    // Verify the user
    user.isVerified = true;
    user.verificationCode = undefined;
    user.verificationCodeExpiry = undefined;
    await user.save();

    // Generate token for verified user
    const token = generateToken(user);

    res.json({ 
      message: "Email verified successfully", 
      token: token,
      role: user.role,
      user: { id: user._id, name: user.name, email: user.email, role: user.role }
    });

  } catch (error) {
    console.error("Email verification error:", error);
    res.status(500).json({ 
      message: "Error verifying email", 
      error: error.message 
    });
  }
});

// Resend verification code
router.post("/resend-verification", async (req, res) => {
  const { email } = req.body;
  
  try {
    if (!email) {
      return res.status(400).json({ 
        message: "Email is required" 
      });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Check if already verified
    if (user.isVerified) {
      return res.status(400).json({ 
        message: "Email is already verified",
        isVerified: true
      });
    }

    // Generate new verification code
    const verificationCode = generateVerificationCode();
    const verificationCodeExpiry = new Date();
    verificationCodeExpiry.setMinutes(verificationCodeExpiry.getMinutes() + 10);

    // Update user with new code
    user.verificationCode = verificationCode;
    user.verificationCodeExpiry = verificationCodeExpiry;
    await user.save();

    // Send verification email
    const emailResult = await sendVerificationEmail(user.email, verificationCode);

    res.json({ 
      message: "Verification code resent successfully",
      emailSent: emailResult.success
    });

  } catch (error) {
    console.error("Resend verification error:", error);
    res.status(500).json({ 
      message: "Error resending verification code", 
      error: error.message 
    });
  }
});

module.exports = router;
