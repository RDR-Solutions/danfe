/**
 * danfe-to-json: Parse DANFE XML (NFC-e, NFe) into a normalized Danfe object.
 * Based on the Dart package `danfe` 3.2.0 (see `upstream` in package.json).
 * @see https://github.com/Marcus-Brasizza-Softwares/danfe-package
 */

import { parseDanfeFromString as parseDanfeFromStringFn } from './parser/index';

export { parseDanfeFromStringFn as parseDanfeFromString };
export type { Danfe as DanfeData, DadosDanfe, TipoDocumento } from './models/index';

/** Use Danfe.parseDanfeFromString(xml). Return type is DanfeData. */
export const Danfe = {
  parseDanfeFromString: parseDanfeFromStringFn,
};
