import type { Danfe } from '../models/danfe';
import type { DadosDanfe } from '../models/dados-danfe';
import type { Emit } from '../models/emit';
import type { EnderEmit } from '../models/ender-emit';
import type { Dest } from '../models/dest';
import type { Ide } from '../models/ide';
import type { Det } from '../models/det';
import type { Prod } from '../models/prod';
import type { Total } from '../models/total';
import type { Pgto } from '../models/pgto';
import type { MP } from '../models/mp';
import type { CardPagamento } from '../models/card-pagamento';
import type { InfAdic } from '../models/inf-adic';
import type { ObsFisco } from '../models/obs-fisco';
import type { InfRespTec } from '../models/inf-resp-tec';
import type { Transp } from '../models/transp';
import type { Cobr } from '../models/cobr';
import type { ProtNFe } from '../models/prot-nfe';
import type { InfProt } from '../models/inf-prot';
import type {
  TotalIbsCbs,
  TotalIbs,
  TotalMonofasico,
  TotalTributoIbsCbs,
} from '../models/total-ibs-cbs';
import type {
  Imposto,
  Icms,
  Contribuicao,
  ImpostoSeletivo,
  IbsCbs,
  GrupoIbsCbs,
  TributoIbsCbs,
} from '../models/imposto';
import { first, asArray, nodeText } from '../parser/xml-utils';

type Raw = Record<string, unknown>;

function text(n: unknown): string {
  return nodeText(n) || '';
}

/** Texto aparado, ou `undefined` quando vazio/ausente. */
function opt(n: unknown): string | undefined {
  return text(n).trim() || undefined;
}

/** Nó como objeto (primeiro, se repetido). Elementos vazios (`''`) viram `undefined`. */
function obj(n: unknown): Raw | undefined {
  const v = first(n);
  return v != null && typeof v === 'object' ? (v as Raw) : undefined;
}

/** Filho por nome local (ignora prefixo de namespace e maiúsculas). */
function child(obj: Raw, localName: string): unknown {
  const want = localName.toLowerCase();
  for (const [key, value] of Object.entries(obj)) {
    const local = key.includes(':') ? key.slice(key.lastIndexOf(':') + 1) : key;
    if (local.toLowerCase() === want) return value;
  }
  return undefined;
}

function num(n: unknown): string {
  const s = text(n);
  return s === '' ? '0' : s;
}

/** Map nfeProc or standalone NFe to Danfe (NFC-e or NFe) */
export function fromMapNFe(root: Raw): Danfe | null {
  let nfeBlock: Raw | undefined;
  let protNFeBlock: Raw | undefined;

  if (root['nfeProc'] != null) {
    const nfeProc = first(root['nfeProc']) as Raw | undefined;
    if (nfeProc && typeof nfeProc === 'object') {
      nfeBlock = first(nfeProc['NFe'] ?? nfeProc['nfe']) as Raw | undefined;
      protNFeBlock = first(nfeProc['protNFe'] ?? nfeProc['protnfe']) as Raw | undefined;
    }
  } else if (root['NFe'] != null || root['nfe'] != null) {
    nfeBlock = first(root['NFe'] ?? root['nfe']) as Raw | undefined;
  }

  if (!nfeBlock || typeof nfeBlock !== 'object') return null;

  const infNFe = first(nfeBlock['infNFe'] ?? nfeBlock['infnfe']) as Raw | undefined;
  if (!infNFe || typeof infNFe !== 'object') return null;

  // Modelo do documento: 55 = NFe, 65 = NFCe. Qualquer outro (ou ausente) não é suportado.
  const ide = obj(infNFe['ide']);
  const mod = text(ide?.['mod']).trim();
  if (mod !== '55' && mod !== '65') return null;
  const tipo: 'NFCe' | 'NFe' = mod === '65' ? 'NFCe' : 'NFe';

  const emit = buildEmitNFe(infNFe);
  const dest = buildDestNFe(infNFe);
  const ideMapped = buildIdeNFe(infNFe);
  const det = buildDetNFe(infNFe);
  const total = buildTotalNFe(infNFe);
  const pgto = buildPgtoNFe(infNFe);
  const infAdic = buildInfAdicNFe(infNFe);
  const transp = buildTranspNFe(infNFe);
  const cobr = buildCobrNFe(infNFe);
  const entregaRaw = obj(infNFe['entrega']);
  const infRespTec = buildInfRespTec(infNFe);

  let chaveNota: string | undefined;
  const idAttr = infNFe['@_Id'] ?? infNFe['@_id'];
  if (idAttr != null) {
    chaveNota = String(idAttr).replace(/^NFe/, '');
  }

  const protNFe = buildProtNFe(protNFeBlock);

  const dados: DadosDanfe = {
    emit,
    dest,
    ide: ideMapped,
    det,
    total,
    pgto,
    chaveNota,
    infAdic: Object.keys(infAdic).length ? infAdic : undefined,
    transp: transp.transporta ? transp : undefined,
    cobr: cobr.fat || (cobr.dup && cobr.dup.length > 0) ? cobr : undefined,
    entrega: entregaRaw ? buildEnder(entregaRaw) : undefined,
    xNomeEntrega: entregaRaw ? opt(entregaRaw['xNome']) : undefined,
    infRespTec,
  };

  // infNFeSupl é irmão de infNFe dentro de NFe (nfeBlock), não filho de infNFe
  const supl = first(
    child(nfeBlock, 'infNFeSupl') ?? child(nfeBlock, 'infnfesupl')
  ) as Raw | undefined;
  let qrcodePrinter = '';
  let urlConsulta: string | undefined;
  if (supl && typeof supl === 'object') {
    const qrNode =
      child(supl, 'qrCode') ?? child(supl, 'qrCod') ?? child(supl, 'qrcode');
    const urlNode = child(supl, 'urlChave');
    qrcodePrinter = text(first(qrNode)) || text(first(urlNode));
    urlConsulta = text(first(urlNode)).trim() || undefined;
  }

  return {
    tipo,
    dados,
    qrcodePrinter: qrcodePrinter || undefined,
    urlConsulta: urlConsulta || undefined,
    protNFe: protNFe.infProt ? protNFe : undefined,
  };
}

