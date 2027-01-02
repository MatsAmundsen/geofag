/**
 * Forenklede beregninger til figur 1.6 i Geofag 1, «Jordsystemene».
 *
 * Karbonsløyfen: ett felles karbonlager for luft og hav. Vulkaner tilfører CO₂, og forvitring av
 * silikatberg fjerner CO₂. Forvitringen øker med CO₂ (gjennom temperatur og nedbør). Responstiden er
 * ca. 250 000 år (Kump mfl., 2000; NASA, 2011). Uten tilbakekobling reagerer ikke forvitringen på klimaet.
 *
 * Vulkanutbrudd: kjølingen vokser langsommere enn SO₂-mengden (Pinto mfl., 1989). Kurven er tilpasset
 * ca. 0,5 °C for Pinatubo (20 Mt) og ligger i øvre del av 0,4–0,8 °C for Tambora (Raible mfl., 2016).
 */

export const CO2_START = 280; // ppm
export const FLUKS_START = 0.28; // gigatonn CO₂ per år
export const HORISONT = 1_000_000; // år
export const TIDSSTEG = 10_000; // år
const FOLSOMHET = 0.5;
const LAGER = 125_000; // år. LAGER / FOLSOMHET = responstid på 250 000 år
export const PULS = 2; // et plutselig utslipp dobler CO₂

export type KarbonInnstilling = {
  /** CO₂ fra vulkaner, relativt til start. */
  vulkan: number;
  /** Mengden ferskt berg som er blottlagt, relativt til start. */
  berg: number;
  /** Plutselig ekstra CO₂ ved år 0. */
  puls: boolean;
};

export type KarbonPunkt = {
  aar: number;
  co2: number;
  uten: number;
  temp: number;
  utslipp: number;
  opptak: number;
};

export const temperatur = (co2: number) => 3 * Math.log2(co2 / CO2_START);

export const likevekt = ({ vulkan, berg }: KarbonInnstilling) =>
  CO2_START * Math.pow(vulkan / berg, 1 / FOLSOMHET);

export function karbonForlop(innst: KarbonInnstilling): KarbonPunkt[] {
  const { vulkan, berg, puls } = innst;
  let x = puls ? PULS : 1;
  let u = x;
  const forvitring = (v: number) => berg * Math.pow(v, FOLSOMHET);
  const ut: KarbonPunkt[] = [];
  const del = 10;
  const dt = TIDSSTEG / del;
  for (let aar = 0; aar <= HORISONT; aar += TIDSSTEG) {
    const co2 = CO2_START * x;
    ut.push({
      aar,
      co2,
      uten: CO2_START * u,
      temp: temperatur(co2),
      utslipp: FLUKS_START * vulkan,
      opptak: FLUKS_START * forvitring(x),
    });
    for (let i = 0; i < del; i++) {
      x += ((vulkan - forvitring(x)) / LAGER) * dt;
      u = Math.max(0.05, u + ((vulkan - berg) / LAGER) * dt);
    }
  }
  return ut;
}

export const TROPOPAUSE = { tropene: 16, nord: 10 } as const;
export type Breddegrad = keyof typeof TROPOPAUSE;

/** Andel av SO₂ som havner i stratosfæren. Overgangen skjer gradvis rundt tropopausen. */
export function stratosfaereAndel(hoyde: number, sted: Breddegrad) {
  return Math.min(1, Math.max(0, (hoyde - (TROPOPAUSE[sted] - 1)) / 4));
}

export function vulkanUtbrudd(so2: number, hoyde: number, sted: Breddegrad) {
  const andel = stratosfaereAndel(hoyde, sted);
  const full = (m: number) => 0.5 * Math.pow(m / 20, 0.45);
  // I troposfæren vaskes svovelet raskt ut, så virkningen er en tidel.
  const kjoling = full(so2) * (0.1 + 0.9 * andel);
  const co2 = (0.05 / 20) * so2; // gigatonn, skalert fra Pinatubo (0,05 Gt, USGS)
  return {
    andel,
    kjoling: -kjoling,
    varighet: andel >= 0.5 ? "1–3 år" : andel > 0 ? "noen måneder" : "dager til uker",
    co2,
    oppvarming: co2Oppvarming(co2),
  };
}

/** Ca. 0,1 °C per 180 gigatonn CO₂ (Friedlingstein mfl., 2026). */
export const co2Oppvarming = (gt: number) => (gt / 180) * 0.1;

export const VULKAN_CO2_PER_AAR = 0.26; // gigatonn, høyeste foretrukne anslag hos USGS
export const FOSSIL_CO2_PER_AAR = 37.8;
