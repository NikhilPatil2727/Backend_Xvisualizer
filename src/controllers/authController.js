import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import validate from '../utils/validator.js'

export const register = async (req, res) => {
    try {
        // validate data
        validate(req.body);

        const { firstName, emailId, password } = req.body;

        // hash password
        req.body.password = await bcrypt.hash(password, 10);

        // create user
        const user = await User.create(req.body);

        // JWT token
        const token = jwt.sign(
            { _id: user._id, emailId: emailId },
            process.env.JWT_KEY,
            { expiresIn: 60 * 60 }
        );

        const reply = {
            firstName: user.firstName,
            emailId: user.emailId,
            _id: user._id
        };

        res.cookie("token", token, { maxAge: 60 * 60 * 1000 });

        res.status(201).json({
            user: reply,
            message: "Register Successfully"
        });
    } catch (err) {
       if (err.code === 11000) {
            return res.status(400).json({
                error: "This email is already registered"
            });
        }
        res.status(400).send("Error: " + err);
    }
};


export const login = async (req, res) => {
    try {
        const { emailId, password } = req.body;

        if (!emailId || !password)
            throw new Error("Invalid Credentials");

        const user = await User.findOne({ emailId });

        if (!user)
            throw new Error("Invalid Credentials");

        const match = await bcrypt.compare(password, user.password);
        if (!match)
            throw new Error("Invalid Credentials");

        const reply = {
            firstName: user.firstName,
            emailId: user.emailId,
            _id: user._id
        };

        const token = jwt.sign(
            { _id: user._id, emailId: emailId },
            process.env.JWT_KEY,
            { expiresIn: 60 * 60 }
        );

        res.cookie("token", token, { maxAge: 60 * 60 * 1000 });

        res.status(201).json({
            user: reply,
            message: "Login Successfully"
        });
    } catch (err) {
        res.status(401).send("Error: " + err);
    }
};

export const logout = async (req, res) => {
  try {
    // Clear the cookie properly
    res.clearCookie('token', {
      httpOnly: true,
      sameSite: 'strict',
      // Remove secure flag or set it based on actual environment
      secure: req.secure || req.headers['x-forwarded-proto'] === 'https'
    });

    // Add cache control headers
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');

    res.status(200).json({ 
      message: "Logged Out Successfully",
      success: true 
    });
  } catch (err) {
    console.error('Logout error:', err);
    res.status(503).json({ 
      message: "Logout failed",
      error: err.message 
    });
  }
};

export const updateUser = async (req, res) => {
  try {
    const userId = req.result._id;
    const { firstName, emailId, password } = req.body;

    // Find logged-in user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Email cannot be changed
    if (emailId && emailId !== user.emailId) {
      return res.status(400).json({
        message: "Email cannot be changed (immutable field)"
      });
    }

    // Update fields
    if (firstName) user.firstName = firstName;

    if (password && password.trim() !== "") {
      user.password = await bcrypt.hash(password, 10);
    }

    // Save user
    await user.save();

    return res.status(200).json({
      message: "User updated successfully",
      user: {
        id: user._id,
        firstName: user.firstName,
        emailId: user.emailId
      }
    });

  } catch (err) {
    return res.status(500).json({
      message: "Internal Server Error",
      error: err.message
    });
  }
};




