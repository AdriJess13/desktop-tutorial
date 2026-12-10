import React from "react";
import { CAPTION_FONT } from "./kit";
import { VersusThumb } from "./versus";
// Thumbnail: the one who left it for later (red cross) vs the one who studied 20 min a day (green tick).
export const DosEstudiantesThumb: React.FC = () => <VersusThumb L="examBad" R="examGood" left="NO ESTUDIÓ" right="20 MIN/DÍA" CAPTION_FONT={CAPTION_FONT} />;
