import React from "react";
import { Composition, Folder } from "remotion";
import { BOLA_FRAMES, BolaFilm } from "./BolaFilm";
import { HORMIGA_FRAMES, HormigaFilm } from "./HormigaFilm";
import { COLCHON_FRAMES, ColchonFilm } from "./ColchonFilm";
import { END_FRAMES, EndCard } from "./EndCard";
import { MIO_FRAMES, MioquimiaFilm } from "./MioquimiaFilm";
import { SEMILLA_FRAMES, SemillaFilm } from "./SemillaFilm";
import { PLAZOS_FRAMES, PlazosFilm } from "./PlazosFilm";
import { SUELDO_FRAMES, SueldoFilm } from "./SueldoFilm";
import { MISMO_FRAMES, MismoSueldoFilm } from "./MismoSueldoFilm";
import { INTRO_FRAMES, LIKE_END_FRAMES, LikeEnd, MismoCover, MismoIntro } from "./IntroOutro";
export const FinanzasRoot: React.FC = () => (
  <Folder name="finanzas">
    <Composition id="bola-de-nieve-SHORT" component={BolaFilm} width={1440} height={2560} fps={30} durationInFrames={BOLA_FRAMES} />
    <Composition id="gastos-hormiga-SHORT" component={HormigaFilm} width={1440} height={2560} fps={30} durationInFrames={HORMIGA_FRAMES} />
    <Composition id="el-colchon-SHORT" component={ColchonFilm} width={1440} height={2560} fps={30} durationInFrames={COLCHON_FRAMES} />
    <Composition id="mioquimia-SHORT" component={MioquimiaFilm} width={1440} height={2560} fps={30} durationInFrames={MIO_FRAMES} />
    <Composition id="la-semilla-SHORT" component={SemillaFilm} width={1440} height={2560} fps={30} durationInFrames={SEMILLA_FRAMES} />
    <Composition id="plazos-SHORT" component={PlazosFilm} width={1440} height={2560} fps={30} durationInFrames={PLAZOS_FRAMES} />
    <Composition id="sueldo-en-tres-SHORT" component={SueldoFilm} width={1440} height={2560} fps={30} durationInFrames={SUELDO_FRAMES} />
    <Composition id="mismo-sueldo-SHORT" component={MismoSueldoFilm} width={1440} height={2560} fps={30} durationInFrames={MISMO_FRAMES} />
    <Composition id="mismo-sueldo-INTRO" component={MismoIntro} width={1440} height={2560} fps={30} durationInFrames={INTRO_FRAMES} />
    <Composition id="mismo-sueldo-COVER" component={MismoCover} width={1440} height={2560} fps={30} durationInFrames={1} />
    <Composition id="LIKE-END" component={LikeEnd} width={1440} height={2560} fps={30} durationInFrames={LIKE_END_FRAMES} />
    <Composition id="SUSCRIBETE-END" component={EndCard} width={1440} height={2560} fps={30} durationInFrames={END_FRAMES} />
  </Folder>
);
