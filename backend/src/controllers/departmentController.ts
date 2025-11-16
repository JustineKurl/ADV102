import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { DepartmentModel } from '../models/Department';
import { AuditLogModel } from '../models/AuditLog';

export const getDepartments = async (req: AuthRequest, res: Response) => {
  try {
    const departments = await DepartmentModel.findAll();
    res.json(departments);
  } catch (error) {
    console.error('Get departments error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getDepartment = async (req: AuthRequest, res: Response) => {
  try {
    const deptId = parseInt(req.params.id);
    const department = await DepartmentModel.findById(deptId);

    if (!department) {
      return res.status(404).json({ error: 'Department not found' });
    }

    res.json(department);
  } catch (error) {
    console.error('Get department error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const createDepartment = async (req: AuthRequest, res: Response) => {
  try {
    const { code, name, description } = req.body;

    if (!code || !name) {
      return res.status(400).json({ error: 'Code and name are required' });
    }

    const existing = await DepartmentModel.findByCode(code);
    if (existing) {
      return res.status(400).json({ error: 'Department code already exists' });
    }

    const deptId = await DepartmentModel.create({ code, name, description });

    await AuditLogModel.create({
      user_id: req.user!.id,
      action: 'CREATE',
      model: 'Department',
      model_id: deptId,
      details: `Created department: ${code}`
    });

    const newDept = await DepartmentModel.findById(deptId);
    res.status(201).json(newDept);
  } catch (error) {
    console.error('Create department error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateDepartment = async (req: AuthRequest, res: Response) => {
  try {
    const deptId = parseInt(req.params.id);
    const { code, name, description } = req.body;

    const department = await DepartmentModel.findById(deptId);
    if (!department) {
      return res.status(404).json({ error: 'Department not found' });
    }

    const updateData: any = {};
    if (code) updateData.code = code;
    if (name) updateData.name = name;
    if (description !== undefined) updateData.description = description;

    await DepartmentModel.update(deptId, updateData);

    await AuditLogModel.create({
      user_id: req.user!.id,
      action: 'UPDATE',
      model: 'Department',
      model_id: deptId,
      details: `Updated department: ${department.code}`
    });

    const updatedDept = await DepartmentModel.findById(deptId);
    res.json(updatedDept);
  } catch (error) {
    console.error('Update department error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const deleteDepartment = async (req: AuthRequest, res: Response) => {
  try {
    const deptId = parseInt(req.params.id);

    const department = await DepartmentModel.findById(deptId);
    if (!department) {
      return res.status(404).json({ error: 'Department not found' });
    }

    await DepartmentModel.delete(deptId);

    await AuditLogModel.create({
      user_id: req.user!.id,
      action: 'DELETE',
      model: 'Department',
      model_id: deptId,
      details: `Deleted department: ${department.code}`
    });

    res.json({ message: 'Department deleted successfully' });
  } catch (error) {
    console.error('Delete department error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
