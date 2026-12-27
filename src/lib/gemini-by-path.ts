import { GEMINI } from "@/lib/gemini-slots";

export type GeminiSlot = (typeof GEMINI)[keyof typeof GEMINI];

export type NavLink = { to: string; label: string };

/** Banner som skiller sider som ellers lånte samme foto. */
export const BANNER_BY_PATH: Record<string, { src: string; alt: string }> = {
  "/tema/vaerkart": {
    src: "/images/fig-lavtrykk-hav.jpg",
    alt: "Lavtrykk over hav med spiralformede skyer — utgangspunktet for et synoptisk kart",
  },
  "/tema/lokale-vaersystemer": {
    src: "/images/fig-polarfront.jpg",
    alt: "Polarfronten som bølge mellom kald og varm luft, med lavtrykk i bølgen",
  },
  "/tema/kryosfaeren": {
    src: "/images/fig-albedo.jpg",
    alt: "Is og snø mot mørkt hav — albedoen som styrer massebalansen i år",
  },
  "/tema/tilpasning": {
    src: "/images/fig-stormflo.jpg",
    alt: "Stormflo mot kai og bebyggelse — der fysikk blir skade",
  },
  "/tema/energi-hav-luft": {
    src: "/images/fig-passat.jpg",
    alt: "Passatskyer over hav — vinden som energikilde, før den blir kilowatt",
  },
  "/tema/energi-regning": {
    src: "/images/fig-innstraling.jpg",
    alt: "Jorda sett fra verdensrommet med sollys inn fra siden — energien alle ressursene bygger på",
  },
  "/tema/klimaendring-menneskeskapt": {
    src: "/images/fig-drivhus.jpg",
    alt: "Jordas kant sett fra bane, med lys fra byer på nattsiden",
  },
  "/tema/klimatiltak": {
    src: "/images/banner-vind.jpg",
    alt: "Jordas atmosfære med skyer og den tynne blå kanten mot rommet",
  },
  "/tema/klimaforskning": {
    src: "/images/banner-klima.jpg",
    alt: "Iskant ved en stor isbre mot åpent polarhav",
  },
  "/tema/felt-hav-luft-is": {
    src: "/images/fig-hoytrykk-fjell.jpg",
    alt: "Norsk fjell under klarvær — felt i luft og is, ikke bergartssnitt",
  },
  "/geofag-1/feltarbeid": {
    src: "/images/fig-forvitring.jpg",
    alt: "Forvitret blotning — felt i geosfæren, ikke samme foto som bergartssiden",
  },
};

