import { describe, expect, it } from 'vitest';
import { parseDanfeFromString } from '../src/parser/index';

const NFCE = `<?xml version="1.0" encoding="UTF-8"?>
<nfeProc xmlns="http://www.portalfiscal.inf.br/nfe">
  <NFe>
    <infNFe Id="NFe35240112345678000190650010000000011000000019" versao="4.00">
      <ide>
        <cUF>35</cUF><cNF>00000001</cNF><natOp>VENDA</natOp><mod>65</mod>
        <serie>1</serie><nNF>1</nNF><dhEmi>2024-01-10T10:15:00-03:00</dhEmi>
        <tpNF>1</tpNF><idDest>1</idDest><tpAmb>2</tpAmb><tpEmis>1</tpEmis>
        <cDV>9</cDV><finNFe>1</finNFe><indFinal>1</indFinal><indPres>1</indPres>
        <verProc>1.0</verProc>
      </ide>
      <emit>
        <CNPJ>12345678000190</CNPJ><xNome>EMPRESA LTDA</xNome><xFant>EMPRESA</xFant>
        <enderEmit>
          <xLgr>RUA A</xLgr><nro>10</nro><xCpl>SALA 2</xCpl><xBairro>CENTRO</xBairro>
          <cMun>3550308</cMun><xMun>SAO PAULO</xMun><UF>SP</UF><CEP>01000000</CEP>
        </enderEmit>
        <IE>111</IE><CRT>1</CRT>
      </emit>
      <dest><CPF>12345678909</CPF><xNome>CLIENTE</xNome></dest>
      <det nItem="1">
        <prod>
          <cProd>1</cProd><cEAN>SEM GTIN</cEAN><xProd>PRODUTO</xProd><NCM>22021000</NCM>
          <CFOP>5102</CFOP><uCom>UN</uCom><qCom>2.0000</qCom><vUnCom>5.00</vUnCom>
          <vProd>10.00</vProd><cEANTrib>SEM GTIN</cEANTrib><uTrib>UN</uTrib>
          <qTrib>2.0000</qTrib><vUnTrib>5.00</vUnTrib><vFrete>1.00</vFrete><indTot>1</indTot>
        </prod>
        <imposto>
          <vTotTrib>1.50</vTotTrib>
          <ICMS><ICMSSN102><orig>0</orig><CSOSN>102</CSOSN></ICMSSN102></ICMS>
          <PIS><PISNT><CST>07</CST></PISNT></PIS>
          <COFINS><COFINSAliq><CST>01</CST><vBC>10.00</vBC><pCOFINS>3.00</pCOFINS><vCOFINS>0.30</vCOFINS></COFINSAliq></COFINS>
          <IS><CSTIS>000</CSTIS><vIS>0.10</vIS></IS>
          <IBSCBS>
            <CST>000</CST><cClassTrib>000001</cClassTrib>
            <gIBSCBS>
              <vBC>10.00</vBC>
              <gIBSUF><pIBSUF>0.10</pIBSUF><gRed><pRedAliq>10</pRedAliq><pAliqEfet>0.09</pAliqEfet></gRed><vIBSUF>0.01</vIBSUF></gIBSUF>
              <gIBSMun><pIBSMun>0.00</pIBSMun><vIBSMun>0.00</vIBSMun></gIBSMun>
              <vIBS>0.01</vIBS>
              <gCBS><pCBS>0.90</pCBS><vCBS>0.09</vCBS></gCBS>
            </gIBSCBS>
            <gIBSCBSMono><vTotIBSMonoItem>0.02</vTotIBSMonoItem><vTotCBSMonoItem>0.03</vTotCBSMonoItem></gIBSCBSMono>
          </IBSCBS>
        </imposto>
        <vItem>10.00</vItem>
      </det>
      <total>
        <ICMSTot><vBC>0.00</vBC><vICMS>0.00</vICMS><vProd>10.00</vProd><vFrete>1.00</vFrete><vSeg>0.50</vSeg><vDesc>0.00</vDesc><vOutro>0.00</vOutro><vNF>11.50</vNF><vTotTrib>1.50</vTotTrib></ICMSTot>
        <ISTot><vIS>0.10</vIS></ISTot>
        <IBSCBSTot>
          <vBCIBSCBS>10.00</vBCIBSCBS>
          <gIBS><gIBSUF><vDif>0.00</vDif><vIBSUF>0.01</vIBSUF></gIBSUF><vIBS>0.01</vIBS></gIBS>
          <gCBS><vCBS>0.09</vCBS></gCBS>
          <gMono><vIBSMono>0.02</vIBSMono></gMono>
        </IBSCBSTot>
        <vNFTot>11.70</vNFTot>
      </total>
      <pag>
        <detPag><indPag>0</indPag><tPag>03</tPag><vPag>11.50</vPag><card><tpIntegra>1</tpIntegra><tBand>01</tBand><cAut>123</cAut></card></detPag>
        <detPag><tPag>17</tPag><vPag>1.00</vPag></detPag>
      </pag>
      <infAdic>
        <infAdFisco>FISCO</infAdFisco><infCpl>COMPLEMENTAR</infCpl>
        <obsFisco xCampo="CAMPO1"><xTexto>TEXTO1</xTexto></obsFisco>
        <obsFisco xCampo="CAMPO2"><xTexto>TEXTO2</xTexto></obsFisco>
      </infAdic>
      <entrega><xNome>RECEBEDOR</xNome><xLgr>RUA B</xLgr><nro>20</nro></entrega>
      <infRespTec><CNPJ>99999999000199</CNPJ><xContato>FULANO</xContato><email>a@b.c</email><fone>11999999999</fone></infRespTec>
    </infNFe>
    <infNFeSupl><qrCode>http://qr</qrCode><urlChave>http://consulta</urlChave></infNFeSupl>
  </NFe>
  <protNFe>
    <infProt><tpAmb>2</tpAmb><nProt>135240000000001</nProt><dhRecbto>2024-01-10T10:15:05-03:00</dhRecbto><cStat>100</cStat><xMotivo>Autorizado</xMotivo></infProt>
  </protNFe>
</nfeProc>`;

