import { EntityStatus } from './api.model';

export interface SongSummary {
  id: number;
  titulo: string;
  grupoAutor: string | null;
  tom: string | null;
  descricao: string | null;
  status: EntityStatus;
  criadoEm: string;
  atualizadoEm: string;
}

export interface SongLink {
  id: number;
  url: string;
  descricao: string | null;
  musicaId: number;
}

export interface SongAttachment {
  id: number;
  nome: string | null;
  conteudo: string;
  musicaId: number;
}

export interface SongDetail extends SongSummary {
  links: SongLink[];
  anexos: SongAttachment[];
}

export interface UpsertSongPayload {
  titulo: string;
  grupoAutor?: string | null;
  tom?: string | null;
  descricao?: string | null;
}

export interface UpsertSongLinkPayload {
  url: string;
  descricao?: string | null;
}

export interface UpsertSongAttachmentPayload {
  nome?: string | null;
  conteudo: string;
}

export interface SongFilterParams {
  titulo?: string;
  grupoAutor?: string;
  tom?: string;
  status?: EntityStatus | '';
  page?: number;
  limit?: number;
  sort?: string;
}