/** Forrige og neste i Geofag 2, i samme rekkefølge som GF2_THEMES. */
export const NAV_BY_PATH: Record<string, { prev?: NavLink; next?: NavLink }> = {
  "/tema/hoytrykk-lavtrykk": {
    next: { to: "/tema/vindsystemet", label: "Neste: Vindsystemet" },
  },
  "/tema/vindsystemet": {
    prev: { to: "/tema/hoytrykk-lavtrykk", label: "Forrige: Høytrykk og lavtrykk" },
    next: { to: "/tema/coriolis", label: "Neste: Corioliseffekten" },
  },
  "/tema/coriolis": {
    prev: { to: "/tema/vindsystemet", label: "Forrige: Det globale vindsystemet" },
    next: { to: "/tema/vaerkart", label: "Neste: Værkart" },
  },
  "/tema/vaerkart": {
    prev: { to: "/tema/coriolis", label: "Forrige: Corioliseffekten" },
    next: { to: "/tema/lokale-vaersystemer", label: "Neste: Lokale værsystemer" },
  },
  "/tema/lokale-vaersystemer": {
    prev: { to: "/tema/vaerkart", label: "Forrige: Værkart" },
    next: { to: "/tema/skyer-nedbor-klimasoner", label: "Neste: Skyer, nedbør og klimasoner" },
  },
  "/tema/skyer-nedbor-klimasoner": {
    prev: { to: "/tema/lokale-vaersystemer", label: "Forrige: Lokale værsystemer" },
    next: { to: "/tema/jetstrommer", label: "Neste: Jetstrømmer" },
  },
  "/tema/jetstrommer": {
    prev: { to: "/tema/skyer-nedbor-klimasoner", label: "Forrige: Skyer, nedbør og klimasoner" },
    next: { to: "/tema/havstrommer", label: "Neste: Havstrømmer" },
  },
  "/tema/havstrommer": {
    prev: { to: "/tema/jetstrommer", label: "Forrige: Jetstrømmer" },
    next: { to: "/tema/klima", label: "Neste: Klima" },
  },
  "/tema/klima": {
    prev: { to: "/tema/havstrommer", label: "Forrige: Havstrømmer" },
    next: { to: "/tema/klima/oversikt", label: "Neste: Klimasystemet (oversikt)" },
  },
  "/tema/klima/oversikt": {
    prev: { to: "/tema/klima", label: "Tilbake: Klima og klimasystemer" },
    next: { to: "/tema/klima/enso", label: "Neste: ENSO" },
  },
  "/tema/klima/enso": {
    prev: { to: "/tema/klima/oversikt", label: "Forrige: Klimasystemet (oversikt)" },
    next: { to: "/tema/klima/iod", label: "Neste: IOD" },
  },
  "/tema/klima/iod": {
    prev: { to: "/tema/klima/enso", label: "Forrige: ENSO" },
    next: { to: "/tema/klima/nao", label: "Neste: NAO" },
  },
  "/tema/klima/nao": {
    prev: { to: "/tema/klima/iod", label: "Forrige: IOD" },
    next: { to: "/tema/klima/amoc", label: "Neste: AMOC" },
  },
  "/tema/klima/amoc": {
    prev: { to: "/tema/klima/nao", label: "Forrige: NAO" },
    next: { to: "/tema/kryosfaeren", label: "Neste: Kryosfæren" },
  },
  "/tema/kryosfaeren": {
    prev: { to: "/tema/klima/amoc", label: "Forrige: AMOC" },
    next: { to: "/tema/paleoklima", label: "Neste: Paleoklima" },
  },
  "/tema/paleoklima": {
    prev: { to: "/tema/kryosfaeren", label: "Forrige: Kryosfæren" },
    next: { to: "/tema/milankovitch", label: "Neste: Istider" },
  },
  "/tema/milankovitch": {
    prev: { to: "/tema/paleoklima", label: "Forrige: Paleoklima" },
    next: { to: "/tema/naturlige-klimapadriv", label: "Neste: Naturlige klimapådriv" },
  },
  "/tema/naturlige-klimapadriv": {
    prev: { to: "/tema/milankovitch", label: "Forrige: Istider" },
    next: { to: "/tema/klimaendring-menneskeskapt", label: "Neste: Klimaendring og mennesket" },
  },
  "/tema/klimaendring-menneskeskapt": {
    prev: { to: "/tema/naturlige-klimapadriv", label: "Forrige: Naturlige klimapådriv" },
    next: { to: "/tema/numeriske-modeller", label: "Neste: Numeriske modeller" },
  },
  "/tema/numeriske-modeller": {
    prev: { to: "/tema/klimaendring-menneskeskapt", label: "Forrige: Klimaendring og mennesket" },
    next: { to: "/tema/klimaforskning", label: "Neste: Hvordan vet vi det? Klimaforskning" },
  },
  "/tema/klimaforskning": {
    prev: { to: "/tema/numeriske-modeller", label: "Forrige: Numeriske modeller" },
    next: { to: "/tema/vaerkatastrofer", label: "Neste: Værkatastrofer" },
  },
  "/tema/vaerkatastrofer": {
    prev: { to: "/tema/klimaforskning", label: "Forrige: Hvordan vet vi det? Klimaforskning" },
    next: { to: "/tema/klimatiltak", label: "Neste: Klimatiltak" },
  },
  "/tema/klimatiltak": {
    prev: { to: "/tema/vaerkatastrofer", label: "Forrige: Værkatastrofer" },
    next: { to: "/tema/tilpasning", label: "Neste: Konsekvenser og tilpasning" },
  },
  "/tema/tilpasning": {
    prev: { to: "/tema/klimatiltak", label: "Forrige: Klimatiltak" },
    next: { to: "/tema/energi-hav-luft", label: "Neste: Energi fra hav og luft" },
  },
  "/tema/energi-hav-luft": {
    prev: { to: "/tema/tilpasning", label: "Forrige: Konsekvenser og tilpasning" },
    next: { to: "/tema/energi-regning", label: "Neste: Å regne med energi" },
  },
  "/tema/energi-regning": {
    prev: { to: "/tema/energi-hav-luft", label: "Forrige: Energi fra hav og atmosfære" },
    next: { to: "/tema/felt-hav-luft-is", label: "Neste: Feltarbeid" },
  },
  "/tema/felt-hav-luft-is": {
    prev: { to: "/tema/energi-regning", label: "Forrige: Å regne med energi" },
    next: { to: "/eksamen", label: "Neste: Eksamen" },
  },
};

