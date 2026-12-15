import type { Prod } from './prod';
import type { Imposto } from './imposto';

export interface Det {
  /** Atributo `nItem` */
  nItem?: string;
  prod?: Prod;
  imposto?: Imposto;
  /** Valor total do item (`det/vItem`, grupo VB) */
  vItem?: string;
}
