import { GEOGRAFI_BANNERE } from "./geografi-banner.ts";
export const NAV_HUB = [
  { to: "/", label: "Forside" },
  { to: "/geofag-1", label: "Geofag 1" },
  { to: "/geofag-2", label: "Geofag 2" },
  { to: "/geografi", label: "Geografi" },
  { to: "/naturfag", label: "Naturfag" },
  { to: "/poster", label: "Poster" },
] as const;

export const NAV_GF1 = [
  { to: "/", label: "Forside" },
  { to: "/geofag-1", label: "Oversikt" },
  { to: "/geofag-1/jordsystemene", label: "Sfærer" },
  { to: "/geofag-1/platetektonikk", label: "Plater" },
  { to: "/geofag-1/vulkaner", label: "Vulkaner" },
  { to: "/geofag-1/jordskjelv", label: "Jordskjelv" },
  { to: "/geofag-1/tsunami", label: "Tsunami" },
  { to: "/geofag-1/bergarter", label: "Berg" },
  { to: "/geofag-1/geologisk-tid", label: "Tid" },
  { to: "/geofag-1/norges-geologi", label: "Norge" },
  { to: "/geofag-1/landformer", label: "Landform" },
  { to: "/geofag-1/isbreer-og-landformer", label: "Isbre" },
  { to: "/geofag-1/vann-og-flom", label: "Vann" },
  { to: "/geofag-1/skred", label: "Skred" },
  { to: "/geofag-1/geologiske-ressurser", label: "Ressurs" },
  { to: "/geofag-1/feltarbeid", label: "Felt" },
  { to: "/poster", label: "Poster" },
] as const;

/**
 * Geofag 1-menyen er for lang til én rad ved siden av logoen på 1024 og 768 px.
 * Rad 1 er inngang, jordas indre og jordskjelv (begge sidene). Rad 2 er bergarter, Norge,
 * landskap og samfunn.
 * Rekkefølgen er den samme som NAV_GF1.
 */
export const NAV_GF1_ROWS = [NAV_GF1.slice(0, 8), NAV_GF1.slice(8)] as const;

export type NavItem = { readonly to: string; readonly label: string };
export type NavGroup = { readonly label: string | null; readonly items: readonly NavItem[] };

/**
 * Mobilmenyen (under md) deler samme lenker i grupper med overskrifter. Rekkefølgen og lenkenavnene er
 * de samme som i NAV_GF1. Overskriftene er bare struktur og er ikke lenker.
 */
export const NAV_GF1_GROUPS: readonly NavGroup[] = [
  { label: "Start", items: NAV_GF1.slice(0, 2) },
  { label: "Jordas indre", items: NAV_GF1.slice(2, 7) },
  { label: "Bergarter og Norge", items: NAV_GF1.slice(7, 10) },
  { label: "Landskap og samfunn", items: NAV_GF1.slice(10, 16) },
  { label: "Annet", items: NAV_GF1.slice(16) },
];

export const NAV_GF2 = [
  { to: "/", label: "Forside" },
  { to: "/geofag-2", label: "Oversikt" },
  { to: "/eksamen", label: "Eksamen" },
  { to: "/tema/hoytrykk-lavtrykk", label: "Trykk" },
  { to: "/tema/vindsystemet", label: "Vind" },
  { to: "/tema/coriolis", label: "Coriolis" },
  { to: "/tema/vaerkart", label: "Værkart" },
  { to: "/tema/lokale-vaersystemer", label: "Lokalt" },
  { to: "/tema/skyer-nedbor-klimasoner", label: "Skyer" },
  { to: "/tema/jetstrommer", label: "Jet" },
  { to: "/tema/havstrommer", label: "Hav" },
  { to: "/tema/klima", label: "Klima" },
  { to: "/tema/kryosfaeren", label: "Is" },
  { to: "/tema/paleoklima", label: "Paleo" },
  { to: "/tema/milankovitch", label: "Istider" },
  { to: "/tema/naturlige-klimapadriv", label: "Naturlig" },
  { to: "/tema/klimaendring-menneskeskapt", label: "Menneske" },
  { to: "/tema/numeriske-modeller", label: "Modeller" },
  { to: "/tema/klimaforskning", label: "Forskning" },
  { to: "/tema/vaerkatastrofer", label: "Farer" },
  { to: "/tema/klimatiltak", label: "Tiltak" },
  { to: "/tema/tilpasning", label: "Tilpasning" },
  { to: "/tema/energi-hav-luft", label: "Energi" },
  { to: "/tema/energi-regning", label: "Regning" },
  { to: "/tema/felt-hav-luft-is", label: "Felt" },
  { to: "/poster", label: "Poster" },
] as const;

/**
 * Geofag 2-menyen er for lang til én rad innenfor max-w-6xl.
 * Rad 1 er inngang, fysikk, vær og hav. Rad 2 er klima, modeller, samfunn og felt.
 * Rekkefølgen er den samme som NAV_GF2.
 */
export const NAV_GF2_ROWS = [NAV_GF2.slice(0, 11), NAV_GF2.slice(11)] as const;

/** Henter lenker fra NAV_GF2 i den rekkefølgen de står her. Kaster hvis en lenke ikke finnes. */
function gf2(...to: string[]): readonly NavItem[] {
  return to.map((t) => {
    const item = NAV_GF2.find((n) => n.to === t);
    if (!item) throw new Error(`NAV_GF2 mangler ${t}`);
    return item;
  });
}

/**
 * Mobilmenyens grupper for Geofag 2, etter de fem delene i fagboka.
 * Lenkenavnene er de samme som i NAV_GF2. Hver lenke står i nøyaktig én gruppe.
 * Overskriftene er bare struktur og er ikke lenker.
 */
