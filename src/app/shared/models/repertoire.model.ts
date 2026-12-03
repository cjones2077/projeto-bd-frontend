import { EntityStatus } from './api.model';

export interface RepertoireSummary {
  id: number;
  data: string;
  descricao: string | null;
  status: EntityStatus;
  criadoEm: string;
  atualizadoEm: string;
}

export interface RepertoireSongItem {
  musicaId: number;
  titulo: string;
  grupoAutor: string | null;
  tomOriginal: string | null;
  tomExecucao: string | null;
  ordem: number | null;
}

export interface RepertoireMusicianItem {
  musicoId: number;
  nome: string;
  instrumentoId: number | null;
  instrumentoNome: string | null;
}

export interface RepertoireDetail extends RepertoireSummary {
  musicas: RepertoireSongItem[];
  musicos: RepertoireMusicianItem[];
}

export interface UpsertRepertoirePayload {
  data: string;
  descricao?: string | null;
}

export interface AddRepertoireSongPayload {
  musicaId: number;
  ordem?: number | null;
  tomExecucao?: string | null;
}

export interface UpdateRepertoireSongPayload {
  ordem?: number | null;
  tomExecucao?: string | null;
}

export interface ReorderRepertoireSongEntry {
  musicaId: number;
  ordem: number;
}

export interface ReorderRepertoireSongsPayload {
  musicas: ReorderRepertoireSongEntry[];
}

export interface AddRepertoireMusicianPayload {
  musicoId: number;
  instrumentoId?: number | null;
}

export interface UpdateRepertoireMusicianPayload {
  instrumentoId: number | null;
}

export interface RepertoireFilterParams {
  dataInicio?: string;
  dataFim?: string;
  descricao?: string;
  status?: EntityStatus | '';
  page?: number;
  limit?: number;
  sort?: string;
}