/** Endereço (`enderEmit`, `enderDest`, `entrega`): mesmas tags nos três grupos. */
function buildEnder(ender: Raw): EnderEmit {
  return {
    xLgr: opt(ender['xLgr']),
    nro: opt(ender['nro']),
    xCpl: opt(ender['xCpl']),
    xBairro: opt(ender['xBairro']),
    cMun: opt(ender['cMun']),
    xMun: opt(ender['xMun']),
    uF: opt(ender['UF'] ?? ender['uF']),
    cEP: opt(ender['CEP'] ?? ender['cEP']),
  };
}

function buildEmitNFe(inf: Raw): Emit {
  const emitRaw = obj(inf['emit']);
  if (!emitRaw) return {};

  const ender = obj(emitRaw['enderEmit'] ?? emitRaw['ender']);

  return {
    CNPJ: opt(emitRaw['CNPJ']),
    CPF: opt(emitRaw['CPF']),
    xNome: opt(emitRaw['xNome']),
    xFant: opt(emitRaw['xFant']),
    IE: opt(emitRaw['IE']),
    IM: opt(emitRaw['IM']),
    CRT: opt(emitRaw['CRT']),
    enderEmit: ender ? buildEnder(ender) : undefined,
  };
}

function buildDestNFe(inf: Raw): Dest {
  const destRaw = obj(inf['dest']);
  if (!destRaw) return {};

  const ender = obj(destRaw['enderDest']);

  return {
    CPF: opt(destRaw['CPF']),
    CNPJ: opt(destRaw['CNPJ']),
    idEstrangeiro: opt(destRaw['idEstrangeiro']),
    xNome: opt(destRaw['xNome']),
    enderDest: ender ? buildEnder(ender) : undefined,
  };
}

function buildIdeNFe(inf: Raw): Ide {
  const ideRaw = obj(inf['ide']);
  if (!ideRaw) return {};

  return {
    cUF: opt(ideRaw['cUF']),
    cNF: opt(ideRaw['cNF']),
    mod: opt(ideRaw['mod']),
    natOp: opt(ideRaw['natOp']),
    tpNF: opt(ideRaw['tpNF']),
    idDest: opt(ideRaw['idDest']),
    finNFe: opt(ideRaw['finNFe']),
    indFinal: opt(ideRaw['indFinal']),
    indPres: opt(ideRaw['indPres']),
    indIntermed: opt(ideRaw['indIntermed']),
    verProc: opt(ideRaw['verProc']),
    tpAmb: opt(ideRaw['tpAmb']),
    tpEmis: opt(ideRaw['tpEmis']),
    cDV: opt(ideRaw['cDV']),
    nNF: opt(ideRaw['nNF']),
    serie: opt(ideRaw['serie'] ?? ideRaw['cSerie']),
    dEmi: opt(ideRaw['dEmi']),
    dhEmi: opt(ideRaw['dhEmi'] ?? ideRaw['dEmi']),
    dhSaiEnt: opt(ideRaw['dhSaiEnt']),
  };
}

