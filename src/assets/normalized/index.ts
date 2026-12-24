import {
  bi,
  biHack,
  buy,
  carrent,
  cloud,
  creditScoring,
  crudm,
  det,
  gro,
  kag,
  keep,
  misephoto,
  orc,
  ragEngine,
  real,
} from "../index";

import normBi from "./bi.png";
import normBiHack from "./bi-hack.png";
import normBuy from "./buy.png";
import normCloud from "./cloud.png";
import normCreditScoring from "./credit-scoring.png";
import normCrudm from "./crudm.png";
import normDet from "./det.png";
import normGro from "./gro.png";
import normKag from "./kag.png";
import normKeep from "./keep.png";
import normMisephoto from "./misephoto.png";
import normOrc from "./orc.png";
import normRagEngine from "./rag-engine.png";
import normReal from "./real.png";
import normWheat from "./wheat.png";

const normalizedImageMap: Record<string, string> = {
  [bi]: normBi,
  [biHack]: normBiHack,
  [buy]: normBuy,
  [carrent]: normWheat,
  [cloud]: normCloud,
  [creditScoring]: normCreditScoring,
  [crudm]: normCrudm,
  [det]: normDet,
  [gro]: normGro,
  [kag]: normKag,
  [keep]: normKeep,
  [misephoto]: normMisephoto,
  [orc]: normOrc,
  [ragEngine]: normRagEngine,
  [real]: normReal,
};

export const getNormalizedProjectImage = (originalSrc: string): string =>
  normalizedImageMap[originalSrc] ?? originalSrc;