export const NAV_GF2_GROUPS: readonly NavGroup[] = [
  { label: "Start", items: gf2("/", "/geofag-2", "/eksamen") },
  {
    label: "Del 1 · Fysikk og jordsystemet",
    items: gf2("/tema/hoytrykk-lavtrykk", "/tema/vindsystemet", "/tema/coriolis"),
  },
  {
    label: "Del 2 · Vær, atmosfære og hav",
    items: gf2(
      "/tema/vaerkart",
      "/tema/lokale-vaersystemer",
      "/tema/skyer-nedbor-klimasoner",
      "/tema/jetstrommer",
      "/tema/havstrommer",
    ),
  },
  {
    label: "Del 3 · Klima, is og fortidsklima",
    items: gf2(
      "/tema/klima",
      "/tema/kryosfaeren",
      "/tema/paleoklima",
      "/tema/milankovitch",
      "/tema/naturlige-klimapadriv",
      "/tema/klimaendring-menneskeskapt",
    ),
  },
  {
    label: "Del 4 · Modeller, naturfarer, tiltak og energi",
    items: gf2(
      "/tema/numeriske-modeller",
      "/tema/klimaforskning",
      "/tema/vaerkatastrofer",
      "/tema/klimatiltak",
      "/tema/tilpasning",
      "/tema/energi-hav-luft",
      "/tema/energi-regning",
    ),
  },
  { label: "Del 5 · Feltarbeid og eksamen", items: gf2("/tema/felt-hav-luft-is") },
  { label: "Annet", items: gf2("/poster") },
];

/** Mobilmenyens grupper for forsiden (hub-lenker, ingen overskrifter). */
export const NAV_HUB_GROUPS: readonly NavGroup[] = [{ label: null, items: NAV_HUB }];


/** Geografi (GEO01-02) — kapittelkort og meny. */
export const GEO_THEMES = [
  {
    slug: "geo-verktoy",
    pathSlug: "verktoy",
    to: "/geografi/verktoy",
    title: "Geografisk tenkning og verktøy",
    kicker: "Metoder",
    image: `${GEOGRAFI_BANNERE["verktoy"].base}.jpg`,
    alt: GEOGRAFI_BANNERE["verktoy"].alt,
    blurb: "Utforske og presentere geografiske forhold med kilder og kart, og forberede feltarbeid.",
    maal: ["KM487", "KM486"],
    status: "utkast" as const,
  },
  {
    slug: "geo-indre-krefter",
    pathSlug: "indre-krefter",
    to: "/geografi/indre-krefter",
    title: "Indre krefter: platetektonikk, jordskjelv og vulkaner",
    kicker: "Landskap",
    image: `${GEOGRAFI_BANNERE["indre-krefter"].base}.jpg`,
    alt: GEOGRAFI_BANNERE["indre-krefter"].alt,
    blurb: "Jordas oppbygning, platetektonikk, jordskjelv, vulkaner og berggrunn — egne Vg1-sider for Geografi.",
    maal: ["KM480", "KM483"],
    status: "utkast" as const,
  },
  {
    slug: "geo-landskap",
    pathSlug: "landskap",
    to: "/geografi/landskap",
    title: "Ytre krefter og landskapet i Norge",
    kicker: "Landskap",
    image: `${GEOGRAFI_BANNERE["landskap"].base}.jpg`,
    alt: GEOGRAFI_BANNERE["landskap"].alt,
    blurb: "Forvitring, is, elver og kyst former landskapet, og landformene påvirker bosetting og ressursbruk.",
    maal: ["KM480", "KM483"],
    status: "utkast" as const,
  },
  {
    slug: "geo-klima",
    pathSlug: "klima",
    to: "/geografi/klima",
    title: "Vær, klima og klimaendringer",
    kicker: "Klima",
    image: `${GEOGRAFI_BANNERE["klima"].base}.jpg`,
    alt: GEOGRAFI_BANNERE["klima"].alt,
    blurb: "Vær og klima, sirkulasjoner, drivhuseffekt og hva klimaendringer betyr lokalt og globalt.",
    maal: ["KM482", "KM483", "KM485"],
    status: "utkast" as const,
  },
  {
    slug: "geo-naturfare",
    pathSlug: "naturfare",
    to: "/geografi/naturfare",
    title: "Naturfare og katastrofer",
    kicker: "Fare",
    image: `${GEOGRAFI_BANNERE["naturfare"].base}.jpg`,
    alt: GEOGRAFI_BANNERE["naturfare"].alt,
    blurb: "Skille fare, risiko og sårbarhet, og utforske en aktuell natur- eller miljøkatastrofe.",
    maal: ["KM483", "KM482", "KM487"],
    status: "utkast" as const,
  },
  {
    slug: "geo-ressurser",
    pathSlug: "ressurser",
    to: "/geografi/ressurser",
    title: "Naturressurser og arealbruk",
    kicker: "Ressurser",
    image: `${GEOGRAFI_BANNERE["ressurser"].base}.jpg`,
    alt: GEOGRAFI_BANNERE["ressurser"].alt,
    blurb: "Ressurstyper, arealbruk og interessekonflikter i Norge, Sápmi og nordområdene.",
    maal: ["KM481", "KM480", "KM485"],
    status: "utkast" as const,
  },
  {
    slug: "geo-baerekraft",
    pathSlug: "baerekraft",
    to: "/geografi/baerekraft",
    title: "Bærekraftig utvikling",
    kicker: "Bærekraft",
    image: `${GEOGRAFI_BANNERE["baerekraft"].base}.jpg`,
    alt: GEOGRAFI_BANNERE["baerekraft"].alt,
    blurb: "Utvikling, bærekraftsmål, fotavtrykk og Norges ressursbruk i et globalt perspektiv.",
    maal: ["KM485", "KM484", "KM481"],
    status: "utkast" as const,
  },
  {
    slug: "geo-naering",
    pathSlug: "naering",
    to: "/geografi/naering",
    title: "Næringsliv og globalisering",
    kicker: "Samfunn",
    image: `${GEOGRAFI_BANNERE["naering"].base}.jpg`,
    alt: GEOGRAFI_BANNERE["naering"].alt,
    blurb: "Næringsstruktur, lokalisering, verdikjeder og hvordan forbruk påvirker produksjon andre steder.",
    maal: ["KM485", "KM481", "KM484"],
    status: "utkast" as const,
  },
  {
    slug: "geo-befolkning",
    pathSlug: "befolkning",
    to: "/geografi/befolkning",
    title: "Befolkning og levekår",
    kicker: "Samfunn",
    image: `${GEOGRAFI_BANNERE["befolkning"].base}.jpg`,
    alt: GEOGRAFI_BANNERE["befolkning"].alt,
    blurb: "Demografiske mål, befolkningspyramider, overgangsmodellen og ulike levekår i verden.",
    maal: ["KM484", "KM485"],
    status: "utkast" as const,
  },
  {
    slug: "geo-migrasjon",
    pathSlug: "migrasjon",
    to: "/geografi/migrasjon",
    title: "Migrasjon",
    kicker: "Samfunn",
    image: `${GEOGRAFI_BANNERE["migrasjon"].base}.jpg`,
    alt: GEOGRAFI_BANNERE["migrasjon"].alt,
    blurb: "Typer migrasjon, skyve- og trekkfaktorer, flytting i Norge og den globale flyktningsituasjonen.",
    maal: ["KM484", "KM481"],
    status: "utkast" as const,
  },
  {
    slug: "geo-feltarbeid",
    pathSlug: "feltarbeid",
    to: "/geografi/feltarbeid",
    title: "Feltarbeid",
    kicker: "Metoder",
    image: `${GEOGRAFI_BANNERE["feltarbeid"].base}.jpg`,
    alt: GEOGRAFI_BANNERE["feltarbeid"].alt,
    blurb: "Planlegge, gjennomføre og presentere et geografisk feltarbeid med trygghet og kildekritikk.",
    maal: ["KM486", "KM487"],
    status: "utkast" as const,
  },
] as const;