describe('parseDanfeFromString', () => {
  it('detecta o tipo pelo modelo (65 = NFCe) e nao por tpNF', () => {
    const danfe = parseDanfeFromString(NFCE);
    expect(danfe?.tipo).toBe('NFCe');
    const nfe = parseDanfeFromString(
      NFCE.replace('<mod>65</mod>', '<mod>55</mod>'),
    );
    expect(nfe?.tipo).toBe('NFe');
  });

  it('retorna null para modelo ausente ou desconhecido', () => {
    expect(parseDanfeFromString(NFCE.replace('<mod>65</mod>', ''))).toBeNull();
    expect(
      parseDanfeFromString(NFCE.replace('<mod>65</mod>', '<mod>59</mod>')),
    ).toBeNull();
  });

  it('le tPag/vPag e traduz a descricao', () => {
    const formas = parseDanfeFromString(NFCE)?.dados.pgto?.formas;
    expect(formas).toHaveLength(2);
    expect(formas?.[0]).toMatchObject({
      cMP: '03',
      cMPDesc: 'Cartão de Crédito',
      vMP: '11.50',
      card: { tpIntegra: '1', tBand: '01', cAut: '123' },
    });
    expect(formas?.[1]).toMatchObject({ cMP: '17', cMPDesc: 'PIX', vMP: '1.00' });
    expect(formas?.[1].card).toBeUndefined();
  });

  it('usa rotulos curtos para 18 e 21 e mantem os demais da tabela oficial', () => {
    const xml = NFCE.replace(
      /<pag>[\s\S]*?<\/pag>/,
      `<pag>
      <detPag><tPag>05</tPag><vPag>1.00</vPag></detPag>
      <detPag><tPag>18</tPag><vPag>2.00</vPag></detPag>
      <detPag><tPag>21</tPag><vPag>3.00</vPag></detPag>
      <detPag><tPag>90</tPag><vPag>0.00</vPag></detPag>
    </pag>`,
    );
    const formas = parseDanfeFromString(xml)?.dados.pgto?.formas?.map((f) => f.cMPDesc);
    expect(formas).toEqual(['Crédito Loja', 'Transferência', 'Crédito em Loja', 'Sem Pagamento']);
  });

  it('mapeia complemento do endereco do emitente e campos de identificacao', () => {
    const dados = parseDanfeFromString(NFCE)!.dados;
    expect(dados.emit?.enderEmit?.xCpl).toBe('SALA 2');
    expect(dados.emit).toMatchObject({ IE: '111', CRT: '1' });
    expect(dados.ide).toMatchObject({
      mod: '65',
      natOp: 'VENDA',
      tpEmis: '1',
      tpAmb: '2',
      dhEmi: '2024-01-10T10:15:00-03:00',
    });
    expect(dados.chaveNota).toBe('35240112345678000190650010000000011000000019');
  });

  it('mapeia entrega, responsavel tecnico e infAdic', () => {
    const dados = parseDanfeFromString(NFCE)!.dados;
    expect(dados.entrega).toMatchObject({ xLgr: 'RUA B', nro: '20' });
    expect(dados.xNomeEntrega).toBe('RECEBEDOR');
    expect(dados.infRespTec).toMatchObject({ CNPJ: '99999999000199', xContato: 'FULANO' });
    expect(dados.infAdic).toMatchObject({ infCpl: 'COMPLEMENTAR', infAdFisco: 'FISCO' });
    expect(dados.infAdic?.obsFisco).toEqual([
      { xCampo: 'CAMPO1', xTexto: 'TEXTO1' },
      { xCampo: 'CAMPO2', xTexto: 'TEXTO2' },
    ]);
  });

  it('mapeia produto e impostos do item, inclusive IBS/CBS e IS', () => {
    const det = parseDanfeFromString(NFCE)!.dados.det![0];
    expect(det.nItem).toBe('1');
    expect(det.vItem).toBe('10.00');
    expect(det.prod).toMatchObject({
      NCM: '22021000',
      CFOP: '5102',
      uCom: 'UN',
      vFrete: '1.00',
      cEAN: 'SEM GTIN',
    });
    expect(det.imposto?.vTotTrib).toBe('1.50');
    expect(det.imposto?.ICMS).toMatchObject({ grupo: 'ICMSSN102', cst: '102', orig: '0' });
    expect(det.imposto?.PIS).toMatchObject({ grupo: 'PISNT', cst: '07' });
    expect(det.imposto?.COFINS).toMatchObject({
      grupo: 'COFINSAliq',
      aliquota: '3.00',
      valor: '0.30',
    });
    expect(det.imposto?.IS).toMatchObject({ CSTIS: '000', vIS: '0.10' });
    expect(det.imposto?.IBSCBS).toMatchObject({
      CST: '000',
      cClassTrib: '000001',
      vTotIBSMonoItem: '0.02',
      vTotCBSMonoItem: '0.03',
    });
    expect(det.imposto?.IBSCBS?.gIBSCBS?.gIBSUF).toMatchObject({
      aliquota: '0.10',
      valor: '0.01',
      reducao: { pRedAliq: '10', pAliqEfet: '0.09' },
    });
    expect(det.imposto?.IBSCBS?.gIBSCBS?.gCBS).toMatchObject({ aliquota: '0.90', valor: '0.09' });
  });

  it('mapeia totais, inclusive da reforma tributaria', () => {
    const total = parseDanfeFromString(NFCE)!.dados.total!;
    expect(total).toMatchObject({
      vNF: '11.50',
      vSeg: '0.50',
      vNFTot: '11.70',
      vIS: '0.10',
      vTotTrib: '1.50',
      valotTotalTributos: '1.50',
    });
    expect(total.IBSCBSTot).toMatchObject({
      vBCIBSCBS: '10.00',
      gCBS: { valor: '0.09' },
      gMono: { vIBSMono: '0.02' },
    });
    expect(total.IBSCBSTot?.gIBS).toMatchObject({
      vIBS: '0.01',
      gIBSUF: { vDif: '0.00', valor: '0.01' },
    });
  });

  it('mapeia protocolo e infNFeSupl', () => {
    const danfe = parseDanfeFromString(NFCE)!;
    expect(danfe.protNFe?.infProt).toMatchObject({
      nProt: '135240000000001',
      cStat: '100',
      xMotivo: 'Autorizado',
    });
    expect(danfe.qrcodePrinter).toBe('http://qr');
    expect(danfe.urlConsulta).toBe('http://consulta');
  });
});
