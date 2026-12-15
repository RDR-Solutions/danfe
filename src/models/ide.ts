export interface Ide {
  /** Código da UF do emitente */
  cUF?: string;
  /** Código numérico que compõe a chave de acesso */
  cNF?: string;
  /** Modelo do documento: `55` (NF-e) ou `65` (NFC-e) */
  mod?: string;
  natOp?: string;
  /** Tipo da operação: 0 = entrada, 1 = saída */
  tpNF?: string;
  idDest?: string;
  finNFe?: string;
  indFinal?: string;
  indPres?: string;
  indIntermed?: string;
  verProc?: string;
  /** Tipo de ambiente: 1 = produção, 2 = homologação */
  tpAmb?: string;
  /** Tipo de emissão; na NFC-e, 9 = contingência off-line */
  tpEmis?: string;
  cDV?: string;
  nNF?: string;
  serie?: string;
  dEmi?: string;
  /** Data/hora de emissão como declarada no XML (sem converter para UTC) */
  dhEmi?: string;
  dhSaiEnt?: string;
}