export const NAV_GEO = [
  { to: "/", label: "Forside" },
  { to: "/geografi", label: "Oversikt" },
  { to: "/geografi/verktoy", label: "Verktøy" },
  { to: "/geografi/indre-krefter", label: "Indre" },
  { to: "/geografi/landskap", label: "Landskap" },
  { to: "/geografi/klima", label: "Klima" },
  { to: "/geografi/naturfare", label: "Naturfare" },
  { to: "/geografi/ressurser", label: "Ressurser" },
  { to: "/geografi/baerekraft", label: "Bærekraft" },
  { to: "/geografi/naering", label: "Næring" },
  { to: "/geografi/befolkning", label: "Befolkning" },
  { to: "/geografi/migrasjon", label: "Migrasjon" },
  { to: "/geografi/feltarbeid", label: "Felt" },
  { to: "/naturfag", label: "Naturfag" },
  { to: "/geografi/begreper", label: "Begreper" },
  { to: "/poster", label: "Poster" },
] as const;

export const NAV_GEO_ROWS = [NAV_GEO.slice(0, 8), NAV_GEO.slice(8)] as const;

export const NAV_GEO_GROUPS: readonly NavGroup[] = [
  { label: "Start", items: NAV_GEO.slice(0, 2) },
  { label: "Kart og verktøy", items: NAV_GEO.slice(2, 3) },
  { label: "Natur og klima", items: NAV_GEO.slice(3, 7) },
  { label: "Ressurser og bærekraft", items: NAV_GEO.slice(7, 9) },
  { label: "Samfunn", items: NAV_GEO.slice(9, 12) },
  { label: "Feltarbeid", items: NAV_GEO.slice(12, 13) },
  { label: "Naturfag", items: NAV_GEO.slice(13, 14) },
  { label: "Annet", items: NAV_GEO.slice(14) },
];

/** Naturfag Vg1 (NAT01-05) — kapittelkort/CMS-poster. Metadata for sidene står i naturfag-kapitler.ts. */
export const NAT_THEMES = [
  {
    slug: "nat-bolger",
    pathSlug: "bolger",
    to: "/naturfag/bolger",
    title: "Bølger og trådløs kommunikasjon",
    kicker: "Bølger",
    image: "/images/naturfag/kap06-bolger-kort.svg",
    alt: "",
    blurb:
      "Svingninger og bølger, energi og intensitet, refleksjon, brytning og interferens, det elektromagnetiske spekteret og hvordan trådløs kommunikasjon virker.",
    maal: ["KM13883", "KM13890"],
    status: "utkast" as const,
  },
  {
    slug: "nat-radioaktivitet",
    pathSlug: "radioaktivitet",
    to: "/naturfag/radioaktivitet",
    title: "Radioaktivitet",
    kicker: "Stråling",
    image: "/images/naturfag/kap07-radioaktivitet-kort.svg",
    alt: "",
    blurb:
      "Isotoper, alfa-, beta- og gammastråling, halveringstid og C-14-datering, stråledoser og radon i Norge, og stråling i medisinen.",
    maal: ["KM13882"],
    status: "utkast" as const,
  },
] as const;

export const NAV_NAT = [
  { to: "/", label: "Forside" },
  { to: "/naturfag", label: "Oversikt" },
  { to: "/naturfag/bolger", label: "Bølger og trådløs kommunikasjon" },
  { to: "/naturfag/radioaktivitet", label: "Radioaktivitet" },
  { to: "/geografi", label: "Geografi" },
  { to: "/poster", label: "Poster" },
] as const;

export const NAV_NAT_ROWS = [NAV_NAT] as const;

export const NAV_NAT_GROUPS: readonly NavGroup[] = [
  { label: "Start", items: NAV_NAT.slice(0, 2) },
  { label: "Kapitler", items: NAV_NAT.slice(2, 4) },
  { label: "Annet", items: NAV_NAT.slice(4) },
];

export function navGroupsForPath(pathname: string): readonly NavGroup[] {
  if (pathname === "/") return NAV_HUB_GROUPS;
  if (pathname.startsWith("/geofag-1")) return NAV_GF1_GROUPS;
  if (pathname.startsWith("/geografi")) return NAV_GEO_GROUPS;
  if (pathname.startsWith("/naturfag")) return NAV_NAT_GROUPS;
  return NAV_GF2_GROUPS;
}