function buildDetNFe(inf: Raw): Det[] {
  const detList = asArray(inf['det']);
  const out: Det[] = [];

  for (const d of detList) {
    const detObj = typeof d === 'object' && d !== null ? (d as Raw) : {};
    const prodRaw = obj(detObj['prod']);
    if (!prodRaw) continue;

    const prod: Prod = {
      cProd: opt(prodRaw['cProd']),
      xProd: opt(prodRaw['xProd']),
      NCM: opt(prodRaw['NCM']),
      CFOP: opt(prodRaw['CFOP']),
      uCom: opt(prodRaw['uCom']),
      qCom: num(prodRaw['qCom']),
      vUnCom: num(prodRaw['vUnCom']),
      vProd: num(prodRaw['vProd']),
      vDesc: num(prodRaw['vDesc']),
      vFrete: opt(prodRaw['vFrete']),
      vSeg: opt(prodRaw['vSeg']),
      vOutro: opt(prodRaw['vOutro']),
      cEAN: opt(prodRaw['cEAN']),
      cEANTrib: opt(prodRaw['cEANTrib']),
      CEST: opt(prodRaw['CEST']),
      indEscala: opt(prodRaw['indEscala']),
      cBenef: opt(prodRaw['cBenef']),
      uTrib: opt(prodRaw['uTrib']),
      qTrib: opt(prodRaw['qTrib']),
      vUnTrib: opt(prodRaw['vUnTrib']),
      indTot: opt(prodRaw['indTot']),
      nItemPed: opt(prodRaw['nItemPed']),
    };

    const impostoRaw = obj(detObj['imposto']);
    out.push({
      nItem: opt(detObj['@_nItem']),
      prod,
      imposto: impostoRaw ? buildImposto(impostoRaw) : undefined,
      vItem: opt(detObj['vItem']),
    });
  }
  return out;
}

/** Variante de um grupo (ICMS/PIS/COFINS): único filho, cujo nome identifica o CST. */
function variant(group: Raw): { name: string; values?: Raw } | undefined {
  const entry = Object.entries(group).find(([key]) => !key.startsWith('@_'));
  if (!entry) return undefined;
  return { name: entry[0], values: obj(entry[1]) };
}

function buildIcms(group: Raw): Icms {
  const v = variant(group);
  if (!v) return {};
  const x = v.values;
  return {
    grupo: v.name,
    orig: opt(x?.['orig']),
    cst: opt(x?.['CST'] ?? x?.['CSOSN']),
    modBC: opt(x?.['modBC']),
    vBC: opt(x?.['vBC']),
    pICMS: opt(x?.['pICMS']),
    vICMS: opt(x?.['vICMS']),
    pFCP: opt(x?.['pFCP']),
    vFCP: opt(x?.['vFCP']),
    vBCST: opt(x?.['vBCST']),
    vST: opt(x?.['vST']),
  };
}

/** PIS ou COFINS; `sufixo` monta `p$sufixo` e `v$sufixo`. */
function buildContribuicao(group: Raw, sufixo: 'PIS' | 'COFINS'): Contribuicao {
  const v = variant(group);
  if (!v) return {};
  const x = v.values;
  return {
    grupo: v.name,
    cst: opt(x?.['CST']),
    vBC: opt(x?.['vBC']),
    aliquota: opt(x?.[`p${sufixo}`]),
    valor: opt(x?.[`v${sufixo}`]),
  };
}

function buildImpostoSeletivo(raw: Raw): ImpostoSeletivo {
  return {
    CSTIS: opt(raw['CSTIS']),
    cClassTribIS: opt(raw['cClassTribIS']),
    vBCIS: opt(raw['vBCIS']),
    pIS: opt(raw['pIS']),
    pISEspec: opt(raw['pISEspec']),
    uTrib: opt(raw['uTrib']),
    qTrib: opt(raw['qTrib']),
    vIS: opt(raw['vIS']),
  };
}

/**
 * Lê um valor que pode vir dentro de um subgrupo (`gDif/vDif`) ou direto
 * (`vDif`): a NT 2025.002 ainda está em revisão e as duas formas aparecem.
 */
