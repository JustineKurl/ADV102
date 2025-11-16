import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { UserModel } from '../models/User';
import { hashPassword } from '../utils/auth';
import { AuditLogModel } from '../models/AuditLog';

export const getUsers = async (req: AuthRequest, res: Response) => {
  try {
    const users = await UserModel.findAll();
    
    const sanitizedUsers = users.map(user => ({
      id: user.id,
      username: user.username,
      email: user.email,
      full_name: user.full_name,
      role: user.role,
      department_id: user.department_id,
      created_at: user.created_at
    }));

    res.json(sanitizedUsers);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getUser = async (req: AuthRequest, res: Response) => {
  try {
    const userId = parseInt(req.params.id);
    const user = await UserModel.findById(userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      id: user.id,
      username: user.username,
      email: user.email,
      full_name: user.full_name,
      role: user.role,
      department_id: user.department_id,
      created_at: user.created_at
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const createUser = async (req: AuthRequest, res: Response) => {
  try {
    const { username, email, password, full_name, role, department_id } = req.body;

    if (!username || !email || !password || !full_name || !role) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const existingUser = await UserModel.findByUsername(username);
    if (existingUser) {
      return res.status(400).json({ error: 'Username already exists' });
    }

    const existingEmail = await UserModel.findByEmail(email);
    if (existingEmail) {
      return res.status(400).json({ error: 'Email already exists' });
    }

    const password_hash = await hashPassword(password);

    const userId = await UserModel.create({
      username,
      email,
      password_hash,
      full_name,
      role,
      department_id: department_id || null
    });

    await AuditLogModel.create({
      user_id: req.user!.id,
      action: 'CREATE',
      model: 'User',
      model_id: userId,
      details: `Created user: ${username}`
    });

    const newUser = await UserModel.findById(userId);
    res.status(201).json({
      id: newUser!.id,
      username: newUser!.username,
      email: newUser!.email,
      full_name: newUser!.full_name,
      role: newUser!.role,
      department_id: newUser!.department_id
    });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateUser = async (req: AuthRequest, res: Response) => {
  try {
    const userId = parseInt(req.params.id);
    const { username, email, password, full_name, role, department_id } = req.body;

    const user = await UserModel.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const updateData: any = {};
    if (username) updateData.username = username;
    if (email) updateData.email = email;
    if (full_name) updateData.full_name = full_name;
    if (role) updateData.role = role;
    if (department_id !== undefined) updateData.department_id = department_id;
    if (password) updateData.password_hash = await hashPassword(password);

    await UserModel.update(userId, updateData);

    await AuditLogModel.create({
      user_id: req.user!.id,
      action: 'UPDATE',
      model: 'User',
      model_id: userId,
      details: `Updated user: ${user.username}`
    });

    const updatedUser = await UserModel.findById(userId);
    res.json({
      id: updatedUser!.id,
      username: updatedUser!.username,
      email: updatedUser!.email,
      full_name: updatedUser!.full_name,
      role: updatedUser!.role,
      department_id: updatedUser!.department_id
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const deleteUser = async (req: AuthRequest, res: Response) => {
  try {
    const userId = parseInt(req.params.id);

    if (userId === req.user!.id) {
      return res.status(400).json({ error: 'Cannot delete your own account' });
    }

    const user = await UserModel.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    await UserModel.delete(userId);

    await AuditLogModel.create({
      user_id: req.user!.id,
      action: 'DELETE',
      model: 'User',
      model_id: userId,
      details: `Deleted user: ${user.username}`
    });

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