/** @deprecated use NAV_GF2 — kept so older imports still typecheck during the move */
export const NAV = NAV_GF2;

export function navForPath(pathname: string) {
  if (pathname === "/") return NAV_HUB;
  if (pathname.startsWith("/geofag-1")) return NAV_GF1;
  if (pathname.startsWith("/geografi")) return NAV_GEO;
  if (pathname.startsWith("/naturfag")) return NAV_NAT;
  return NAV_GF2;
}

export function brandForPath(pathname: string) {
  if (pathname.startsWith("/geofag-1")) {
    return { title: "Geofag 1", sub: "Jorda under oss" };
  }
  if (pathname.startsWith("/geografi")) {
    return { title: "Geografi", sub: "Sted, landskap og samfunn" };
  }
  if (pathname.startsWith("/naturfag")) {
    return { title: "Naturfag", sub: "Vg1 studieforberedende" };
  }
  if (
    pathname.startsWith("/geofag-2") ||
    pathname.startsWith("/tema") ||
    pathname.startsWith("/eksamen")
  ) {
    return { title: "Geofag 2", sub: "Hav, luft og klima" };
  }
  return { title: "Geofag", sub: "Naturfarer, vær og klima" };
}

/** Klimaoversikten som kapittel 9. Egen underside under klima, ikke et av de 22 temakortene i GF2_THEMES. */
export const GF2_KAP1 = {
  to: "/tema/klima/oversikt",
  title: "Klimasystemet",
  kicker: "Jordsystemet",
  bok: "Kap. 9 i boka",
  image: "/images/fig-klimasystem.jpg",
  alt: "Jorda fra verdensrommet med tynn atmosfære, hav og is",
  blurb:
    "Atmosfæren, havet, isen og landjorda virker sammen, drevet av solenergi. Her får du oversikten over jordsystemet og strålingsbalansen.",
  status: "klar" as const,
} as const;

