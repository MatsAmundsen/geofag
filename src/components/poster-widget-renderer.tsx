import { BaerekraftTreFigur } from "@/components/diagrams/g2a-sol-salt";
import { KvikkleireBakoverFigur, SkredKrefterFigur, SkredTyperFigur } from "@/components/diagrams/skred-figurer";
import { TermiskVindV5 } from "@/components/diagrams/termisk-vind-v5";
import { TsunamiPlass } from "@/components/tsunami-plass";
import { Suspense, useEffect, useState, type JSX } from "react";
import { useRouterState } from "@tanstack/react-router";
import { lazyWithReload as lazy } from "@/lib/lazy-with-reload";
import {
  AdaptationExamFrameworkDiagram,
  ImpactLevelsDiagram,
  EccentricityDetailDiagram,
  FennoscandianIceSheetDiagram,
  GlacialLandformsDiagram,
  IceAgeFactorsDiagram,
  Insolation65NCurveDiagram,
  KvartarTimeSeriesDiagram,
  MilankovitchCyclesDiagram,
  ObliquityDetailDiagram,
  PrecessionDetailDiagram,
  AssimilationDiagram,
  EnsembleRibbonDiagram,
  BoundaryOverviewDiagram,
  BoundaryQuakesDiagram,
  CalderaFormationDiagram,
  IcelandContrastDiagram,
  JanMayenDiagram,
  MagmaViscosityDiagram,
  VeiScaleDiagram,
  VolcanicWinterDiagram,
  VolcanoMonitoringDiagram,
  CollisionDiagram,
  ContinentalRiftDiagram,
  ConvectionDiagram,
  DecompressionMeltingDiagram,
  EarthLayersDiagram,
  ElasticReboundDiagram,
  JordasBolgerDiagram,
  PartikkelbolgerDiagram,
  BolgegenereringDiagram,
  HotspotPlumeDiagram,
  NorwayEarthquakesDiagram,
  NorwayTectonicsHistoryDiagram,
  OfiolittSnittDiagram,
  OceanOceanSubductionDiagram,
  PlatesMapDiagram,
  SeismogramDiagram,
  SolidusDiagram,
  SpreadingDiagram,
  SubductionDiagram,
  TransformDiagram,
  VolcanicHazardsDiagram,
  VolcanoEruptionAnatomyDiagram,
  VolcanoTypesDiagram,
  WilsonCycleDiagram,
  AtmosphericColumnDiagram,
  GlobalClimateZonesDiagram,
  HadleyCloseupDiagram,
  HighPressureCrossSectionDiagram,
  InsolationDiagram,
  LowPressureCrossSectionDiagram,
  RadarSatelliteNowcastingDiagram,
  RealisticSynopticChartDiagram,
  PolarFrontNorwayDiagram,
  RelativePressureDiagram,
  StationModelExplainedDiagram,
  SurfaceWindsDiagram,
  UpperAir500hPaMapDiagram,
  WeatherProgression24hDiagram,
  ValleyWindDiagram,
  EarthRadiationBudgetDiagram,
  AbruptClimateChangeDiagram,
  DeglaciationFeedbackDiagram,
  IceCoreAnatomyDiagram,
  OxygenIsotopeDiagram,
} from "@/components/diagrams";
import { PaleoClimateIsotopeModel } from "@/components/models/paleo-climate-model";
import { PaleoProxyEksempel } from "@/components/paleo-proxy-eksempel";
import {
  MetamorphicFaciesDiagram,
  SilicateStructureDiagram,
} from "@/components/diagrams/bergarter";
import {
  AvkjolingKornFigur,
  MetamorfoseFigur,
  OSLO_STATUS_BERGARTER,
  SilikatgrupperFigur,
  SteinlabFigur,
} from "@/components/diagrams/bergarter-figurer";
import { RekrystallisasjonFigur } from "@/components/diagrams/rekrystallisasjon-figur";
import {
  BergartssyklusFigurLat,
  DiageneseFigurLat as DiageneseFigur,
  DifferensieringV2FigurLat as DifferensieringV2Figur,
  IonBytteV2FigurLat as IonBytteV2Figur,
  KontaktRegionalV2FigurLat as KontaktRegionalV2Figur,
  BotnEggTindFigurLat,
  BreArbeidFigurLat,
  JetNaoFigurLat,
  JetOmegaFigurLat,
  JetProfilFigurLat,
  JetSesongFigurLat,
  JetSlyngerFigurLat,
  JetStreakFigurLat,
  StormbaneFigurLat,
  VestOstFigurLat,
  SjobrisFigurLat,
  OppvellingFigurLat,
  GolfFigurLat,
  GyreFigurLat,
  NorskekystFigurLat,
  OtecFigurLat,
  OffshoreFigurLat,
  EkmanSpiralFigurLat,
  SolgangsvindFigurLat,
  SyklonFigurLat,
  AvboyningFigurLat,
  CoriolisEkmanSpiralFigurLat,
  FartOstoverFigurLat,
  GeostrofiskFigurLat,
  HavvirvlerFigurLat,
  KarusellFigurLat,
  CoriolisOppvellingFigurLat,
  SkalaFigurLat,
  SyklonRotasjonFigurLat,
  TilpasningFigurLat,
  TrykkRotasjonFigurLat,
  ZonalVertikalFigurLat,
  LandskapBlokkFigurLat,
} from "@/components/diagrams/prosess-figurer-lat";
import {
  GeotidRelativFigur,
  GeotidTidslinjeFigur,
  HalveringstidFigur,
  LedefossilFigur,
  VinkeldiskordansFigur,
} from "@/components/diagrams/geotid-figurer";
import { POSTER_WIDGETS_GT } from "@/components/poster-widgets-gt";
import { POSTER_WIDGETS_NAT } from "@/components/poster-widgets-nat";
import { POSTER_WIDGETS_NG } from "@/components/poster-widgets-ng";
import {
  KaledonideneFigur,
  NorskehavetFigur,
  OslograbenFigur,
} from "@/components/diagrams/norgesgeo-figurer";
import { NorgesGeodynamikkKart } from "@/components/diagrams/norges-geodynamikk-kart";
import { POSTER_WIDGETS_LF } from "@/components/poster-widgets-lf";
import {
  BowenReactionSeriesDiagram,
  GrainSizeDistributionDiagram,
} from "@/components/diagrams/geology-extra";
import { FeltmetodeFigur } from "@/components/diagrams/felt-figurer";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import {
  AvsetningsformerDiagram,
  BreLengdesnittDiagram,
  Frostsprengning,
  FrostsprengningDiagram,
  IsostasiSnitt,
  IsostasiSnittDiagram,
  VdalTilUdal,
  VdalTilUdalDiagram,
} from "@/components/diagrams/isbreer";
import {
  AkviferFigur,
  HansNedborFigur,
  HydrogramFigur,
  KretslopFigur,
} from "@/components/diagrams/vannflom-figurer";
import { SmeltingUnderTynnPlateDiagram } from "@/components/diagrams/mantle-melting";
import { POSTER_WIDGETS_VF } from "@/components/poster-widgets-vf";
import { Callout } from "@/components/callout";
import {
  FjellskredBolgeDiagram,
  KvikkleireDiagram,
  SkredSonerDiagram,
} from "@/components/diagrams/skred";
import { FeltbokDiagram, FraBergartTilBruddDiagram } from "@/components/diagrams/ressurser";
import { POSTER_WIDGETS_SR } from "@/components/poster-widgets-sr";
import { PetroleumSnittFigur, RessurskartFigur } from "@/components/diagrams/ressurs-figurer";
import {
  DensityDiagram,
  OceanDriversDiagram,
} from "@/components/diagrams/ocean";
import { GeoMap } from "@/components/geo-map";
import { SpheresDiagram } from "@/components/diagrams/spheres";
import { KarbonatSilikatFigur } from "@/components/diagrams/jordsys-figurer";
import { EarthSystemsModel } from "@/components/models/earth-systems-model";
import { POSTER_WIDGETS_JS } from "@/components/poster-widgets-js";
import { PlateTectonicsModel } from "@/components/models/plate-tectonics-model";
import { JetAtmosfaeriskElvModellWidget } from "@/components/meteo/jet-atmosfaerisk-elv-modell-widget";
import { VolcanoModel } from "@/components/models/volcano-model";
import { WindSystemModel } from "@/components/models/wind-system-model";
import { AirParcelPressureModel } from "@/components/models/air-parcel-pressure-model";
import { InsolationItczModel } from "@/components/models/insolation-itcz-model";
import { GlobalWindInteractiveModel } from "@/components/models/global-wind-interactive-model";
import { GlacierMassBalanceDiagram, PermafrostDiagram, SeaIceAlbedoFeedbackDiagram, SlabAvalancheDiagram } from "@/components/diagrams/cryosphere";
import { AtmosfaeriskElvFigur, BeaufortTrappFigur, BombesyklonFigur, HansVarselFigur, SupercelleFigur } from "@/components/diagrams/vaerkatastrofer-figurer-2";
import { KaldfrontFigur, VarmfrontFigur } from "@/components/diagrams/fronter-steg-figurer";
import { TreCellerFigur } from "@/components/diagrams/tre-celler-figur";
import { GeografiOrkanSnittFigur, GeografiStormfloFigur, KlimaFordelingFigur, OrkanSnittFigur, PolartLavtrykkFigur, StormfloFigur, TornadoFigur } from "@/components/diagrams/vaerkatastrofer-figurer";
import { FieldworkInquiryChainDiagram, MeteorologicalStationDiagram, RadiosondeAscentDiagram } from "@/components/diagrams/inquiry-frameworks";
import { DataAssimilationCycleDiagram, LorenzChaosEnsembleDiagram, ModelGrid3DDiagram, ModelHierarchyNorwayDiagram, PrimitiveEquationsDiagram, SubgridParametrizationDiagram } from "@/components/diagrams/models";
import { AmocDiagram, ClimateContrastDiagram } from "@/components/diagrams/ocean";
import { AmocTippingModel } from "@/components/models/amoc-tipping-model";
import { EnsoModel, BjerknesModel } from "@/components/models/enso-model";
import { IodModeExplorer } from "@/components/models/iod-mode-explorer";
import { KatabaticWindDiagram } from "@/components/diagrams/pressure";
import { FoehnAdiabaticDiagram, TemperatureInversionDiagram } from "@/components/diagrams/weather";
import { CoriolisModel } from "@/components/models/coriolis-model";
import { FollowCycloneModel } from "@/components/models/follow-cyclone-model";
import { POSTER_WIDGETS_RS } from "@/components/poster-widgets-rs";
import { CtdProfileModel } from "@/components/models/ctd-profile-model";
import { EkmanUpwellingModel } from "@/components/models/ekman-upwelling-model";
import { FieldworkObservationModel } from "@/components/models/fieldwork-observation-model";
import { FoehnModel } from "@/components/models/foehn-model";
import { GlacierMassBalanceModel } from "@/components/models/glacier-mass-balance-model";
import { HurricaneSpinModel } from "@/components/models/hurricane-spin-model";
import { OceanCurrentModel } from "@/components/models/ocean-current-model";
import { DypvannModel } from "@/components/models/dypvann-model";
import { EnergibalanseModel } from "@/components/models/energibalanse-model";
import { POSTER_WIDGETS_FA } from "@/components/poster-widgets-fa";
import { SnowProfileModel } from "@/components/models/snow-profile-model";
import { WindPowerModel } from "@/components/models/wind-power-model";
import { MarineEnergyModel } from "@/components/models/marine-energy-model";
import {
  EnergySourcesDiagram,
  WindPowerTradeoffDiagram,
} from "@/components/diagrams/energy";
import { PhotoFigure, PhotoPair } from "@/components/photo-figure";
import { StormwaterAdaptationModel } from "@/components/models/stormwater-adaptation-model";
import { Sammendrag } from "@/components/sammendrag";
import {
  ElvaFraKildeTilMunning,
  Forvitringsformer,
  GilbertDelta,
  HjulstromInteraktiv,
  MeanderOgKroksjo,
} from "@/components/diagrams/landformer-figurer";
import { SAMMENDRAG, SJEKK_DEG_SELV } from "@/lib/kapittel-mal";
import { GEO_MARIA_VIDEOS } from "@/lib/youtube-geo-maria";
import { YouTubeVideo } from "@/components/youtube-video";
import { G2_PAKKE_A_WIDGETS } from "@/components/g2-pakke-a-widgets";
import { QUIZ_ENERGI_A } from "@/lib/poster-quizzes-pakke-a";
import { POSTER_WIDGETS_B } from "@/components/poster-widgets-b";
import { POSTER_WIDGETS_IB } from "@/components/poster-widgets-ib";
import { POSTER_WIDGETS_BG } from "@/components/poster-widgets-bg";
import { POSTER_WIDGETS_PT } from "@/components/poster-widgets-pt";
import { POSTER_WIDGETS_TS, TSUNAMI_OVERSKRIFT } from "@/components/poster-widgets-ts";
import {
  IodFaseFigur,
  IodHavtemperaturFigur,
  IodJetstrommerFigur,
} from "@/components/diagrams/iod-figurer";
import {
  NaoFaserFigur,
  NaoKartFigur,
  NaoOmradeFigur,
  NaoPolarvirvelFigur,
} from "@/components/diagrams/nao-figurer";
import { Quiz } from "@/components/quiz";
import { GF2_THEMES, KLIMA_MODELS, KLIMA_SUBTHEMES } from "@/lib/nav";

import {
  QUIZ_BERGARTER,
  QUIZ_BOUNDARIES,
  QUIZ_FELTARBEID,
  QUIZ_GEOLOGISKE_RESSURSER,
  QUIZ_SKRED,
  QUIZ_HOYTRYKK,
  QUIZ_VAERKART,
  QUIZ_VINDSYSTEMET,
  QUIZ_JORDSKJELV,
  QUIZ_SJEKK_JORDSKJELV_1,
  QUIZ_SJEKK_JORDSKJELV_2,
  QUIZ_SJEKK_JORDSKJELV_3,
  QUIZ_SJEKK_JORDSKJELV_4,
  QUIZ_SJEKK_JORDSKJELV_5,
  QUIZ_SJEKK_JORDSKJELV_6,
  QUIZ_SJEKK_JORDSKJELV_SKADE,
  QUIZ_SJEKK_JORDSKJELV_VARSLING,
  QUIZ_SJEKK_SKJELVFARE_1,
  QUIZ_SJEKK_SKJELVFARE_2,
  QUIZ_SJEKK_SKJELVFARE_3,
  QUIZ_SJEKK_TSUNAMI_1,
  QUIZ_SJEKK_TSUNAMI_2,
  QUIZ_SJEKK_TSUNAMI_3,
  QUIZ_SJEKK_TSUNAMI_4,
  QUIZ_SJEKK_TSUNAMI_5,
  QUIZ_SJEKK_TSUNAMI_6,
  QUIZ_SKJELVFARE,
  QUIZ_TSUNAMI,
  QUIZ_LANDFORMER,
  QUIZ_GEOLOGISK_TID,
  QUIZ_NORGES_GEOLOGI,
  QUIZ_JORDSYSTEMENE,
  QUIZ_MELTING,
  QUIZ_OFIOLITT_WILSON,
  QUIZ_TEST_DEG_SELV,
  QUIZ_ISBRE,
  QUIZ_KLIMA,
  QUIZ_VANN_OG_FLOM,
  QUIZ_VULKANER,
  QUIZ_LOKALE,
  QUIZ_JET,
  QUIZ_CORIOLIS,
  QUIZ_HAVSTROMMER,
  QUIZ_OVERSIKT,
  QUIZ_ENSO,
  QUIZ_IOD,
  QUIZ_NAO,
  QUIZ_AMOC,
  QUIZ_KRYO,
  QUIZ_MODELLER,
  QUIZ_PALEO,
  QUIZ_ISTIDER,
  QUIZ_FARER,
  QUIZ_TILPASNING,
  QUIZ_ENERGI,
  QUIZ_FELT_HAV,
} from "@/lib/poster-quizzes";

// Geografi-figurene lastes per modul (kapittel). En side henter bare modulene
// til figurene den viser; Suspense-grensen per figur ligger i poster-body.tsx.
const GeografiSkyveTrekk = lazy(() => import("@/components/geografi/migrasjon-diagrammer").then((m) => ({ default: m.GeografiSkyveTrekk })));
const GeografiFlyttingNorge = lazy(() => import("@/components/geografi/migrasjon-diagrammer").then((m) => ({ default: m.GeografiFlyttingNorge })));
const GeografiMigrasjonHistorie = lazy(() => import("@/components/geografi/migrasjon-diagrammer").then((m) => ({ default: m.GeografiMigrasjonHistorie })));
const GeografiInnvandringsgrunn = lazy(() => import("@/components/geografi/migrasjon-diagrammer").then((m) => ({ default: m.GeografiInnvandringsgrunn })));
const GeografiFlyktningerNaboland = lazy(() => import("@/components/geografi/migrasjon-diagrammer").then((m) => ({ default: m.GeografiFlyktningerNaboland })));

const GeografiVerdensbefolkning = lazy(() => import("@/components/geografi/befolkning-diagrammer").then((m) => ({ default: m.GeografiVerdensbefolkning })));
const GeografiDemografiskGrunnformel = lazy(() => import("@/components/geografi/befolkning-diagrammer").then((m) => ({ default: m.GeografiDemografiskGrunnformel })));
const GeografiNorgePyramider = lazy(() => import("@/components/geografi/befolkning-diagrammer").then((m) => ({ default: m.GeografiNorgePyramider })));
const GeografiLandPyramider = lazy(() => import("@/components/geografi/befolkning-diagrammer").then((m) => ({ default: m.GeografiLandPyramider })));
const GeografiDemografiskOvergang = lazy(() => import("@/components/geografi/befolkning-diagrammer").then((m) => ({ default: m.GeografiDemografiskOvergang })));
const GeografiNorgeFruktbarhetAldring = lazy(() => import("@/components/geografi/befolkning-diagrammer").then((m) => ({ default: m.GeografiNorgeFruktbarhetAldring })));

const GeografiNaeringsstruktur = lazy(() => import("@/components/geografi/naering-diagrammer").then((m) => ({ default: m.GeografiNaeringsstruktur })));
const GeografiLokaliseringsfaktorer = lazy(() => import("@/components/geografi/naering-diagrammer").then((m) => ({ default: m.GeografiLokaliseringsfaktorer })));
const GeografiRingvirkninger = lazy(() => import("@/components/geografi/naering-diagrammer").then((m) => ({ default: m.GeografiRingvirkninger })));
const GeografiTelefonVerdikjede = lazy(() => import("@/components/geografi/naering-diagrammer").then((m) => ({ default: m.GeografiTelefonVerdikjede })));

const GeografiSysselNord = lazy(() => import("@/components/geografi/ressurs-valg").then((m) => ({ default: m.GeografiSysselNord })));
const GeografiKraftproduksjon = lazy(() => import("@/components/geografi/ressurs-valg").then((m) => ({ default: m.GeografiKraftproduksjon })));


const RessursFornyelseFigur = lazy(() => import("@/components/diagrams/ressurs-fornyelse-figur").then((m) => ({ default: m.RessursFornyelseFigur })));
const RessursFiskFigur = lazy(() => import("@/components/diagrams/ressurs-fisk-figur").then((m) => ({ default: m.RessursFiskFigur })));
const RessursMalmFigur = lazy(() => import("@/components/diagrams/ressurs-malm-figur").then((m) => ({ default: m.RessursMalmFigur })));
const RessursPetroleumFigur = lazy(() => import("@/components/diagrams/ressurs-petroleum-figur").then((m) => ({ default: m.RessursPetroleumFigur })));
const RessursVannkraftFigur = lazy(() => import("@/components/diagrams/ressurs-vannkraft-figur").then((m) => ({ default: m.RessursVannkraftFigur })));
const RessursArealFigur = lazy(() => import("@/components/diagrams/ressurs-areal-figur").then((m) => ({ default: m.RessursArealFigur })));

