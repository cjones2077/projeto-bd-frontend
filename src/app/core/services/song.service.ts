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
  SongAttachment,
  SongDetail,
  SongFilterParams,
  SongLink,
  SongSummary,
  UpsertSongAttachmentPayload,
  UpsertSongLinkPayload,
  UpsertSongPayload,
} from '../../shared/models/song.model';
import { buildQueryParams } from './http-params';

@Injectable({ providedIn: 'root' })
export class SongService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/songs`;

  list(filters: SongFilterParams = {}): Observable<PaginatedResponse<SongSummary>> {
    const params = buildQueryParams({ ...filters });
    return this.http.get<PaginatedResponse<SongSummary>>(this.baseUrl, { params });
  }

  getById(id: number): Observable<ApiSuccessResponse<SongDetail>> {
    return this.http.get<ApiSuccessResponse<SongDetail>>(`${this.baseUrl}/${id}`);
  }

  create(payload: UpsertSongPayload): Observable<ApiSuccessResponse<SongDetail>> {
    return this.http.post<ApiSuccessResponse<SongDetail>>(this.baseUrl, payload);
  }

  update(id: number, payload: UpsertSongPayload): Observable<ApiSuccessResponse<SongDetail>> {
    return this.http.put<ApiSuccessResponse<SongDetail>>(`${this.baseUrl}/${id}`, payload);
  }

  updateStatus(id: number, status: EntityStatus): Observable<ApiSuccessResponse<SongDetail>> {
    return this.http.patch<ApiSuccessResponse<SongDetail>>(`${this.baseUrl}/${id}/status`, {
      status,
    });
  }

  remove(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  createLink(
    songId: number,
    payload: UpsertSongLinkPayload
  ): Observable<ApiSuccessResponse<SongLink>> {
    return this.http.post<ApiSuccessResponse<SongLink>>(`${this.baseUrl}/${songId}/links`, payload);
  }

  updateLink(
    songId: number,
    linkId: number,
    payload: UpsertSongLinkPayload
  ): Observable<ApiSuccessResponse<SongLink>> {
    return this.http.put<ApiSuccessResponse<SongLink>>(
      `${this.baseUrl}/${songId}/links/${linkId}`,
      payload
    );
  }

  deleteLink(songId: number, linkId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${songId}/links/${linkId}`);
  }

  createAttachment(
    songId: number,
    payload: UpsertSongAttachmentPayload
  ): Observable<ApiSuccessResponse<SongAttachment>> {
    return this.http.post<ApiSuccessResponse<SongAttachment>>(
      `${this.baseUrl}/${songId}/attachments`,
      payload
    );
  }

  updateAttachment(
    songId: number,
    attachmentId: number,
    payload: UpsertSongAttachmentPayload
  ): Observable<ApiSuccessResponse<SongAttachment>> {
    return this.http.put<ApiSuccessResponse<SongAttachment>>(
      `${this.baseUrl}/${songId}/attachments/${attachmentId}`,
      payload
    );
  }

  deleteAttachment(songId: number, attachmentId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${songId}/attachments/${attachmentId}`);
  }
}