export const GF2_THEMES = [
  {
    to: "/tema/hoytrykk-lavtrykk",
    title: "Høytrykk og lavtrykk",
    kicker: "Atmosfæren",
    bok: "Kap. 2 i boka",
    image: "/images/banner-trykk.jpg",
    alt: "Kyst i to slags vær: storm til venstre, klar himmel til høyre",
    blurb:
      "Luft har vekt. Der den stiger, blir det lavtrykk og ofte skyer. Der den synker, blir det høytrykk og ofte klarvær. Start her.",
    status: "klar" as const,
  },
  {
    to: "/tema/vindsystemet",
    title: "Det globale vindsystemet",
    kicker: "Atmosfæren",
    bok: "Kap. 3 i boka",
    image: "/images/tema-vind.jpg",
    alt: "Skybånd og værsystemer over Nord-Atlanteren sett fra satellitt",
    blurb:
      "Hadley, Ferrel og polarcellen. Ørken der luft synker, regnskog der den stiger, vestavind over Norge.",
    status: "klar" as const,
  },
  {
    to: "/tema/coriolis",
    title: "Corioliseffekten",
    kicker: "Jordrotasjon",
    bok: "Kap. 4 i boka",
    image: "/images/banner-coriolis.jpg",
    alt: "Jorda med spiralformede syklonskyer",
    blurb:
      "Trykk setter lufta i gang. Rotasjonen dreier den. Derfor spinner lavtrykk, og vasken er et dårlig bevis.",
    status: "klar" as const,
  },
  {
    to: "/tema/vaerkart",
    title: "Værkart og værutvikling",
    kicker: "Atmosfæren",
    bok: "Kap. 5 i boka",
    image: "/images/fig-lavtrykk-hav.jpg",
    alt: "Lavtrykk over hav med spiralformede skyer — utgangspunktet for et synoptisk kart",
    blurb:
      "Synoptiske bakkekart, WMO-stasjonsmodeller, 500 hPa styrestrøm, radar og satellitt. Slik tolker og forutsier du været trinn for trinn.",
    status: "klar" as const,
  },
  {
    to: "/tema/lokale-vaersystemer",
    title: "Lokale og regionale værsystemer",
    kicker: "Atmosfæren",
    bok: "Kap. 6 i boka",
    image: "/images/fig-polarfront.jpg",
    alt: "Polarfronten som bølge mellom kald og varm luft, med lavtrykk i bølgen",
    blurb:
      "Sjøbris, dalvind, føn og polarfrontsykloner. Værsystemer på lokal, regional og synoptisk skala.",
    status: "klar" as const,
  },
  {
    to: "/tema/skyer-nedbor-klimasoner",
    title: "Skyer, nedbør og klimasoner",
    kicker: "Atmosfæren",
    bok: "Kap. 5–6 i boka",
    image: "/images/fig-stigende.jpg",
    alt: "Mørke, høye skyer med nedbør under",
    blurb:
      "Fra vanndamp til sky og nedbør. Skytyper, kyst og innland, høyde, urbane varmeøyer og Köppens klimasoner.",
    status: "klar" as const,
  },
  {
    to: "/tema/jetstrommer",
    title: "Jetstrømmer og atmosfæriske elver",
    kicker: "Atmosfæren",
    bok: "Kap. 7 i boka",
    image: "/images/fig-jet.jpg",
    alt: "Tynn, rask skyelv høyt over havet mot jordas krumning",
    blurb:
      "Jetstrømmer i om lag 9–12 km høyde styrer stormbanen. Atmosfæriske elver kan gi kraftig nedbør når fuktig luft treffer norske fjell.",
    status: "klar" as const,
  },
  {
    to: "/tema/havstrommer",
    title: "Havstrømmer",
    kicker: "Havet",
    bok: "Kap. 8 i boka",
    image: "/images/tema-strommer.jpg",
    alt: "Nord-Atlanteren med fargekontrast som minner om en vestlig randstrøm",
    blurb:
      "Vind, trykkforskjeller og tetthetsforskjeller driver havstrømmene. Den norske atlanterhavsstrømmen og vinden gir Norge et mildt klima.",
    status: "klar" as const,
  },
  {
    to: "/tema/klima",
    title: "Klima",
    kicker: "Jordsystemet",
    bok: "Inngang til kap. 9–11 i boka",
    image: "/images/banner-klima.jpg",
    alt: "Grønlands innlandsis mot mørkt polarhav",
    blurb:
      "Kart over klimasystemet, med undersider for oversikt, ENSO, NAO, IOD og AMOC. Stråling og tilbakekobling står i oversikten.",
    status: "klar" as const,
  },
  {
    to: "/tema/kryosfaeren",
    title: "Kryosfæren",
    kicker: "Is og snø",
    bok: "Kap. 12 i boka",
    image: "/images/fig-albedo.jpg",
    alt: "Is og snø mot mørkt hav — albedoen som styrer massebalansen i år",
    blurb:
      "Breer, permafrost, havis og snø, og snøskredvarselet. Istidene står i paleoklima og istider.",
    status: "klar" as const,
  },
  {
    to: "/tema/paleoklima",
    title: "Paleoklima",
    kicker: "Arkiv",
    bok: "Kap. 13 i boka",
    image: "/images/fig-paleo.jpg",
    alt: "Lagdelt blå breis med bølgende bånd av gammel is",
    blurb:
      "Slik leser vi fortiden: iskjerner, oksygenisotoper, havbunn, pollen og årringer. Jordbanen står i neste kapittel.",
    status: "klar" as const,
  },
  {
    to: "/tema/milankovitch",
    title: "Istider",
    kicker: "Istider",
    bok: "Kap. 13 i boka",
    image: "/images/tema-milankovitch.jpg",
    alt: "Innlandsis som kalver i mørkt polarhav, med isfjell og isdekt kyst i bakgrunnen",
    blurb:
      "Jordbanen endrer hvor mye sol som treffer ulike breddegrader. De tre svingningene forklarer ikke oppvarmingen vi ser nå.",
    status: "klar" as const,
  },
  {
    to: "/tema/naturlige-klimapadriv",
    title: "Naturlige klimapådriv",
    kicker: "Klima over tid",
    bok: "Kap. 9 og 13 i boka",
    image: "/images/banner-naturlige-padriv.jpg",
    alt: "Lav sol over horisonten, et vulkanutbrudd med askesky og en brefront mot mørkt hav med isflak",
    blurb:
      "Sola, vulkanene, platetektonikken, livet og indre variabilitet. Hva som virker på hvilken tidsskala, og hvor mye de betyr for oppvarmingen siden 1850.",
    status: "klar" as const,
  },
  {
    to: "/tema/klimaendring-menneskeskapt",
    title: "Klimaendring og mennesket",
    kicker: "Menneskeskapt klimapåvirkning",
    bok: "Kap. 9 i boka",
    image: "/images/fig-drivhus.jpg",
    alt: "Jordas kant sett fra bane, med lys fra byer på nattsiden",
    blurb:
      "Karbonkretsløpet, drivhusgasser og GWP, utslipp, karbonbudsjett, SSP-scenarier, Parisavtalen og norske utslipp.",
    status: "klar" as const,
  },
  {
    to: "/tema/numeriske-modeller",
    title: "Numeriske modeller",
    kicker: "Modeller",
    bok: "Kap. 14 i boka",
    image: "/images/fig-klimasystem.jpg",
    alt: "Jorda fra verdensrommet med tynn atmosfære, hav og is — det modellene beskriver",
    blurb:
      "Rutenett, parameterisering, dataassimilering og ensembler, og de norske modellene MEPS, AROME-Arctic, Norkyst og NorESM.",
    status: "klar" as const,
  },
  {
    to: "/tema/klimaforskning",
    title: "Hvordan vet vi det? Klimaforskning",
    kicker: "Observasjoner og IPCC",
    bok: "Kap. 9 og 14 i boka",
    image: "/images/banner-klima.jpg",
    alt: "Iskant ved en stor isbre mot åpent polarhav",
    blurb:
      "IPCC og usikkerhetsspråk, målinger fra stasjoner, Argo, satellitter og droner, proxyer og fingeravtrykk.",
    status: "klar" as const,
  },
  {
    to: "/tema/vaerkatastrofer",
    title: "Værkatastrofer",
    kicker: "Naturfarer",
    bok: "Kap. 15 i boka",
    image: "/images/tema-katastrofer.jpg",
    alt: "En atlantisk orkan sett fra verdensrommet, med tydelig øye",
    blurb:
      "Orkan som vindstyrke er sterkere enn 32,6 m/s. En tropisk orkan er et lavtrykk med middelvind på minst 119 km/t.",
    status: "klar" as const,
  },
  {
    to: "/tema/klimatiltak",
    title: "Klimatiltak",
    kicker: "Redusere utslipp",
    bok: "Kap. 16 i boka",
    image: "/images/banner-vind.jpg",
    alt: "Jordas atmosfære med skyer og den tynne blå kanten mot rommet",
    blurb:
      "Hva som må kuttes, tiltak i energi, arealbruk og etterspørsel, virkemidler, rettferdighet, CCS og CDR.",
    status: "klar" as const,
  },
  {
    to: "/tema/tilpasning",
    title: "Konsekvenser og tilpasning",
    kicker: "Samfunn",
    bok: "Kap. 16 i boka",
    image: "/images/fig-stormflo.jpg",
    alt: "Stormflo mot kai og bebyggelse — der fysikk blir skade",
    blurb:
      "Klimatilpasning er å forstå konsekvensene og sette inn tiltak som reduserer skade. Å redusere og å tilpasse seg er to ulike svar.",
    status: "klar" as const,
  },
  {
    to: "/tema/energi-hav-luft",
    title: "Energi fra hav og atmosfære",
    kicker: "Ressurser",
    bok: "Kap. 17 i boka",
    image: "/images/fig-passat.jpg",
    alt: "Passatskyer over hav — vinden som energikilde, før den blir kilowatt",
    blurb:
      "Vindkraft gjør vind om til elektrisk energi. Havvind kan stå på sokkelen eller flyte. Tidevann kommer av månen og sola.",
    status: "klar" as const,
  },
  {
    to: "/tema/energi-regning",
    title: "Å regne med energi",
    kicker: "Regneverktøy",
    bok: "Kap. 17 i boka",
    image: "/images/fig-innstraling.jpg",
    alt: "Jorda sett fra verdensrommet med sollys inn fra siden — energien alle ressursene bygger på",
    blurb:
      "Regneverktøy og regneeksempler til energi. Fra joule til terawattime, fra effekt til årsproduksjon. Regn brukstid og kapasitetsfaktor for Fosen Vind og Furuseth, og se hvordan kraftmarkedet og prisområdene virker.",
    status: "klar" as const,
  },
  {
    to: "/tema/felt-hav-luft-is",
    title: "Feltarbeid i hav, luft og is",
    kicker: "Metode",
    bok: "Kap. 18 i boka",
    image: "/images/fig-hoytrykk-fjell.jpg",
    alt: "Norsk fjell under klarvær — felt i luft og is, ikke bergartssnitt",
    blurb:
      "Planlegge, samle inn, bearbeide, tolke og presentere data fra hav, luft eller is. Varselet er et hjelpemiddel.",
    status: "klar" as const,
  },
] as const;

