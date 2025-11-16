import { query } from '../config/database';
import { Department } from '../types';

export class DepartmentModel {
  static async findById(id: number): Promise<Department | null> {
    const result: any = await query('SELECT * FROM departments WHERE id = ?', [id]);
    return result[0] || null;
  }

  static async findByCode(code: string): Promise<Department | null> {
    const result: any = await query('SELECT * FROM departments WHERE code = ?', [code]);
    return result[0] || null;
  }

  static async findAll(): Promise<Department[]> {
    const result: any = await query('SELECT * FROM departments ORDER BY name ASC');
    return result;
  }

  static async create(deptData: {
    code: string;
    name: string;
    description?: string;
  }): Promise<number> {
    const result: any = await query(
      'INSERT INTO departments (code, name, description) VALUES (?, ?, ?)',
      [deptData.code, deptData.name, deptData.description || null]
    );
    return result.insertId;
  }

  static async update(id: number, deptData: Partial<Department>): Promise<boolean> {
    const fields: string[] = [];
    const values: any[] = [];

    if (deptData.code) {
      fields.push('code = ?');
      values.push(deptData.code);
    }
    if (deptData.name) {
      fields.push('name = ?');
      values.push(deptData.name);
    }
    if (deptData.description !== undefined) {
      fields.push('description = ?');
      values.push(deptData.description);
    }

    if (fields.length === 0) return false;

    values.push(id);
    const result: any = await query(
      `UPDATE departments SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
    return result.affectedRows > 0;
  }

  static async delete(id: number): Promise<boolean> {
    const result: any = await query('DELETE FROM departments WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
}
