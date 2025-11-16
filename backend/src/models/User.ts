import { query } from '../config/database';
import { User, UserRole } from '../types';

export class UserModel {
  static async findById(id: number): Promise<User | null> {
    const result: any = await query('SELECT * FROM users WHERE id = ?', [id]);
    return result[0] || null;
  }

  static async findByUsername(username: string): Promise<User | null> {
    const result: any = await query('SELECT * FROM users WHERE username = ?', [username]);
    return result[0] || null;
  }

  static async findByEmail(email: string): Promise<User | null> {
    const result: any = await query('SELECT * FROM users WHERE email = ?', [email]);
    return result[0] || null;
  }

  static async findAll(): Promise<User[]> {
    const result: any = await query('SELECT * FROM users ORDER BY created_at DESC');
    return result;
  }

  static async create(userData: {
    username: string;
    email: string;
    password_hash: string;
    full_name: string;
    role: UserRole;
    department_id: number | null;
  }): Promise<number> {
    const result: any = await query(
      `INSERT INTO users (username, email, password_hash, full_name, role, department_id) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [userData.username, userData.email, userData.password_hash, userData.full_name, userData.role, userData.department_id]
    );
    return result.insertId;
  }

  static async update(id: number, userData: Partial<User>): Promise<boolean> {
    const fields: string[] = [];
    const values: any[] = [];

    if (userData.username) {
      fields.push('username = ?');
      values.push(userData.username);
    }
    if (userData.email) {
      fields.push('email = ?');
      values.push(userData.email);
    }
    if (userData.password_hash) {
      fields.push('password_hash = ?');
      values.push(userData.password_hash);
    }
    if (userData.full_name) {
      fields.push('full_name = ?');
      values.push(userData.full_name);
    }
    if (userData.role) {
      fields.push('role = ?');
      values.push(userData.role);
    }
    if (userData.department_id !== undefined) {
      fields.push('department_id = ?');
      values.push(userData.department_id);
    }

    if (fields.length === 0) return false;

    values.push(id);
    const result: any = await query(
      `UPDATE users SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
    return result.affectedRows > 0;
  }

  static async delete(id: number): Promise<boolean> {
    const result: any = await query('DELETE FROM users WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
}