export const GF2_DELER = [
  {
    id: "del-1",
    tittel: "Del 1 · Fysikk og jordsystemet",
    ingress: "Trykk, vind og jordrotasjon.",
    temaer: ["/tema/hoytrykk-lavtrykk", "/tema/vindsystemet", "/tema/coriolis"],
  },
  {
    id: "del-2",
    tittel: "Del 2 · Vær, atmosfære og hav",
    ingress: "Værkart, lokale værsystemer, skyer, jetstrømmer og havstrømmer.",
    temaer: [
      "/tema/vaerkart",
      "/tema/lokale-vaersystemer",
      "/tema/skyer-nedbor-klimasoner",
      "/tema/jetstrommer",
      "/tema/havstrommer",
    ],
  },
  {
    id: "del-3",
    tittel: "Del 3 · Klima, is og fortidsklima",
    ingress: "Klimasystemet, kryosfæren, fortidsklima og menneskeskapt klimaendring.",
    temaer: [
      "/tema/klima/oversikt",
      "/tema/klima",
      "/tema/kryosfaeren",
      "/tema/paleoklima",
      "/tema/milankovitch",
      "/tema/naturlige-klimapadriv",
      "/tema/klimaendring-menneskeskapt",
    ],
  },
  {
    id: "del-4",
    tittel: "Del 4 · Modeller, naturfarer, tiltak og energi",
    ingress: "Modeller, forskning, værkatastrofer, tiltak, tilpasning og energi.",
    temaer: [
      "/tema/numeriske-modeller",
      "/tema/klimaforskning",
      "/tema/vaerkatastrofer",
      "/tema/klimatiltak",
      "/tema/tilpasning",
      "/tema/energi-hav-luft",
      "/tema/energi-regning",
    ],
  },
  {
    id: "del-5",
    tittel: "Del 5 · Feltarbeid og eksamen",
    ingress: "Feltarbeid i hav, luft og is, og veien videre til eksamen.",
    temaer: ["/tema/felt-hav-luft-is"],
  },
] as const;

export function gf2Tema(to: string) {
  if (to === GF2_KAP1.to) return GF2_KAP1;
  const tema = GF2_THEMES.find((t) => t.to === to);
  if (!tema) throw new Error(`GF2_THEMES mangler ${to}`);
  return tema;
}

export const THEMES = GF2_THEMES;

