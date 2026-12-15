import type { EnderEmit } from './ender-emit';

export interface Emit {
  CNPJ?: string;
  CPF?: string;
  xNome?: string;
  xFant?: string;
  IE?: string;
  IM?: string;
  /** Código de regime tributário */
  CRT?: string;
  enderEmit?: EnderEmit;
}
