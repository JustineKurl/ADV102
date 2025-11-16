import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { PartnershipModel } from '../models/Partnership';
import { AuditLogModel } from '../models/AuditLog';
import { UserRole, PartnershipStatus } from '../types';

const sanitizePartnership = (partnership: any, role: UserRole, userDeptId: number | null) => {
  const isViewer = role === UserRole.VIEWER;
  const isOwnDepartment = partnership.department_id === userDeptId;
  const isAdmin = role === UserRole.ADMIN;

  if (isViewer || (!isAdmin && !isOwnDepartment)) {
    const { email, remarks, ...publicData } = partnership;
    return publicData;
  }

  return partnership;
};

export const getPartnerships = async (req: AuthRequest, res: Response) => {
  try {
    const { department_id, status, school_year, search } = req.query;

    const filters: any = {};
    if (department_id) filters.department_id = parseInt(department_id as string);
    if (status) filters.status = status as PartnershipStatus;
    if (school_year) filters.school_year = school_year as string;
    if (search) filters.search = search as string;

    const partnerships = await PartnershipModel.findAll(filters);

    const sanitized = partnerships.map(p => 
      sanitizePartnership(p, req.user!.role, req.user!.department_id)
    );

    res.json(sanitized);
  } catch (error) {
    console.error('Get partnerships error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getPartnership = async (req: AuthRequest, res: Response) => {
  try {
    const partnershipId = parseInt(req.params.id);
    const partnership = await PartnershipModel.findById(partnershipId);

    if (!partnership) {
      return res.status(404).json({ error: 'Partnership not found' });
    }

    const sanitized = sanitizePartnership(
      partnership,
      req.user!.role,
      req.user!.department_id
    );

    res.json(sanitized);
  } catch (error) {
    console.error('Get partnership error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const createPartnership = async (req: AuthRequest, res: Response) => {
  try {
    const {
      name,
      contact_person,
      email,
      phone,
      department_id,
      status,
      school_year,
      start_date,
      end_date,
      remarks
    } = req.body;

    if (!name || !contact_person || !email || !department_id || !status || !school_year) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    if (req.user!.role === UserRole.DEPARTMENT && department_id !== req.user!.department_id) {
      return res.status(403).json({ error: 'You can only create partnerships for your department' });
    }

    const partnershipId = await PartnershipModel.create({
      name,
      contact_person,
      email,
      phone,
      department_id,
      status,
      school_year,
      start_date,
      end_date,
      remarks,
      created_by: req.user!.id
    });

    await AuditLogModel.create({
      user_id: req.user!.id,
      action: 'CREATE',
      model: 'Partnership',
      model_id: partnershipId,
      details: `Created partnership: ${name}`
    });

    const newPartnership = await PartnershipModel.findById(partnershipId);
    res.status(201).json(newPartnership);
  } catch (error) {
    console.error('Create partnership error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updatePartnership = async (req: AuthRequest, res: Response) => {
  try {
    const partnershipId = parseInt(req.params.id);
    const partnership = await PartnershipModel.findById(partnershipId);

    if (!partnership) {
      return res.status(404).json({ error: 'Partnership not found' });
    }

    if (
      req.user!.role === UserRole.DEPARTMENT &&
      partnership.department_id !== req.user!.department_id
    ) {
      return res.status(403).json({ error: 'You can only update partnerships in your department' });
    }

    const {
      name,
      contact_person,
      email,
      phone,
      department_id,
      status,
      school_year,
      start_date,
      end_date,
      remarks
    } = req.body;

    if (
      req.user!.role === UserRole.DEPARTMENT &&
      department_id &&
      department_id !== req.user!.department_id
    ) {
      return res.status(403).json({ error: 'You cannot change partnership to another department' });
    }

    const updateData: any = {};
    if (name) updateData.name = name;
    if (contact_person) updateData.contact_person = contact_person;
    if (email) updateData.email = email;
    if (phone !== undefined) updateData.phone = phone;
    if (department_id) updateData.department_id = department_id;
    if (status) updateData.status = status;
    if (school_year) updateData.school_year = school_year;
    if (start_date !== undefined) updateData.start_date = start_date;
    if (end_date !== undefined) updateData.end_date = end_date;
    if (remarks !== undefined) updateData.remarks = remarks;

    await PartnershipModel.update(partnershipId, updateData);

    await AuditLogModel.create({
      user_id: req.user!.id,
      action: 'UPDATE',
      model: 'Partnership',
      model_id: partnershipId,
      details: `Updated partnership: ${partnership.name}`
    });

    const updatedPartnership = await PartnershipModel.findById(partnershipId);
    res.json(updatedPartnership);
  } catch (error) {
    console.error('Update partnership error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const deletePartnership = async (req: AuthRequest, res: Response) => {
  try {
    const partnershipId = parseInt(req.params.id);
    const partnership = await PartnershipModel.findById(partnershipId);

    if (!partnership) {
      return res.status(404).json({ error: 'Partnership not found' });
    }

    if (
      req.user!.role === UserRole.DEPARTMENT &&
      partnership.department_id !== req.user!.department_id
    ) {
      return res.status(403).json({ error: 'You can only delete partnerships in your department' });
    }

    await PartnershipModel.delete(partnershipId);

    await AuditLogModel.create({
      user_id: req.user!.id,
      action: 'DELETE',
      model: 'Partnership',
      model_id: partnershipId,
      details: `Deleted partnership: ${partnership.name}`
    });

    res.json({ message: 'Partnership deleted successfully' });
  } catch (error) {
    console.error('Delete partnership error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getSchoolYears = async (req: AuthRequest, res: Response) => {
  try {
    const schoolYears = await PartnershipModel.getSchoolYears();
    res.json(schoolYears);
  } catch (error) {
    console.error('Get school years error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
