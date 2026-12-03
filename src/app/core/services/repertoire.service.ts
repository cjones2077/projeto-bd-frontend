import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  ApiSuccessResponse,
  EntityStatus,
  PaginatedResponse,
} from '../../shared/models/api.model';
import {
  AddRepertoireMusicianPayload,
  AddRepertoireSongPayload,
  ReorderRepertoireSongsPayload,
  RepertoireDetail,
  RepertoireFilterParams,
  RepertoireMusicianItem,
  RepertoireSongItem,
  RepertoireSummary,
  UpdateRepertoireMusicianPayload,
  UpdateRepertoireSongPayload,
  UpsertRepertoirePayload,
} from '../../shared/models/repertoire.model';
import { buildQueryParams } from './http-params';

@Injectable({ providedIn: 'root' })
export class RepertoireService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/repertoires`;

  list(filters: RepertoireFilterParams = {}): Observable<PaginatedResponse<RepertoireSummary>> {
    const params = buildQueryParams({ ...filters });
    return this.http.get<PaginatedResponse<RepertoireSummary>>(this.baseUrl, { params });
  }

  getById(id: number): Observable<ApiSuccessResponse<RepertoireDetail>> {
    return this.http.get<ApiSuccessResponse<RepertoireDetail>>(`${this.baseUrl}/${id}`);
  }

  create(payload: UpsertRepertoirePayload): Observable<ApiSuccessResponse<RepertoireDetail>> {
    return this.http.post<ApiSuccessResponse<RepertoireDetail>>(this.baseUrl, payload);
  }

  update(
    id: number,
    payload: UpsertRepertoirePayload
  ): Observable<ApiSuccessResponse<RepertoireDetail>> {
    return this.http.put<ApiSuccessResponse<RepertoireDetail>>(`${this.baseUrl}/${id}`, payload);
  }

  updateStatus(
    id: number,
    status: EntityStatus
  ): Observable<ApiSuccessResponse<RepertoireDetail>> {
    return this.http.patch<ApiSuccessResponse<RepertoireDetail>>(`${this.baseUrl}/${id}/status`, {
      status,
    });
  }

  remove(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  addSong(
    repertoireId: number,
    payload: AddRepertoireSongPayload
  ): Observable<ApiSuccessResponse<RepertoireSongItem>> {
    return this.http.post<ApiSuccessResponse<RepertoireSongItem>>(
      `${this.baseUrl}/${repertoireId}/songs`,
      payload
    );
  }

  updateSong(
    repertoireId: number,
    songId: number,
    payload: UpdateRepertoireSongPayload
  ): Observable<ApiSuccessResponse<RepertoireSongItem>> {
    return this.http.put<ApiSuccessResponse<RepertoireSongItem>>(
      `${this.baseUrl}/${repertoireId}/songs/${songId}`,
      payload
    );
  }

  removeSong(repertoireId: number, songId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${repertoireId}/songs/${songId}`);
  }

  reorderSongs(
    repertoireId: number,
    payload: ReorderRepertoireSongsPayload
  ): Observable<ApiSuccessResponse<RepertoireSongItem[]>> {
    return this.http.patch<ApiSuccessResponse<RepertoireSongItem[]>>(
      `${this.baseUrl}/${repertoireId}/songs/order`,
      payload
    );
  }

  addMusician(
    repertoireId: number,
    payload: AddRepertoireMusicianPayload
  ): Observable<ApiSuccessResponse<RepertoireMusicianItem>> {
    return this.http.post<ApiSuccessResponse<RepertoireMusicianItem>>(
      `${this.baseUrl}/${repertoireId}/musicians`,
      payload
    );
  }

  updateMusician(
    repertoireId: number,
    musicianId: number,
    payload: UpdateRepertoireMusicianPayload
  ): Observable<ApiSuccessResponse<RepertoireMusicianItem>> {
    return this.http.put<ApiSuccessResponse<RepertoireMusicianItem>>(
      `${this.baseUrl}/${repertoireId}/musicians/${musicianId}`,
      payload
    );
  }

  removeMusician(repertoireId: number, musicianId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${repertoireId}/musicians/${musicianId}`);
  }
}
