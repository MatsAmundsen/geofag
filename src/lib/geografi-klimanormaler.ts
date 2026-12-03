/** MET station normals, checked against the original files on 2026-11-06.
 * TAM: monthly mean temperature, degrees Celsius. RR: monthly precipitation, mm.
 * Values are published calculated normals, not individual raw observations.
 * Data from Meteorologisk institutt, CC BY 4.0; unstarred station 18700.
 */
export const KLIMANORMAL_STASJON = {
  id: 18700,
  navn: "Oslo – Blindern",
  hoydeMeter: 94,
  periode: "1991–2020",
  temperaturKode: "TAM",
  nedborKode: "RR",
  arsnormalTemperatur: 7.0,
  arsnormalNedbor: 837,
  temperaturKilde: "https://www.met.no/kss/_/attachment/download/a2d191d6-b9ef-4d78-ac26-9eee4ce28743:969dfb48bad54d95b9dca7685778f05448f42892/StNormaler_mnd_middeltemp_1991-2020.txt",
  nedborKilde: "https://www.met.no/kss/_/attachment/download/bb6a7fc4-429b-48a7-9788-9c5651774ba4:2a626567cdf7a7822a683029f30d0f8bf21efc18/StNormaler_mnd_nedbor_1991-2020_rettet.txt",
  lisens: "https://creativecommons.org/licenses/by/4.0/",
  temperaturSha256: "97a951db97cd6762b28b8fec842a60830182da76a21952b47c82015b022904d0",
  nedborSha256: "d41446f775429ccb6c12eb962a6bf0367beb32f2305adb19beada4bb23260e78",
} as const;

/** January–December, preserving the precision in each MET source file. */
export const OSLO_BLINDERN_NORMALER = [
  ["Jan", -2.3, 58],
  ["Feb", -2.0, 46],
  ["Mar", 1.3, 41],
  ["Apr", 6.2, 48],
  ["Mai", 11.4, 60],
  ["Jun", 15.3, 80],
  ["Jul", 17.7, 87],
  ["Aug", 16.5, 103],
  ["Sep", 12.2, 82],
  ["Okt", 6.6, 93],
  ["Nov", 2.2, 85],
  ["Des", -1.4, 54],
] as const;

/** Two more unstarred stations from the same MET files (same checksums), read on 2026-12-03.
 * Bergen – Florida (50540, 12 moh., Vestland) and Nesbyen – Todokk (24890, 166 moh., Viken in the file).
 */
export const KYST_INNLAND_STASJONER = [
  { id: 50540, navn: "Bergen – Florida", hoydeMeter: 12, rolle: "kyst", arsnormalTemperatur: 8.4, arsnormalNedbor: 2496 },
  { id: 18700, navn: "Oslo – Blindern", hoydeMeter: 94, rolle: "by i innlandet", arsnormalTemperatur: 7.0, arsnormalNedbor: 837 },
  { id: 24890, navn: "Nesbyen – Todokk", hoydeMeter: 166, rolle: "innland", arsnormalTemperatur: 3.9, arsnormalNedbor: 511 },
] as const;

/** Station 50540, January–December: TAM (°C) and RR (mm). */
export const BERGEN_FLORIDA_NORMALER = [
  ["Jan", 2.6, 256],
  ["Feb", 2.3, 209],
  ["Mar", 3.8, 202],
  ["Apr", 7.2, 141],
  ["Mai", 10.7, 109],
  ["Jun", 13.6, 132],
  ["Jul", 15.6, 158],
  ["Aug", 15.4, 208],
  ["Sep", 12.6, 248],
  ["Okt", 8.6, 268],
  ["Nov", 5.3, 275],
  ["Des", 3.1, 290],
] as const;

/** Station 24890, January–December: TAM (°C) and RR (mm). */
export const NESBYEN_TODOKK_NORMALER = [
  ["Jan", -7.4, 32],
  ["Feb", -5.8, 20],
  ["Mar", -0.6, 19],
  ["Apr", 4.4, 25],
  ["Mai", 9.4, 43],
  ["Jun", 13.8, 59],
  ["Jul", 16.1, 76],
  ["Aug", 14.2, 72],
  ["Sep", 9.7, 49],
  ["Okt", 3.1, 46],
  ["Nov", -2.5, 39],
  ["Des", -7.2, 31],
] as const;
