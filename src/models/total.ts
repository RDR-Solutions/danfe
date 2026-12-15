import type { TotalIbsCbs } from './total-ibs-cbs';

export interface Total {
  vBC?: string;
  vICMS?: string;
  vICMSDeson?: string;
  vBCST?: string;
  vST?: string;
  vProd?: string;
  vDesc?: string;
  vFrete?: string;
  vSeg?: string;
  vIPI?: string;
  vPIS?: string;
  vCOFINS?: string;
  vPISST?: string;
  vCOFINSST?: string;
  vOutro?: string;
  vNF?: string;
  vTotTrib?: string;
  valotTotalTributos?: string;
  /** Fundo de Combate à Pobreza (`vFCP`) */
  vFCP?: string;
  vFCPST?: string;
  vFCPSTRet?: string;
  /** Imposto de Importação (`vII`) */
  vII?: string;
  vIPIDevol?: string;
  /** Totais de IBS e CBS (`IBSCBSTot`) */
  IBSCBSTot?: TotalIbsCbs;
  /** Total do Imposto Seletivo (`ISTot/vIS`) */
  vIS?: string;
  /** Valor total da nota com IBS, CBS e IS (`vNFTot`) */
  vNFTot?: string;
}