const GeografiKlimadiagram = lazy(() => import("@/components/geografi/klima-diagrammer").then((m) => ({ default: m.GeografiKlimadiagram })));
const KlimaTrykkFigur = lazy(() => import("@/components/diagrams/klima-trykk-figur").then((m) => ({ default: m.KlimaTrykkFigur })));
const NaturfareRisikoFigur = lazy(() => import("@/components/diagrams/naturfare-risiko-figur").then((m) => ({ default: m.NaturfareRisikoFigur })));
const NaturfareSkredFigur = lazy(() => import("@/components/diagrams/naturfare-skred-figur").then((m) => ({ default: m.NaturfareSkredFigur })));
const NaturfareFjellskredFigur = lazy(() => import("@/components/diagrams/naturfare-fjellskred-figur").then((m) => ({ default: m.NaturfareFjellskredFigur })));
// Geofag 1 naturfarer: trinnfigurer for jordskjelv og vulkaner
const NaturfareSnoskredFigur = lazy(() => import("@/components/diagrams/naturfare-snoskred-figur").then((m) => ({ default: m.NaturfareSnoskredFigur })));
const IndreLagFigur = lazy(() => import("@/components/diagrams/indre-lag-figur").then((m) => ({ default: m.IndreLagFigur })));
const IndreRyggFigur = lazy(() => import("@/components/diagrams/indre-rygg-figur").then((m) => ({ default: m.IndreRyggFigur })));
const IndreSubduksjonFigur = lazy(() => import("@/components/diagrams/indre-subduksjon-figur").then((m) => ({ default: m.IndreSubduksjonFigur })));
const IndreKollisjonFigur = lazy(() => import("@/components/diagrams/indre-kollisjon-figur").then((m) => ({ default: m.IndreKollisjonFigur })));
const IndreTransformFigur = lazy(() => import("@/components/diagrams/indre-transform-figur").then((m) => ({ default: m.IndreTransformFigur })));
const IndreSkjelvFigur = lazy(() => import("@/components/diagrams/indre-skjelv-figur").then((m) => ({ default: m.IndreSkjelvFigur })));
const IndreVulkanFigur = lazy(() => import("@/components/diagrams/indre-vulkan-figur").then((m) => ({ default: m.IndreVulkanFigur })));
const IndreHotspotFigur = lazy(() => import("@/components/diagrams/indre-hotspot-figur").then((m) => ({ default: m.IndreHotspotFigur })));
const IndreNorgeFigur = lazy(() => import("@/components/diagrams/indre-norge-figur").then((m) => ({ default: m.IndreNorgeFigur })));
const NaturfareFlomFigur = lazy(() => import("@/components/diagrams/naturfare-flom-figur").then((m) => ({ default: m.NaturfareFlomFigur })));
const KlimaSjobrisFigur = lazy(() => import("@/components/diagrams/klima-sjobris-figur").then((m) => ({ default: m.KlimaSjobrisFigur })));
const KlimaOrografiskFigur = lazy(() => import("@/components/diagrams/klima-orografisk-figur").then((m) => ({ default: m.KlimaOrografiskFigur })));
const KlimaFrontFigur = lazy(() => import("@/components/diagrams/klima-front-figur").then((m) => ({ default: m.KlimaFrontFigur })));
const KlimaKonvektivFigur = lazy(() => import("@/components/diagrams/klima-konvektiv-figur").then((m) => ({ default: m.KlimaKonvektivFigur })));
const KlimaVindcellerFigur = lazy(() => import("@/components/diagrams/klima-vindceller-figur").then((m) => ({ default: m.KlimaVindcellerFigur })));
const KlimaCoriolisFigur = lazy(() => import("@/components/diagrams/klima-coriolis-figur").then((m) => ({ default: m.KlimaCoriolisFigur })));
const KlimaVindkystKartFigur = lazy(() => import("@/components/diagrams/klima-vindkyst-kart-figur").then((m) => ({ default: m.KlimaVindkystKartFigur })));
const KlimaKystprofilFigur = lazy(() => import("@/components/diagrams/klima-kystprofil-figur").then((m) => ({ default: m.KlimaKystprofilFigur })));
const KlimaAmocFigur = lazy(() => import("@/components/diagrams/klima-amoc-figur").then((m) => ({ default: m.KlimaAmocFigur })));
const KlimaKoppenFigur = lazy(() => import("@/components/diagrams/klima-koppen-figur").then((m) => ({ default: m.KlimaKoppenFigur })));
const KlimaDrivhusFigur = lazy(() => import("@/components/diagrams/klima-drivhus-figur").then((m) => ({ default: m.KlimaDrivhusFigur })));
const KlimaKarbonFigur = lazy(() => import("@/components/diagrams/klima-karbon-figur").then((m) => ({ default: m.KlimaKarbonFigur })));
const KlimaScenarioFigur = lazy(() => import("@/components/diagrams/klima-scenario-figur").then((m) => ({ default: m.KlimaScenarioFigur })));
const KlimaFonFigur = lazy(() => import("@/components/diagrams/klima-fon-figur").then((m) => ({ default: m.KlimaFonFigur })));
const G1SkjelvSpenningFigur = lazy(() => import("@/components/diagrams/g1-skjelv-spenning-figur").then((m) => ({ default: m.G1SkjelvSpenningFigur })));
const G1SkjelvBolgerFigur = lazy(() => import("@/components/diagrams/g1-skjelv-bolger-figur").then((m) => ({ default: m.G1SkjelvBolgerFigur })));
const G1SkjelvEpisenterFigur = lazy(() => import("@/components/diagrams/g1-skjelv-episenter-figur").then((m) => ({ default: m.G1SkjelvEpisenterFigur })));
const G1SkjelvIntensitetFigur = lazy(() => import("@/components/diagrams/g1-skjelv-intensitet-figur").then((m) => ({ default: m.G1SkjelvIntensitetFigur })));
const G1SkjelvGrunnFigur = lazy(() => import("@/components/diagrams/g1-skjelv-grunn-figur").then((m) => ({ default: m.G1SkjelvGrunnFigur })));
const G1SkjelvVarslingFigur = lazy(() => import("@/components/diagrams/g1-skjelv-varsling-figur").then((m) => ({ default: m.G1SkjelvVarslingFigur })));
const G1VulkanFarerFigur = lazy(() => import("@/components/diagrams/g1-vulkan-farer-figur").then((m) => ({ default: m.G1VulkanFarerFigur })));
const G1VulkanVarslingFigur = lazy(() => import("@/components/diagrams/g1-vulkan-varsling-figur").then((m) => ({ default: m.G1VulkanVarslingFigur })));

const GeografiBrelandskapFoto = lazy(() => import("@/components/geografi/landskap-valg").then((m) => ({ default: m.GeografiBrelandskapFoto })));
const GeografiFjordLokator = lazy(() => import("@/components/geografi/landskap-valg").then((m) => ({ default: m.GeografiFjordLokator })));
const GeografiLeirslette = lazy(() => import("@/components/geografi/landskap-valg").then((m) => ({ default: m.GeografiLeirslette })));
const GeografiVegaKart = lazy(() => import("@/components/geografi/landskap-valg").then((m) => ({ default: m.GeografiVegaKart })));
const GeografiElvelandskap = lazy(() => import("@/components/geografi/landskap-valg").then((m) => ({ default: m.GeografiElvelandskap })));

const GeografiTidsskala = lazy(() => import("@/components/geografi/indre-valg").then((m) => ({ default: m.GeografiTidsskala })));
const GeografiBerggrunnSkisse = lazy(() => import("@/components/geografi/indre-valg").then((m) => ({ default: m.GeografiBerggrunnSkisse })));
const GeografiReykjanes = lazy(() => import("@/components/geografi/indre-valg").then((m) => ({ default: m.GeografiReykjanes })));
const GeografiTyrkiaKart = lazy(() => import("@/components/geografi/indre-valg").then((m) => ({ default: m.GeografiTyrkiaKart })));
const GeografiTsunamiSteg = lazy(() => import("@/components/geografi/indre-valg").then((m) => ({ default: m.GeografiTsunamiSteg })));
const GeografiRiftHav = lazy(() => import("@/components/geografi/indre-valg").then((m) => ({ default: m.GeografiRiftHav })));
const GeografiPlateKart = lazy(() => import("@/components/geografi/indre-valg").then((m) => ({ default: m.GeografiPlateKart })));

const GeografiLokalFotavtrykk = lazy(() => import("@/components/geografi/baerekraft-valg").then((m) => ({ default: m.GeografiLokalFotavtrykk })));
const GeografiHdiBnp = lazy(() => import("@/components/geografi/baerekraft-valg").then((m) => ({ default: m.GeografiHdiBnp })));
const GeografiFotavtrykkBiokapasitet = lazy(() => import("@/components/geografi/baerekraft-valg").then((m) => ({ default: m.GeografiFotavtrykkBiokapasitet })));

const HydrographCatchmentModel = lazy(() => import("@/components/models/hydrograph-catchment-model").then((m) => ({ default: m.HydrographCatchmentModel })));

const GeografiGjerdrumFarekart = lazy(() => import("@/components/geografi/naturfare-valg").then((m) => ({ default: m.GeografiGjerdrumFarekart })));
const GeografiKvikkleireSteg = lazy(() => import("@/components/geografi/naturfare-valg").then((m) => ({ default: m.GeografiKvikkleireSteg })));

const GeografiFeltlogg = lazy(() => import("@/components/geografi/feltlogg-vg1").then((m) => ({ default: m.GeografiFeltlogg })));

// Geografi kap. 1 og 2: én lazy modul per kapittel, figuren velges med widget-id.
// Ingen indre Suspense: grensen i poster-body.tsx står i en reservert ramme (styles.css).
const GeografiKap1Figur = lazy(() => import("@/components/geografi/kap1-figurer").then((m) => ({ default: m.GeografiKap1Figur })));
const GeografiKap2Figur = lazy(() => import("@/components/geografi/kap2-figurer").then((m) => ({ default: m.GeografiKap2Figur })));
const GEOGRAFI_KAP1_IDER = [
  "GeoVerktoyMonster", "GeoVerktoyMercator", "GeoVerktoyGallPeters", "GeoVerktoyGradnett",
  "GeoVerktoyMentalt", "GeoVerktoyBlueMarble", "GeoVerktoyGisLag", "GeoVerktoySnow", "GeoVerktoyTemaValg",
] as const;
const GEOGRAFI_KAP2_IDER = [
  "GeoFeltUtvalg", "GeoFeltProsess", "GeoFeltPlanmal", "GeoFeltMetodevalg", "GeoFeltMaalepunkter",
  "GeoFeltEtikk", "GeoFeltBearbeiding", "GeoFeltFeilkilder", "GeoFeltMikroklimaEget",
] as const;
const GEOGRAFI_KAP1_KAP2: Record<string, () => JSX.Element> = Object.fromEntries([
  ...GEOGRAFI_KAP1_IDER.map((id) => [id, () => <GeografiKap1Figur id={id} />]),
  ...GEOGRAFI_KAP2_IDER.map((id) => [id, () => <GeografiKap2Figur id={id} />]),
]);

const GeografiKartSammenlikningSkjultLat = lazy(() => import("@/components/geografi/verktoy-skjulte").then(m => ({default:m.GeografiKartSammenlikning})));

const GeografiTopokart = lazy(() => import("@/components/geografi/projeksjon-figurer").then((m) => ({ default: m.GeografiTopokart })));

const PLATE_QUIZ_INTRO = "Velg ett svar per spørsmål.";

/** «Hva betyr NAO?» med kildehenvisning per kapittel (bokstaven følger kapittelets kildeliste). */
function NaoForklaringBoks({ kilde }: { kilde: string }) {
  return (
    <Callout title="Hva betyr «NAO»?">
      <p>
        NAO er den nordatlantiske oscillasjonen. Den beskriver styrken på lavtrykket nær Island og
        høytrykket nær Asorene. Stor trykkforskjell er positiv fase. Liten forskjell er negativ fase
        ({kilde}).
      </p>
    </Callout>
  );
}

const TsunamiM1 = lazy(() => import("@/components/diagrams/tsunami-modeller").then((m) => ({ default: m.TsunamiM1 })));
const TsunamiM2 = lazy(() => import("@/components/diagrams/tsunami-modeller").then((m) => ({ default: m.TsunamiM2 })));
const TsunamiM3 = lazy(() => import("@/components/diagrams/tsunami-modeller").then((m) => ({ default: m.TsunamiM3 })));
const TsunamiM4 = lazy(() => import("@/components/diagrams/tsunami-modeller").then((m) => ({ default: m.TsunamiM4 })));
const TsunamiM5 = lazy(() => import("@/components/diagrams/tsunami-modeller").then((m) => ({ default: m.TsunamiM5 })));
const TsunamiM6 = lazy(() => import("@/components/diagrams/tsunami-modeller").then((m) => ({ default: m.TsunamiM6 })));
const TsunamiM7 = lazy(() => import("@/components/diagrams/tsunami-modeller").then((m) => ({ default: m.TsunamiM7 })));

function TsunamiLaster({ modell, children }: { modell: string; children: JSX.Element }) {
  const [klar, setKlar] = useState(false);
  useEffect(() => setKlar(true), []);
  return (
    <Suspense fallback={<TsunamiPlass modell={modell} />}>
      {klar ? children : <TsunamiPlass modell={modell} />}
    </Suspense>
  );
}

const GeografiIstidskartLat = lazy(() => import("@/components/geografi/landskap-iskart").then((m) => ({default:m.GeografiIstidskart})));

const GeografiBreKartLat = lazy(() => import("@/components/geografi/landskap-brekart").then((m) => ({default:m.GeografiBreKart})));

const GeografiFosenKartLat = lazy(() => import("@/components/geografi/ressurs-fosen").then(m=>({default:m.GeografiFosenKart})));

const GeografiTelefonStederLat = lazy(() => import("@/components/geografi/naering-valg").then(m=>({default:m.GeografiTelefonSteder})));
const GeografiFiskEksportLat = lazy(() => import("@/components/geografi/naering-valg").then(m=>({default:m.GeografiFiskEksport})));

const GeografiFruktbarhetKartLat = lazy(() => import("@/components/geografi/befolkning-kart").then(m=>({default:m.GeografiFruktbarhetKart})));
const GeografiLevekarKartLat = lazy(() => import("@/components/geografi/befolkning-kart").then(m=>({default:m.GeografiLevekarKart})));

const GeografiKommuneflyttingKartLat = lazy(() => import("@/components/geografi/migrasjon-kart").then(m=>({default:m.GeografiKommuneflyttingKart})));
const GeografiFlyktningVertslandKartLat = lazy(() => import("@/components/geografi/migrasjon-kart").then(m=>({default:m.GeografiFlyktningVertslandKart})));

const GeografiSkjelvPlaterSkjultLat = lazy(() => import("@/components/geografi/naturfare-skjulte").then(m => ({default:m.GeografiSkjelvPlater})));


const GeografiFattigdomKartSkjultLat = lazy(() => import("@/components/geografi/baerekraft-skjulte").then(m => ({default:m.GeografiFattigdomKart})));

const GeografiPlanetaereGrenserSkjultLat = lazy(() => import("@/components/geografi/baerekraft-skjulte").then(m => ({default:m.GeografiPlanetaereGrenser})));

const GeografiCo2KartSkjultLat = lazy(() => import("@/components/geografi/baerekraft-skjulte").then(m => ({default:m.GeografiCo2Kart})));

const GeografiCo2SerieSkjultLat = lazy(() => import("@/components/geografi/baerekraft-skjulte").then(m => ({default:m.GeografiCo2Serie})));

const GeografiVarmeflekkerSkjultLat = lazy(() => import("@/components/geografi/indre-skjulte").then(m => ({default:m.GeografiVarmeflekker})));

const GeografiSkjelvVulkanSkjultLat = lazy(() => import("@/components/geografi/indre-skjulte").then(m => ({default:m.GeografiSkjelvVulkan})));

const GeografiGeirangerFotoSkjultLat = lazy(() => import("@/components/geografi/landskap-skjulte").then(m => ({default:m.GeografiGeirangerFoto})));

const GeografiTemperaturserieSkjultLat = lazy(() => import("@/components/geografi/klima-skjulte").then(m => ({default:m.GeografiTemperaturserie})));

const GeografiNesbyenLokatorSkjultLat = lazy(() => import("@/components/geografi/klima-skjulte").then(m => ({default:m.GeografiNesbyenLokator})));

const GeografiBangladeshLokatorSkjultLat = lazy(() => import("@/components/geografi/klima-skjulte").then(m => ({default:m.GeografiBangladeshLokator})));

const GeografiKobberProduksjonSkjultLat = lazy(() => import("@/components/geografi/ressurs-skjulte").then(m => ({default:m.GeografiKobberProduksjon})));

const GeografiHavsonerFeltSkjultLat = lazy(() => import("@/components/geografi/ressurs-skjulte").then(m => ({default:m.GeografiHavsonerFelt})));

const GeografiTjenesteKartSkjultLat = lazy(() => import("@/components/geografi/naering-skjulte").then(m => ({default:m.GeografiTjenesteKart})));

const GeografiRjukanLokatorSkjultLat = lazy(() => import("@/components/geografi/naering-skjulte").then(m => ({default:m.GeografiRjukanLokator})));

const GeografiNettomigrasjonKartSkjultLat = lazy(() => import("@/components/geografi/migrasjon-skjulte").then(m => ({default:m.GeografiNettomigrasjonKart})));

const GeografiMigrantkorridorerSkjultLat = lazy(() => import("@/components/geografi/migrasjon-skjulte").then(m => ({default:m.GeografiMigrantkorridorer})));