/** Eierskap øverst på sidene som ellers ville krevd 50 kB-redigering. */
export const EIERSKAP_BY_PATH: Record<string, string> = {
  "/geofag-1/geologisk-tid":
    "Denne siden eier geologisk tid (eon, æra, periode og epoke, ICS-grenser), relativ datering (overlagring, opprinnelig horisontalitet, gjennomskjæring, inneslutninger, ledefossiler og diskordans), radiometrisk datering og halveringstid (U–Pb, K–Ar, Rb–Sr og C-14) og kvartære metoder (varv, årringer, tefra, OSL og eksponeringsdatering). Norges geologi eier hendelsene og alderen deres. Bergarter eier bergartene.",
  "/geofag-1/bergarter":
    "Denne siden eier mineraler og mineralgrupper, de tre bergartsgruppene, håndstykke-tester, forvitring og bergartssyklusen. Norges geologi eier Osloriften og den kaledonske fjellkjeden, Geologisk tid eier dateringen og Geologiske ressurser eier malmene.",
  "/geofag-1/vulkaner":
    "Denne siden eier magma og viskositet, vulkantyper, utbruddstyper, VEI, vulkanske farer, overvåking og forebygging av vulkanfarer, og Beerenberg. Platetektonikk eier smelting og plategrenser, og Norges geologi eier Oslo-riften.",
  "/geofag-1/feltarbeid":
    "Denne siden eier hvordan feltarbeid gjøres: planlegging og HMS, metoder i felt, georeferering, feltbok og usikkerhet, og bearbeiding, tolkning og presentasjon. Norges geologi eier hva du ser etter lokalt og hva det betyr.",
  "/geofag-1/platetektonikk":
    "Denne siden eier platene, drivkreftene, plategrensene og Wilsonsyklusen. Vulkaner eier magmakjemi og hotspots. Jordskjelv eier seismisitet, bølger og Wadati-Benioff. Norges geologi eier Leka-ofiolitten, Kaledonidene og Oslofeltet.",
  "/geofag-1/jordskjelv":
    "Denne siden eier hvordan jordskjelv oppstår og måles, skjelvdybde og Wadati-Benioff-sonen, P-, S- og overflatebølger, magnitude og intensitet, jordas indre, hvorfor Norge skjelver, skader, skjelvvarsling og jordskjelvrisiko. Tsunami eier bølgen, norske og globale tsunamier og tsunamivarsling. Platetektonikk eier plategrensene.",
  "/geofag-1/tsunami":
    "Denne siden eier hva en tsunami er, hvordan vannet flyttes, grunning, oppskylling, Tafjord, Loen, Storegga, varsling og Åknes som risiko før en hendelse. Jordskjelv og jordas indre eier skjelvmekanikken, skadene og skjelvrisikoen.",
  "/geofag-1/norges-geologi":
    "Denne siden eier Norges geologiske historie fra grunnfjellet til i dag: grunnfjellet og det subkambriske peneplanet, Leka-ofiolitten, den kaledonske fjellkjeden med skyvedekker og eklogitt, Oslo-riften i sen karbon og perm (ikke Pangeas oppsprekking), åpningen av Norskehavet, isostasi, marin grense (havet sto opptil ca. 220 m høyere i Oslo-området) og landhevingen, og lokal utforsking av berggrunn og løsmasser. Bergarter eier mineralklassifisering. Geologisk tid eier dateringsmetodene. Landformer eier erosjon og landformer. Feltarbeid eier hvordan feltarbeid planlegges og gjennomføres.",
};

const SLOTS: Record<string, GeminiSlot[]> = {
  "/geofag-1/bergarter-og-landformer": [GEMINI.bergartssyklus, GEMINI.relativDatering, GEMINI.kornfordeling],
  "/geofag-1/feltarbeid": [GEMINI.feltbokUtfylt],
};

function norm(pathname: string) {
  return pathname.replace(/\/$/, "") || "/";
}

export function figuresForPath(pathname: string): GeminiSlot[] {
  return SLOTS[norm(pathname)] ?? [];
}

export function bannerForPath(pathname: string): { src: string; alt: string } | undefined {
  return BANNER_BY_PATH[norm(pathname)];
}

export function navForTopicPath(pathname: string): { prev?: NavLink; next?: NavLink } | undefined {
  return NAV_BY_PATH[norm(pathname)];
}

export function eierskapForPath(pathname: string): string | undefined {
  return EIERSKAP_BY_PATH[norm(pathname)];
}