export const GF1_THEMES = [
  {
    slug: "jordsystemene",
    to: "/geofag-1/jordsystemene",
    title: "Jordsystemene",
    kicker: "Geosfære og hydrosfære",
    image: "/images/gf1-jordsystemene.jpg",
    alt: "Jordskorpe og mantel mot et elvelandskap på overflaten",
    blurb:
      "Geosfære, hydrosfære, atmosfære, kryosfære og biosfære henger sammen. Her: vekselvirkningene som former land og ferskvann.",
    status: "klar" as const,
    maal: "Gjøre rede for vekselvirkninger mellom de ulike jordsystemene og hvordan disse kan påvirke geosfæren og hydrosfæren.",
  },
  {
    slug: "platetektonikk",
    to: "/geofag-1/platetektonikk",
    title: "Platetektonikk",
    kicker: "Jordas indre",
    image: "/images/gf1-platetektonikk.jpg",
    alt: "Midthavsrygg og plategrense sett fra høyde",
    blurb:
      "Bevegelser i mantelen driver platene. Konsekvensene skriver seg i jordskorpa: spredning, kollisjon, forkastning.",
    status: "klar" as const,
    maal: "Gjøre rede for bevegelser i jordas indre og hvilke konsekvenser de har for jordskorpa og jordoverflaten.",
  },
  {
    slug: "vulkaner",
    to: "/geofag-1/vulkaner",
    title: "Vulkaner",
    kicker: "Naturfarer i geosfæren",
    image: "/images/gf1-vulkan-jordskjelv.jpg",
    alt: "Snødekt stratovulkan med aske og gassutblåsning",
    blurb:
      "Noen vulkaner har rolige lavastrømmer, andre har eksplosive utbrudd. Forskjellen henger sammen med silikat (SiO₂), viskositet og gass. Magmatyper, tre hovedtyper vulkaner og kalderaer, utbruddstyper, farer, overvåking, forebygging og Beerenberg.",
    status: "klar" as const,
    maal: "Gjøre rede for ulike naturfarer knyttet til geosfæren og hydrosfæren, og vurdere hvordan mennesker kan forebygge og tilpasse seg disse farene.",
  },
  {
    slug: "jordskjelv",
    to: "/geofag-1/jordskjelv",
    title: "Jordskjelv og jordas indre",
    kicker: "Jordas indre",
    image: "/images/geo-jordskjelv-bolger-3d.jpg",
    alt: "3D-snitt av forkastningsbrudd, seismiske bølger og overflateskader",
    blurb:
      "Plutselig brudd, bølger, magnitude og intensitet, jordas indre, norske skjelv, skader, varsling og risiko.",
    status: "klar" as const,
    maal: "Gjøre rede for bevegelser i jordas indre og for jordskjelv som naturfare, inkludert skader, varsling og risikovurdering.",
  },
  {
    slug: "jordskjelv-naturfare",
    to: "/geofag-1/tsunami",
    title: "Tsunami",
    kicker: "Naturfarer i hav og fjord",
    image: "/images/fig-fjellskred-fjord.jpg",
    alt: "Bratt fjellside med skredarr ned mot en fjord, med hus langs strandlinjen",
    blurb:
      "Hvordan en tsunami blir til, fra dypt hav til kyst, norske skredbølger, varsling og risiko før en hendelse.",
    status: "klar" as const,
    maal: "Gjøre rede for tsunami som naturfare knyttet til geosfæren og hydrosfæren, og vurdere risiko i et bestemt område ved hjelp av modellering.",
  },
  {
    slug: "bergarter",
    to: "/geofag-1/bergarter",
    title: "Bergarter og det geologiske kretsløpet",
    kicker: "Geosfærens byggesteiner",
    image: "/images/geo-geologisk-kretslop-3d.jpg",
    alt: "3D-blokkdiagram av det geologiske kretsløpet med magmakammer, sedimentasjonsbasseng og regional metamorfose",
    blurb:
      "Mineraler og mineralgrupper, de tre bergartsgruppene, forvitring og bergartssyklusen som modell. Norske eksempler er gabbro, larvikitt, rombeporfyr, fyllitt og gneis.",
    status: "klar" as const,
    maal: "Utforske ulike mineralgrupper, bergartsgrupper og sedimenter, og tolke hvor de passer inn i bergartssyklusen.",
  },
  {
    slug: "geologisk-tid",
    to: "/geofag-1/geologisk-tid",
    title: "Geologisk tid og datering",
    kicker: "Jordas historie i tall",
    image: "/images/fig-iskjerne.jpg",
    alt: "Årslag i en iskjerne. Lag på lag viser tid.",
    blurb:
      "Geologisk tidsskala, relativ alder med overlagring, gjennomskjæring og ledefossiler, radiometrisk datering og halveringstid, og kvartære metoder som varv, vulkansk aske og ¹⁰Be.",
    status: "klar" as const,
    maal: "Gjøre rede for ulike metoder som brukes for å datere bergarter, og bruke metoder for å identifisere relativ alder.",
  },
  {
    slug: "norges-geologi",
    to: "/geofag-1/norges-geologi",
    title: "Norges geologiske historie",
    kicker: "Landet blir til",
    image: "/images/geo-ofiolitt-leka.jpg",
    alt: "Leka ofiolittkompleks med karakteristisk gulbrun dunitt og peridotitt fra jordens mantel",
    blurb:
      "Fra grunnfjellet og ofiolitten på Leka til den kaledonske fjellkjeden, Oslo-riften, åpningen av Norskehavet, landhevingen etter istiden og hvordan du kan utforske geologien der du bor.",
    status: "klar" as const,
    maal: "Gjøre rede for bevegelser i jordas indre og hvilke konsekvenser de har for jordskorpa og jordoverflaten. Utforske berggrunn, løsmasser og jordarter lokalt, og tolke observasjonene for å beskrive områdets geologiske historie og betydning for lokale ressurser.",
  },
  {
    slug: "landformer",
    to: "/geofag-1/landformer",
    title: "Landformer og geomorfologiske prosesser",
    kicker: "Erosjon, forvitring og landskap",
    image: "/images/fig-vestlandet.jpg",
    alt: "Vestlandsk fjordlandskap med dyp U-dal og bratte fjellsider",
    blurb:
      "Forvitring, erosjon og avsetning, Hjulströms diagram, elvas landformer, gamle vidder og unge fjorder, og hvordan mennesker endrer landformene.",
    status: "klar" as const,
    maal: "Sammenligne ulike landformer og gjøre rede for hvordan de dannes og endres under påvirkning av jordsystemene og menneskelig aktivitet.",
  },
  {
    slug: "isbreer-og-landformer",
    to: "/geofag-1/isbreer-og-landformer",
    title: "Isbreer og landformer",
    kicker: "Isen som agent",
    image: "/images/isbre-nigardsbreen.jpg",
    alt: "Nigardsbreen med isfront og løsmasser foran breen",
    blurb:
      "Det er isen som har formet mest av landskapet vi ser i Norge i dag. Her lærer du hvordan en isbre beveger seg, eroderer og avsetter, og hvordan du kjenner igjen sporene.",
    status: "klar" as const,
    maal: "Sammenligne ulike landformer og gjøre rede for hvordan de dannes og endres under påvirkning av jordsystemene og menneskelig aktivitet.",
  },
  {
    slug: "vann-og-flom",
    to: "/geofag-1/vann-og-flom",
    title: "Vann og flom",
    kicker: "Hydrosfæren på land",
    image: "/images/gf1-flom-skred.jpg",
    alt: "Flomelv ved et fjellskred i norsk landskap",
    blurb:
      "Kretsløp, akvifer og grunnvann, hydrogram og flom, Hans 2023, mennesket og vannet, og bærekraftig bruk av ferskvann.",
    status: "klar" as const,
    maal: "Gjøre rede for det hydrologiske kretsløpet med vekt på ferskvann og utforske og presentere hvordan det påvirkes av menneskelig aktivitet.",
  },
  {
    slug: "skred",
    to: "/geofag-1/skred",
    title: "Skred",
    kicker: "Naturfarer i geosfæren",
    image: "/images/fig-ravine.jpg",
    alt: "Ravine og skredløp i løsmasse",
    blurb:
      "Fjellskred, jordskred og kvikkleire. Åknes, Mannen og Gjerdrum. Kart og varsling.",
    status: "klar" as const,
    maal: "Gjøre rede for ulike naturfarer knyttet til geosfæren og hydrosfæren, og vurdere hvordan mennesker kan forebygge og tilpasse seg disse farene.",
  },
  {
    slug: "geologiske-ressurser",
    to: "/geofag-1/geologiske-ressurser",
    title: "Geologiske ressurser",
    kicker: "Mennesket i jordsystemene",
    image: "/images/gf1-ressurser.jpg",
    alt: "Dagbrudd i fjellandskap i kveldslys",
    blurb:
      "Malm, naturstein, pukk, industrimineraler og petroleum: hvordan de dannes, hvordan vi finner dem, hva som utvinnes i Norge og i verden, og konsekvensene i et bærekraftsperspektiv.",
    status: "klar" as const,
    maal: "Gjøre rede for danning, kartlegging og utvinning av geologiske ressurser nasjonalt og globalt og drøfte konsekvenser av å utvinne og utnytte disse i et bærekraftsperspektiv.",
  },
  {
    slug: "feltarbeid",
    to: "/geofag-1/feltarbeid",
    title: "Feltarbeid",
    kicker: "Data i felt",
    image: "/images/fig-forvitring.jpg",
    alt: "Blotning i fjell. Felt i geosfæren.",
    blurb:
      "Planlegging og HMS, metoder i felt, georeferering og feltbok, og bearbeiding, tolkning og presentasjon av data fra geosfæren og hydrosfæren.",
    status: "klar" as const,
    maal: "Gjennomføre geofaglig feltarbeid knyttet til geosfæren eller hydrosfæren, bearbeide og tolke de innsamlede dataene og presentere resultatene.",
  },
] as const;

