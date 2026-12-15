import type { CardPagamento } from './card-pagamento';

/** Meio de pagamento (formas de pagamento) */
export interface MP {
  /** Código `tPag` */
  cMP?: string;
  /** Descrição do `tPag` */
  cMPDesc?: string;
  /** Valor `vPag` */
  vMP?: string;
  card?: CardPagamento;
}
