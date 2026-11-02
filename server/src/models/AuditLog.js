import { registerModel } from '../config/db.js';

const defaultSchema = {
  schoolId: null,
  userId: null,
  userName: '',
  userRole: '',
  action: 'CREATE', // CREATE, UPDATE, DELETE, LOGIN, LOGOUT, EXPORT, APPROVE, REJECT
  module: 'AUTH',
  targetEntity: '',
  entityId: null,
  description: '',
  oldValues: null,
  newValues: null,
  ipAddress: '127.0.0.1',
  userAgent: 'Browser/1.0',
  timestamp: new Date().toISOString()
};

export const AuditLog = registerModel('AuditLog', null, defaultSchema);
export default AuditLog;

