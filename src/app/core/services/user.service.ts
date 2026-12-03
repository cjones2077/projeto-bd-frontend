import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  ApiSuccessResponse,
  EntityStatus,
  PaginatedResponse,
  UserRole,
} from '../../shared/models/api.model';
import {
  CreateUserPayload,
  UpdateUserPayload,
  User,
  UserFilterParams,
} from '../../shared/models/user.model';
import { buildQueryParams } from './http-params';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/users`;

  list(filters: UserFilterParams = {}): Observable<PaginatedResponse<User>> {
    const params = buildQueryParams({ ...filters });
    return this.http.get<PaginatedResponse<User>>(this.baseUrl, { params });
  }

  create(payload: CreateUserPayload): Observable<ApiSuccessResponse<User>> {
    return this.http.post<ApiSuccessResponse<User>>(this.baseUrl, payload);
  }

  update(id: number, payload: UpdateUserPayload): Observable<ApiSuccessResponse<User>> {
    return this.http.patch<ApiSuccessResponse<User>>(`${this.baseUrl}/${id}`, payload);
  }

  updateRole(id: number, role: UserRole): Observable<ApiSuccessResponse<User>> {
    return this.http.patch<ApiSuccessResponse<User>>(`${this.baseUrl}/${id}/role`, { role });
  }

  updateStatus(id: number, status: EntityStatus): Observable<ApiSuccessResponse<User>> {
    return this.http.patch<ApiSuccessResponse<User>>(`${this.baseUrl}/${id}/status`, { status });
  }

  remove(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
