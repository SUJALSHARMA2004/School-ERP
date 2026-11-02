import bcrypt from 'bcryptjs';
import { registerModel } from '../config/db.js';
import { ROLES } from '../config/constants.js';

const defaultSchema = {
  schoolId: null,
  branchId: null,
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  passwordHash: '',
  role: ROLES.SUPER_ADMIN,
  permissionsOverride: [],
  avatar: '',
  isActive: true,
  isLocked: false,
  failedLoginAttempts: 0,
  lastLoginAt: null,
  resetPasswordToken: null,
  resetPasswordExpire: null
};

export const User = registerModel('User', null, defaultSchema);

// Password hashing utility
export const hashPassword = async (plainPassword) => {
  const salt = await bcrypt.genSalt(10);
  return await bcrypt.hash(plainPassword, salt);
};

// Password verification utility
export const comparePassword = async (plainPassword, hashedPassword) => {
  return await bcrypt.compare(plainPassword, hashedPassword);
};

export default User;

