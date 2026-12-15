/**
 * Grupo `imposto` de um item (`det/imposto`).
 *
 * Durante a transição da reforma tributária os dois regimes convivem no mesmo
 * item: o antigo (`ICMS`, `PIS`, `COFINS`) e o novo (`IBSCBS`, `IS`). Todos
 * são opcionais.
 */
export interface Imposto {
  /** Valor aproximado total de tributos do item (`vTotTrib`) */
  vTotTrib?: string;
  ICMS?: Icms;
  PIS?: Pis;
  COFINS?: Cofins;
  /** Imposto Seletivo (`IS`) */
  IS?: ImpostoSeletivo;
  IBSCBS?: IbsCbs;
}

/**
 * Grupo `ICMS`. No XML há um único filho cujo nome é a variante do CST
 * (`ICMS00`, `ICMS40`, `ICMSSN102`…); aqui a variante é achatada: `grupo`
 * guarda o nome do filho e os demais campos são a união dos valores possíveis.
 */
export interface Icms {
  /** Nome do grupo no XML — `ICMS00`, `ICMS40`, `ICMSSN102`… */
  grupo?: string;
  orig?: string;
  /** `CST` no regime normal, `CSOSN` no Simples Nacional */
  cst?: string;
  modBC?: string;
  vBC?: string;
  pICMS?: string;
  vICMS?: string;
  pFCP?: string;
  vFCP?: string;
  vBCST?: string;
  vST?: string;
}

/** Base comum de `PIS` e `COFINS` (variante achatada, como em `Icms`) */
export interface Contribuicao {
  /** Nome do grupo no XML — `PISAliq`, `PISNT`, `COFINSAliq`… */
  grupo?: string;
  cst?: string;
  vBC?: string;
  /** `pPIS` ou `pCOFINS` */
  aliquota?: string;
  /** `vPIS` ou `vCOFINS` */
  valor?: string;
}

export type Pis = Contribuicao;
export type Cofins = Contribuicao;

/** Imposto Seletivo (`IS`) de um item */
export interface ImpostoSeletivo {
  CSTIS?: string;
  cClassTribIS?: string;
  vBCIS?: string;
  pIS?: string;
  pISEspec?: string;
  uTrib?: string;
  qTrib?: string;
  vIS?: string;
}

/** Grupo `gRed` — redução de alíquota */
export interface ReducaoAliquota {
  pRedAliq?: string;
  pAliqEfet?: string;
}

/**
 * Um dos tributos de `gIBSCBS`: `gIBSUF`, `gIBSMun` ou `gCBS`.
 * Mesma forma nos três; mudam só os sufixos das tags (`pIBSUF`/`vIBSUF`,
 * `pIBSMun`/`vIBSMun`, `pCBS`/`vCBS`).
 */
export interface TributoIbsCbs {
  /** Alíquota (`pIBSUF`, `pIBSMun` ou `pCBS`) */
  aliquota?: string;
  /** `gRed` */
  reducao?: ReducaoAliquota;
  /** Valor (`vIBSUF`, `vIBSMun` ou `vCBS`) */
  valor?: string;
  /** `gDif/vDif` */
  valorDiferido?: string;
  /** `gDevTrib/vDevTrib` */
  valorDevolvido?: string;
  /** `gCredPres/vCredPres` */
  creditoPresumido?: string;
}

/** Grupo `gIBSCBS` de um item */
export interface GrupoIbsCbs {
  vBC?: string;
  gIBSUF?: TributoIbsCbs;
  gIBSMun?: TributoIbsCbs;
  vIBS?: string;
  gCBS?: TributoIbsCbs;
}

/**
 * Grupo `IBSCBS` de um item (NT 2025.002).
 * Ficam de fora: `gTribRegular`, `gTribCompraGov`, `gTransfCred`, `gALCZFMCBS`.
 * Do `gIBSCBSMono` só são lidos os totais do item.
 */
export interface IbsCbs {
  CST?: string;
  cClassTrib?: string;
  gIBSCBS?: GrupoIbsCbs;
  /** `gIBSCBSMono/vTotIBSMonoItem` */
  vTotIBSMonoItem?: string;
  /** `gIBSCBSMono/vTotCBSMonoItem` */
  vTotCBSMonoItem?: string;
}
