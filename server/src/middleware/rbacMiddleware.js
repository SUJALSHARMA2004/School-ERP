import { ROLES } from '../config/constants.js';

/**
 * Role-Based Access Control (RBAC) Middleware
 * @param  {...string} allowedRoles Roles permitted to access the route
 */
export const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required prior to authorization.'
      });
    }

    // Super Admin and School Owner have master institutional authority
    if (req.user.role === ROLES.SUPER_ADMIN || req.user.role === ROLES.SCHOOL_OWNER) {
      return next();
    }

    // Check if role is in allowed list
    if (allowedRoles.includes(req.user.role)) {
      return next();
    }

    // Check if explicit permission override exists on user object
    const requiredPermission = req.baseUrl.replace('/api/', '');
    if (req.user.permissionsOverride && req.user.permissionsOverride.includes(requiredPermission)) {
      return next();
    }

    return res.status(403).json({
      success: false,
      message: `Access denied. Role '${req.user.role}' is not authorized to perform this operation.`
    });
  };
};

/**
 * Multi-Tenant Isolation Middleware
 * Prevents staff or administrators from tampering with records of other schools/branches
 */
export const verifySchoolScope = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Unauthenticated.' });
  }

  // Super admin can switch or inspect any school
  if (req.user.role === ROLES.SUPER_ADMIN) {
    if (req.headers['x-school-id']) {
      req.schoolId = req.headers['x-school-id'];
    }
    if (req.headers['x-branch-id']) {
      req.branchId = req.headers['x-branch-id'];
    }
    return next();
  }

  // Target school from body, query or param must match user's assigned school
  const targetSchoolId = req.body.schoolId || req.query.schoolId || req.params.schoolId;
  if (targetSchoolId && String(targetSchoolId) !== String(req.user.schoolId)) {
    return res.status(403).json({
      success: false,
      message: 'Cross-tenant access violation: You are not authorized to access data for this institution.'
    });
  }

  next();
};

