import { query } from '../config/database';
import { Partnership, PartnershipStatus } from '../types';

export class PartnershipModel {
  static async findById(id: number): Promise<Partnership | null> {
    const result: any = await query('SELECT * FROM partnerships WHERE id = ?', [id]);
    return result[0] || null;
  }

  static async findAll(filters?: {
    department_id?: number;
    status?: PartnershipStatus;
    school_year?: string;
    search?: string;
  }): Promise<Partnership[]> {
    let sql = 'SELECT * FROM partnerships WHERE 1=1';
    const params: any[] = [];

    if (filters?.department_id) {
      sql += ' AND department_id = ?';
      params.push(filters.department_id);
    }

    if (filters?.status) {
      sql += ' AND status = ?';
      params.push(filters.status);
    }

    if (filters?.school_year) {
      sql += ' AND school_year = ?';
      params.push(filters.school_year);
    }

    if (filters?.search) {
      sql += ' AND (name LIKE ? OR contact_person LIKE ? OR email LIKE ?)';
      const searchTerm = `%${filters.search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    sql += ' ORDER BY created_at DESC';

    const result: any = await query(sql, params);
    return result;
  }

  static async create(partnershipData: {
    name: string;
    contact_person: string;
    email: string;
    phone?: string;
    department_id: number;
    status: PartnershipStatus;
    school_year: string;
    start_date?: string;
    end_date?: string;
    remarks?: string;
    created_by: number;
  }): Promise<number> {
    const result: any = await query(
      `INSERT INTO partnerships 
       (name, contact_person, email, phone, department_id, status, school_year, start_date, end_date, remarks, created_by) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        partnershipData.name,
        partnershipData.contact_person,
        partnershipData.email,
        partnershipData.phone || null,
        partnershipData.department_id,
        partnershipData.status,
        partnershipData.school_year,
        partnershipData.start_date || null,
        partnershipData.end_date || null,
        partnershipData.remarks || null,
        partnershipData.created_by
      ]
    );
    return result.insertId;
  }

  static async update(id: number, partnershipData: Partial<Partnership>): Promise<boolean> {
    const fields: string[] = [];
    const values: any[] = [];

    if (partnershipData.name) {
      fields.push('name = ?');
      values.push(partnershipData.name);
    }
    if (partnershipData.contact_person) {
      fields.push('contact_person = ?');
      values.push(partnershipData.contact_person);
    }
    if (partnershipData.email) {
      fields.push('email = ?');
      values.push(partnershipData.email);
    }
    if (partnershipData.phone !== undefined) {
      fields.push('phone = ?');
      values.push(partnershipData.phone);
    }
    if (partnershipData.department_id) {
      fields.push('department_id = ?');
      values.push(partnershipData.department_id);
    }
    if (partnershipData.status) {
      fields.push('status = ?');
      values.push(partnershipData.status);
    }
    if (partnershipData.school_year) {
      fields.push('school_year = ?');
      values.push(partnershipData.school_year);
    }
    if (partnershipData.start_date !== undefined) {
      fields.push('start_date = ?');
      values.push(partnershipData.start_date);
    }
    if (partnershipData.end_date !== undefined) {
      fields.push('end_date = ?');
      values.push(partnershipData.end_date);
    }
    if (partnershipData.remarks !== undefined) {
      fields.push('remarks = ?');
      values.push(partnershipData.remarks);
    }

    if (fields.length === 0) return false;

    values.push(id);
    const result: any = await query(
      `UPDATE partnerships SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
    return result.affectedRows > 0;
  }

  static async delete(id: number): Promise<boolean> {
    const result: any = await query('DELETE FROM partnerships WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }

  static async getSchoolYears(): Promise<string[]> {
    const result: any = await query('SELECT DISTINCT school_year FROM partnerships ORDER BY school_year DESC');
    return result.map((row: any) => row.school_year);
  }
}
