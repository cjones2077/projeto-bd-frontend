import { UserRole } from './api.model';

export interface SetupStatus {
  initialized: boolean;
}

export interface AuthUser {
  id: number;
  nome: string;
  email: string;
  role: UserRole;
}

export interface AuthSession {
  usuario: AuthUser;
  token: string;
}

export interface LoginPayload {
  email: string;
  senha: string;
}

export interface InitialSetupPayload {
  nome: string;
  email: string;
  senha: string;
}

export interface ChangePasswordPayload {
  senhaAtual: string;
  senhaNova: string;
}