const POSTER_WIDGETS: Record<string, () => JSX.Element> = {
  GeoMigrasjonKorridorer: () => <Suspense fallback={<p>Laster figur.</p>}><GeografiMigrantkorridorerSkjultLat /></Suspense>,
  GeoMigrasjonNettoKart: () => <Suspense fallback={<p>Laster figur.</p>}><GeografiNettomigrasjonKartSkjultLat /></Suspense>,
  GeoNaeringRjukanLokator: () => <Suspense fallback={<p>Laster figur.</p>}><GeografiRjukanLokatorSkjultLat /></Suspense>,
  GeoNaeringTjenesteKart: () => <Suspense fallback={<p>Laster figur.</p>}><GeografiTjenesteKartSkjultLat /></Suspense>,
  GeoRessursHavsoner: () => <Suspense fallback={<p>Laster figur.</p>}><GeografiHavsonerFeltSkjultLat /></Suspense>,
  GeoRessursKobber: () => <Suspense fallback={<p>Laster figur.</p>}><GeografiKobberProduksjonSkjultLat /></Suspense>,
  GeoKlimaBangladeshLokator: () => <Suspense fallback={<p>Laster figur.</p>}><GeografiBangladeshLokatorSkjultLat /></Suspense>,
  GeoKlimaNesbyenLokator: () => <Suspense fallback={<p>Laster figur.</p>}><GeografiNesbyenLokatorSkjultLat /></Suspense>,
  GeoKlimaTemperaturserie: () => <Suspense fallback={<p>Laster figur.</p>}><GeografiTemperaturserieSkjultLat /></Suspense>,
  GeoLandskapGeirangerFoto: () => <Suspense fallback={<p>Laster figur.</p>}><GeografiGeirangerFotoSkjultLat /></Suspense>,
  GeoIndreSkjelvVulkan: () => <Suspense fallback={<p>Laster figur.</p>}><GeografiSkjelvVulkanSkjultLat /></Suspense>,
  GeoIndreHotspot: () => <IndreHotspotFigur heading="Figur 2.11 – En varmeflekk bygger en øykjede" caption="Varmt materiale stiger fra dypet av mantelen under Hawaii, langt fra plategrensene. Stillehavsplaten flytter seg mot nordvest, så nye vulkaner dannes over kilden mens eldre fraktes bort og eroderes. Kildens dybde og stabilitet er omdiskutert. Konstruert snitt, ikke i målestokk (USGS, u.å.-c)." />,
  GeoIndreVarmeflekker: () => <Suspense fallback={<p>Laster figur.</p>}><GeografiVarmeflekkerSkjultLat /></Suspense>,
  GeoBaerekraftCo2Serie: () => <Suspense fallback={<p>Laster figur.</p>}><GeografiCo2SerieSkjultLat /></Suspense>,
  GeoBaerekraftCo2Kart: () => <Suspense fallback={<p>Laster figur.</p>}><GeografiCo2KartSkjultLat /></Suspense>,
  GeoBaerekraftPlanetaere: () => <Suspense fallback={<p>Laster figur.</p>}><GeografiPlanetaereGrenserSkjultLat /></Suspense>,
  GeoBaerekraftFattigdomKart: () => <Suspense fallback={<p>Laster figur.</p>}><GeografiFattigdomKartSkjultLat /></Suspense>,
  GeoNaturfareFareEksponering: () => <NaturfareRisikoFigur heading="Figur 5.2 – Samme fare, ulik risiko" caption="Den samme flommen treffer to tenkte samfunn. Risikoen avhenger av naturfaren, eksponeringen og sårbarheten, og tiltak kan senke risikoen uten å endre selve faren. Huskekjeden er ingen formel som gir et risikotall. Egen prinsippskisse etter UNDRR (2017b, 2017f)." />,
  GeoNaturfareSkjelvPlater: () => <Suspense fallback={<p>Laster figur.</p>}><GeografiSkjelvPlaterSkjultLat /></Suspense>,
  GeoMigrasjonKommunekart: () => <Suspense fallback={<p>Laster figur med kontrollerte kildedata.</p>}><GeografiKommuneflyttingKartLat /></Suspense>,
  GeoMigrasjonVertslandKart: () => <Suspense fallback={<p>Laster figur med kontrollerte kildedata.</p>}><GeografiFlyktningVertslandKartLat /></Suspense>,

  GeoBefolkningFruktbarhetKart: () => <Suspense fallback={<p>Laster figur med kontrollerte kildedata.</p>}><GeografiFruktbarhetKartLat /></Suspense>,
  GeoBefolkningLevekarKart: () => <Suspense fallback={<p>Laster figur med kontrollerte kildedata.</p>}><GeografiLevekarKartLat /></Suspense>,

  GeoNaeringTelefonSteder: () => <Suspense fallback={<p>Laster figur med kontrollerte kildedata.</p>}><GeografiTelefonStederLat /></Suspense>,
  GeoNaeringFiskEksport: () => <Suspense fallback={<p>Laster figur med kontrollerte kildedata.</p>}><GeografiFiskEksportLat /></Suspense>,

  GeoRessursFosenKart: () => <Suspense fallback={<p>Laster Fosen-kart med kildeobjekter.</p>}><GeografiFosenKartLat /></Suspense>,
  GeoRessursSysselNord: () => <GeografiSysselNord />,
  GeoRessursKraftproduksjon: () => <GeografiKraftproduksjon />,
  GeoLandskapBrekart: () => <Suspense fallback={<p>Laster figur og kontrollerte kartdata.</p>}><GeografiBreKartLat /></Suspense>,
  GeoLandskapIstidskart: () => <Suspense fallback={<p>Laster figur og kontrollerte kartdata.</p>}><GeografiIstidskartLat /></Suspense>,
  GeoLandskapFjordLokator: () => <GeografiFjordLokator />,
  GeoLandskapLeirslette: () => <GeografiLeirslette />,
  GeoLandskapKyst: () => <GeografiVegaKart />,
  GeoLandskapElv: () => <GeografiElvelandskap />,
  GeoIndreTidsskala: () => <GeografiTidsskala />,
  GeoIndreNorge: () => <IndreNorgeFigur heading="Figur 2.17 – Norge og platetektonikken" caption="Fem tidsbilder fra Grønland til Norge: kaledonsk kollisjon og skyvedekker for 400–500 millioner år siden, Osloriften for om lag 310 millioner år siden, oppsprekking og åpning av Atlanterhavet i trias, jura og kritt, istidene og landhevning og små jordskjelv i dag. Konstruert snitt, ikke i målestokk (NGU, u.å.-a; Kartverket, 2021; NORSAR, 2025)." />,
  GeoIndreBerggrunn: () => <GeografiBerggrunnSkisse />,
  GeoIndreReykjanes: () => <GeografiReykjanes />,
  GeoIndreTyrkiaKart: () => <GeografiTyrkiaKart />,
  GeoIndreTsunami: () => <GeografiTsunamiSteg />,
  GeoIndreRygg: () => <IndreRyggFigur heading="Figur 2.3 – Havbunnsspredning ved en midthavsrygg" caption="Varm mantel stiger under ryggen og smelter delvis. Magmaen størkner til ny havbunnsskorpe, og platene glir fra hverandre. Havbunnen blir eldre, kaldere og dypere utover fra ryggen. I Atlanterhavet er farten i snitt om lag 2,5 cm i året. Konstruert snitt, ikke i målestokk (USGS, u.å.-h)." />,
  GeoIndreRiftHav: () => <GeografiRiftHav />,
  GeoIndreKollisjon: () => <IndreKollisjonFigur heading="Figur 2.6 – Kontinent mot kontinent: en fjellkjede vokser" caption="Havet mellom to kontinenter lukkes. Kontinentalskorpa er for lett til å synke, så skorpa foldes, skyves sammen i skyvedekker og blir tykkere. India kolliderte med Asia for om lag 50 millioner år siden, og Himalaya og Tibetplatået ble presset opp. Konstruert snitt, ikke i målestokk (USGS, u.å.-h; NGU, u.å.-a)." />,
  GeoIndreTransform: () => <IndreTransformFigur heading="Figur 2.7 – Transformforkastning: platene glir forbi hverandre" caption="Platen i vest beveger seg mot nordvest i forhold til platen i øst. Forkastningen er låst, så veien bøyes til et brudd forskyver den brått. Over lang tid summeres forskyvningene. De fleste transformforkastninger ligger på havbunnen mellom deler av en spredningsrygg. Konstruert kart, ikke i målestokk (USGS, u.å.-h; Wald, u.å.)." />,
  GeoIndreSubduksjon: () => <IndreSubduksjonFigur heading="Figur 2.5 – Hav mot kontinent: subduksjonssone" caption="Havbunnsplaten synker under kontinentet ved en dyphavsgrop. Vann som frigjøres fra den synkende platen, gjør at mantelen over smelter delvis, og magmaen gir vulkaner på kontinentet, som i Andesfjellene. Jordskjelvene er grunne ved gropa og dypere innover. Konstruert snitt, ikke i målestokk (USGS, 2020, u.å.-h)." />,
  GeoIndrePlateKart: () => <GeografiPlateKart />,
  GeoLokalFotavtrykk: () => <GeografiLokalFotavtrykk />,
  GeoHdiBnp: () => <GeografiHdiBnp />,
  GeoBaerekraftFotavtrykk: () => <GeografiFotavtrykkBiokapasitet />,
  GeoNaturfareGjerdrumKart: () => <GeografiGjerdrumFarekart />,
  GeoNaturfareKvikkleireSteg: () => <GeografiKvikkleireSteg />,
  ...GEOGRAFI_KAP1_KAP2,
  GeoVerktoyKartSammenlikning: () => <Suspense fallback={<p>Laster figur.</p>}><GeografiKartSammenlikningSkjultLat /></Suspense>,
  GeoFeltloggVg1: () => <GeografiFeltlogg />,
  GeoVerktoyTopokart: () => <GeografiTopokart />,
  // Pakke A: bestilte figurer (plassholdere i utviklingsmodus).
  ...G2_PAKKE_A_WIDGETS,
  ...Object.fromEntries(
    GEO_MARIA_VIDEOS.map((video) => [
      video.widgetId,
      () => (
        <YouTubeVideo youtubeId={video.youtubeId} title={video.title} duration={video.duration} />
      ),
    ]),
  ),
  // Kapittelmalen: `Sjekk<Navn>` og `Sammendrag<Navn>` fra src/lib/kapittel-mal.ts.
  ...Object.fromEntries(
    Object.entries(SJEKK_DEG_SELV).map(([key, questions]) => [
      `Sjekk${key}`,
      () => <Quiz questions={questions} intro="Velg ett svar per spørsmål." />,
    ]),
  ),
  ...Object.fromEntries(
    Object.entries(SAMMENDRAG).map(([key, points]) => [
      `Sammendrag${key}`,
      () => <Sammendrag points={points} />,
    ]),
  ),
  ...POSTER_WIDGETS_B,
  ...POSTER_WIDGETS_BG,
  ...POSTER_WIDGETS_PT,
  EarthLayers: () => <EarthLayersDiagram />,
  Spreading: () => <SpreadingDiagram />,
  Convection: () => <ConvectionDiagram />,
  PlatesMap: () => <PlatesMapDiagram />,
  Solidus: () => <SolidusDiagram />,
  DecompressionMelting: () => <DecompressionMeltingDiagram />,
  SmeltingUnderTynnPlate: () => <SmeltingUnderTynnPlateDiagram />,
  QuizMelting: () => <Quiz questions={QUIZ_MELTING} intro={PLATE_QUIZ_INTRO} />,
  BoundaryOverview: () => <BoundaryOverviewDiagram />,
  ContinentalRift: () => <ContinentalRiftDiagram />,
  Subduction: () => <SubductionDiagram />,
  OceanOceanSubduction: () => <OceanOceanSubductionDiagram />,
  Collision: () => <CollisionDiagram />,
  Transform: () => <TransformDiagram />,
  QuizBoundaries: () => <Quiz questions={QUIZ_BOUNDARIES} intro={PLATE_QUIZ_INTRO} />,
  PlateTectonicsModel: () => <PlateTectonicsModel />,
  HotspotPlume: () => <HotspotPlumeDiagram heading="Figur 3.4 – En varm sone under platen" />,
  WilsonCycle: () => <WilsonCycleDiagram />,
  QuizOfiolittWilson: () => <Quiz questions={QUIZ_OFIOLITT_WILSON} intro={PLATE_QUIZ_INTRO} />,
  NorwayTectonics: () => <NorwayTectonicsHistoryDiagram />,
  ...POSTER_WIDGETS_NG,
  GeoMapNorway: () => (
    <GeoMap
      center={[65, -3]}
      zoom={4}
      markers={[
        {
          lat: 64.2558,
          lng: -21.131,
          label: "Þingvellir (Island) – Synlig spredningsrift i Den midtatlantiske ryggen",
        },
        {
          lat: 71.0,
          lng: -8.5,
          label: "Jan Mayen (Beerenberg) – Norges eneste aktive vulkan på ryggsystemet",
        },
        {
          lat: 59.91,
          lng: 10.75,
          label: "Oslofeltet – Permisk innsunket riftdal med rombeporfyr og larvikitt",
        },
        {
          lat: 61.63,
          lng: 8.31,
          label: "Jotunheimen – Kaledonsk skyvedekke (nappe) overskjøvet under Iapetus-lukkingen",
        },
      ]}
      heading="Geodynamiske nøkkelsteder i Norges nærområde"
      caption="Kartet viser sentrale geologiske lokaliteter: Den aktive spredningsaksen på Island og Jan Mayen, den kaledonske fjellkjederoten i Jotunheimen, og den permiske riftdalen i Oslofeltet."
    />
  ),
  QuizTestDegSelv: () => (
    <Quiz questions={QUIZ_TEST_DEG_SELV} heading={null} intro={PLATE_QUIZ_INTRO} />
  ),
  VolcanoTypes: () => <VolcanoTypesDiagram heading="Figur 3.2 – Magmakjemi avgjør form og eksplosivitet" />,
  MagmaViscosity: () => <MagmaViscosityDiagram heading="Figur 3.1 – Magmatyper, viskositet og gassbobler" />,
  CalderaFormation: () => <CalderaFormationDiagram heading="Figur 3.3 – Kaldera i fire trinn" />,
  IcelandContrast: () => <IcelandContrastDiagram heading="Figur 3.6 – Eyjafjallajökull og Fagradalsfjall" />,
  VeiScale: () => <VeiScaleDiagram heading="Figur 3.7 – Vulkansk eksplosivitetsindeks" />,
  VolcanoMonitoring: () => <VolcanoMonitoringDiagram />,
  VolcanicWinter: () => <VolcanicWinterDiagram heading="Figur 3.9 – Vulkansk vinter" />,
  JanMayen: () => <JanMayenDiagram heading="Figur 3.12 – Jan Mayen og Beerenberg" />,
  VolcanoEruptionAnatomy: () => <VolcanoEruptionAnatomyDiagram heading="Figur 3.5 – Pliniansk søyle" />,
  VolcanicHazards: () => <VolcanicHazardsDiagram />,
  VolcanoModel: () => <VolcanoModel showSeismicModes={false} title="Figur 3.11 – Magmakjemi, utbruddsdynamikk og geofarer" />,
  QuizVulkaner: () => (
    <Quiz questions={QUIZ_VULKANER} heading={null} intro="Velg ett svar per spørsmål." />
  ),
  QuizHoytrykk: () => (
    <Quiz questions={QUIZ_HOYTRYKK} heading={null} intro="Velg ett svar per spørsmål." />
  ),
  QuizVindsystemet: () => (
    <Quiz questions={QUIZ_VINDSYSTEMET} heading={null} intro="Velg ett svar per spørsmål." />
  ),
  InsolationDiagram: () => <InsolationDiagram />,
  InsolationItczModel: () => <InsolationItczModel />,
  TreCellerFigur: () => <TreCellerFigur />,
  HadleyCloseupDiagram: () => (
    <HadleyCloseupDiagram heading="Figur 3.3 – Hadley-cellen fra ITCZ til 30°" />
  ),
  SurfaceWindsDiagram: () => <SurfaceWindsDiagram />,
  GlobalClimateZonesDiagram: () => <GlobalClimateZonesDiagram />,
  PolarFrontNorwayDiagram: () => <PolarFrontNorwayDiagram />,
  WindSystemModel: () => <WindSystemModel />,
  GlobalWindInteractiveModel: () => <GlobalWindInteractiveModel />,
  ImpactLevels: () => <ImpactLevelsDiagram />,
  AdaptationExamFramework: () => <AdaptationExamFrameworkDiagram />,
  StormwaterAdaptation: () => <StormwaterAdaptationModel />,
  TilpasningOvervannFoto: () => (
    <PhotoFigure
      src="/images/fig-ekstremnedbor.jpg"
      alt="Oversvømt bygate der overvann flommer over fortau og inn mot kjellervinduer"
      heading="Når regnet ikke finner veien ned"
      caption="En bygate under et kraftig regnskyll. Sluk og rør under bakken er bygd for regnet slik det var før. Når regnet blir kraftigere enn rørene tåler, renner vannet på overflaten og inn i kjellere."
      marks={[
        { x: 18, y: 35, n: "1", text: "Tett asfalt og tak", tone: "low" },
        { x: 52, y: 68, n: "2", text: "Fulle sluk og rør", tone: "warm" },
        { x: 82, y: 78, n: "3", text: "Vann i kjelleren", tone: "warm" },
        { x: 35, y: 88, n: "4", text: "Flomvei i gata", tone: "teal" },
      ]}
      points={[
        { n: "1", label: "Tette flater: Det meste av regnet renner av på overflaten." },
        { n: "2", label: "Når rørene er fulle, samler vannet seg på overflaten." },
        { n: "3", label: "Vannet renner mot det laveste punktet og inn i kjellere." },
        { n: "4", label: "En planlagt flomvei leder vannet trygt bort på overflaten." },
      ]}
    />
  ),
  TilpasningElvesikringFoto: () => (
    <PhotoFigure
      src="/images/fig-erosjonssikring.jpg"
      alt="Elveløp der elvebredden er sikret med grov sprengstein (plastring) og bevart vegetasjon"
      heading="Elvesikring med grå og naturbaserte løsninger"
      caption="Et elveavsnitt sikret mot erosjon og flom. Steinsikring beskytter de mest utsatte delene, mens vegetasjon og flomslette gir elva plass og bremser vannet."
      marks={[
        { x: 25, y: 40, n: "1", text: "Steinsikring (grå)", tone: "teal" },
        { x: 70, y: 30, n: "2", text: "Kantvegetasjon og flomslette", tone: "cold" },
        { x: 45, y: 75, n: "3", text: "Flomvoll", tone: "warm" },
      ]}
      points={[
        { n: "1", label: "Grov stein hindrer at elva graver ut bredden i yttersvingene." },
        { n: "2", label: "Røttene binder jorda, og flomsletta tar imot vann under flom." },
        { n: "3", label: "Flomvollen skjermer bebyggelsen, men bare opp til den flommen den er bygd for." },
      ]}
    />
  ),
  EccentricityDetail: () => <EccentricityDetailDiagram />,
  FennoscandianIceSheet: () => <FennoscandianIceSheetDiagram />,
  GlacialLandforms: () => <GlacialLandformsDiagram />,
  IceAgeFactors: () => <IceAgeFactorsDiagram />,
  Insolation65NCurve: () => <Insolation65NCurveDiagram />,
  KvartarTimeSeries: () => (
    <KvartarTimeSeriesDiagram caption="De siste 800 000 årene viser iskjernen åtte store sykluser på omtrent 100 000 år, med langsom nedkjøling og rask avsmelting (Lüthi mfl., 2008). Før ca. én million år siden fulgte istidene mest 41 000-årsrytmen til helningen (Lisiecki og Raymo, 2005). Hvordan kurven er laget fra iskjerner, står på siden om paleoklima." />
  ),
  MilankovitchCycles: () => <MilankovitchCyclesDiagram />,
  ObliquityDetail: () => <ObliquityDetailDiagram />,
  PrecessionDetail: () => <PrecessionDetailDiagram />,
  MilankovitchInnstraling: () => (
    <PhotoFigure
      src="/images/fig-innstraling.jpg"
      alt="Jorda belyst av sola, med tydelig forskjell mellom belyste og skyggesider"
      heading="Innstrålingen treffer skjevt"
      caption="Sola varmer ekvator mer enn polene. Milankovitch-syklusene flytter denne skjevheten gjennom årtusener: mer eller mindre sommersol på 65°N, nesten uten å endre det samlede sollyset."
      marks={[
        { x: 8, y: 18, n: "1", text: "Ekvator får mest", tone: "warm" },
        { x: 70, y: 12, n: "2", text: "65°N om sommeren", tone: "cold" },
      ]}
      points={[
        { n: "1", label: "Den globale innstrålingen over året endres lite av jordbanen." },
        { n: "2", label: "Istidene styres av om sommeren på 65°N kan smelte isen." },
      ]}
    />
  ),
  MilankovitchAlbedo: () => (
    <PhotoFigure
      src="/images/fig-albedo.jpg"
      alt="Is og snø mot mørkt fjell og vann, med tydelig kontrast i lyshet"
      heading="Is kaster lyset tilbake"
      caption="Høy albedo over snø og is, lav over bart fjell og åpent hav. Når innlandsisen vokser, tar jorda opp mindre solenergi. Når den smelter, tar jorda opp mer. Jordbanen setter i gang endringen, og albedoen forsterker den."
      marks={[
        { x: 10, y: 20, n: "1", text: "Høy albedo", tone: "cold" },
        { x: 62, y: 70, n: "2", text: "Lav albedo", tone: "warm" },
      ]}
      points={[
        { n: "1", label: "Snø og is reflekterer. Vokser isen, taper jorda energi." },
        { n: "2", label: "Mørkt land og hav tar opp energi. Smelter isen, går det fortere." },
      ]}
    />
  ),
  MilankovitchFjord: () => (
    <PhotoFigure
      src="/images/gf1-bergarter.jpg"
      alt="Lagdelt berg i forgrunnen og en fjord med bratte dalsider og bre innerst"
      heading="Fjord er U-dal under vann"
      caption="En fjord med bratte sider og en bre innerst. Fjorden er en U-dal som isen gravde ut under istidene, og som nå ligger under havnivå."
      marks={[
        { x: 8, y: 28, n: "1", text: "Bratt dalside", tone: "cold" },
        { x: 55, y: 62, n: "2", text: "Dyp dal og fjord", tone: "teal" },
      ]}
      points={[
        { n: "1", label: "Isen gravde i hele tverrsnittet og ga bratte dalsider." },
        { n: "2", label: "U-form og fjord er isens tverrsnitt, ikke elvas V." },
      ]}
    />
  ),
  FoucaultPendelFoto: () => (
    <PhotoFigure
      src="/images/kap4-foucault-pendel-uio.jpg"
      alt="Foucault-pendel med gullfarget kule over et rundt gulv med stjernemønster i Fysikkbygningen ved Universitetet i Oslo"
      heading="Figur 4.6 – Foucault-pendelen ved Universitetet i Oslo"
      caption="Foucault-pendelen i Fysikkbygningen ved Universitetet i Oslo (59,9° N). Mens pendelen svinger tilnærmet i samme plan, dreier gulvet under den om lag 13° i timen rundt den lokale loddlinjen. Foto: Rostad (2011), CC BY 2.0, via Wikimedia Commons."
      fit="contain"
      frameAspect="1600 / 1200"
    />
  ),
  LavtrykkIslandFoto: () => (
    <PhotoFigure
      src="/images/kap4-lavtrykk-island-nasa.jpg"
      alt="Satellittbilde av et lavtrykk sørvest for Island med skyspiral mot klokken, Island øverst til høyre"
      heading="Figur 4.8 – Lavtrykk sørvest for Island"
      caption="Et lavtrykk sørvest for Island 4. september 2003. Skyene viser hvordan lufta på den nordlige halvkule virvler mot klokken inn mot sentrum. Satellittbilde: Descloitres (2003), NASA, offentlig eiendom."
      fit="contain"
      frameAspect="1600 / 1387"
    />
  ),
  NoaaBakkeanalyseFoto: () => (
    <PhotoFigure
      src="/images/kap4-noaa-bakkeanalyse.png"
      alt="NOAA-bakkeanalyse over Nord-Atlanteren med isobarer, fronter, lavtrykk på 945 hPa og høytrykk på 1033 hPa ved Azorene"
      heading="Figur 5.2 – Bakkeanalyse fra NOAA, 21. desember 2026"
      caption="Bakkeanalyse over Nord-Atlanteren 21. desember 2026 kl. 18 UTC, med isobarer for hver 4 hPa. Rundt det dype lavtrykket på 945 hPa og lavtrykket på 974 hPa ved Island ligger isobarene tett, som viser stor trykkforskjell og sterk vind. Rundt høytrykket på 1033 hPa ved Azorene ligger isobarene langt fra hverandre. Norge er synlig øverst til høyre. Kilde: NOAA Ocean Prediction Center (2026), offentlig eiendom."
      fit="contain"
      frameAspect="1600 / 1049"
    />
  ),
  Hans2023Foto: () => (
    <PhotoFigure
      src="/images/kap5-ekstremvaeret-hans-2023.png"
      alt="To kart over Sør-Norge under ekstremværet Hans: lufttrykk 7. august med lavtrykk over Sør-Sverige, og nedbørsum for 7.–10. august 2023"
      heading="Figur 5.7 – Ekstremværet «Hans» i august 2023"
      caption="Ekstremværet «Hans» i august 2023. A) Lufttrykket ved havnivå mandag 7. august kl. 14, med isobarer for hver 4 hPa. Lavtrykkssenteret lå over Sør-Sverige, og vinden blåste fra sørøst og øst inn over Sør-Norge. B) Nedbøren i de tre døgnene fra 7. august kl. 08 til 10. august kl. 08, beregnet i et rutenett ut fra målinger. Store områder i fjellene vest i Innlandet fikk over 150 mm. Kilde: Geofag.com, basert på data fra Meteorologisk institutt og Lussana mfl. (2019), CC BY 4.0."
      fit="contain"
      frameAspect="1600 / 1024"
    />
  ),
  SatellittVisIrFoto: () => (
    <PhotoFigure
      src="/images/kap5-satellitt-vis-ir-nasa.jpg"
      alt="Satellittbilder av Norge og Nord-Atlanteren 15. mai 2024, synlig bilde til venstre og infrarødt bilde til høyre, med etiketter for frontskyer, skyfritt hav og snø"
      heading="Figur 5.10 – Synlig og infrarødt satellittbilde"
      caption="Samme værsituasjon over Norge og Nord-Atlanteren 15. mai 2024 sett i synlig lys og infrarødt. A) Synlig bilde (VIS) viser reflektert sollys, der både høye frontskyer og snø i fjellet er hvite, mens skyfritt hav er mørkt. B) Infrarødt bilde (IR) viser temperaturen på skytoppene og bakken, der høye, kalde frontskyer er hvite, mens varmere hav og snødekt fjell er mørkere. Kilde: NASA EOSDIS Worldview (2024), offentlig eiendom. Bearbeidet av Geofag.com, CC BY 4.0."
      fit="contain"
      frameAspect="1600 / 875"
    />
  ),
  SatellittNorgeSverigeFoto: () => (
    <PhotoFigure
      src="/images/kap6-satellitt-norge-sverige-nasa.jpg"
      alt="Satellittbilde 13. mars 2015 av Skandinavia med skyer over havet og vestkysten av Norge, snødekte fjell og nesten skyfritt Sør-Sverige"
      heading="Figur 6.5 – Skyer over havet og vestkysten 13. mars 2015"
      caption="Satellittbilde 13. mars 2015. Skyene ligger over havet og langs vestkysten av Norge, fjellene er snødekte, og Sør-Sverige er nesten skyfritt. Bildet viser skyfordelingen, ikke nedbørmengden på luvsiden. Beskåret. Kilde: Jeff Schmaltz, MODIS Land Rapid Response Team, NASA GSFC (2015), offentlig eiendom."
      fit="contain"
      frameAspect="1227 / 1600"
    />
  ),
  FonveggAlpeneFoto: () => (
    <PhotoFigure
      src="/images/kap6-fonvegg-alpene.jpg"
      alt="Fønvegg over Berchtesgaden-Alpene med en skybanke over fjellkammen og klar luft på lesiden"
      heading="Figur 6.7 – Fønvegg over Berchtesgaden-Alpene"
      caption="Fønvegg over Berchtesgaden-Alpene. Skyene ligger over kammen, mens lufta på lesiden er klar. Beskåret. Foto: Coronium (2010), CC BY 3.0, via Wikimedia Commons."
      fit="contain"
      frameAspect="1600 / 1000"
    />
  ),
  TaakeInversjonWalesFoto: () => (
    <PhotoFigure
      src="/images/kap6-taake-inversjon-wales.jpg"
      alt="Tåke i dalbunnen under en bakkeinversjon ved Devil's Bridge i Wales, med tretopper som stikker opp av tåka"
      heading="Figur 6.10 – Tåke under en bakkeinversjon i Wales"
      caption="Tåke i dalbunnen under en bakkeinversjon ved Devil's Bridge i Wales. Den kalde lufta ligger nede, og tretoppene stikker opp i den klarere lufta over. Beskåret. Foto: umbrellahead56 (2022), CC BY 2.0, via Wikimedia Commons."
      fit="contain"
      frameAspect="1600 / 901"
    />
  ),
  JetstromSkybaandFoto: () => (
    <PhotoFigure
      src="/images/kap7-jetstrom-skybaand-nasa.jpg"
      alt="Skybånd langs jetstrømmen over Cape Breton Island, fotografert fra romfergen, med jordkrumningen øverst"
      heading="Figur 7.1 – Skybånd langs jetstrømmen"
      caption="Skybånd langs jetstrømmen over Cape Breton Island, fotografert fra romfergen i mai 1991. Beskåret. Kilde: NASA (1991), offentlig eiendom, via Wikimedia Commons."
      fit="contain"
      frameAspect="1600 / 1199"
    />
  ),
  Era5JetstromFoto: () => (
    <PhotoFigure
      src="/images/kap7-era5-jetstrom-250hpa.png"
      alt="Kart over vind i 250 hPa over Europa og Asia 12. januar 2022, med polarjeten og den subtropiske jetstrømmen merket"
      heading="Figur 7.2 – Polarjet og subtropisk jet 12. januar 2022"
      caption="Vind i 250 hPa over Europa og Asia 12. januar 2022. Polarjeten og den subtropiske jetstrømmen er merket, og pilene viser vind fra vest mot øst. Kilde: Geofag.com, CC BY 4.0, basert på ERA5 fra Copernicus."
      fit="contain"
      frameAspect="1761 / 1800"
    />
  ),
  SesongJetstromFoto: () => (
    <PhotoFigure
      src="/images/kap7-sesong-jetstrom-jan-jul.png"
      alt="To kart over den nordlige halvkule med gjennomsnittlig vind fra vest i 250 hPa i januar og juli 1991–2020"
      heading="Figur 7.9 – Jetstrømmen i januar og juli"
      caption="Gjennomsnittlig vind i 250 hPa i januar og juli 1991–2020. Om vinteren er vestavinden sterkere og ligger lenger sør enn om sommeren. Kilde: Geofag.com, CC BY 4.0, basert på NCEP/NCAR-reanalyse."
      fit="contain"
      frameAspect="1800 / 1787"
    />
  ),
  AtmosfaeriskElvFoto: () => (
    <PhotoFigure
      src="/images/kap7-atmosfaerisk-elv-nasa.jpg"
      alt="Satellittbilde av et langt skybånd som en atmosfærisk elv mot nordvestkysten av USA"
      heading="Figur 7.13 – Atmosfærisk elv mot nordvestkysten av USA"
      caption="Satellittbilde av en atmosfærisk elv mot nordvestkysten av USA 21. februar 2021. Det lange skybåndet viser den fuktige lufta. Beskåret. Kilde: MODIS Land Rapid Response Team, NASA GSFC (2021), offentlig eiendom, via Wikimedia Commons."
      fit="contain"
      frameAspect="1600 / 1204"
    />
  ),
  Gyda2022Foto: () => (
    <PhotoFigure
      src="/images/kap7-ekstremvaeret-gyda-2022.png"
      alt="Kart over fukttransport og lufttrykk under ekstremværet Gyda 12. januar 2022, med et smalt bånd inn mot Midt-Norge"
      heading="Figur 7.14 – Ekstremværet «Gyda» 12. januar 2022"
      caption="Fukttransport og lufttrykk under ekstremværet «Gyda» 12. januar 2022. Et smalt bånd med stor fukttransport går inn mot Midt-Norge, der fjellene tvinger lufta opp. Kilde: Geofag.com, CC BY 4.0, basert på NCEP/NCAR-data."
      fit="contain"
      frameAspect="1671 / 1800"
    />
  ),
  VindBelterFoto: () => (
    <PhotoFigure
      src="/images/fig-belter-epic.jpg"
      alt="Jorda sett fra DSCOVR med Afrika i midten, Sahara, grønt belte nær ekvator, Europa og skybelter mot nord"
      heading="Figur 3.6 – Klimabeltene sett fra rommet"
      caption="Satellittbilde fra NASAs DSCOVR/EPIC 6. juli 2015. Afrika ligger midt i bildet. Det grønne beltet nær ekvator er tropisk vegetasjon der lufta stiger. Sahara er det tørre beltet nær 30°. Lenger nord ligger Europa og skyene i vestavindsbeltet. Kilde: NASA (2015), offentlig eiendom."
      marks={[
        { x: 36, y: 56, n: "1", text: "Tropisk vegetasjon nær ekvator", tone: "teal" },
        { x: 38, y: 38, n: "2", text: "Sahara, nedsynking nær 30°", tone: "warm" },
        { x: 56, y: 16, n: "3", text: "Europa og vestavindsbeltet", tone: "cold" },
        { x: 48, y: 88, n: "4", text: "Skyer og is mot polene", tone: "fg" },
      ]}
      points={[
        { n: "1", label: "Ved ekvator stiger lufta. Det gir skyer og tropisk regnskog." },
        { n: "2", label: "Nær 30° synker lufta. Skyene løses opp, og ørkenene ligger her." },
        { n: "3", label: "Mellom om lag 50° og 60° treffer lavtrykkene fra polarfronten Vest-Europa." },
        { n: "4", label: "Mot polene synker kald luft, og det er lite fuktighet." },
      ]}
    />
  ),
  StralingsbalanseForklaring: () => (
    <Callout title="Hva betyr «strålingsbalanse»?">
      <p>
        Strålingsbalanse er forskjellen mellom innkommende solstråling og utgående varmestråling.
        Globalt, over et år, er netto om lag null. Regionalt er det overskudd i tropene og underskudd
        mot polene. Den ubalansen setter atmosfæren og havet i bevegelse (NASA, u.å.).
      </p>
    </Callout>
  ),
  TermiskDirekteForklaring: () => (
    <Callout title="Hva betyr «termisk direkte»?">
      <p>
        Termisk direkte vil si at varm luft stiger og kald luft synker. Slik er Hadley-cellen og
        polarcellen. Ferrel-cellen er termisk indirekte: den drives ikke av oppvarming, men holdes i gang av de
        vandrende lavtrykkene og høytrykkene ved midlere breddegrader. Kjøligere luft tvinges opp nær 50–60°, og
        varmere luft synker nær 30° (NOAA, u.å.-a; AMS, u.å.).
      </p>
    </Callout>
  ),
  SubsidensForklaring: () => (
    <Callout title="Hva betyr «subsidens»?">
      <p>
        Subsidens er storskala nedsynking av luft. Når lufta synker, presses den sammen og varmes
        opp. Den relative fuktigheten faller, skyene løses opp, og det blir tørre høytrykk. Det ser
        vi nær 30° (NOAA, u.å.-a).
      </p>
    </Callout>
  ),
  QuizVaerkart: () => (
    <Quiz questions={QUIZ_VAERKART} heading={null} intro="Velg ett svar per spørsmål." />
  ),
  SynopticChart: () => <RealisticSynopticChartDiagram heading="Figur 5.1 – Bakkekartet: lavtrykk, høytrykk og fronter" />,
  KaldfrontFigur: () => <KaldfrontFigur heading="Figur 5.3 – Kaldfront: bratt løft og byger" />,
  VarmfrontFigur: () => <VarmfrontFigur heading="Figur 5.4 – Varmfront: slakt løft og jevn nedbør" />,
  StationModel: () => <StationModelExplainedDiagram heading="Figur 5.8 – Slik leser du et stasjonsplott" />,
  UpperAir500: () => <UpperAir500hPaMapDiagram heading="Figur 5.9 – 500 hPa-kartet: høyden av trykkflaten" />,
  Weather24h: () => <WeatherProgression24hDiagram heading="Figur 5.5 – Den norske syklonmodellen i fire steg" />,
  FollowCycloneModel: () => <FollowCycloneModel />,
  RadarNowcast: () => <RadarSatelliteNowcastingDiagram />,
  SynoptiskForklaring: () => (
    <Callout title="Hva betyr «synoptisk»?">
      <p>
        Synoptisk betyr å se været under ett. Et synoptisk kart viser observasjoner fra samme
        tidspunkt over et stort område, med isobarer og fronter. Tidspunktet oppgis i UTC (NOAA,
        2023f).
      </p>
    </Callout>
  ),
  IsobarForklaring: () => (
    <Callout title="Hva betyr «isobar»?">
      <p>
        En isobar er en kurve gjennom steder med likt lufttrykk. På norske kart er det vanligvis 5
        hPa mellom linjene. Trykket er redusert til havnivå, så et fjell og en kyst kan sammenlignes
        (Sivle, 2025).
      </p>
    </Callout>
  ),
  FrontForklaring: () => (
    <Callout title="Hva betyr «front»?">
      <p>
        En front er skillet mellom to luftmasser med ulik tetthet, som oftest ulik temperatur. Den
        varmere lufta løftes, og det kan bli skyer og nedbør. Neste ord du trenger, er okklusjon:
        kaldfronten har tatt igjen varmfronten (Bjørndalen og Sivle, 2024; NOAA, 2023e).
      </p>
    </Callout>
  ),

    QuizLokale: () => (
    <Quiz questions={QUIZ_LOKALE} heading={null} intro="Velg ett svar per spørsmål." />
  ),
    SolgangsbrisForklaring: () => (
    <Callout title="Hva betyr «solgangsvind»?">
      <p>
        Solgangsvind er pålandsvind om dagen og fralandsvind om natten langs kysten. Dagvinden
        kalles sjøbris: varm luft stiger over land, og kjøligere luft fra havet strømmer inn.
        Nattvinden kalles landbris, og den er som regel svakere. Neste ord du trenger, er
        termisk lavtrykk: lavtrykket som oppstår fordi lufta over det varme landet blir lettere.
      </p>
    </Callout>
  ),
    SeaBreezeLandBreeze: () => <SjobrisFigurLat />,
    ValleyWind: () => <ValleyWindDiagram />,
    PolarFrontCyclone: () => <SyklonFigurLat />,
    FonForklaring: () => (
    <Callout title="Hva betyr «føn»?">
      <p>
        Føn er en forholdsvis varm og tørr vind som slår ned i lavlandet etter å ha passert et
        fjell. Lufta synker på lesiden og varmes fordi trykket øker. Luvsiden er siden vinden
        kommer fra. Der kan det falle orografisk nedbør. Lesiden er siden vinden
        går ned på.
      </p>
    </Callout>
  ),
    InversjonForklaring: () => (
    <Callout title="Hva betyr «inversjon»?">
      <p>
        En inversjon er et lag der temperaturen stiger med høyden. Vanligvis er det kaldere jo
        høyere du kommer. I en inversjon ligger kald, tung luft nede i dalen eller fjorden, og
        varmere luft over den virker som et lokk. Lokale utslipp kan da bli liggende nær bakken.
      </p>
    </Callout>
  ),


    QuizJet: () => (
    <Quiz questions={QUIZ_JET} heading={null} intro="Velg ett svar per spørsmål." />
  ),
    JetForklaring: () => (
    <Callout title="Hva betyr «jetstrøm»?">
      <p>
        En jetstrøm er et smalt belte med sterk vind høyt oppe i atmosfæren. Vinden blåser fra vest
        mot øst og følger skillet mellom varm og kald luft. Neste ord du trenger, er polarjet: den
        jetstrømmen som ligger mellom 50° og 60° bredde.
      </p>
    </Callout>
  ),


    CoriolisForklaring: () => (
    <Callout title="Hva betyr «corioliseffekten»?">
      <p>
        Corioliseffekten er avbøyningen av en bevegelse sett fra den roterende jorda. Den er ikke en
        reell kraft som virker på lufta. På den nordlige halvkule bøyer bevegelsen av mot høyre, på
        den sørlige mot venstre, og ved ekvator er avbøyningen null.
      </p>
    </Callout>
  ),
    KarusellDiagram: () => <KarusellFigurLat heading="Figur 4.1 – Karusellen: ballen går rett, men ståstedet roterer" />,
    AvboyningDiagram: () => <AvboyningFigurLat heading="Figur 4.3 – Mot høyre i nord, mot venstre i sør" />,
    SyklonDiagram: () => <SyklonRotasjonFigurLat heading="Figur 4.7 – Uten rotasjon fylles lavtrykket igjen" />,
    GeostrofiskDiagram: () => <GeostrofiskFigurLat heading="Figur 4.9 – Høyre i nord, venstre i sør" />,
    EkmanForklaring: () => (
    <Callout title="Hva betyr «ekmantransport»?">
      <p>
        Ekmantransport er transporten av havets overflatelag på tvers av vinden. På den nordlige
        halvkule går den til høyre for vindretningen. Når den skyver vann vekk fra en kyst, kan
        dypere vann komme opp.
      </p>
    </Callout>
  ),
    SkalaDiagram: () => <SkalaFigurLat heading="Figur 4.15 – Jordrotasjonen merkes i havstrømmer og vind" />,
    QuizCoriolis: () => (
    <Quiz questions={QUIZ_CORIOLIS} heading={null} intro="Velg ett svar per spørsmål." />
  ),


    HavstromForklaring: () => (
    <Callout title="Hva betyr «havstrøm»?">
      <p>
        En havstrøm er vann som flytter seg i en bestemt retning over tid. Den drives av vind,
        trykkforskjeller når havoverflaten heller, tetthetsforskjeller og tidevann.
      </p>
    </Callout>
  ),
    DrivkrefterDiagram: () => <OceanDriversDiagram heading="Figur 8.1 – Vind, rotasjon og tetthet" />,
    EkmanHavForklaring: () => (
    <Callout title="Hva betyr «ekmantransport»?">
      <p>
        Ekmantransport er transporten av havets overflatelag på tvers av vinden. På den nordlige
        halvkulen går den 90 grader til høyre for vindretningen. Når den skyver vann vekk fra en
        kyst, kan dypere vann komme opp.
      </p>
    </Callout>
  ),
    GyreDiagram: () => <GyreFigurLat heading="Figur 8.3 – Havvirvelen i Nord-Atlanteren" />,
    OppvellingDiagram: () => <OppvellingFigurLat heading="Figur 8.4 – Oppvelling langs kysten" />,
    GolfDiagram: () => <GolfFigurLat heading="Figur 8.7 – Golfstrømmen, tre strekninger, tre navn" />,
    NorskekystStrommer: () => <NorskekystFigurLat />,
    TetthetDiagram: () => (
      <BarePaHavstrommer
        heading="Figur 8.12 – Kaldt og salt synker, varmt og ferskt flyter"
        amocHeading="Figur 11.3 – Kaldt og salt synker, varmt og ferskt flyter"
      >
        {(heading) => <DensityDiagram heading={heading} />}
      </BarePaHavstrommer>
    ),
    PlanktonBarentshavetFoto: () => (
    <PhotoFigure
      src="/images/kap8-plankton-barentshavet.jpg"
      alt="Satellittbilde av planktonoppblomstring i Barentshavet, der det turkise vannet danner virvler og bånd nord for kysten"
      heading="Figur 8.6 – Virvler i Barentshavet"
      caption="Satellittbilde i ekte farger av en planktonoppblomstring i Barentshavet 3. august 2023. Det turkise vannet viser virvler og bånd. Havstrømmer er ikke smale, glatte elver, men består av mange virvler. Beskåret. Kilde: European Union (2023), Copernicus Sentinel-3 imagery, fri bruk med kreditering."
      fit="contain"
      frameAspect="2000 / 1658"
    />
  ),
    BergenNainJanuarFoto: () => (
    <PhotoFigure
      src="/images/kap8-bergen-nain-januar.png"
      alt="Kart over Nord-Atlanteren med januarnormal 2,6 °C ved Bergen–Florida og −17,1 °C ved Nain på Labrador, 1991–2020"
      heading="Figur 8.9 – Januar i Bergen og Nain"
      caption="Januarnormaler 1991–2020. Ved Bergen–Florida (60,4° N) er normaltemperaturen 2,6 °C, mens den ved Nain på Labradorkysten (56,5° N) er −17,1 °C. Forskjellen er om lag 20 °C, selv om Bergen ligger nesten fire breddegrader lenger nord. Kilde: Geofag.com, CC BY 4.0, basert på månedsnormaler fra Meteorologisk institutt og Environment and Climate Change Canada. Kystlinjer fra Natural Earth, offentlig eiendom."
      fit="contain"
      frameAspect="2000 / 1683"
    />
  ),
    HavetLagdeltFoto: () => (
    <PhotoFigure
      src="/images/kap8-havet-lagdelt.png"
      alt="Temperatur, saltholdighet og tetthet mot dypet i Nord-Atlanteren ved 30° N og i Polhavet ved 84° N, med blandingslag, termoklin, haloklin og pyknoklin merket"
      heading="Figur 8.11 – Lagdeling i havet"
      caption="Lagdelingen i havet i to havområder. I Nord-Atlanteren ved 30° N (A) er blandingslaget om lag 20 m om sommeren, mens vind og avkjøling blander vannet ned til om lag 100 m om vinteren. Den permanente termoklinen ligger mellom om lag 400 og 1000 m, med kaldt dypvann under. Grafen til venstre viser 0–200 m, og grafen til høyre viser 200–2000 m. I Polhavet ved 84° N (B) er overflatevannet kaldt og ferskt, og en haloklin skiller det fra varmere og saltere atlanterhavsvann på om lag 200–700 m dyp. Kilde: Geofag.com, CC BY 4.0, basert på data fra World Ocean Atlas 2023 (Reagan, Boyer mfl., 2024)."
      fit="contain"
      frameAspect="1622 / 2000"
    />
  ),
    TermohalinSirkulasjonFoto: () => (
    <PhotoFigure
      src="/images/kap8-termohalin-sirkulasjon.png"
      alt="Verdenskart over den termohaline sirkulasjonen, med røde varme overflatestrømmer, blå kalde dypstrømmer og områder for dypvannsdannelse, på bakgrunn av saltholdigheten i overflaten"
      heading="Figur 8.15 – Den termohaline sirkulasjonen"
      caption="Den globale termohaline sirkulasjonen. Varme overflatestrømmer (røde piler) går nordover i Atlanterhavet, vannet synker i områdene for dypvannsdannelse, og kalde dypstrømmer (blå stiplede piler) fører vannet tilbake. Bakgrunnen viser saltholdigheten i overflatevannet. Forenklet. Kilde: Geofag.com, CC BY 4.0, basert på Simmon og Rohde (2008), offentlig eiendom, med saltholdighet fra World Ocean Atlas 2023 (Reagan, Seidov mfl., 2024) og kystlinjer fra Natural Earth, offentlig eiendom."
      fit="contain"
      frameAspect="1994 / 2000"
    />
  ),
    QuizHavstrommer: () => (
    <Quiz questions={QUIZ_HAVSTROMMER} heading={null} intro="Velg ett svar per spørsmål." />
  ),


    KlimaDefinisjon: () => (
    <Callout title="Hva betyr «klima»?">
      <p>
        Klima er gjennomsnittet og variasjonsmønsteret i været over lang tid, vanligvis 30 år eller
        mer. Klimaet beskriver hva som er typisk, og hva som er ekstremt, på et sted (WMO, u.å.).
      </p>
    </Callout>
  ),
    KlimasystemFoto: () => (
    <PhotoFigure
      src="/images/fig-klimasystem.jpg"
      alt="Jorda fra verdensrommet med tynn atmosfære, hav, skyer og innlandsis"
      heading="Figur 9.2 – Ett system, flere etasjer"
      caption="Det du ser her, er klimasystemet: luft, hav, is og land i samme bilde. Ingenting av dette virker alene."
      marks={[
        { x: 36.4, y: 41, n: "1", text: "Atmosfære", tone: "teal", align: "right" },
        { x: 52, y: 50, n: "2", text: "Hav", tone: "cold" },
        { x: 47, y: 20, n: "3", text: "Is", tone: "fg" },
      ]}
      points={[
        { n: "1", label: "Tynn og rask. Flytter fukt og varme på dager." },
        { n: "2", label: "Tregt varmelager. Demper og forskyver klimaet." },
        { n: "3", label: "Hvit flate. Smelter den, tar planeten opp mer sol." },
      ]}
    />
  ),
    StralingFotoPar: () => (
    <PhotoPair
      heading="Figur 9.4 – Samme jord, to ledd i energien"
      caption="Venstre: Solen treffer mest ved ekvator, slik du har sett i vindsystemet. Høyre: Den tynne, glødende atmosfæren er teppet som bremser varmen på vei ut."
      left={{
        src: "/images/fig-innstraling.jpg",
        alt: "Jorda belyst sterkest ved ekvator",
        title: "Inn: solen treffer ujevnt",
        marks: [{ x: 6, y: 14, n: "1", text: "Mest inn ved ekvator", tone: "warm" }],
      }}
      right={{
        src: "/images/fig-drivhus.jpg",
        alt: "Jordas atmosfære gløder langs horisonten i skumring",
        title: "Ut: teppet bremser",
        marks: [{ x: 6, y: 18, n: "2", text: "Atmosfæren holder igjen", tone: "teal" }],
      }}
    />
  ),
    StralingDiagram: () => <EarthRadiationBudgetDiagram heading="Figur 9.3 – Jordas energibudsjett" />,
    GlobalTemperaturFoto: () => (
    <PhotoFigure
      src="/images/kap9-global-temperatur.png"
      alt="Graf over global middeltemperatur 1880–2025 som avvik fra snittet for 1951–1980, med svarte årspunkter og en rød trendkurve som stiger etter 1980"
      heading="Figur 9.1 – Global temperatur 1880–2025"
      caption="Global middeltemperatur 1880–2025, vist som avvik fra snittet for 1951–1980, for land og hav samlet. Hvert svart punkt er ett år, og den røde kurven viser trenden. Enkeltårene svinger opp og ned, mens den langsiktige stigningen er klimaendringen. Kilde: Geofag.com, CC BY 4.0, basert på GISTEMP Team (2026) og Lenssen mfl. (2024), NASA GISS, offentlig eiendom."
      fit="contain"
      frameAspect="2000 / 1600"
    />
  ),
    Co2OgTemperaturFoto: () => (
    <PhotoFigure
      src="/images/kap9-co2-og-temperatur.png"
      alt="To grafer. Øverst CO₂ i lufta fra luftbobler i iskjerner og målinger på Mauna Loa, med 427,4 ppm i 2025. Nederst globalt temperaturavvik fra 1850–1900, med 1,60 °C i 2024"
      heading="Figur 9.8 – CO₂ og temperatur"
      caption="Øverst har innholdet av CO₂ i lufta steget fra rundt 280 ppm før industrialiseringen til 427,4 ppm på Mauna Loa i 2025. Nederst lå den globale temperaturen i 2024 1,60 °C over gjennomsnittet for 1850–1900. Kilde: Geofag.com, CC BY 4.0, basert på NOAA GML (2026), MacFarling Meure mfl. (2006) og C3S (2026b)."
      fit="contain"
      frameAspect="1687 / 2000"
    />
  ),
    DrivhusForklaring: () => (
    <Callout title="Hva betyr «drivhuseffekt»?">
      <p>
        Drivhuseffekten er at gasser holder igjen varme nær jordoverflaten, omtrent som et teppe.
        Vanndamp, karbondioksid og metan er slike gasser. Vanndamp er i hovedsak en tilbakekobling:
        den forsterker en oppvarming som noe annet har startet (NASA, u.å.-b).
      </p>
    </Callout>
  ),
    PaadrivForklaring: () => (
    <Callout title="Hva betyr «pådriv»?">
      <p>
        Et pådriv er en endring som påvirker hvor mye energi som kommer inn eller går ut. Da kan
        temperaturen stige eller falle. En tilbakekobling er systemets svar, som kan forsterke eller
        svekke endringen (Lindsey, 2009).
      </p>
    </Callout>
  ),
    AlbedoFoto: () => (
    <PhotoFigure
      src="/images/kap9-havis-barentshavet.jpg"
      alt="Satellittbilde 31. mai 2022 av smeltende drivis i Barentshavet mellom Kolgujev og Novaja Semlja, med mørkt åpent hav og lys havis"
      heading="Figur 9.5 – Smeltende havis i Barentshavet"
      caption="Satellittbilde fra 31. mai 2022 av drivis som smelter i den sørøstlige delen av Barentshavet, mellom Kolgujev og Novaja Semlja. Den lyse havisen reflekterer mye sollys, mens det mørke, åpne havet tar opp mesteparten. Når isen smelter, tar havet opp mer solenergi. Bildet er beskåret nederst og dreid, slik at nord er omtrent opp. Kilde: NASA MODIS Land Rapid Response Team (2022), offentlig eiendom. Norske merker er lagt til av Geofag.com."
      fit="contain"
      frameAspect="1562 / 2000"
    />
  ),
    HavMinneFoto: () => (
    <PhotoFigure
      src="/images/kap9-varme-i-havet.png"
      alt="Graf over varmeinnholdet i havet fra slutten av 1950-tallet til 2020-tallet for 0–2000 m og 0–700 m, og en søyle som viser at om lag 89 prosent av den ekstra varmen gikk til havet"
      heading="Figur 9.7 – Varmeinnholdet i havet"
      caption="Varmeinnholdet i havet har økt kraftig siden 1950-tallet, og særlig raskt etter 1990, både i de øverste 700 meterne og ned til 2000 m. Den blå kurven gjelder 0–2000 m, og den stiplede oransje kurven gjelder 0–700 m. Verdiene er femårsmidler i zettajoule (ZJ), vist som avvik fra snittet for 1955–2006. Om lag 89 prosent av den ekstra varmen fra 1971 til 2020 havnet i havet. Kilde: Geofag.com, CC BY 4.0, basert på data fra NOAA NCEI (2026), offentlig eiendom, og fordelingen i von Schuckmann mfl. (2023), CC BY 4.0."
      fit="contain"
      frameAspect="1747 / 2000"
    />
  ),
    NorgeKlimaFoto: () => (
    <PhotoFigure
      src="/images/fig-norge-labrador.jpg"
      alt="Norsk kyst mot isete Labrador-landskap som kontrast"
      heading="Figur 9.9 – Samme bredde, ulikt klima"
      caption="Norge er ikke mildt fordi vi ligger lenger sør. Vi er milde fordi luft og hav flytter varme hit (Dannevig og Harstveit, 2026). Endres det samspillet, endres det norske klimaet."
      marks={[
        { x: 6, y: 16, n: "1", text: "Norsk kyst", tone: "teal" },
        { x: 58, y: 16, n: "2", text: "Labrador, samme bredde", tone: "cold" },
      ]}
      points={[
        { n: "1", label: "Vestavind og atlantisk varme. Grønt og åpent hav." },
        { n: "2", label: "Samme breddegrad, men kald luft og is. Klima er transport, ikke bare solhøyde." },
      ]}
    />
  ),
    QuizOversikt: () => (
    <Quiz questions={QUIZ_OVERSIKT} heading={null} intro="Velg ett svar per spørsmål." />
  ),


    Kap10MaleomraderKart: () => (
    <PhotoFigure
      src="/images/kap10-maleomrader.png"
      alt="Verdenskart med svarte rammer rundt Niño 3.4 i Stillehavet og to måleområder i Det indiske hav, og svarte punkter ved Island og Asorene"
      heading="Figur 10.1 – Hvor ENSO, NAO og IOD måles"
      caption="Kartet viser måleområdene for ENSO (El Niño–sørlig oscillasjon), NAO (den nordatlantiske oscillasjonen) og IOD (den indiske hav-dipolen). ENSO måles i Niño 3.4 i det tropiske Stillehavet, NAO ut fra lufttrykket ved Island og Asorene, og IOD ut fra havtemperaturen vest og øst i den tropiske delen av Det indiske hav. Den grå linjen markerer ekvator. Kilde: Geofag.com, CC BY 4.0, basert på Climate Prediction Center (u.å.), «Den nord-atlantiske oscillasjonen» (2025) og Saji mfl. (1999). Kystlinjer fra Natural Earth, offentlig eiendom."
      fit="contain"
      frameAspect="2000 / 1542"
    />
  ),
    Kap10IndekserGraf: () => (
    <PhotoFigure
      src="/images/kap10-indekser-enso-nao-iod.png"
      alt="Tre grafer fra 1950-tallet til 2026 med røde og blå søyler for ENSO, vinter-NAO og IOD"
      heading="Figur 10.2 – ENSO, NAO og IOD over tid"
      caption="Tre naturlige svingninger målt med hver sin indeks fra 1950-tallet til 2026. Panel A viser ENSO med den oseaniske Niño-indeksen (ONI, fylte flater) og den relative oseaniske Niño-indeksen (RONI, svart linje). Panel B viser NAO om vinteren, bygget på trykkforskjellen mellom Asorene og Island. Panel C viser månedlige verdier for dipolindeksen i Det indiske hav (DMI), forskjellen i temperaturavvik mellom vest og øst. De stiplede linjene i A og C markerer tersklene for positive og negative faser. Kilde: Geofag.com, CC BY 4.0, basert på data fra Climate Prediction Center (u.å.) og NOAA, offentlig eiendom. DMI er beregnet fra ERSSTv5 (Huang mfl., 2017) etter Saji mfl. (1999)."
      fit="contain"
      frameAspect="1727 / 2000"
    />
  ),
    Kap10IssSkyerFoto: () => (
    <PhotoFigure
      src="/images/kap10-iss-skyer-stillehavet.jpg"
      alt="Foto fra Den internasjonale romstasjonen av høye skyer over Filippinhavet, med jordas krumme horisont og svart verdensrom bak"
      heading="Figur 10.3 – Skyer over det vestlige Stillehavet"
      caption="Skyer over Filippinhavet i det vestlige Stillehavet, fotografert fra Den internasjonale romstasjonen. Over det varme havet her stiger varm og fuktig luft og danner skyer, en viktig del av samspillet mellom hav og luft i ENSO. Foto: NASA, offentlig eiendom, via Wikimedia Commons."
      fit="contain"
      frameAspect="2000 / 1331"
    />
  ),
    Kap10NinoRegionerKart: () => (
    <PhotoFigure
      src="/images/kap10-nino-regioner.png"
      alt="Kart over det tropiske Stillehavet med Niño-regionene, der Niño 3.4 er markert med oransje ramme mellom 170° V og 120° V"
      heading="Figur 10.4 – Niño-regionene i Stillehavet"
      caption="Kartet viser Niño-regionene i det tropiske Stillehavet. Niño 3.4 har oransje ramme og ligger mellom 5° N og 5° S og mellom 170° V og 120° V. ONI bygger på temperaturavviket i denne boksen, og det gjør også den relative oseaniske Niño-indeksen (RONI). Kilde: Geofag.com, CC BY 4.0, basert på Climate Prediction Center (u.å.-a) og National Weather Service (2026). Kystlinjer fra Natural Earth, offentlig eiendom."
      fit="contain"
      frameAspect="2000 / 1781"
    />
  ),
    Kap10TaoBoyeFoto: () => (
    <PhotoFigure
      src="/images/kap10-tao-malboye.jpg"
      alt="Gul målebøye med mast på et rolig hav nær ekvator i Stillehavet, under mørke skyer"
      heading="Figur 10.5 – Målebøye i Stillehavet"
      caption="Målebøye i TAO/TRITON-nettet nær ekvator i Stillehavet, august 2013. Bøyene i nettet måler blant annet havtemperatur og vind, slik at forskerne kan følge med på El Niño og La Niña. Beskåret. Foto: Lt Cdr Matthew Wingate, NOAA Corps (2013), NOAA Photo Library, CC BY 2.0 (https://creativecommons.org/licenses/by/2.0/), via Wikimedia Commons."
      fit="contain"
      frameAspect="2000 / 1500"
    />
  ),
    Kap10Havtemperatur2015Kart: () => (
    <PhotoFigure
      src="/images/kap10-havtemperaturavvik-2015.png"
      alt="Kart over Stillehavet i desember 2015 med et mørkerødt bånd av mye varmere hav enn normalt langs ekvator"
      heading="Figur 10.8 – Havtemperaturen under El Niño i desember 2015"
      caption="Avvik i havoverflatetemperaturen i desember 2015, under en sterk El Niño. Rødt viser hav som er varmere enn normalt, og blått hav som er kaldere enn normalt. Det mørkerøde båndet langs ekvator viser det varme vannet i det sentrale og østlige Stillehavet. Kilde: Geofag.com, basert på NOAA NCEI, ERSSTv5, offentlig eiendom. Kystlinjer fra Natural Earth, offentlig eiendom."
      fit="contain"
      frameAspect="2000 / 1752"
    />
  ),
    Kap10BleketKorallFoto: () => (
    <PhotoFigure
      src="/images/kap10-bleket-korall-maui.jpg"
      alt="Hvit, bleket korallkoloni på havbunnen ved Maui"
      heading="Figur 10.9 – Bleket korall ved Maui"
      caption="Bleket korallkoloni av arten Porites lobata ved Olowalu på Maui, Hawaii, 5. oktober 2015, under El Niño i 2015. Når sjøvannet blir for varmt, kan korallene miste algene som lever i dem, og bli hvite. Beskåret. Foto: Francois Seneca (2015), CC0, via Wikimedia Commons."
      fit="contain"
      frameAspect="2000 / 1320"
    />
  ),
    Kap10FjernvirkningerKart: () => (
    <PhotoFigure
      src="/images/kap10-enso-fjernvirkninger.png"
      alt="Fire verdenskart som viser avvik i nedbør og temperatur om vinteren under El Niño i øvre rad og La Niña i nedre rad"
      heading="Figur 10.10 – Fjernvirkninger av El Niño og La Niña"
      caption="Kartene viser typiske avvik i nedbør og temperatur om vinteren på den nordlige halvkulen (desember–februar) i El Niño-år (A og B) og La Niña-år (C og D). Grønt betyr mer nedbør og brunt mindre nedbør, mens rødt betyr varmere og blått kaldere enn normalt. El Niño gir mer nedbør i det sentrale og østlige tropiske Stillehavet og mindre over Indonesia og Nord-Australia (A), og varmere vær blant annet i tropene, Alaska og Canada (B). La Niña gir omtrent det motsatte mønsteret (C og D). Kartene viser gjennomsnitt av mange vintre, ikke en prognose for én enkelt vinter. Kilde: Geofag.com, CC BY 4.0, basert på data fra Adler mfl. (2003), NOAAGlobalTemp (Vose mfl., 2012) og Climate Prediction Center (u.å.-a), NOAA, offentlig eiendom. Kystlinjer fra Natural Earth, offentlig eiendom."
      fit="contain"
      frameAspect="2000 / 1642"
    />
  ),
    Kap10NaoVintertrykkKart: () => (
    <PhotoFigure
      src="/images/kap10-nao-vintertrykk.png"
      alt="Kart over Nord-Atlanteren med isobarer, Islandslavtrykket med L, Asorhøytrykket med H og en pil for vestavind mot Europa"
      heading="Figur 10.13 – Middeltrykk over Nord-Atlanteren om vinteren"
      caption="Om vinteren ligger Islandslavtrykket (L) og Asorhøytrykket (H) over Nord-Atlanteren, og mellom dem blåser vestavinden inn mot Europa. Isobarene er linjer gjennom steder med samme lufttrykk. Her viser de middeltrykket ved havnivå i desember–februar 1991–2020, med 4 hPa mellom hver linje. Kilde: Geofag.com, CC BY 4.0, basert på reanalysen NCEP/NCAR fra National Centers for Environmental Prediction og National Center for Atmospheric Research (Kalnay mfl., 1996), hentet fra NOAA Physical Sciences Laboratory, offentlig eiendom. Kystlinjer fra Natural Earth, offentlig eiendom."
      fit="contain"
      frameAspect="1967 / 2000"
    />
  ),
    Kap10AmoGraf: () => (
    <PhotoFigure
      src="/images/kap10-amo-indeks.png"
      alt="Graf til venstre viser AMO-indeksen fra 1870 til 2025 med røde og blå søyler og en svart kurve, kart til høyre viser tilhørende mønster i havtemperaturen"
      heading="Figur 10.17 – AMO i Nord-Atlanteren 1870–2025"
      caption="AMO, den atlantiske flertiårssvingningen, er en langsom svingning i havoverflatetemperaturen i Nord-Atlanteren. Panel A viser AMO-indeksen fra 1870 til 2025, beregnet som temperaturavviket i Nord-Atlanteren minus temperaturavviket for hele verdenshavet. Søylene viser årsverdier, og den svarte kurven viser et løpende tiårsmiddel. I panel B betyr rødt at havet er varmere enn normalt når indeksen er høy, og den stiplede boksen markerer måleområdet. Kilde: Geofag.com, CC BY 4.0, basert på ERSSTv5 (Huang mfl., 2017), NOAA, offentlig eiendom, og metoden i Climate Data Guide (u.å.). Kystlinjer fra Natural Earth, offentlig eiendom."
      fit="contain"
      frameAspect="2000 / 1283"
    />
  ),
    Kap11StrommerMalelinjerKart: () => (
    <PhotoFigure
      src="/images/kap11-strommer-og-malelinjer.png"
      alt="Kart over Nord-Atlanteren med oransje piler for varmt vann nordover, blå stiplede piler for kaldt dypvann sørover og svarte målelinjer for RAPID og OSNAP"
      heading="Figur 11.2 – Strømmer og målelinjer i Nord-Atlanteren"
      caption="Kartet viser varmt vann på vei nordover (oransje) og kaldt dypvann som kommer over ryggen mellom Grønland og Skottland og går sørover (blått). Merket «dypstrømmer over ryggen» har to linjer til de blå dypstrømmene. De svarte linjene viser målenettene RAPID ved 26,5° N, fra Bahamas til Kanariøyene, og OSNAP lenger nord. Kilde: Geofag.com, CC BY 4.0, basert på Fontela mfl. (2020), Fu mfl. (2023), Johns mfl. (2023) og Lozier mfl. (2019). Kystlinjer fra Natural Earth, offentlig eiendom."
      fit="contain"
      frameAspect="1786 / 2000"
    />
  ),
    Kap11LabradorhavetFoto: () => (
    <PhotoFigure
      src="/images/kap11-labradorhavet-modis.jpg"
      alt="Satellittbilde av havis til venstre og parallelle skyrekker over det mørke Labradorhavet til høyre"
      heading="Figur 11.4 – Havis og skyrekker over Labradorhavet"
      caption="Satellittbilde fra 19. april 2015 av havis og lange, parallelle skyrekker over Labradorhavet. Slike skyrekker dannes når kald og tørr luft strømmer ut over åpent hav. Havet avgir da varme og fuktighet til lufta og blir avkjølt. Foto: Jeff Schmaltz, MODIS Land Rapid Response Team, NASA GSFC (2015), offentlig eiendom."
      fit="contain"
      frameAspect="1538 / 2000"
    />
  ),
    Kap11IrmingerBolgerFoto: () => (
    <PhotoFigure
      src="/images/kap11-irmingerhavet-bolger.jpg"
      alt="Bølger som slår over baugen på et skip på et grått og urolig hav i Irmingerhavet"
      heading="Figur 11.5 – Bølger i Irmingerhavet"
      caption="Bølger over baugen på et skip i Irmingerhavet, mellom Grønland og Island. Irmingerhavet er et av havområdene der overflatevannet avkjøles kraftig om vinteren og kan synke ned i dypet. Foto: Ocean Observatories Initiative (NSF), offentlig eiendom."
      fit="contain"
      frameAspect="2000 / 1307"
    />
  ),
    Kap11PakkisKulusukFoto: () => (
    <PhotoFigure
      src="/images/kap11-pakkis-kulusuk.jpg"
      alt="Snødekt pakkis som strekker seg mot horisonten ved Kulusuk på Grønland, med rosa og lilla skyer etter solnedgang"
      heading="Figur 11.6 – Pakkis ved Kulusuk"
      caption="Pakkis ved Kulusuk på østkysten av Grønland etter solnedgang, 21. april 2017. Når havis fryser, blir mye av saltet igjen i vannet under isen. Foto: Markus Trienke (2017), «Pack ice after sunset, Kulusuk», CC BY-SA 2.0 (https://creativecommons.org/licenses/by-sa/2.0/), via Wikimedia Commons (https://commons.wikimedia.org/wiki/File:Pack_ice_after_sunset,_Kulusuk.jpg). Nedskalert, og bildet deles fortsatt under samme lisens."
      fit="contain"
      frameAspect="2000 / 1333"
    />
  ),
    Kap11NgripGraf: () => (
    <PhotoFigure
      src="/images/kap11-ngrip-klimaskifter.png"
      alt="Graf over temperaturen på Grønland fra 60 000 til 10 000 år siden, med brå oppvarminger markert med røde trekanter, grå felt for Heinrich-stadialer og et blått felt for yngre dryas"
      heading="Figur 11.8 – Brå klimaskifter i iskjernen NGRIP"
      caption="Temperaturkurven fra iskjernen NGRIP viser mange brå oppvarminger i siste istid (røde trekanter), etterfulgt av langsommere og ujevn avkjøling. Grå felt viser Heinrich-stadialer, kalde perioder knyttet til Heinrich-hendelser, og det blå feltet viser yngre dryas. Tiden går fra venstre mot høyre, slik at venstre side er eldst. D-O er en forkortelse for Dansgaard-Oeschger. Kilde: Geofag.com, CC BY 4.0, basert på temperaturdata fra Kindler mfl. (2014), hentet fra NOAA National Centers for Environmental Information (NOAA NCEI). Tidspunktene for de milde periodene er fra Rasmussen mfl. (2014), yngre dryas fra Cohen mfl. (2025, 2026) og Mangerud (2025b), og Heinrich-stadialene fra Martin mfl. (2023)."
      fit="contain"
      frameAspect="2000 / 1200"
    />
  ),
    Kap11RapidGraf: () => (
    <PhotoFigure
      src="/images/kap11-rapid-amoc.png"
      alt="Graf over AMOC målt av RAPID fra 2004 til 2024, med en tynn linje for månedlige verdier, en tykkere linje og et oransje felt i 2009–2010"
      heading="Figur 11.9 – AMOC målt av RAPID 2004–2024"
      caption="RAPID måler AMOC ved 26,5° N, fra Bahamas til Kanariøyene. Serien viser at AMOC svinger mye fra måned til måned (tynn linje) og fra år til år (tykk linje). Transporten er oppgitt i sverdrup (Sv), der 1 Sv er 1 million kubikkmeter per sekund. I det oransje feltet, fra tidlig i 2009 til midten av 2010, var omveltningen svært svak før den tok seg opp igjen. Kilde: Geofag.com, CC BY 4.0, basert på Johns mfl. (2023), McCarthy mfl. (2012) og Moat mfl. (2026, v2024.1a). RAPID-dataene har lisensen UK Open Government Licence v3.0 og er publisert av British Oceanographic Data Centre (BODC)."
      fit="contain"
      frameAspect="1789 / 2000"
    />
  ),
    Kap11IrmingerBoyeFoto: () => (
    <PhotoFigure
      src="/images/kap11-irmingerhavet-malboye.jpg"
      alt="Gul og blå målebøye med solcellepaneler, vindturbiner og måleinstrumenter på et blått hav"
      heading="Figur 11.10 – Målebøye i Irmingerhavet"
      caption="Overflatebøye fra Ocean Observatories Initiative (OOI) like etter at den ble satt ut i Irmingerhavet fra forskningsskipet R/V Knorr i september 2014. Bøya er forankret der havet er 2,8 km dypt. Den hører til OOI Global Irminger Sea Array. Foto: Bob Weller, WHOI, Ocean Observatories Initiative (NSF) (2014), offentlig eiendom."
      fit="contain"
      frameAspect="1333 / 2000"
    />
  ),
    Kap11KaldflekkenKart: () => (
    <PhotoFigure
      src="/images/kap11-kaldflekken.png"
      alt="Verdenskart over temperaturendring fra 1900 til 2025, for det meste oransje og brunt, med et blått område sør for Grønland innenfor en stiplet ring"
      heading="Figur 11.11 – Kaldflekken sør for Grønland"
      caption="Kartet viser endringen i årsmiddeltemperatur fra 1900 til 2025, beregnet som en jevn trend for hver rute. Nesten hele kloden er blitt varmere (oransje og brunt), mens kaldflekken sør for Grønland er blitt litt kaldere (blått, innenfor den stiplede ringen). Grå områder har for få målinger. Kilde: Geofag.com, CC BY 4.0, basert på GISTEMP Team (2026). Data fra NASA GISS (GISTEMP v4), offentlig eiendom. Kystlinjer fra Natural Earth, offentlig eiendom."
      fit="contain"
      frameAspect="2000 / 1963"
    />
  ),
    EnsoForklaring: () => (
    <Callout title="Hva betyr «ENSO»?">
      <p>
        ENSO er El Niño–sørlig oscillasjon. El Niño er den varme fasen og La Niña den kalde fasen av
        et naturlig klimamønster i det tropiske Stillehavet. Mønsteret skifter uregelmessig, omtrent
        hvert andre til sjuende år (NOAA, u.å.-a).
      </p>
    </Callout>
  ),
    FaseDiagram: () => (
      <EnsoModel heading="Figur 10.6 – Passatvind, oppvelling og Walker-sirkulasjon i ENSO" />
    ),
    BjerknesLoop: () => (
      <BjerknesModel heading="Figur 10.7 – Bjerknes-tilbakekoblingen under El Niño og La Niña" />
    ),
    QuizEnso: () => (
    <Quiz questions={QUIZ_ENSO} heading={null} intro="Velg ett svar per spørsmål." />
  ),


    IodForklaring: () => (
    <Callout title="Hva betyr «indisk hav-dipol»?">
      <p>
        Den indiske hav-dipolen er en vedvarende endring i forskjellen mellom havtemperaturen vest og
        øst i den tropiske delen av Det indiske hav. Positiv fase har varmere vann i vest og kjøligere i øst (BOM,
        u.å.).
      </p>
    </Callout>
  ),
    QuizIod: () => <Quiz questions={QUIZ_IOD} heading={null} intro="Velg ett svar per spørsmål." />,
    IodModeExplorer: () => (
      <IodModeExplorer heading="Figur 10.18 – Positiv, nøytral og negativ indisk hav-dipol" />
    ),
    IodFigurPositiv: () => (
    <IodFaseFigur
      initialFase="positiv"
      heading="Figur 10.18 – Positiv IOD"
      title="Kart over Det indiske hav med varmt vann ved Øst-Afrika, kaldt vann ved Indonesia og en jetstrøm over Sør-Australia"
      caption="I positiv fase er havet varmere enn normalt utenfor Øst-Afrika og kjøligere nær Indonesia. Der stiger kaldt vann opp. Over det kalde havet synker lufta, og det blir mindre regn i deler av Australia. Linjen viser hvor jetstrømmen kan gå over Sør-Australia. Illustrasjon: geofag.com etter skisse av Mats Amundsen. Kilde: BOM (u.å.)."
    />
  ),
    IodFigurNegativ: () => (
    <IodFaseFigur
      initialFase="negativ"
      heading="Figur 10.19 – Negativ IOD"
      title="Kart med kjølig hav ved Øst-Afrika, varmt hav og regnskyer ved Indonesia og Australia"
      caption="I negativ fase er havet kjøligere enn normalt i vest og varmere i øst. Lufta stiger over det varme havet ved Indonesia og gir mer regn der og i Australia. Øst-Afrika får mindre regn. Illustrasjon: geofag.com etter skisse av Mats Amundsen. Kilde: BOM (u.å.)."
    />
  ),
    IodFigurHavtemperatur: () => (
    <IodHavtemperaturFigur
      heading="Figur 10.19 – Havtemperaturen i Det indiske hav"
      caption="Havtemperaturen én dag i Det indiske hav. De svarte linjene viser grensen der det varme vannet møter det kalde havet lenger sør. Data: NOAA NCEI, OISST v2.1. Påtegning: Mats Amundsen."
    />
  ),
    IodFigurJetstrommer: () => (
    <IodJetstrommerFigur
      heading="Figur 10.20 – Jetstrømmer over Det indiske hav"
      caption="Vind høyt oppe i atmosfæren. Ett belte går rundt 30° nord, og ett går sør for Afrika og Australia, over grensen i figur 10.19. Illustrasjon: geofag.com etter skisse av Mats Amundsen. Kilde: NOAA (u.å.)."
    />
  ),



    NaoForklaring: () => <NaoForklaringBoks kilde="NOAA, u.å.-a" />,
    NaoForklaringJet: () => <NaoForklaringBoks kilde="Lindsey og Dahlman, 2009" />,
    QuizNao: () => <Quiz questions={QUIZ_NAO} heading={null} intro="Velg ett svar per spørsmål." />,
    NaoFigurFaser: () => (
    <NaoFaserFigur
      heading="Figur 10.11 – Positiv og negativ NAO"
      caption="Ved positiv NAO er både Islandslavtrykket (L) og Asorhøytrykket (H) sterke, og stormbanen går lenger nord mot Nord-Europa. Ved negativ NAO er begge svakere, og stormbanen går lenger sør. Illustrasjon: geofag.com etter figur i Mats Amundsens notat. Kilde: NOAA (u.å.-a)."
    />
  ),
    NaoFigurOmrade: () => (
    <NaoOmradeFigur
      heading="Figur 10.12 – Området der NAO virker"
      caption="Nord-Atlanteren mellom Nord-Amerika, Europa og Nord-Afrika. Islandslavtrykket ligger nær Island, Asorhøytrykket nær Asorene. Den stiplede linjen forbinder Island og Asorene, der trykkforskjellen som beskriver NAO, måles. Kart: geofag.com, kyster fra Natural Earth."
    />
  ),
    NaoFigurPolarvirvel: () => (
    <NaoPolarvirvelFigur
      heading="Figur 10.14 – Stabil og forstyrret polarvirvel"
      caption="Stabil: en sterk polarvirvel holder den kalde lufta i Arktis, og polarjetstrømmen går lenger nord. Forstyrret: virvelen deles, kald luft går sørover, varm luft nordover, og jetstrømmen blir bølgete. Illustrasjon: geofag.com. Etter Lindsey (2021)."
    />
  ),
    NaoFigurPositiv: () => (
    <NaoKartFigur
      initialFase="positiv"
      heading="Figur 10.15 – Positiv NAO"
      title="Kart over Nord-Atlanteren med sterkt lavtrykk og høytrykk og en jetstrøm mot Nord-Europa"
      caption="Sterkt lavtrykk ved Island og sterkt høytrykk ved Asorene. Jetstrømmen går mot Nord-Europa, som ofte får mildere og våtere vær enn normalt. Sør-Europa blir ofte tørrere og kjøligere enn normalt. Illustrasjon: geofag.com. Kilde: NOAA (u.å.-a)."
    />
  ),
    NaoFigurNegativ: () => (
    <NaoKartFigur
      sammenlign
      initialFase="negativ"
      heading="Figur 10.16 – Positiv og negativ NAO"
      title="Kart over Nord-Atlanteren med trykksystemer og jetstrøm ved positiv og negativ NAO"
      caption="Svakt lavtrykk og svakt høytrykk. Jetstrømmen er svakere og går lenger sør, i en mer rett vest–østlig bane. Nord-Europa får ofte kaldere og tørrere vintre enn normalt, og Sør-Europa mildere og våtere. Illustrasjon: geofag.com. Kilde: NOAA (u.å.-a)."
    />
  ),



    AmocTipping: () => (
      <BarePaAmoc heading="Figur 11.7 – Slik kan ferskvann svekke AMOC og føre den over et vippepunkt">
        {(heading) => <AmocTippingModel heading={heading} />}
      </BarePaAmoc>
    ),
    AmocForklaring: () => (
    <Callout title="Hva betyr «den atlantiske omveltningen»?">
      <p>
        AMOC er den atlantiske delen av den globale dype sirkulasjonen. Varmt vann går nordover nær
        overflaten, og kaldt og salt vann synker i Nord-Atlanteren og går sørover i dypet. AMOC
        drives mest av tetthetsforskjeller, men vinden bidrar også (Rahmstorf mfl., 2015).
      </p>
    </Callout>
  ),
    QuizAmoc: () => <Quiz questions={QUIZ_AMOC} heading={null} intro="Velg ett svar per spørsmål." />,


    KryoForklaring: () => (
    <Callout title="Hva betyr «kryosfæren»?">
      <p>
        Kryosfæren er den frosne delen av jordoverflaten: breer, havis, snødekke og permafrost.
        Permafrost er bakke som i to sammenhengende år ikke blir varmere enn 0 °C (Store norske
        leksikon, u.å.-b).
      </p>
    </Callout>
  ),
    QuizKryo: () => <Quiz questions={QUIZ_KRYO} heading={null} intro="Velg ett svar per spørsmål." />,


    ModellForklaring: () => (
    <Callout title="Hva betyr «numerisk modell»?">
      <p>
        En numerisk modell regner ut grunnlikningene for lufta eller havet med tall, steg for steg
        i tid, i et rutenett. Værmodellen MEPS har ruter på 2,5 km, havmodellen Norkyst ca. 800
        meter, og klimamodellen NorESM2 ca. 1–2 grader (MET, u.å.-a; Christensen mfl., 2026;
        NorESM-konsortiet, u.å.).
      </p>
    </Callout>
  ),
    ModellAssimilering: () => <AssimilationDiagram />,
    ModellEnsemble: () => <EnsembleRibbonDiagram />,
    QuizModeller: () => (
    <Quiz questions={QUIZ_MODELLER} heading={null} intro="Velg ett svar per spørsmål." />
  ),


    PaleoForklaring: () => (
    <Callout title="Hva betyr «paleoklima»?">
      <p>
        Paleoklima er klimaet før de direkte målingene. På Mauna Loa startet måleserien for CO₂ i
        mars 1958. Globalt årsmiddel i 2025 var 425,6 ppm. Iskjernene viser at CO₂ de siste 800 000
        årene lå mellom 172 og 300 ppm (NOAA GML, 2026; Lüthi mfl., 2008).
      </p>
    </Callout>
  ),
    QuizPaleo: () => (
    <Quiz questions={QUIZ_PALEO} heading={null} intro="Velg ett svar per spørsmål." />
  ),
  KvartarTimeSeriesPaleo: () => (
    <KvartarTimeSeriesDiagram caption="Iskjernen EPICA Dome C i Antarktis viser temperatur og CO₂ for de siste 800 000 årene, med åtte istidssykluser. Syklusene har form som en sag, med langsom nedkjøling og rask avsmelting. CO₂ lå hele tiden mellom 172 og 300 ppm. I 2025 var det globale snittet 425,6 ppm (Lüthi mfl., 2008; Mukhin mfl., 2019; NOAA GML, 2026)." />
  ),
  IskjerneFoto: () => (
    <PhotoFigure
      src="/images/fig-iskjerne.jpg"
      alt="Sylinder av blå is med tynne årlige lag og innestengte luftbobler"
      heading="Iskjernen: luftboblene er prøver av fortidens luft"
      caption="En borekjerne fra en innlandsis. Iskjernen gir to slags data. Isotopene i selve isen er en proxy for temperaturen. Luftboblene er prøver av lufta slik den var da de ble stengt inne (Davies, 2020)."
      marks={[
        { x: 10, y: 18, n: "1", text: "Årlige snølag", tone: "cold" },
        { x: 58, y: 46, n: "2", text: "Innestengte luftbobler", tone: "teal" },
        { x: 82, y: 72, n: "3", text: "Gassalder (Δage)", tone: "warm" },
        { x: 25, y: 82, n: "4", text: "Askelag (tefra)", tone: "low" },
      ]}
      points={[
        { n: "1", label: "Årlige lag: Forskjellene mellom årstidene gir lag i snøen. Lenger ned dateres isen også med kjemi, askelag og elektrisk ledningsevne. På Grønland er lagene talt sammenhengende for de siste 60 000 årene (Davies, 2020; Svensson mfl., 2008)." },
        { n: "2", label: "Luftbobler: prøver av fortidens luft. CO₂, metan og lystgass måles direkte i boblene (Davies, 2020)." },
        { n: "3", label: "Gassalder (Δage): Lufta stenges inne først i bunnen av firnen, som regel 50–100 m ned. Derfor er lufta yngre enn isen rundt. Forskjellen beregnes med modeller (Davies, 2020)." },
        { n: "4", label: "Askelag (tefra): Et askelag er avsatt samtidig over et stort område og er en tidshorisont. Vedde-asken finnes i iskjerner fra Grønland, i innsjøer i Europa og på havbunnen i Nord-Atlanteren (Mangerud, 2025c)." },
      ]}
    />
  ),
  IceCoreAnatomy: () => <IceCoreAnatomyDiagram />,
  OxygenIsotope: () => <OxygenIsotopeDiagram />,
  PaleoClimateIsotope: () => <PaleoClimateIsotopeModel />,
  PaleoProxyEksempel: () => <PaleoProxyEksempel />,
  AbruptClimateChange: () => <AbruptClimateChangeDiagram />,
  DeglaciationFeedback: () => <DeglaciationFeedbackDiagram />,


    IstidForklaring: () => (
    <Callout title="Hva betyr «istid»?">
      <p>
        Istid er klimaperioder der opptil 3000 meter tykke iskapper dekket store deler av
        kontinentene og grunne havområder. Mellom dem ligger mellomistider (Mangerud, 2026).
      </p>
    </Callout>
  ),
    QuizIstider: () => (
    <Quiz questions={QUIZ_ISTIDER} heading={null} intro="Velg ett svar per spørsmål." />
  ),


    OrkanForklaring: () => (
    <Callout title="Hva betyr «orkan»?">
      <p>
        Orkan er den sterkeste av alle vinder: sterkere enn 32,6 m/s, målt ti meter over bakken i ti
        minutter. Ordet brukes også om lavtrykket som gir vinden. En tropisk orkan er en tropisk
        syklon, ikke den samme grensen (Store norske leksikon, u.å.-a; National Hurricane Center,
        u.å.-a).
      </p>
    </Callout>
  ),
    QuizFarer: () => (
    <Quiz questions={QUIZ_FARER} heading={null} intro="Velg ett svar per spørsmål." />
  ),


    TilpasningForklaring: () => (
    <Callout title="Hva betyr «klimatilpasning»?">
      <p>
        Klimatilpasning er å innrette seg etter det klimaet vi har og det klimaet vi venter, slik at
        skadene blir mindre, eller slik at vi kan utnytte nye muligheter (IPCC, 2022). Å redusere
        utslippene er et annet svar på klimaendringene.
      </p>
    </Callout>
  ),
    QuizTilpasning: () => (
    <Quiz questions={QUIZ_TILPASNING} heading={null} intro="Velg ett svar per spørsmål." />
  ),


    VindkraftForklaring: () => (
    <Callout title="Hva betyr «vindkraft»?">
      <p>
        Vindkraft er vindenergi gjort om til nyttig energi, mekanisk eller elektrisk. I dag brukes
        ordet mest om elektrisitet fra et vindkraftverk (Store norske leksikon, u.å.-a).
      </p>
    </Callout>
  ),
    EnergySources: () => <EnergySourcesDiagram />,
  WindPowerModel: () => <WindPowerModel />,
  OffshoreWindShelf: () => <OffshoreFigurLat />,
  MarineEnergyModel: () => <MarineEnergyModel />,
  OtecRankineCycle: () => <OtecFigurLat />,
  WindPowerTradeoff: () => <WindPowerTradeoffDiagram />,
    QuizEnergi: () => (
    <Quiz questions={[...QUIZ_ENERGI, ...QUIZ_ENERGI_A]} heading={null} intro="Velg ett svar per spørsmål." />
  ),


    FeltHavForklaring: () => (
    <Callout title="Hva betyr «feltarbeid» her?">
      <p>
        Feltarbeid i geofag 2 er å planlegge, samle inn georefererte data fra hav, luft eller is,
        bearbeide, tolke og presentere dem. Helse, miljø og sikkerhet hører med (Udir, u.å.-a;
        u.å.-b).
      </p>
    </Callout>
  ),
    QuizFeltHav: () => (
    <Quiz questions={QUIZ_FELT_HAV} heading={null} intro="Velg ett svar per spørsmål." />
  ),

  // G2 (F2): figurer flyttet fra de kodede /tema-rutene.
  FoehnAdiabatic: () => <FoehnAdiabaticDiagram />,
  FoehnModel: () => <FoehnModel heading="Figur 6.8 – Fønvindens temperaturforløp" />,
  SeaBreezeModel: () => <SolgangsvindFigurLat />,
  TemperatureInversion: () => <TemperatureInversionDiagram />,
  KatabaticWind: () => <KatabaticWindDiagram />,
  // Jetstrømmer (figurplan og fagsjekk 17.10.2026): de gamle komponentene i jet.tsx og NaoDiagram står urørt
  // (NaoDiagram brukes i eksamen). JetVestOst og JetStormbane er nye og får widget-linjer i en egen reseed-PR.
  JetProfile: () => <JetProfilFigurLat />,
  ThermalWind: () => <TermiskVindV5 />,
  JetStreak: () => <JetStreakFigurLat />,
  JetVestOst: () => <VestOstFigurLat />,
  JetForms: () => <JetSlyngerFigurLat />,
  JetSeason: () => <JetSesongFigurLat />,
  JetBlocking: () => <JetOmegaFigurLat />,
  JetAtmosfaeriskElvModell: () => <JetAtmosfaeriskElvModellWidget />,
  Nao: () => <JetNaoFigurLat />,
  JetStormbane: () => <StormbaneFigurLat />,
  CoriolisLatitude: () => <FartOstoverFigurLat heading="Figur 4.4 – Bakken går fortere østover ved ekvator enn nær polen" />,
  ZonalCentrifugal: () => <ZonalVertikalFigurLat heading="Figur 4.5 – Avbøyningen virker også loddrett" />,
  PressureSpin: () => <TrykkRotasjonFigurLat heading="Figur 4.11 – Rotasjon rundt lavtrykk og høytrykk, og vinkelen ved bakken" />,
  GeostrophicAdjustment: () => <TilpasningFigurLat heading="Figur 4.10 – Trykkforskjellen setter lufta i gang, rotasjonen endrer retningen" />,
  EkmanSpiral: () => <CoriolisEkmanSpiralFigurLat heading="Figur 4.12 – Ekmanspiralen og ekmantransporten" />,
  RossbyScale: () => <HavvirvlerFigurLat heading="Figur 4.14 – Havvirvlene: med klokken i nord, mot klokken i sør" />,
  // Coriolis (Geo N1): egen oppvellingsfigur; widgetlinja kommer i reseed-PR-en
  Oppvelling: () => <CoriolisOppvellingFigurLat heading="Figur 4.13 – Oppvelling langs en vestkyst" />,
  CoriolisModel: () => <CoriolisModel />,
  OceanCurrentModel: () => <OceanCurrentModel heading="Figur 8.13 – Dypvannsdannelse i Nord-Atlanteren" />,
  DypvannModel: () => <DypvannModel heading="Figur 8.13 – Dypvannsdannelse i Nord-Atlanteren" />,
  EnergibalanseModel: () => <EnergibalanseModel heading="Figur 9.6 – Jordas energibalanse" />,
  Ekman: () => <EkmanSpiralFigurLat heading="Figur 8.2 – Ekmanspiralen, hvert lag litt mer til høyre" />,
  EkmanUpwellingModel: () => <EkmanUpwellingModel heading="Figur 8.5 – Ekmanspiral, oppvelling og havvirvel" />,
  ClimateContrast: () => <ClimateContrastDiagram heading="Figur 8.8 – Hvorfor Norge ikke er Labrador" />,
  Amoc: () => (
    <BarePaHavstrommer
      heading="Figur 8.14 – Varmt nordover i toppen, kaldt sørover i dypet"
      amocHeading="Figur 11.1 – Varmt nordover i toppen, kaldt sørover i dypet"
    >
      {(heading) => <AmocDiagram heading={heading} />}
    </BarePaHavstrommer>
  ),
  GlacierMassBalance: () => <GlacierMassBalanceDiagram />,
  GlacierMassBalanceModel: () => <GlacierMassBalanceModel />,
  Permafrost: () => <PermafrostDiagram />,
  SeaIceAlbedoFeedback: () => <SeaIceAlbedoFeedbackDiagram />,
  SlabAvalanche: () => <SlabAvalancheDiagram />,
  PrimitiveEquations: () => <PrimitiveEquationsDiagram />,
  ModelGrid3D: () => <ModelGrid3DDiagram />,
  SubgridParametrization: () => <SubgridParametrizationDiagram />,
  LorenzChaosEnsemble: () => <LorenzChaosEnsembleDiagram />,
  DataAssimilationCycle: () => <DataAssimilationCycleDiagram />,
  ModelHierarchyNorway: () => <ModelHierarchyNorwayDiagram />,
  HurricaneCrossSection: () => <OrkanSnittFigur />,
  HurricaneSpinModel: () => <HurricaneSpinModel />,
  SupercellAnatomy: () => <SupercelleFigur />,
  TornadoGenesis: () => <TornadoFigur />,
  StormSurge: () => <StormfloFigur />,
  MeteorologicalBomb: () => <BombesyklonFigur />,
  AtmosphericRiver: () => <AtmosfaeriskElvFigur />,
  HansVarselkjede: () => <HansVarselFigur />,
  BeaufortTrapp: () => <BeaufortTrappFigur />,
  PolarLowFormation: () => <PolartLavtrykkFigur />,
  ClimateRiskShift: () => <KlimaFordelingFigur />,
  FieldworkInquiryChain: () => <FieldworkInquiryChainDiagram />,
  MeteorologicalStation: () => <MeteorologicalStationDiagram />,
  RadiosondeAscent: () => <RadiosondeAscentDiagram />,
  CtdProfileModel: () => <CtdProfileModel />,
  SnowProfileModel: () => <SnowProfileModel />,
  FieldworkObservationModel: () => <FieldworkObservationModel />,
  AtmosphericColumn: () => <AtmosphericColumnDiagram />,
  RelativePressure: () => <RelativePressureDiagram />,
  LowPressureCrossSection: () => <LowPressureCrossSectionDiagram />,
  HighPressureCrossSection: () => <HighPressureCrossSectionDiagram />,
  AirParcelPressureModel: () => <AirParcelPressureModel />,
  MettetForklaring: () => (
    <Callout title="Hva betyr «mettet»?">
      <p>
        Luft kan bare inneholde en viss mengde vanndamp, og hvor mye avhenger av temperaturen. Varm
        luft kan holde mer vanndamp enn kald luft. Når lufta inneholder så mye vanndamp som den
        kan ved den temperaturen den har, er den <strong>mettet</strong>. Den relative fuktigheten
        er da 100 prosent. Temperaturen der lufta blir mettet, kalles <strong>duggpunktet</strong>.
        Avkjøles mettet luft enda mer, kondenserer vanndampen til små vanndråper, og det dannes
        skyer, tåke eller dugg.
      </p>
    </Callout>
  ),
  ElasticRebound: () => <ElasticReboundDiagram />,
  Partikkelbolger: () => <PartikkelbolgerDiagram heading="Figur 4.3 – Hvordan P- og S-bølger beveger seg" />,
  Bolgegenerering: () => <BolgegenereringDiagram />,
  JordasBolger: () => <JordasBolgerDiagram heading="Figur 4.9 – P- og S-bølger gjennom jorda" />,
  Seismogram: () => <SeismogramDiagram />,
  BoundaryQuakes: () => <BoundaryQuakesDiagram heading="Figur 4.2 – Skjelv ved plategrenser" />,
  NorwayEarthquakes: () => <NorwayEarthquakesDiagram heading="Figur 4.10 – Hvorfor skjelver Norge når vi ikke er på en plategrense?" />,
  HyposenterForklaring: () => (
    <Callout title="Hva betyr «hyposenter»?">
      <p>
        <em>Hyposenteret</em> er stedet i dypet der bruddet starter (hypo betyr «under» på gresk).
        Det kalles også <em>fokus</em>. <em>Episenteret</em> er punktet på overflaten rett over (epi
        betyr «over»). Fra hyposenteret sprer energien seg som <em>seismiske bølger</em> (seismos =
        rystelse på gresk), og det er de som rister bakken.
      </p>
    </Callout>
  ),
  IntraplateForklaring: () => (
    <Callout title="Hva betyr «intraplate»?">
      <p>
        <em>Intraplate</em> betyr inne på en plate (intra = inne i), altså ikke ved en aktiv
        plategrense. Norge ligger inne på Den eurasiske platen, så skjelvene her kaller vi{" "}
        <em>intraplate-jordskjelv</em>. De skjer langs gamle forkastninger som glir på nytt når
        spenningen blir stor nok.
      </p>
    </Callout>
  ),
  QuizJordskjelv: () => (
    <Quiz questions={QUIZ_JORDSKJELV} heading={null} intro="Velg ett svar per spørsmål." />
  ),
  SjekkJordskjelv1: () => <Quiz questions={QUIZ_SJEKK_JORDSKJELV_1} intro="Velg ett svar per spørsmål." />,
  SjekkJordskjelv2: () => <Quiz questions={QUIZ_SJEKK_JORDSKJELV_2} intro="Velg ett svar per spørsmål." />,
  SjekkJordskjelv3: () => <Quiz questions={QUIZ_SJEKK_JORDSKJELV_3} intro="Velg ett svar per spørsmål." />,
  SjekkJordskjelv4: () => <Quiz questions={QUIZ_SJEKK_JORDSKJELV_4} intro="Velg ett svar per spørsmål." />,
  SjekkJordskjelv5: () => <Quiz questions={QUIZ_SJEKK_JORDSKJELV_5} intro="Velg ett svar per spørsmål." />,
  SjekkJordskjelv6: () => <Quiz questions={QUIZ_SJEKK_JORDSKJELV_6} intro="Velg ett svar per spørsmål." />,
  SjekkJordskjelvSkade: () => (
    <Quiz questions={QUIZ_SJEKK_JORDSKJELV_SKADE} intro="Velg ett svar per spørsmål." />
  ),
  SjekkJordskjelvVarsling: () => (
    <Quiz questions={QUIZ_SJEKK_JORDSKJELV_VARSLING} intro="Velg ett svar per spørsmål." />
  ),
  SjekkSkjelvfare1: () => <Quiz questions={QUIZ_SJEKK_SKJELVFARE_1} intro="Velg ett svar per spørsmål." />,
  SjekkSkjelvfare2: () => <Quiz questions={QUIZ_SJEKK_SKJELVFARE_2} intro="Velg ett svar per spørsmål." />,
  SjekkSkjelvfare3: () => <Quiz questions={QUIZ_SJEKK_SKJELVFARE_3} intro="Velg ett svar per spørsmål." />,
  SjekkTsunami1: () => <Quiz questions={QUIZ_SJEKK_TSUNAMI_1} intro="Velg ett svar per spørsmål." />,
  SjekkTsunami2: () => <Quiz questions={QUIZ_SJEKK_TSUNAMI_2} intro="Velg ett svar per spørsmål." />,
  SjekkTsunami3: () => <Quiz questions={QUIZ_SJEKK_TSUNAMI_3} intro="Velg ett svar per spørsmål." />,
  SjekkTsunami4: () => <Quiz questions={QUIZ_SJEKK_TSUNAMI_4} intro="Velg ett svar per spørsmål." />,
  SjekkTsunami5: () => <Quiz questions={QUIZ_SJEKK_TSUNAMI_5} intro="Velg ett svar per spørsmål." />,
  SjekkTsunami6: () => <Quiz questions={QUIZ_SJEKK_TSUNAMI_6} intro="Velg ett svar per spørsmål." />,
  QuizSkjelvfare: () => (
    <Quiz questions={QUIZ_SKJELVFARE} heading={null} intro="Velg ett svar per spørsmål." />
  ),
  QuizTsunami: () => (
    <Quiz questions={QUIZ_TSUNAMI} heading={null} intro="Velg ett svar per spørsmål." />
  ),
  TsunamiM1: () => (
    <TsunamiLaster modell="m1">
      <TsunamiM1 heading={TSUNAMI_OVERSKRIFT.TsunamiM1} />
    </TsunamiLaster>
  ),
  TsunamiM2: () => (
    <TsunamiLaster modell="m2">
      <TsunamiM2 heading={TSUNAMI_OVERSKRIFT.TsunamiM2} />
    </TsunamiLaster>
  ),
  TsunamiM3: () => (
    <TsunamiLaster modell="m3">
      <TsunamiM3 heading={TSUNAMI_OVERSKRIFT.TsunamiM3} />
    </TsunamiLaster>
  ),
  TsunamiM4: () => (
    <TsunamiLaster modell="m4">
      <TsunamiM4 heading={TSUNAMI_OVERSKRIFT.TsunamiM4} />
    </TsunamiLaster>
  ),
  TsunamiM5: () => (
    <TsunamiLaster modell="m5">
      <TsunamiM5 heading={TSUNAMI_OVERSKRIFT.TsunamiM5} />
    </TsunamiLaster>
  ),
  TsunamiM6: () => (
    <TsunamiLaster modell="m6">
      <TsunamiM6 heading={TSUNAMI_OVERSKRIFT.TsunamiM6} />
    </TsunamiLaster>
  ),
  TsunamiM7: () => (
    <TsunamiLaster modell="m7">
      <TsunamiM7 heading={TSUNAMI_OVERSKRIFT.TsunamiM7} />
    </TsunamiLaster>
  ),
  ...POSTER_WIDGETS_TS,
  SilicateStructure: () => <SilicateStructureDiagram />,
  // syklus og «følg en norsk bergart» er slått sammen i én figur (bergartssyklus-figur.tsx)
  RockCycle: () => <BergartssyklusFigurLat />,
  Silikatgrupper: () => <SilikatgrupperFigur />,
  AvkjolingKorn: () => <AvkjolingKornFigur />,
  Metamorfose: () => <MetamorfoseFigur />,
  Rekrystallisasjon: () => <RekrystallisasjonFigur />,
  KontaktRegional: () => <KontaktRegionalV2Figur />,
  Differensiering: () => <DifferensieringV2Figur />,
  DiagenesePore: () => <DiageneseFigur />,
  IonBytte: () => <IonBytteV2Figur />,
  Steinlab: () => <SteinlabFigur />,
  OsloriftBergarter: () => (
    <OslograbenFigur
      heading="Osloriften: rombeporfyr og larvikitt fra samme smeltefamilie"
      caption="Samme smeltefamilie, to steder: dypet og overflaten. Rombeporfyr størknet på overflaten og har store rombeformede feltspatkrystaller i en finkornet grunnmasse. Larvikitt størknet ferdig under overflaten og er grovkornet. Forenklet: snittet er skjematisk uten målestokk, og vulkanismen og magmakamrene vises i ett steg. Samme figur som i Norges geologiske historie."
      statusTexts={OSLO_STATUS_BERGARTER}
    />
  ),
  BowenReactionSeries: () => <BowenReactionSeriesDiagram />,
  MetamorphicFacies: () => <MetamorphicFaciesDiagram />,
  // Geologisk tid: snittet bygges opp steg for steg.
  RelativeDating: () => <GeotidRelativFigur />,
  GeotidTidslinje: () => <GeotidTidslinjeFigur />,
  Halveringstid: () => <HalveringstidFigur />,
  Ledefossiler: () => <LedefossilFigur />,
  Vinkeldiskordans: () => <VinkeldiskordansFigur />,
  // Geologisk tid: trinnfigurene 7.1–7.7 (poster-widgets-gt.tsx).
  ...POSTER_WIDGETS_GT,
  ...POSTER_WIDGETS_NAT,
  ForvitringForklaring: () => (
    <Callout title="Hva betyr «forvitring»?">
      <p>
        Forvitring er nedbrytning av berg på stedet. Berget flyttes ikke. Det kan skje mekanisk,
        uten at mineralenes kjemi endres, eller kjemisk, når mineralene løses. Neste skille er
        erosjon: nedsliting pluss transport.
      </p>
    </Callout>
  ),
  ForvitringFoto: () => (
    <PhotoFigure
      src="/images/fig-forvitring.jpg"
      alt="Oppsprukket bergvegg med is i sprekken og løse fragmenter som fortsatt ligger ved blotningen"
      heading="Forvitring på stedet"
      caption="Vann i sprekken kan fryse og kile fjellet. Fragmentene ligger fortsatt ved blotningen. Først når vann, is eller tyngdekraft flytter dem, er det erosjon."
    />
  ),
  QuizBergarter: () => (
    <Quiz questions={QUIZ_BERGARTER} heading={null} intro="Velg ett svar per spørsmål." />
  ),
  Kretslop: () => <KretslopFigur />,
  Hydrograph: () => <HydrogramFigur />,
  AkviferSnitt: () => <AkviferFigur />,
  HansNedbor: () => <HansNedborFigur />,
  ...POSTER_WIDGETS_VF,
  AkviferForklaring: () => (
    <Callout title="Hva betyr «akvifer»?">
      <p>
        En akvifer er berg eller løsmasse som kan lagre grunnvann og slippe det fra seg, for
        eksempel sand, grus eller oppsprukket fjell. Tenk på en svamp. Den holder på vann, og
        slipper det når du presser. Vannet ligger ikke i underjordiske elver. Det fyller porer i
        sand og grus, eller sprekker i fjell.
      </p>
    </Callout>
  ),
  QuizVannOgFlom: () => (
    <Quiz questions={QUIZ_VANN_OG_FLOM} heading={null} intro="Velg ett svar per spørsmål." />
  ),
  KvikkleireForklaring: () => (
    <Callout title="Hva betyr «kvikkleire»?">
      <p>
        Kvikkleire er marin leire der saltet mellom leirpartiklene er vasket ut. Partiklene ligger i
        en åpen korthusstruktur. Saltvann holder strukturen. Ferskt grunnvann kan vaske saltet ut
        over lang tid. Da svekkes bindingene. Blir leira overbelastet, klapper strukturen sammen, og
        leira blir flytende.
      </p>
    </Callout>
  ),
  KvikkleireSteg: () => <KvikkleireBakoverFigur />,
  QuizSkred: () => (
    <Quiz questions={QUIZ_SKRED} heading={null} intro="Velg ett svar per spørsmål." />
  ),
  SpheresDiagram: () => <SpheresDiagram />,
  CarbonCycleDiagram: () => <KarbonatSilikatFigur />,
  EarthSystemsModel: () => <EarthSystemsModel />,
  ...POSTER_WIDGETS_JS,
  FjordFoto: () => (
    <PhotoFigure
      src="/images/kap1-geirangerfjorden.jpg"
      alt="Geirangerfjorden sett fra Flydalsjuvet, med bratte dalsider på begge sider og bygda Geiranger i dalbunnen der fjorden begynner"
      heading="Dal og fjord gravd av is"
      caption="Geirangerfjorden sett fra Flydalsjuvet. Breisen grov ut dalen, og havet fylte den delen som ligger under havnivå. Beskåret. Foto: Diego Delso, delso.photo (2019), CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/), via Wikimedia Commons (https://commons.wikimedia.org/wiki/File:Fiordo_de_Geiranger_desde_Flydalsjuvet,_Noruega,_2019-09-07,_DD_59.jpg)."
      marks={[
        { x: 8, y: 36, n: "1", text: "Bratt dalside", tone: "cold" },
        { x: 46, y: 80, n: "2", text: "Dalbunn på land", tone: "warm" },
        { x: 47, y: 58, n: "3", text: "Fjord", tone: "teal", align: "center" },
      ]}
      points={[
        {
          n: "1",
          label:
            "Innlandsisen fylte dalen og eroderte både i bunnen og langs sidene. Profilet ble en U-dal.",
        },
        {
          n: "2",
          label:
            "Her ligger dalbunnen over havnivå. Dalen på land og fjorden er samme dal, gravd ut av den samme isen.",
        },
        {
          n: "3",
          label: "Fjorden er den iseroderte dalen, fylt av hav etter at isen trakk seg tilbake.",
        },
      ]}
    />
  ),
  VekselvirkningForklaring: () => (
    <Callout title="Hva betyr «vekselvirkning»?">
      <p>
        En vekselvirkning er en endring i ett delsystem som utløser respons i ett eller flere
        andre. Elva som graver en dal, er hydrosfære som endrer geosfæren. Breen som sliper berget,
        er kryosfære som endrer geosfæren. Neste ord du trenger, er tidsskala: hvor lang tid
        responsen tar.
      </p>
    </Callout>
  ),
  QuizJordsystemene: () => (
    <Quiz questions={QUIZ_JORDSYSTEMENE} heading={null} intro="Velg ett svar per spørsmål." />
  ),
  FirnForklaring: () => (
    <Callout title="Hva betyr «firn»?">
      <p>
        Firn er gammel, grovkornet snø som har overlevd minst én sommer. Den er en mellomting mellom
        snø og is, litt som en snøball som har blitt hard og kornete etter å ha ligget lenge. Når
        firnen blir presset sammen enda mer, blir den til breis (SNL, u.å.-b).
      </p>
    </Callout>
  ),
  GrainSizeDistribution: () => <GrainSizeDistributionDiagram />,
  Forvitringsformer: () => <Forvitringsformer />,
  HjulstromInteraktiv: () => <HjulstromInteraktiv />,
  ElvaFraKildeTilMunning: () => <ElvaFraKildeTilMunning />,
  MeanderOgKroksjo: () => <MeanderOgKroksjo />,
  GilbertDelta: () => <GilbertDelta />,
  LandskapBlokk: () => <LandskapBlokkFigurLat />,
  ...POSTER_WIDGETS_LF,
  FrostsprekkFoto: () => (
    <PhotoFigure
      src="/images/fig-forvitring.jpg"
      alt="Nærbilde av iskrystaller som har vokst i en sprekk i båndet gneis"
      heading="Mekanisk forvitring: is i en sprekk"
      caption="Is i en sprekk i berget. Isen vokser og presser sprekken videre. Etter mange fryse–tine-sykluser løsner kantete blokker som raser ned og danner ur ved foten av fjellsiden."
      marks={[
        { x: 39, y: 84, n: "1", text: "Sprekk", tone: "warm", align: "right" },
        { x: 56, y: 20, n: "2", text: "Is i sprekken", tone: "cold" },
      ]}
      points={[
        { n: "1", label: "Sprekker og lagflater i berget slipper inn vann." },
        { n: "2", label: "Isen vokser i sprekken og presser den videre." },
      ]}
    />
  ),
  RavineFoto: () => (
    <PhotoFigure
      src="/images/fig-ravine.jpg"
      alt="Ravinedal og elveløp erodert ned i finkornede sedimenter og leirmasser"
      heading="Raviner i marin leire"
      caption="En ravine er en bratt, V-formet kløft som en bekk har gravd ut i leire eller silt. Etter istiden ble store leirflater på Østlandet og i Trøndelag hevet over havet, og bekker har skåret ut forgreinede ravinelandskap, for eksempel på Romerike. Erosjon i bunnen av ravinene kan gjøre skråningene ustabile."
      marks={[
        { x: 30, y: 35, n: "1", text: "Ravinedal", tone: "warm" },
        { x: 75, y: 65, n: "2", text: "Leireskråning", tone: "teal" },
      ]}
      points={[
        { n: "1", label: "Bekken skjærer seg ned i løs marin leire." },
        { n: "2", label: "Bratte skråninger kan gli ut når bekken graver i foten." },
      ]}
    />
  ),
  FjordskredFoto: () => (
    <PhotoFigure
      src="/images/fig-fjellskred-fjord.jpg"
      alt="Vestnorsk fjord med bratt fjellside, skredarr og ur ned mot fjorden"
      heading="Unge landformer: fjord og bratte fjellsider"
      caption="Fjorden og de bratte fjellsidene ble formet av isen. Etter at isen forsvant, har frostforvitring og skred fortsatt å bryte ned fjellsidene."
      marks={[
        { x: 47, y: 23, n: "1", text: "Skredarr", tone: "warm" },
        { x: 8, y: 42, n: "2", text: "Bratt dalside", tone: "teal" },
        { x: 40, y: 62, n: "3", text: "Ur og skredmasser", tone: "warm" },
        { x: 45, y: 90, n: "4", text: "Fjord", tone: "cold" },
      ]}
      points={[
        { n: "1", label: "Lys, bar bergflate der fjell har løsnet." },
        { n: "2", label: "Bratt fjellside skuret ut av isbreer." },
        { n: "3", label: "Stein og blokker har hopet seg opp ved foten." },
        { n: "4", label: "Fjorden er gravd ut under dagens havnivå." },
      ]}
    />
  ),
  SkredTyper: () => <SkredTyperFigur />,
  SkredKrefter: () => <SkredKrefterFigur />,
  ...POSTER_WIDGETS_SR,
  GeoMigrasjonSkyveTrekk: () => <GeografiSkyveTrekk />,
  GeoMigrasjonNorge: () => <GeografiFlyttingNorge />,
  GeoMigrasjonHistorie: () => <GeografiMigrasjonHistorie />,
  GeoMigrasjonInnvandringsgrunn: () => <GeografiInnvandringsgrunn />,
  GeoMigrasjonFlyktninger: () => <GeografiFlyktningerNaboland />,
  GeoBefolkningVerden: () => <GeografiVerdensbefolkning />,
  GeoBefolkningGrunnformel: () => <GeografiDemografiskGrunnformel />,
  GeoBefolkningNorgePyramider: () => <GeografiNorgePyramider />,
  GeoBefolkningLandPyramider: () => <GeografiLandPyramider />,
  GeoBefolkningOvergang: () => <GeografiDemografiskOvergang />,
  GeoBefolkningNorgeFruktbarhet: () => <GeografiNorgeFruktbarhetAldring />,
  GeoNaeringStruktur: () => <GeografiNaeringsstruktur />,
  GeoNaeringLokalisering: () => <GeografiLokaliseringsfaktorer />,
  GeoNaeringRingvirkninger: () => <GeografiRingvirkninger />,
  GeoNaeringVerdikjede: () => <GeografiTelefonVerdikjede />,
  GeoRessursFornyelse: () => <RessursFornyelseFigur heading="Figur 6.1 – Strøm, bestand og lager" caption="Sol og vind er energistrømmer som ikke brukes opp. Skog og fisk er betinget fornybare og fornyes så lenge uttaket ikke er større enn tilveksten. Olje og malm er lagerressurser som ikke fylles opp igjen i menneskelig tid. Metaller kan gjenvinnes, brent olje kan ikke brukes igjen som olje. Prinsippmodell uten mengder (Olerud, 2025; Hofstad og Seip, 2025)." />,
  GeoRessursFiskeforvaltning: () => <RessursFiskFigur heading="Figur 6.3 – Gytebestand, rekruttering og uttak" caption="Gytebestanden gyter, og noen av larvene vokser opp og blir rekruttert til bestanden. Ved for stort uttak synker gytebestanden under tiltaksgrensen, og risikoen for svak rekruttering øker. Forskerne gir kvoteråd, myndighetene vedtar kvoten. Prinsippmodell uten virkelige grenseverdier (Nagelsen, 2018; Nærings- og fiskeridepartementet, 2025)." />,
  GeoRessursBergartBrudd: () => <RessursMalmFigur heading="Figur 6.4 – Fra mineralforekomst til gruve" caption="Magma, varme væsker og rennende vann kan samle nyttige mineraler. Om en forekomst er malm, avhenger av innhold, størrelse, pris og teknologi. Gruvedrift gir også avgangsmasser som må deponeres, og krever plan og tillatelser. Konstruert snitt, ikke en bestemt forekomst (Rui, 2024; NGU, u.å.-a)." />,
  GeoRessursPetroleum: () => <RessursPetroleumFigur heading="Figur 6.5 – Fra plankton til oljefelt" caption="Organisk materiale avsettes på en oksygenfattig havbunn og begraves. På norsk sokkel øker temperaturen med om lag 25 grader per kilometer, og ved 60–120 grader dannes olje. Olje og gass migrerer oppover til de stoppes av en tett takbergart i en felle. Konstruert snitt uten mengder (Norskpetroleum, 2024)." />,
  GeoRessursVannkraft: () => <RessursVannkraftFigur heading="Figur 6.7 – Fra nedbør til strøm" caption="Tilsig fra regn og snøsmelting fyller magasinet. Vannet faller gjennom en trykksjakt til turbinen, og effekten avhenger av fallhøyde og vannføring. Norske vannkraftverk har en samlet magasinkapasitet på 87 TWh. Konstruert snitt, ikke et bestemt kraftverk (NVE, 2026b; Rosvold og Halleraker, 2026)." />,
  GeoRessursJordvern: () => <RessursArealFigur heading="Figur 6.8 – Mange ønsker for det samme arealet" caption="Boliger, veier, næring, vindkraft og hytter kan ta dyrket mark og bryte opp beiteområder. Kommuneplanens arealdel kan styre veksten med fortetting, LNFR-områder og hensynssoner. Konstruert kart uten arealtall (Kommunal- og distriktsdepartementet, 2026; Landbruksdirektoratet, 2026)." />,
  GeoRessursVindAvveining: () => <WindPowerTradeoffDiagram geografi />,
  GeoKlimaTrykk: () => <KlimaTrykkFigur heading="Figur 4.1 – Slik dannes lavtrykk og høytrykk" caption="Modellen viser et termisk lavtrykk og høytrykk. Ulik oppvarming gir stigende luft og lavere trykk over den varme bakken, og synkende luft og høyere trykk over den kalde. Vinden blåser fra høytrykk mot lavtrykk og avbøyes av jordrotasjonen. Mange av lavtrykkene som når Norge, dannes ved polarfronten (figur 4.10), men stigende og synkende luft forklarer skyer og oppholdsvær på samme måte. Figuren er kvalitativ, uten trykkverdier (UCAR, u.å.-a, u.å.-b; Met Office, u.å.)." />,
  GeoKlimaPalandsvind: () => <KlimaSjobrisFigur heading="Figur 4.2 – Pålandsvind og fralandsvind" caption="Sjøbris og landbris er lokale vinder langs kysten som skyldes at land varmes og kjøles raskere enn havet. Om sommeren kalles pålandsvinden ofte solgangsvind. Landbrisen er som regel svakere enn sjøbrisen. Figuren er kvalitativ, uten temperaturer eller vindstyrke (Seter, 2024; «Landbris», 2023; Dannevig & Harstveit, 2026)." />,
  GeoKlimaDiagram: () => <GeografiKlimadiagram />,
  GeoKlimaOrografisk: () => <KlimaOrografiskFigur heading="Figur 4.9 – Orografisk nedbør" caption="Fjellet tvinger fuktig luft opp, og det meste av nedbøren faller på losiden. Lesiden ligger i regnskygge. Nedbørstripen nederst er kvalitativ og viser ikke millimeter. Terrenget er konstruert og viser ikke en bestemt strekning (Dannevig et al., u.å.; Dannevig & Harstveit, 2026)." />,
  GeoKlimaFront: () => <KlimaFrontFigur heading="Figur 4.10 – Frontnedbør" caption="Frontflatene er sterkt overdrevet i høyden. Kartinnfeltet viser hvordan varmfront (røde halvsirkler) og kaldfront (blå trekanter) tegnes på værkart. Når lavtrykket trekker østover, får et sted ofte først langvarig regn fra varmfronten og senere byger fra kaldfronten (Bjørndalen & Sivle, 2024; Dannevig et al., u.å.; Met Office, u.å.)." />,
  GeoKlimaKonvektiv: () => <KlimaKonvektivFigur heading="Figur 4.11 – Konvektiv nedbør" caption="Konvektiv nedbør dannes når lufta stiger fordi bakken er sterkt oppvarmet, ikke fordi den løftes av et fjell eller en front. Bygene er kraftige, men lokale og kortvarige. Figuren er kvalitativ og viser ikke høyder, temperaturer eller nedbørmengder (Dannevig et al., u.å.)." />,
  GeoKlimaVindceller: () => <KlimaVindcellerFigur heading="Figur 4.4 – Det globale vindsystemet" caption="Figuren viser et gjennomsnittlig mønster over lang tid, ikke dagens vær. Breddegradene er tegnet med like store avstander, og tverrsnittet til høyre er sterkt overdrevet i høyden. Cellene er ikke lukkede rør, og grensene flytter seg med årstidene. Polarfronten ligger for eksempel lenger sør om vinteren. Ferrelcellen beskriver et gjennomsnitt av mer sammensatte bevegelser (Met Office, u.å.; UCAR, u.å.-b)." />,
  GeoKlimaCoriolis: () => <KlimaCoriolisFigur heading="Figur 4.5 – Høyre i nord, venstre i sør" caption="Trykkforskjeller setter luft i bevegelse. Jordrotasjonen avbøyer bevegelsen mot høyre på nordlig halvkule og mot venstre på sørlig, sett i bevegelsesretningen. H betyr høytrykk, L betyr lavtrykk. Stiplede piler viser retningen uten avbøyning. Buene illustrerer prinsippet, ikke beregnede vindbaner. Landkonturene er fra Natural Earth (UCAR, u.å.-b)." />,
  GeoKlimaVindKart: () => <KlimaVindkystKartFigur heading="Figur 4.6 – Høytrykk over land og høytrykk over hav" caption="Skjematisk kart over nordlig halvkule. Rundt et høytrykk avbøyes utstrømningen mot høyre, så vinden går med klokka (mot klokka på sørlig halvkule). Et høytrykk over avkjølt land om vinteren gir tørr fralandsvind og lite nedbør. På vestsiden av et subtropisk høytrykk over havet kommer fuktig luft inn mot kysten som pålandsvind, og lufta løftes og gir nedbør. På østsiden går vinden langs kysten, og klimaet er tørt. Stiplede piler viser retningen uten jordrotasjon. Buene illustrerer prinsippet, ikke beregnede vindbaner, og kontinentene er konstruerte (Velle, 2026; Dannevig, 2026; Encyclopaedia Britannica, u.å.-b, u.å.-c; Li mfl., 2011)." />,
  GeoKlimaKystprofil: () => <KlimaKystprofilFigur heading="Figur 4.7 – To kyster, samme årsakskjede" caption="Skjematisk tverrsnitt av to kyster med fjell. Fuktig havluft tvinges opp på losiden, avkjøles og gir skyer og nedbør. På lesiden synker lufta, og området ligger i regnskygge. Nedbørstripen nederst er kvalitativ og viser ikke millimeter. Terrenget er konstruert og viser ikke en bestemt strekning (Dannevig et al., u.å.; Dannevig & Harstveit, 2026; Encyclopaedia Britannica, u.å.-a)." />,
  GeoKlimaHav: () => <KlimaAmocFigur heading="Figur 4.8 – Omveltning i Atlanterhavet" caption="Den atlantiske omveltningen (AMOC) knytter overflatestrømmer til returstrømmer i dypet. Avkjøling og saltholdighet påvirker vannets tetthet og dermed hvor vann synker. Skissen viser et prinsipp, ikke et kart eller en beregnet framtid. Golfstrømmen er en overflatestrøm og er ikke et annet navn på hele AMOC (Barthel, u.å.; NOAA, u.å.)." />,
  GeoKlimaSoner: () => <KlimaKoppenFigur heading="Figur 4.12 – Klimasoner er mer enn breddegrader" caption="Kartet viser Köppens fem hovedgrupper for perioden 1991–2020, uten undertypene. Köppens hovedgrupper bruker temperatur og nedbør i sammenheng med vegetasjon. Høyde, hav og vind gir avvik fra enkle breddegradsbelter. Samme breddegrad betyr derfor ikke nødvendigvis samme klimasone (Mamen, u.å.; Dannevig & Harstveit, 2026)." />,
  GeoKlimaFon: () => <KlimaFonFigur heading="Figur 4.13 – Fønvind på lesiden" caption="Figuren følger lufta over fjellet og legger vekt på det som skjer på lesiden. Figur 4.9 viser nedbøren på losiden mer detaljert. På losiden stiger luft og avkjøles. Dersom lufta blir mettet, kan skyer og nedbør dannes. På lesiden synker lufta, trykket øker og lufta varmes. Uten tilført fuktighet faller den relative luftfuktigheten. Føn krever ikke at det først har regnet på losiden. Vindretningen avgjør hvilken side som er lo og le. Figuren er kvalitativ, uten temperaturer, høyder eller beregnet vindstyrke (Harstveit, 2024; Dannevig et al., u.å.)." />,
  GeoKlimaStraling: () => <KlimaDrivhusFigur heading="Figur 4.14 – Den naturlige drivhuseffekten" caption="Overflaten tar opp solenergi og sender ut varmestråling. Drivhusgasser tar opp og sender ut stråling i flere retninger, også nedover. Mer drivhusgass reduserer i utgangspunktet varmetapet til verdensrommet. Figuren viser utvalgte prosesser uten energitall. Pilbreddene er ikke mål på energimengder (Lindsey, 2009; NASA, u.å.-a)." />,
  GeoKlimaKarbon: () => <KlimaKarbonFigur heading="Figur 4.15 – Karbon flyttes mellom lagre" caption="Karbon finnes i luft, levende organismer, jordsmonn, hav og berggrunn. Fotosyntese tar opp CO₂. Celleånding, nedbrytning og forbrenning kan sende karbon tilbake til lufta. Figuren viser utvalgte lagre og overføringer, uten tall eller fullstendig karbonregnskap. Pilbreddene angir ikke mengder (Riebeek, 2011)." />,
  GeoKlimaScenario: () => <KlimaScenarioFigur heading="Figur 4.16 – Valg endrer utviklingen" caption="Dette er kvalitative årsakskjeder, ikke temperaturkurver eller beregnede IPCC-baner. Lavere framtidige utslipp gir mindre oppvarming enn høyere utslipp. Tilbakekoplingen nederst viser hvordan tap av reflekterende snø og is kan forsterke oppvarming. Hvert scenario har usikkerhet, og ingen sannsynlighet for politiske valg er angitt (IPCC, 2023; Lindsey, 2009)." />,
  GeoLandskapFrost: () => <Frostsprengning geografi heading="Figur 3.1 – Forvitring og flytting" caption="Vann som fryser i en sprekk, kan bidra til å dele opp berget. Når en stein løsner og faller, flyttes materialet ved tyngdekraften. Skissen viser et prinsipp, ikke et bestemt tidsforløp eller et skredvarsel (Sørbel, 2024; Bryhni & Røthe, 2025)." />,
  GeoLandskapBrelandskap: () => <GeografiBrelandskapFoto />,
  GeoLandskapBotn: () => <BotnEggTindFigurLat geografi heading="Figur 3.5 – Botn, egg og tind" caption="Breformede fordypninger kan etterlate skarpe rygger og topper. Følg formene gjennom trinnene. Terrenget er konstruert og viser ikke utviklingstiden eller et bestemt fjell (Lilleøren, 2025; Mæhlum, 2026a; Bryhni & Fossen, 2024)." />,
  GeoLandskapBreArbeid: () => <BreArbeidFigurLat geografi heading="Figur 3.5b – Breen i arbeid" caption="Isbreen eroderer, frakter og avsetter. Følg steinene fra fjellsiden og underlaget fram til morenene. Skissen er konstruert, ikke i målestokk, og viser ikke et bestemt sted (Sørbel, 2024; SNL, u.å.-a; Linge, 2024; Røthe & Mangerud, u.å.; Bryhni, 2024; Mangerud, 2026)." />,
  GeoLandskapMassebalanse: () => <GlacierMassBalanceModel geografi />,
  GeoLandskapMarinGrense: () => <IsostasiSnitt geografi heading="Figur 3.6 – Havbunn på land" caption="Isens vekt, avsetning i sjø og senere landheving kan forklare leire på land. Marin grense er lokal, og under grensen er marin leire mulig, ikke påvist kvikkleire. Skjematisk tverrsnitt uten stedfesting eller beregnet høyde (NGU, u.å.-a, u.å.-b, u.å.-c; Fossen & Mæhlum, 2026)." />,
  GeoLandskapKvikkleire: () => <KvikkleireDiagram geografi />,
  GeoJordasLag: () => <IndreLagFigur heading="Figur 2.2 – Jordas indre og konveksjon i mantelen" caption="Kjerne og mantel er tegnet i riktig forhold, mens skorpa er tegnet mye tykkere enn den er. Mantelen er i hovedsak fast, men varmt materiale stiger og kaldere materiale synker svært langsomt. Strømmene er en prinsippmodell, ikke et kart over virkelige strømmer (USGS, u.å.-d, u.å.-g; NGU, u.å.-e)." />,
  GeoJordskjelvBrudd: () => <IndreSkjelvFigur heading="Figur 2.8 – Slik utløses et jordskjelv" caption="Lagene bøyes ved en låst forkastning til et brudd starter i hyposenteret. Episenteret ligger rett over på overflaten. P-bølgene kommer først og S-bølgene etter, og tiden mellom dem på seismogrammet gir avstanden til skjelvet. Etterskjelv følger hovedskjelvet. Konstruert snitt, ikke i målestokk (Wald, u.å.)." />,
  GeoVulkanModell: () => <IndreVulkanFigur heading="Figur 2.10 – Rolige og eksplosive vulkanutbrudd" caption="Lettflytende basalt med lite silika og lite gass gir rolige utbrudd og slake skjoldvulkaner, som Kīlauea. Seig dacitt med mer silika og mer gass fanger boblene, og trykket kan gi eksplosjoner, askesky og pyroklastiske strømmer, som i Mount St. Helens i 1980. Konstruert snitt, ikke i målestokk (USGS HVO, 2003; USGS VHP, u.å.; USGS, u.å.-f)." />,
  GeoBergartssyklus: () => <BergartssyklusFigurLat geografi heading="Figur 2.15: Bergartenes kretsløp" caption="Flere mulige veier mellom magma, sediment og bergarter. Omdanning skjer uten smelting. Heving endrer plasseringen, ikke automatisk bergartsgruppen. Ingen bergart må gjennom alle stasjonene (NGU, u.å.-c; USGS, u.å.-i)." />,
  GeoBaerekraftTre: () => <BaerekraftTreFigur geografi />,
  GeoNaturfareSkredSoner: () => <NaturfareSkredFigur heading="Figur 5.4 – Der skredet løsner, går og stopper" caption="Massene løsner i et bratt løsneområde, får fart gjennom transportsonen og stopper i utløpsområdet. Steinsprang, jordskred og flomskred beveger seg ulikt: blokker spretter og ruller, vannmettet jord glir ut på åpen skråning, og flomskred følger bekkeløpet og bygger en vifte. Konstruert fjellside, ikke en farevurdering av en bestemt skråning (NVE, 2024b)." />,
  // Geofag 1 naturfarer: jordskjelv og vulkaner
  G1SkjelvSpenning: () => <G1SkjelvSpenningFigur heading="Figur 4.1 – Fra låst forkastning til elastisk tilbakefjæring" caption="Kartet er sett ovenfra. Veien og gjerdet viser hvordan berget bøyes mens forkastningen er låst, og hvordan det spretter tilbake i bruddet. Prinsippet kalles elastisk tilbakefjæring. Forskyvningen er overdrevet, og tegningen er ikke i målestokk (NGU, u.å.-a)." />,
  G1SkjelvBolger: () => <G1SkjelvBolgerFigur heading="Figur 4.4 – Fire bølgetyper i berggrunnen" caption="P- og S-bølger går gjennom jorda, mens Love- og Rayleigh-bølger går langs overflaten. Den markerte partikkelen viser hvordan berget beveger seg i hver bølgetype. Bevegelsene er sterkt overdrevet (USGS, u.å.-a)." />,
  G1SkjelvEpisenter: () => <G1SkjelvEpisenterFigur heading="Figur 4.5 – Slik finner vi episenteret" caption="Hver stasjon gir en avstand ut fra S–P-tiden, og avstanden blir en sirkel på kartet. Episenteret ligger der de tre sirklene krysser. Tallene er et konstruert regneeksempel med tommelfingerregelen ca. 8 km per sekund S–P-tid, som bare gjelder skjelv i nærheten." />,
  G1SkjelvIntensitet: () => <G1SkjelvIntensitetFigur heading="Figur 4.6 – Magnitude og intensitet" caption="Magnituden beskriver skjelvet, mens intensiteten beskriver virkningen på hvert sted. Kvadratene har areal i riktig forhold til energien (USGS, u.å.-c). Intensitetssonene følger EMS-98 (Grünthal, 1998). Kartet er konstruert og viser ikke en bestemt hendelse." />,
  G1SkjelvGrunn: () => <G1SkjelvGrunnFigur heading="Figur 4.7 – Grunnen avgjør hvor mye det rister" caption="Bløte masser forsterker rystelsene, kan holde på dem lenger og kan gi resonans og likvefaksjon. Eksemplene er Mexico by 1985 (EERI, 1986) og Christchurch 2011 (GeoNet, u.å.). Tegningen er konstruert, og utslagene er overdrevet." />,
  G1SkjelvVarsling: () => <G1SkjelvVarslingFigur heading="Figur 4.8 – Tidlig varsling: noen sekunder kan redde liv" caption="Varselet går fortere enn jordskjelvbølgene, så folk et stykke unna kan få noen sekunder til å handle. Nær episenteret kommer rystelsene før varselet. Bølgefartene er de samme som i teksten, og tidslinjen er skjematisk (USGS, u.å.-g)." />,
  G1VulkanFarer: () => <G1VulkanFarerFigur heading="Figur 3.8 – Vulkanske farer i landskapet" caption="De største skadene kommer sjelden fra lavaen. Aske, pyroklastiske strømmer, laharer og gass når lenger og går fortere. Tallene er fra USGS (u.å.-e) og Wright og Pierson (1992), og om aske og gass fra USGS (u.å.-h, u.å.-i). Landskapet er konstruert og ikke i målestokk." />,
  G1VulkanVarsling: () => <G1VulkanVarslingFigur heading="Figur 3.10 – Fra uro til utbrudd: overvåking og fargekoder" caption="Observatoriene følger jordskjelv, bakkeheving, gass og varme. Fargekoden for luftfart er grønn, gul, oransje eller rød etter definisjonene til USGS (u.å.-g) og ICAO. Forløpet er konstruert og viser ikke en bestemt vulkan." />,
  GeoNaturfareFjellskred: () => <NaturfareFjellskredFigur heading="Figur 5.5 – Fjellskred i fjord blir flodbølge" caption="Tallene gjelder Tafjord-skredet 7. april 1934: om lag 3 millioner kubikkmeter stein, en sprekk som var kjent i 60 år, og oppskylling på det meste 61 moh. I bygdene Tafjord og Fjørå nådde vannet 17 og 10–12 moh. Tegningen er konstruert og ikke en prognose for andre fjorder (NVE, u.å.-a)." />,
  GeoNaturfareSnoskred: () => <NaturfareSnoskredFigur heading="Figur 5.6 – Slik løsner et flakskred" caption="Et flakskred løsner når et svakt lag i snødekket kollapser under et fast flak. De fleste snøskred løsner i heng mellom 30 og 45 grader, men skredet kan nå langt ut i slakt terreng. Konstruert fjellside, ikke en veiledning for ferdsel i skredterreng (Varsom, u.å.-c, u.å.-d; NVE, 2024b)." />,
  GeoNaturfareFlomOvervann: () => <NaturfareFlomFigur heading="Figur 5.9 – Fra regn til flom og overvann" caption="Åpen bakke slipper vannet ned, mens tette, mettede eller frosne flater gir overflateavrenning og overvann. Elven kan samtidig gå over breddene. Regnbed, fordrøyning og flomveier gir vannet plass. Figuren er kvalitativ og viser ingen nedbør- eller vannmengder (NVE, 2024a; Varsom, u.å.-a)." />,
  GeoNaturfareHydrogram: () => <HydrographCatchmentModel geografi />,
  GeoNaturfareOrkan: () => <GeografiOrkanSnittFigur />,
  GeoNaturfareStormflo: () => <GeografiStormfloFigur />,
  GeoNaturfareVulkan: () => <VolcanicHazardsDiagram geografi />,
  SkredSoner: () => <SkredSonerDiagram />,
  FjellskredBolge: () => <FjellskredBolgeDiagram />,
  FieldworkIllustration: () => <FeltmetodeFigur />,
  ...POSTER_WIDGETS_FA,
  Feltbok: () => <FeltbokDiagram />,
  FraBergartTilBrudd: () => <FraBergartTilBruddDiagram />,
  PetroleumSystem: () => <PetroleumSnittFigur />,
  ...POSTER_WIDGETS_RS,
  Ressurskart: () => <RessurskartFigur />,
  OfiolittSnitt: () => <OfiolittSnittDiagram />,
  Kaledonidene: () => <KaledonideneFigur />,
  Norskehavet: () => <NorskehavetFigur />,
  NorgesGeodynamikkKart: () => <NorgesGeodynamikkKart />,
  IsostasiSnittNorgesGeologi: () => (
    <IsostasiSnitt
      heading="Glasial isostasi og marin grense"
      caption="Under siste istid presset en opptil ca. 3 km tykk innlandsis landet ned. Astenosfæren under er fast, men gir etter plastisk over tusenvis av år. Da isen smeltet, flommet havet inn over det nedtrykte landet og avsatte marin leire. Havet sto opptil ca. 220 m høyere enn i dag i Oslo-området (marin grense). Snittet er skjematisk, og nedpressingen er sterkt overdrevet."
    />
  ),
  QuizGeologiskTid: () => (
    <Quiz questions={QUIZ_GEOLOGISK_TID} heading={null} intro="Velg ett svar per spørsmål." />
  ),
  QuizNorgesGeologi: () => (
    <Quiz questions={QUIZ_NORGES_GEOLOGI} heading={null} intro="Velg ett svar per spørsmål." />
  ),
  QuizLandformer: () => (
    <Quiz questions={QUIZ_LANDFORMER} heading={null} intro="Velg ett svar per spørsmål." />
  ),
  BreLengdesnitt: () => <BreLengdesnittDiagram />,
  VdalTilUdal: () => <VdalTilUdalDiagram />,
  // ny terrengmodell (botn-egg-tind-figur.tsx), lastes lat; den gamle BotnEggTind i isbreer.tsx brukes ikke lenger her
  BotnEggTind: () => <BotnEggTindFigurLat />,
  ...POSTER_WIDGETS_IB,
  Avsetningsformer: () => <AvsetningsformerDiagram />,
  Frostsprengning: () => <FrostsprengningDiagram />,
  IsostasiForklaring: () => (
    <Callout title="Hva betyr «isostasi»?">
      <p>
        Isostasi (isostasy) betyr at den stive litosfæren ligger i likevekt på astenosfæren under.
        Astenosfæren er fast, men svakere og mer plastisk enn litosfæren og kan gi etter og flyte
        svært langsomt, over tusenvis av år. Det er omtrent som en båt som flyter. Legger du tung last i båten, synker den
        dypere. Tar du lasten ut, flyter den høyere igjen. Mer om litosfæren og astenosfæren står i
        kapitlet{" "}
        <Link to="/geofag-1/platetektonikk" className="font-medium text-primary underline underline-offset-2">
          Platetektonikk
        </Link>
        .
      </p>
    </Callout>
  ),
  IsostasiSnitt: () => <IsostasiSnittDiagram />,
  QuizIsbre: () => (
    <Quiz questions={QUIZ_ISBRE} heading={null} intro="Velg ett svar per spørsmål." />
  ),
  MalmForklaring: () => (
    <Callout title="Hva betyr «malm»?">
      <p>
        Malm er en bergart som inneholder ett eller flere mineraler eller grunnstoffer i økonomisk
        drivverdige mengder.
      </p>
    </Callout>
  ),
  QuizGeologiskeRessurser: () => (
    <Quiz
      questions={QUIZ_GEOLOGISKE_RESSURSER}
      heading={null}
      intro="Velg ett svar per spørsmål."
    />
  ),
  FeltarbeidForklaring: () => (
    <Callout title="Hva betyr «feltarbeid»?">
      <p>
        Feltarbeid er innsamling av data ute, der fenomenene finnes. Arbeidet har fire steg:
        planlegging, innsamling i felt, bearbeiding og tolkning, og presentasjon.
      </p>
    </Callout>
  ),
  QuizFeltarbeid: () => (
    <Quiz questions={QUIZ_FELTARBEID} heading={null} intro="Velg ett svar per spørsmål." />
  ),
  KlimaForklaring: () => (
    <Callout title="Hva betyr «klimasystemet»?">
      <p>
        Klimasystemet er atmosfæren, hydrosfæren, kryosfæren, geosfæren og biosfæren, og samspillet
        mellom dem. Utveksling av energi, vann og karbondioksid bestemmer klimamønstre og variasjon
        (WMO, u.å.).
      </p>
    </Callout>
  ),
  KlimaKart: () => (
    <div className="my-8 grid gap-4 sm:grid-cols-2">
      {[
        ...KLIMA_SUBTHEMES,
        ...KLIMA_MODELS,
        ...GF2_THEMES.filter((t) =>
          ["/tema/paleoklima", "/tema/milankovitch", "/tema/naturlige-klimapadriv", "/tema/tilpasning"].includes(t.to),
        ).map((t) => ({ ...t, kicker: "Klima over tid og samfunn" })),
      ].map((sub) => (
        <Link
          key={sub.to}
          to={sub.to}
          className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-border bg-card p-5 transition-all hover:border-primary/50 hover:shadow-md"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">{sub.kicker}</p>
            <h3 className="mt-1 font-display text-xl font-medium tracking-tight group-hover:text-primary">
              {sub.title}
            </h3>
            {"subtitle" in sub && sub.subtitle ? (
              <p className="text-xs text-muted-foreground">{sub.subtitle}</p>
            ) : null}
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{sub.blurb}</p>
          </div>
          <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
            Åpne
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </span>
        </Link>
      ))}
    </div>
  ),
  QuizKlima: () => (
    <Quiz questions={QUIZ_KLIMA} heading={null} intro="Velg ett svar per spørsmål." />
  ),
};

function BarePaHavstrommer({
  heading,
  amocHeading,
  children,
}: {
  heading: string;
  amocHeading?: string;
  children: (heading?: string) => JSX.Element;
}) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  if (amocHeading && (path === "/tema/klima/amoc" || path.startsWith("/poster/amoc"))) {
    return children(amocHeading);
  }
  const vis = path === "/tema/havstrommer" || path.startsWith("/poster/havstrommer");
  return children(vis ? heading : undefined);
}

function BarePaAmoc({
  heading,
  children,
}: {
  heading: string;
  children: (heading?: string) => JSX.Element;
}) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const vis = path === "/tema/klima/amoc" || path.startsWith("/poster/amoc");
  return children(vis ? heading : undefined);
}

export function PosterWidget({ id }: { id: string }) {
  const render = POSTER_WIDGETS[id];
  if (!render) {
    return (
      <aside className="my-6 rounded-xl border border-dashed border-border bg-muted px-4 py-3 text-sm text-muted-foreground">
        Ukjent figur «{id}».
      </aside>
    );
  }
  return render();
}

