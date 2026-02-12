const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

exports.register = async (req, res) => {
  try {
    const { name, email, password, role, profile } = req.body;
    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    // Check if admin already exists (only one admin allowed)
    if (role === 'admin') {
      const existingAdmin = await User.findOne({ role: 'admin' });
      if (existingAdmin) {
        return res.status(400).json({ message: 'Admin already registered' });
      }
    }

    // Check if user with same email and role already exists
    // Same email can be used for different roles (vet, seller, buyer)
    const existingUser = await User.findOne({ email: email.toLowerCase().trim(), role });
    if (existingUser) {
      return res.status(400).json({ 
        message: `This email is already registered as ${role}. Please use a different email or try logging in with this role.` 
      });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    // Normalize email to lowercase and trim whitespace
    const normalizedEmail = email.toLowerCase().trim();
    const user = new User({ name: name.trim(), email: normalizedEmail, password: hashedPassword, role, profile });
    await user.save();
    // Create Vet profile if role is vet (fields are optional, can be added later in settings)
    if (role === 'vet') {
      const Vet = require('../models/Vet');
      const {
        specialty,
        location,
        timings,
        consultationFee,
        workingDays,
        workingHours,
        specialization,
      } = req.body;
      // Create vet profile with optional fields - vet can add details later in settings
      const vet = new Vet({
        user: user._id,
        specialty: specialty || null,
        location: location || null,
        timings: timings || null,
        consultationFee: consultationFee || 0,
        workingDays: Array.isArray(workingDays) ? workingDays : [],
        workingHours: workingHours || timings || null,
        specialization: specialization ? (Array.isArray(specialization) ? specialization : [specialization]) : (specialty ? [specialty] : []),
      });
      await vet.save();
      user.vetProfileId = vet._id;
      await user.save();
    }
    res.status(201).json({ message: 'User registered successfully' });
  } catch (err) {
    // Log the full error for debugging
    console.error('Registration error:', err);
    // Return more detailed error message
    const errorMessage = process.env.NODE_ENV === 'production' 
      ? 'Server error. Please try again.' 
      : err.message || 'Server error';
    res.status(500).json({ 
      message: 'Server error', 
      error: errorMessage,
      ...(process.env.NODE_ENV !== 'production' && { 
        stack: err.stack,
        details: err.toString()
      })
    });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password, role } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    // If role is specified, directly find user with email + role
    if (role) {
      const user = await User.findOne({ email, role, isActive: true });
      
      if (!user) {
        return res.status(400).json({ 
          message: `No account found with email ${email} and role ${role}. Please register first with this email and role.` 
        });
      }

      // Verify password
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(400).json({ message: 'Invalid credentials' });
      }

      // Login successful with specified role
      const Vet = require('../models/Vet');
      let vetProfile = null;
      if (user.role === 'vet' && user.vetProfileId) {
        vetProfile = await Vet.findById(user.vetProfileId);
      }
      const token = jwt.sign(
        { id: user._id, role: user.role, name: user.name },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
      );
      return res.json({
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          vetProfileId: user.vetProfileId || null
        },
        vetProfile
      });
    }

    // If role not specified, find all users with this email (backward compatibility)
    const users = await User.find({ email, isActive: true });
    
    if (users.length === 0) {
      return res.status(400).json({ 
        message: 'This account does not exist or has been deleted. Please signup first.' 
      });
    }

    // Verify password with first user (all users with same email should have same password)
    const firstUser = users[0];
    const isMatch = await bcrypt.compare(password, firstUser.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // If multiple roles exist for this email and role not specified, return role options
    if (users.length > 1) {
      const availableRoles = users.map(u => ({
        role: u.role,
        name: u.name
      }));
      return res.status(200).json({
        needsRoleSelection: true,
        message: 'Please select a role to continue',
        availableRoles,
        email
      });
    }

    // Only one user exists, login directly
    const user = users[0];

    const Vet = require('../models/Vet');
    let vetProfile = null;
    if (user.role === 'vet' && user.vetProfileId) {
      vetProfile = await Vet.findById(user.vetProfileId);
    }
    const token = jwt.sign(
      { id: user._id, role: user.role, name: user.name },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );
    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        vetProfileId: user.vetProfileId || null
      },
      vetProfile
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.selectRole = async (req, res) => {
  try {
    const { userId, role, profile } = req.body;
    if (!userId || !role) {
      return res.status(400).json({ message: 'User ID and role are required' });
    }
    const user = await User.findByIdAndUpdate(
      userId,
      { role, profile },
      { new: true }
    );
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({ message: 'Role updated', user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
}; 