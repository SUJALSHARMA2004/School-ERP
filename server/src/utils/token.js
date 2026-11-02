import jwt from 'jsonwebtoken';

export const generateTokens = (user) => {
  const secret = process.env.JWT_SECRET || 'super_secure_school_erp_jwt_secret_key_2026_xyz!@#';
  const refreshSecret = process.env.JWT_REFRESH_SECRET || 'super_secure_refresh_key_school_erp_2026_abc$%^';

  const token = jwt.sign(
    {
      id: user._id,
      email: user.email,
      role: user.role,
      schoolId: user.schoolId,
      branchId: user.branchId
    },
    secret,
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );

  const refreshToken = jwt.sign(
    { id: user._id },
    refreshSecret,
    { expiresIn: process.env.JWT_REFRESH_EXPIRE || '30d' }
  );

  return { token, refreshToken };
};

