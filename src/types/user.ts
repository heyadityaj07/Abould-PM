export type UserRole = 'SuperAdmin' | 'Admin';

export interface AppUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  isActive: boolean;
}
