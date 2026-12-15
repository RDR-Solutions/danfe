/**
 * Tributo totalizado de `IBSCBSTot`: `gIBSUF`, `gIBSMun` ou `gCBS`.
 * Os três têm a mesma forma e mudam só a tag de valor (`vIBSUF`, `vIBSMun`, `vCBS`).
 */
export interface TotalTributoIbsCbs {
  /** `vDif` */
  vDif?: string;
  /** `vDevTrib` */
  vDevTrib?: string;
  /** Valor do tributo (`vIBSUF`, `vIBSMun` ou `vCBS`) */
  valor?: string;
  /** `vCredPres` */
  vCredPres?: string;
  /** `vCredPresCondSus` */
  vCredPresCondSus?: string;
}

/** Grupo `gIBS` de `IBSCBSTot` */
export interface TotalIbs {
  gIBSUF?: TotalTributoIbsCbs;
  gIBSMun?: TotalTributoIbsCbs;
  vIBS?: string;
  vCredPres?: string;
  vCredPresCondSus?: string;
}

/** Grupo `gMono` de `IBSCBSTot` — tributação monofásica */
export interface TotalMonofasico {
  vIBSMono?: string;
  vCBSMono?: string;
  vIBSMonoReten?: string;
  vCBSMonoReten?: string;
  vIBSMonoRet?: string;
  vCBSMonoRet?: string;
}

/** Grupo `IBSCBSTot` — totais de IBS e CBS da reforma tributária */
export interface TotalIbsCbs {
  vBCIBSCBS?: string;
  gIBS?: TotalIbs;
  gCBS?: TotalTributoIbsCbs;
  gMono?: TotalMonofasico;
}