export const KLIMA_SUBTHEMES = [
  {
    to: "/tema/klima/oversikt",
    title: "Klimasystemet (oversikt)",
    kicker: "Jordsystemet og Drivhuseffekt",
    image: "/images/fig-klimasystem.jpg",
    alt: "Jorda fra verdensrommet med tynn atmosfære, hav og is",
    blurb:
      "Vær er dager, klima er tiår. De fem delene av klimasystemet, strålingsbalanse, drivhuseffekt, pådriv og tilbakekoblinger.",
    status: "klar" as const,
  },
  {
    to: "/tema/klima/enso",
    title: "ENSO",
    subtitle: "El Niño–Sørlige oscillasjon",
    kicker: "Tropisk Stillehav",
    image: "/images/fig-enso.jpg",
    alt: "Det tropiske Stillehavet med passatvinder og varmt vann",
    blurb:
      "Walker-sirkulasjonen, El Niño og La Niña. Hvordan svekkede passatvinder forskyver regnmønstre og påvirker været globalt.",
    status: "klar" as const,
  },
  {
    to: "/tema/klima/nao",
    title: "NAO",
    subtitle: "Den nordatlantiske oscillasjon",
    kicker: "Nord-Atlanteren",
    image: "/images/fig-nao.jpg",
    alt: "Trykksystemer og stormbaner over Nord-Atlanteren inn mot Norge",
    blurb:
      "Trykkgradienten mellom Asorene og Island. Positiv fase gir milde og våte vintre i Norge, mens negativ fase gir kalde blokkeringer.",
    status: "klar" as const,
  },
  {
    to: "/tema/klima/iod",
    title: "IOD",
    subtitle: "Den indiske hav-dipolen",
    kicker: "Det indiske hav",
    image: "/images/banner-hav.jpg",
    alt: "Havoverflate sett ovenfra",
    blurb:
      "Temperaturgradienten i Det indiske hav. Positiv og negativ fase, samspill med monsunen og ekstreme tørke- og flomperioder.",
    status: "klar" as const,
  },
  {
    to: "/tema/klima/amoc",
    title: "AMOC",
    subtitle: "Den atlantiske omveltningssirkulasjonen",
    kicker: "Termohalin sirkulasjon",
    image: "/images/fig-amoc.jpg",
    alt: "Nord-Atlanteren med varm overflatestrøm nordover og kald dypstrøm sørover",
    blurb:
      "Havets store transportbånd: veien rundt jorda, hvorfor ferskvann kan bremse det, og hva IPCC sier om svekkelse.",
    status: "klar" as const,
  },
] as const;

/** Interaktive klimamodeller. Ingen CMS-post (står derfor ikke i KLIMA_SUBTHEMES). */
export const KLIMA_MODELS = [
  {
    to: "/tema/jetstrommer",
    title: "Jetstrømmer og atmosfæriske elver",
    subtitle: "Interaktiv undervisningsmodell",
    kicker: "Interaktiv modell",
    image: "/images/jetstrommer-modell.jpg",
    alt: "Verdenskart med jetstrømmer og atmosfæriske elver",
    blurb:
      "Polarjet og subtropisk jet, Rossby-bølger og atmosfæriske elver. Modellen ligger i jetstrømmer-kapitlet. Skru på ENSO og IOD og se hvordan jetstrøm og nedbør endres.",
    status: "klar" as const,
  },
] as const;

export function gf1Theme(slug: string) {
  if (slug === "bergarter-og-landformer") return GF1_THEMES.find((t) => t.slug === "bergarter");
  if (slug === "vulkaner-og-jordskjelv") return GF1_THEMES.find((t) => t.slug === "vulkaner");
  return GF1_THEMES.find((t) => t.slug === slug);
}

/** All canonical theme paths (G1 + G2), for sitemap/SEO use. Excludes `$slug` and redirect routes. */
export function allThemePaths(): string[] {
  return [
    ...GF1_THEMES.map((t) => t.to),
    ...GF2_THEMES.map((t) => t.to),
    ...KLIMA_SUBTHEMES.map((t) => t.to),
    ...GEO_THEMES.map((t) => t.to),
    ...NAT_THEMES.map((t) => t.to),
    "/geografi",
    "/naturfag",
    "/tema/kryosfare",
    "/tema/klima/jetstrommer-atmosfaeriske-elver",
  ];
}

export function geoTheme(pathSlug: string) {
  return GEO_THEMES.find((t) => t.pathSlug === pathSlug);
}
