import { EntityStatus } from './api.model';

export interface Instrument {
  id: number;
  nome: string;
  status: EntityStatus;
}

export interface InstrumentSummary {
  id: number;
  nome: string;
}

export interface UpsertInstrumentPayload {
  nome: string;
  status?: EntityStatus;
}

export interface InstrumentFilterParams {
  nome?: string;
  status?: EntityStatus | '';
  page?: number;
  limit?: number;
}
