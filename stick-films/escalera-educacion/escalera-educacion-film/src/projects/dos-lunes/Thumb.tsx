import React from "react";
import { CAPTION_FONT } from "./kit";
import { VersusThumb } from "./versus";
// Thumbnail for the "Dos caminos" film: the one who puts it off vs the one who does it.
export const DosLunesThumb: React.FC = () => <VersusThumb L="wait" R="gym" left="EL LUNES…" right="HOY" CAPTION_FONT={CAPTION_FONT} />;
