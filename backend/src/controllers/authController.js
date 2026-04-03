import User from '../models/userModel.js';
import {generateToken} from '../lib/token.js';
import bcrypt from 'bcryptjs';

export const signup = async (req, res) => {
  const {fullName, email, password} = req.body;
  try {
    if (!fullName || !password || !email) {
      return res.status(400).json({message: 'You must fill all the fields'});
    }
    if (password.length < 6) {
      return res
        .status(400)
        .json({message: 'Password must be greater than 6 characters'});
    }
    const user = await User.findOne({email});
    if (user) return res.status(400).json({message: 'User already exists'});

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new User({
      fullName,
      email,
      password: hashedPassword,
    });

    if (newUser) {
      await newUser.save();
      generateToken(newUser._id, res);
      res.status(201).json({
        _id: newUser._id,
        fullName: newUser.fullName,
        email: newUser.email,
      });
    } else {
      res.status(400).json({message: 'Invalid user data'});
    }
  } catch (error) {
    console.log(`error in signup controller: ${error.message}`);
    res.status(500).json({message: 'Internal server error'});
  }
};

export const login = async (req, res) => {
  const {email, password} = req.body;
  try {
    if (!email || !password) {
      return res.status(400).json({message: 'All fields are required'});
    }
    const user = await User.findOne({email});
    if (!user) {
      return res.status(401).json({message: 'Invalid credentials'});
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({message: 'Invalid credentials'});
    }
    generateToken(user._id, res);
    res.status(200).json({
      _id: user._id,
      fullName: user.fullName,
      email: user.email,
      profilePic: user.profilePic,
    });
  } catch (error) {
    console.log(`error in login controller: ${error.message}`);
    res.status(500).json({message: 'Internal server error'});
  }
};

export const logout = (req, res) => {
  try {
    res.cookie('jwt', '', {
      maxAge: 0,
      httpOnly: true,
      sameSite: 'strict',
      secure: process.env.NODE_ENV !== 'development',
    });
    res.status(200).json({message: 'Logged out successfully.'});
  } catch (error) {
    console.log(`error in logout controller: ${error.message}`);
    res.status(500).json({message: 'Internal server error'});
  }
};

export const updateProfile = async (req, res) => {
  try {
    const {profilePic} = req.body;
    const userId = req.user._id;

    if (!profilePic) {
      return res.status(400).json({message: 'Profile pic is required'});
    }

    const uploadResponse = await cloudinary.uploader.upload(profilePic);
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      {profilePic: uploadResponse.secure_url},
      {new: true},
    );

    res.status(200).json(updatedUser);
  } catch (error) {
    console.log('error in update profile:', error);
    res.status(500).json({message: 'Internal server error'});
  }
};
