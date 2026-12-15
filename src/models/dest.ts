import type { EnderEmit } from './ender-emit';

export interface Dest {
  CPF?: string;
  CNPJ?: string;
  idEstrangeiro?: string;
  xNome?: string;
  enderDest?: EnderEmit;
}