function subgrupo(raw: Raw, grupo: string, tag: string): string | undefined {
  const g = obj(raw[grupo]);
  return g ? opt(g[tag]) : opt(raw[tag]);
}

/** `gIBSUF`, `gIBSMun` ou `gCBS` de um item; `sufixo` é `IBSUF`, `IBSMun` ou `CBS`. */
function buildTributoIbsCbs(raw: Raw, sufixo: string): TributoIbsCbs {
  const gRed = obj(raw['gRed']);
  return {
    aliquota: opt(raw[`p${sufixo}`]),
    reducao: gRed
      ? { pRedAliq: opt(gRed['pRedAliq']), pAliqEfet: opt(gRed['pAliqEfet']) }
      : undefined,
    valor: opt(raw[`v${sufixo}`]),
    valorDiferido: subgrupo(raw, 'gDif', 'vDif'),
    valorDevolvido: subgrupo(raw, 'gDevTrib', 'vDevTrib'),
    creditoPresumido: subgrupo(raw, 'gCredPres', 'vCredPres'),
  };
}

function buildGrupoIbsCbs(raw: Raw): GrupoIbsCbs {
  const uf = obj(raw['gIBSUF']);
  const mun = obj(raw['gIBSMun']);
  const cbs = obj(raw['gCBS']);
  return {
    vBC: opt(raw['vBC']),
    gIBSUF: uf ? buildTributoIbsCbs(uf, 'IBSUF') : undefined,
    gIBSMun: mun ? buildTributoIbsCbs(mun, 'IBSMun') : undefined,
    vIBS: opt(raw['vIBS']),
    gCBS: cbs ? buildTributoIbsCbs(cbs, 'CBS') : undefined,
  };
}

function buildIbsCbs(raw: Raw): IbsCbs {
  const grupo = obj(raw['gIBSCBS']);
  const mono = obj(raw['gIBSCBSMono']);
  return {
    CST: opt(raw['CST']),
    cClassTrib: opt(raw['cClassTrib']),
    gIBSCBS: grupo ? buildGrupoIbsCbs(grupo) : undefined,
    vTotIBSMonoItem: opt(mono?.['vTotIBSMonoItem']),
    vTotCBSMonoItem: opt(mono?.['vTotCBSMonoItem']),
  };
}

function buildImposto(raw: Raw): Imposto {
  const icms = obj(raw['ICMS']);
  const pis = obj(raw['PIS']);
  const cofins = obj(raw['COFINS']);
  const is = obj(raw['IS']);
  const ibsCbs = obj(raw['IBSCBS']);
  return {
    vTotTrib: opt(raw['vTotTrib']),
    ICMS: icms ? buildIcms(icms) : undefined,
    PIS: pis ? buildContribuicao(pis, 'PIS') : undefined,
    COFINS: cofins ? buildContribuicao(cofins, 'COFINS') : undefined,
    IS: is ? buildImpostoSeletivo(is) : undefined,
    IBSCBS: ibsCbs ? buildIbsCbs(ibsCbs) : undefined,
  };
}

/** Tributo totalizado de `IBSCBSTot`; `sufixo` é `IBSUF`, `IBSMun` ou `CBS`. */
function buildTotalTributo(raw: Raw, sufixo: string): TotalTributoIbsCbs {
  return {
    vDif: subgrupo(raw, 'gDif', 'vDif'),
    vDevTrib: subgrupo(raw, 'gDevTrib', 'vDevTrib'),
    valor: opt(raw[`v${sufixo}`]),
    vCredPres: opt(raw['vCredPres']),
    vCredPresCondSus: opt(raw['vCredPresCondSus']),
  };
}

