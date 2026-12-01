import React from "react";
import { CAPTION_FONT } from "./kit";
import { VersusThumb } from "./versus";
// Thumbnail for the "Dos caminos" film: the one who puts it off vs the one who does it.
export const DosPagasThumb: React.FC = () => <VersusThumb L="borrow" R="rich" left="LO GASTA" right="LO GUARDA" CAPTION_FONT={CAPTION_FONT} />;
