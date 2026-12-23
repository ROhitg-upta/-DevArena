import { AuditLog } from '../models/AuditLog.js';

export const recordAuditLog = async ({
  actor,
  action,
  entityType,
  entityId = '',
  metadata = {},
  ip = '',
}) => {
  if (!actor || !action || !entityType) return null;
  try {
    return await AuditLog.create({
      actor: typeof actor === 'object' ? actor.id ?? actor._id : actor,
      action,
      entityType,
      entityId: String(entityId || ''),
      metadata: metadata && typeof metadata === 'object' ? metadata : {},
      ip: String(ip || '').slice(0, 128),
    });
  } catch (error) {
    console.error(
      JSON.stringify({
        level: 'error',
        event: 'audit_log_write_failed',
        action,
        entityType,
        entityId: String(entityId || ''),
        message: error?.message || String(error),
      })
    );
    return null;
  }
};