function buildTotalIbsCbs(raw: Raw): TotalIbsCbs {
  const ibsRaw = obj(raw['gIBS']);
  const cbsRaw = obj(raw['gCBS']);
  const monoRaw = obj(raw['gMono']);

  let gIBS: TotalIbs | undefined;
  if (ibsRaw) {
    const uf = obj(ibsRaw['gIBSUF']);
    const mun = obj(ibsRaw['gIBSMun']);
    gIBS = {
      gIBSUF: uf ? buildTotalTributo(uf, 'IBSUF') : undefined,
      gIBSMun: mun ? buildTotalTributo(mun, 'IBSMun') : undefined,
      vIBS: opt(ibsRaw['vIBS']),
      vCredPres: opt(ibsRaw['vCredPres']),
      vCredPresCondSus: opt(ibsRaw['vCredPresCondSus']),
    };
  }

  let gMono: TotalMonofasico | undefined;
  if (monoRaw) {
    gMono = {
      vIBSMono: opt(monoRaw['vIBSMono']),
      vCBSMono: opt(monoRaw['vCBSMono']),
      vIBSMonoReten: opt(monoRaw['vIBSMonoReten']),
      vCBSMonoReten: opt(monoRaw['vCBSMonoReten']),
      vIBSMonoRet: opt(monoRaw['vIBSMonoRet']),
      vCBSMonoRet: opt(monoRaw['vCBSMonoRet']),
    };
  }

  return {
    vBCIBSCBS: opt(raw['vBCIBSCBS']),
    gIBS,
    gCBS: cbsRaw ? buildTotalTributo(cbsRaw, 'CBS') : undefined,
    gMono,
  };
}

function buildTotalNFe(inf: Raw): Total {
  const totalRaw = obj(inf['total']);
  if (!totalRaw)
    return { vNF: '0', vProd: '0', vDesc: '0', vFrete: '0', vOutro: '0', vTotTrib: '0' };

  // Valores de ICMSTot; na falta dele, tenta direto em `total`.
  const src: Raw = obj(totalRaw['ICMSTot']) ?? totalRaw;
  const vTotTrib = text(src['vTotTrib']);

  const ibsCbsTot = obj(totalRaw['IBSCBSTot']);
  const isTot = obj(totalRaw['ISTot']);

  return {
    vNF: num(src['vNF']),
    vProd: num(src['vProd']),
    vBC: num(src['vBC']),
    vICMS: num(src['vICMS']),
    vICMSDeson: num(src['vICMSDeson']),
    vBCST: num(src['vBCST']),
    vST: num(src['vST']),
    vPIS: num(src['vPIS']),
    vCOFINS: num(src['vCOFINS']),
    vPISST: num(src['vPISST']),
    vCOFINSST: num(src['vCOFINSST']),
    vDesc: num(src['vDesc']),
    vFrete: num(src['vFrete']),
    vSeg: num(src['vSeg']),
    vIPI: num(src['vIPI']),
    vOutro: num(src['vOutro']),
    vFCP: num(src['vFCP']),
    vFCPST: num(src['vFCPST']),
    vFCPSTRet: num(src['vFCPSTRet']),
    vII: num(src['vII']),
    vIPIDevol: num(src['vIPIDevol']),
    vTotTrib,
    valotTotalTributos: vTotTrib.trim() || undefined,
    IBSCBSTot: ibsCbsTot ? buildTotalIbsCbs(ibsCbsTot) : undefined,
    vIS: opt(isTot?.['vIS']),
    vNFTot: opt(totalRaw['vNFTot']),
  };
}

/**
 * Descrição de `tPag` (tabela da NF-e, conforme danfe 3.2.0).
 * Divergências propositais do upstream (textos curtos para cupom térmico):
 * `18` = "Transferência" e `21` = "Crédito em Loja".
 */
const FORMAS_PAGAMENTO: Record<string, string> = {
  '01': 'Dinheiro',
  '02': 'Cheque',
  '03': 'Cartão de Crédito',
  '04': 'Cartão de Débito',
  '05': 'Crédito Loja',
  '10': 'Vale Alimentação',
  '11': 'Vale Refeição',
  '12': 'Vale Presente',
  '13': 'Vale Combustível',
  '14': 'Duplicata Mercantil',
  '15': 'Boleto Bancário',
  '16': 'Depósito Bancário',
  '17': 'PIX',
  '18': 'Transferência',
  '19': 'Cashback, Cartão Fidelidade',
  '20': 'Programas de Pontos',
  '21': 'Crédito em Loja',
  '90': 'Sem Pagamento',
  '99': 'Outros',
};

//descricao do pagamento
function getDescriptionOfPayment(cMP: string): string {
  return FORMAS_PAGAMENTO[cMP] ?? 'Outro';
}

function buildCard(raw: Raw | undefined): CardPagamento | undefined {
  if (!raw) return undefined;
  const card: CardPagamento = {
    tpIntegra: opt(raw['tpIntegra']),
    CNPJ: opt(raw['CNPJ']),
    tBand: opt(raw['tBand']),
    cAut: opt(raw['cAut']),
  };
  return Object.values(card).some((v) => v !== undefined) ? card : undefined;
}

