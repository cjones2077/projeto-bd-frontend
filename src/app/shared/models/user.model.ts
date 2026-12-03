import { EntityStatus, UserRole } from './api.model';

export interface User {
  id: number;
  nome: string;
  email: string;
  role: UserRole;
  status: EntityStatus;
  criadoEm: string;
  atualizadoEm: string;
}

export interface CreateUserPayload {
  nome: string;
  email: string;
  senha: string;
  role: UserRole;
}

export interface UpdateUserPayload {
  nome?: string;
  email?: string;
}

export interface UserFilterParams {
  nome?: string;
  email?: string;
  role?: UserRole | '';
  status?: EntityStatus | '';
  page?: number;
  limit?: number;
}
