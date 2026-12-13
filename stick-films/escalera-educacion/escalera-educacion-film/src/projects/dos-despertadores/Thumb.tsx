import React from "react";
import { CAPTION_FONT } from "./kit";
import { VersusThumb } from "./versus";
// Thumbnail for the "Dos caminos" film: the one who puts it off vs the one who does it.
export const DosDespertadoresThumb: React.FC = () => <VersusThumb L="snooze" R="rise" left="5 MIN MÁS" right="6:00 AM" CAPTION_FONT={CAPTION_FONT} />;
