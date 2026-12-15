import type { Emit } from './emit';
import type { Dest } from './dest';
import type { Ide } from './ide';
import type { Det } from './det';
import type { Total } from './total';
import type { Pgto } from './pgto';
import type { InfAdic } from './inf-adic';
import type { Transp } from './transp';
import type { Cobr } from './cobr';
import type { EnderEmit } from './ender-emit';
import type { InfRespTec } from './inf-resp-tec';

export interface DadosDanfe {
  emit?: Emit;
  dest?: Dest;
  ide?: Ide;
  det?: Det[];
  total?: Total;
  pgto?: Pgto;
  chaveNota?: string;
  infAdic?: InfAdic;
  transp?: Transp;
  cobr?: Cobr;
  /** Local de entrega (`entrega`); mesmas tags de endereço do emitente */
  entrega?: EnderEmit;
  /** Nome do recebedor no local de entrega (`entrega/xNome`) */
  xNomeEntrega?: string;
  /** Responsável técnico (`infRespTec`) */
  infRespTec?: InfRespTec;
}
