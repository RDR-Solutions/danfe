import type { ObsFisco } from './obs-fisco';

export interface InfAdic {
  infCpl?: string;
  /** Informações adicionais de interesse do fisco */
  infAdFisco?: string;
  /** Observações do fisco (grupo repetível) */
  obsFisco?: ObsFisco[];
}
