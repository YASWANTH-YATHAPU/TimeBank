const User = require('../models/user');
const jwt = require('jsonwebtoken');

exports.register = async (req, res, next) => {
  try {
    const { email, username, password, name, about, skills } = req.body;
    if (!email || !username || !password) {
      return res.status(400).json({ message: 'Email, username and password required' });
    }

    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      return res.status(400).json({ message: 'Email or username already exists' });
    }

    const user = new User({
      email,
      username,
      password_hash: password,
      name,
      about,
      skills: skills || [],
      time_credits: 5 // Give new users 5 initial credits
    });
    await user.save();

    res.status(201).json({ 
      message: 'User registered successfully',
      user: {
        id: user._id,
        email: user.email,
        username: user.username,
        name: user.name,
        about: user.about,
        skills: user.skills,
        time_credits: user.time_credits
      }
    });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password required' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.json({ 
      token, 
      user: { 
        id: user._id, 
        email: user.email, 
        username: user.username,
        name: user.name,
        about: user.about,
        skills: user.skills,
        time_credits: user.time_credits
      } 
    });
  } catch (err) {
    next(err);
  }
};

exports.getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password_hash');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    next(err);
  }
};

exports.getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password_hash');
    res.json(users);
  } catch (err) {
    next(err);
  }
};

exports.updateUser = async (req, res, next) => {
  try {
    const { name, about, skills } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { name, about, skills },
      { new: true }
    ).select('-password_hash');
    
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    next(err);
  }
};

exports.getCurrentUser = async (req, res, next) => {
  try {
    // req.user is set by the auth middleware
    const user = req.user;
    res.json({
      id: user._id,
      email: user.email,
      username: user.username,
      name: user.name,
      about: user.about,
      skills: user.skills,
      time_credits: user.time_credits
    });
  } catch (err) {
    next(err);
  }
}; 