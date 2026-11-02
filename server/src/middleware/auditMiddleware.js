import AuditLog from '../models/AuditLog.js';

/**
 * Audit Logger Middleware
 * Creates compliance audit records for state-modifying requests
 */
export const auditAction = (moduleName, actionType) => {
  return async (req, res, next) => {
    // Capture original json method to log response on success
    const originalJson = res.json;

    res.json = function (data) {
      // Restore original method
      res.json = originalJson;

      // Only audit successful modifications
      if (res.statusCode >= 200 && res.statusCode < 300 && req.user) {
        try {
          AuditLog.create({
            schoolId: req.schoolId || req.user.schoolId,
            userId: req.user._id,
            userName: `${req.user.firstName} ${req.user.lastName}`.trim(),
            userRole: req.user.role,
            action: actionType || req.method,
            module: moduleName || 'SYSTEM',
            targetEntity: req.originalUrl,
            entityId: req.params.id || (data && data.data && data.data._id) || null,
            description: `${req.user.role} performed ${actionType || req.method} on ${req.originalUrl}`,
            oldValues: req.method === 'PUT' || req.method === 'PATCH' ? req.body : null,
            newValues: data && data.data ? data.data : null,
            ipAddress: req.ip || req.headers['x-forwarded-for'] || '127.0.0.1',
            userAgent: req.headers['user-agent'] || 'Unknown'
          }).catch(err => console.error('[AuditLog] Error recording log:', err.message));
        } catch (e) {
          console.error('[AuditLog] Error in audit interceptor:', e.message);
        }
      }

      return originalJson.call(this, data);
    };

    next();
  };
};

