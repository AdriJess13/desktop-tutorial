import React from "react";
import { Composition, Folder } from "remotion";
import { BOLA_FRAMES, BolaFilm } from "./BolaFilm";
import { HORMIGA_FRAMES, HormigaFilm } from "./HormigaFilm";
import { COLCHON_FRAMES, ColchonFilm } from "./ColchonFilm";
export const FinanzasRoot: React.FC = () => (
  <Folder name="finanzas">
    <Composition id="bola-de-nieve-SHORT" component={BolaFilm} width={1440} height={2560} fps={30} durationInFrames={BOLA_FRAMES} />
    <Composition id="gastos-hormiga-SHORT" component={HormigaFilm} width={1440} height={2560} fps={30} durationInFrames={HORMIGA_FRAMES} />
    <Composition id="el-colchon-SHORT" component={ColchonFilm} width={1440} height={2560} fps={30} durationInFrames={COLCHON_FRAMES} />
  </Folder>
);
