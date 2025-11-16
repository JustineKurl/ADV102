export enum UserRole {
  ADMIN = 'ADMIN',
  DEPARTMENT = 'DEPARTMENT',
  VIEWER = 'VIEWER'
}

export enum PartnershipStatus {
  ACTIVE = 'active',
  TERMINATED = 'terminated',
  FOR_RENEWAL = 'for_renewal',
  NON_RENEWAL = 'non_renewal'
}

export interface User {
  id: number;
  username: string;
  email: string;
  password_hash: string;
  full_name: string;
  role: UserRole;
  department_id: number | null;
  created_at: Date;
}

export interface Department {
  id: number;
  code: string;
  name: string;
  description: string | null;
  created_at: Date;
}

export interface Partnership {
  id: number;
  name: string;
  contact_person: string;
  email: string;
  phone: string | null;
  department_id: number;
  status: PartnershipStatus;
  school_year: string;
  start_date: Date | null;
  end_date: Date | null;
  remarks: string | null;
  created_by: number;
  created_at: Date;
  updated_at: Date;
}

export interface AuditLog {
  id: number;
  user_id: number;
  action: string;
  model: string;
  model_id: number;
  timestamp: Date;
  details: string | null;
}

export interface AuthRequest extends Express.Request {
  user?: {
    id: number;
    username: string;
    role: UserRole;
    department_id: number | null;
  };
}
