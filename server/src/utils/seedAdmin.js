import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import User from '../models/User.js';
import { ROLES, USER_STATUS } from './constants.js';

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Check if admin already exists
    const existingAdmin = await User.findOne({ role: ROLES.ADMIN });
    if (existingAdmin) {
      console.log('Admin account already exists:', existingAdmin.email);
      process.exit(0);
    }

    // Create admin account
    const admin = await User.create({
      email: 'admin@dcbl.com',
      passwordHash: 'Admin@123', // Will be hashed by pre-save hook
      firstName: 'System',
      lastName: 'Admin',
      role: ROLES.ADMIN,
      status: USER_STATUS.ACTIVE,
    });

    console.log('Admin account created successfully!');
    console.log('Email:', admin.email);
    console.log('Password: Admin@123');
    console.log('Please change the password after first login.');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding admin:', error);
    process.exit(1);
  }
};

seedAdmin();