function buildPgtoNFe(inf: Raw): Pgto | undefined {
  // NFe 4.0 usa <pag>; outros layouts podem usar <pgto>
  const pgtoRaw = obj(inf['pag'] ?? inf['pgto']);
  if (!pgtoRaw) return undefined;

  const detPagList = asArray(pgtoRaw['detPag'] ?? pgtoRaw['det']);
  const formas: MP[] = [];

  for (const d of detPagList) {
    const mo = typeof d === 'object' && d !== null ? (d as Raw) : {};
    const cMP = text(mo['tPag'] ?? mo['cMP']).trim();
    const cMPDesc = getDescriptionOfPayment(cMP);
    const vMP = num(mo['vPag'] ?? mo['vMP']);
    if (cMP || vMP !== '0') {
      formas.push({
        cMP: cMP || undefined,
        cMPDesc,
        vMP,
        card: buildCard(obj(mo['card'])),
      });
    }
  }

  const vTroco = num(pgtoRaw['vTroco']);
  return { formas, vTroco: vTroco !== '0' ? vTroco : undefined };
}

function buildInfAdicNFe(inf: Raw): InfAdic {
  const adic = obj(inf['infAdic']);
  if (!adic) return {};

  const out: InfAdic = {};
  const infCpl = text(adic['infCpl']).trim();
  if (infCpl) out.infCpl = infCpl;
  const infAdFisco = text(adic['infAdFisco']).trim();
  if (infAdFisco) out.infAdFisco = infAdFisco;

  const obsFisco: ObsFisco[] = [];
  for (const o of asArray(adic['obsFisco'])) {
    if (typeof o !== 'object' || o === null) continue;
    const r = o as Raw;
    obsFisco.push({ xCampo: opt(r['@_xCampo']), xTexto: opt(r['xTexto']) });
  }
  if (obsFisco.length) out.obsFisco = obsFisco;

  return out;
}

function buildInfRespTec(inf: Raw): InfRespTec | undefined {
  const raw = obj(inf['infRespTec']);
  if (!raw) return undefined;
  return {
    CNPJ: opt(raw['CNPJ']),
    xContato: opt(raw['xContato']),
    email: opt(raw['email']),
    fone: opt(raw['fone']),
  };
}

function buildTranspNFe(inf: Raw): Transp {
  const transpRaw = obj(inf['transp']);
  if (!transpRaw) return {};
  const transporta = obj(transpRaw['transporta']);
  if (!transporta) return {};
  return {
    transporta: {
      xNome: opt(transporta['xNome']),
      xEnder: opt(transporta['xEnder']),
      xMun: opt(transporta['xMun']),
      uf: opt(transporta['UF'] ?? transporta['uf']),
    },
  };
}

function buildCobrNFe(inf: Raw): Cobr {
  const cobrRaw = obj(inf['cobr']);
  if (!cobrRaw) return {};

  const fat = obj(cobrRaw['fat']);
  const dupList = asArray(cobrRaw['dup']);
  const dup = dupList.map((d) => {
    const o = typeof d === 'object' && d !== null ? (d as Raw) : {};
    return {
      nDup: opt(o['nDup']),
      dVenc: opt(o['dVenc']),
      vDup: num(o['vDup']),
    };
  });

  return {
    fat: fat
      ? {
          nFat: opt(fat['nFat']),
          vOrig: num(fat['vOrig']),
          vLiq: num(fat['vLiq']),
        }
      : undefined,
    dup: dup.length ? dup : undefined,
  };
}

function buildProtNFe(protBlock: Raw | undefined): ProtNFe {
  if (!protBlock || typeof protBlock !== 'object') return {};
  const infProt = obj(protBlock['infProt']);
  if (!infProt) return {};
  const inf: InfProt = {
    tpAmb: opt(infProt['tpAmb']),
    verAplic: opt(infProt['verAplic']),
    chNFe: opt(infProt['chNFe']),
    nProt: opt(infProt['nProt']),
    dhRecbto: opt(infProt['dhRecbto']),
    digVal: opt(infProt['digVal']),
    cStat: opt(infProt['cStat']),
    xMotivo: opt(infProt['xMotivo']),
    cMsg: opt(infProt['cMsg']),
    xMsg: opt(infProt['xMsg']),
  };
  return Object.values(inf).some((v) => v !== undefined) ? { infProt: inf } : {};
}
