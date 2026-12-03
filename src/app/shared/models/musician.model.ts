import { EntityStatus } from './api.model';
import { InstrumentSummary } from './instrument.model';

export interface Musician {
  id: number;
  nome: string;
  descricao: string | null;
  fotoUrl: string | null;
  usuarioId: number | null;
  status: EntityStatus;
  criadoEm: string;
  atualizadoEm: string;
  instrumentos: InstrumentSummary[];
}

export interface UpsertMusicianPayload {
  nome: string;
  descricao?: string | null;
  fotoUrl?: string | null;
  usuarioId?: number | null;
  instrumentosIds?: number[];
}

export interface MusicianFilterParams {
  nome?: string;
  instrumentoId?: number | null;
  status?: EntityStatus | '';
  page?: number;
  limit?: number;
  sort?: string;
}
