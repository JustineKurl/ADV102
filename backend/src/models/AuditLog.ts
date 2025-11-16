import { query } from '../config/database';
import { AuditLog } from '../types';

export class AuditLogModel {
  static async create(logData: {
    user_id: number;
    action: string;
    model: string;
    model_id: number;
    details?: string;
  }): Promise<number> {
    const result: any = await query(
      'INSERT INTO audit_logs (user_id, action, model, model_id, details) VALUES (?, ?, ?, ?, ?)',
      [logData.user_id, logData.action, logData.model, logData.model_id, logData.details || null]
    );
    return result.insertId;
  }

  static async findByModel(model: string, model_id: number): Promise<AuditLog[]> {
    const result: any = await query(
      'SELECT * FROM audit_logs WHERE model = ? AND model_id = ? ORDER BY timestamp DESC',
      [model, model_id]
    );
    return result;
  }

  static async findByUser(user_id: number, limit: number = 50): Promise<AuditLog[]> {
    const result: any = await query(
      'SELECT * FROM audit_logs WHERE user_id = ? ORDER BY timestamp DESC LIMIT ?',
      [user_id, limit]
    );
    return result;
  }

  static async findAll(limit: number = 100): Promise<AuditLog[]> {
    const result: any = await query(
      'SELECT * FROM audit_logs ORDER BY timestamp DESC LIMIT ?',
      [limit]
    );
    return result;
  }
}
