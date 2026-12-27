import { useEffect, useId, useRef, useState, type RefObject } from "react";

type Punkt = [number, number];
type Hinder = [number, number, number];
type Arstid = "vinter" | "sommer";
type Valgnavn = "pos" | "neg" | "gyda" | "hans" | "omega";
type Luftkilde = "vest" | "ost" | "ingen";

const NORGE =
  "M513,71 L512,80 L499,78 L497,86 L489,87 L484,93 L486,99 L479,110 L472,112 L472,123 L466,134 L469,140 L455,148 L455,174 L460,180 L456,184 L458,193 L451,204 L451,214 L444,210 L444,200 L443,205 L442,206 L442,203 L441,203 L443,209 L441,212 L436,211 L437,213 L425,226 L414,226 L416,223 L406,216 L406,212 L408,215 L411,215 L414,212 L409,212 L414,205 L406,209 L404,205 L406,202 L405,206 L412,201 L407,201 L418,192 L411,192 L408,199 L408,193 L405,197 L403,194 L407,193 L408,189 L407,188 L406,190 L404,191 L402,187 L406,190 L404,188 L406,186 L403,184 L412,184 L414,182 L418,186 L417,183 L420,183 L422,181 L419,180 L421,178 L419,179 L419,182 L414,181 L415,180 L415,179 L413,183 L404,183 L402,181 L407,179 L402,179 L408,178 L402,174 L405,172 L409,174 L416,172 L413,173 L408,172 L409,172 L406,171 L404,172 L405,170 L403,168 L412,169 L409,167 L414,169 L413,165 L415,164 L417,169 L417,169 L418,169 L418,169 L417,167 L420,167 L416,164 L412,164 L415,163 L412,162 L425,161 L420,160 L422,159 L419,160 L417,160 L417,160 L419,156 L428,161 L423,156 L430,159 L426,154 L431,153 L428,152 L429,150 L432,152 L435,151 L433,149 L437,147 L438,151 L446,150 L444,148 L450,142 L439,149 L438,146 L439,146 L440,145 L436,145 L440,143 L439,143 L443,136 L446,133 L448,137 L452,133 L449,132 L455,129 L448,130 L455,128 L455,127 L458,126 L460,123 L455,124 L459,121 L456,119 L459,119 L459,115 L462,116 L461,112 L459,113 L467,111 L469,109 L461,111 L465,109 L461,106 L462,106 L463,107 L464,107 L466,105 L463,103 L468,102 L465,100 L481,97 L471,96 L476,93 L474,93 L474,92 L476,91 L474,93 L479,92 L480,95 L479,93 L482,91 L474,88 L482,87 L483,85 L482,84 L481,85 L480,85 L480,84 L479,85 L478,85 L483,82 L483,85 L484,85 L485,87 L486,88 L484,85 L488,84 L484,81 L497,80 L486,78 L495,76 L492,74 L496,75 L493,72 L499,69 L499,64 L508,68 L504,62 L511,60 L509,65 L514,57 L515,62 L512,67 L518,64 L516,60 L521,59 L522,56 L528,60 L525,56 L528,55 L521,54 L524,52 L526,55 L534,54 L529,56 L537,58 L538,52 L547,48 L543,46 L546,43 L556,45 L549,50 L551,50 L549,54 L549,56 L561,43 L560,52 L564,50 L568,45 L564,43 L568,41 L575,43 L568,48 L573,47 L570,50 L573,49 L572,51 L572,55 L571,56 L572,55 L577,44 L593,53 L575,54 L583,57 L582,62 L592,61 L586,62 L579,70 L577,69 L581,64 L579,62 L568,56 L556,61 L555,71 L548,77 L530,75 L522,67 L513,71 Z";

const SKANDINAVIA =
  "M455,272 L453,276 L452,268 L448,267 L445,259 L452,256 L451,259 L453,256 L454,260 L454,256 L453,256 L458,255 L455,263 L457,266 L453,270 L455,272 Z M429,269 L429,263 L425,262 L425,256 L427,257 L425,255 L426,246 L430,249 L432,244 L432,247 L434,248 L433,242 L438,240 L433,240 L429,242 L427,246 L429,246 L428,247 L426,245 L426,244 L429,240 L435,239 L439,233 L440,233 L443,231 L444,231 L442,241 L439,240 L438,240 L442,245 L440,245 L438,246 L446,251 L436,260 L438,261 L435,263 L437,266 L435,269 L437,270 L437,272 L429,269 Z M513,71 L539,86 L537,92 L541,102 L539,109 L543,116 L532,115 L528,117 L530,120 L525,117 L528,120 L522,123 L524,127 L520,130 L524,136 L517,145 L508,148 L499,159 L497,159 L496,156 L495,156 L498,162 L493,163 L495,167 L493,171 L494,176 L491,176 L492,189 L497,190 L505,200 L504,200 L503,202 L505,202 L498,207 L498,208 L499,208 L501,207 L502,208 L500,208 L497,215 L495,211 L493,216 L484,218 L490,220 L486,220 L489,223 L489,229 L486,228 L488,231 L486,229 L488,235 L482,254 L480,253 L474,253 L470,257 L470,264 L460,264 L461,260 L457,251 L460,252 L458,250 L460,248 L453,236 L451,229 L453,222 L448,222 L447,214 L451,214 L451,204 L458,193 L456,184 L460,180 L455,174 L455,148 L469,140 L466,134 L472,123 L472,112 L479,110 L486,99 L484,93 L489,87 L497,86 L501,77 L512,80 L515,74 L513,71 Z";

const LAND =
  "M303,468 L301,453 L303,450 L303,449 L301,451 L302,444 L300,447 L301,442 L298,439 L306,436 L307,430 L350,436 L355,432 L358,404 L362,413 L360,405 L357,402 L359,401 L358,393 L350,386 L350,379 L353,380 L351,379 L349,380 L347,379 L349,376 L346,374 L343,376 L342,372 L334,372 L331,368 L335,365 L331,364 L331,361 L343,357 L346,362 L356,360 L352,345 L357,345 L358,350 L364,351 L369,348 L366,347 L378,338 L379,327 L392,321 L397,323 L391,319 L397,320 L396,317 L394,315 L400,299 L407,294 L418,295 L418,290 L424,288 L428,293 L429,285 L434,286 L436,290 L438,290 L435,286 L434,285 L432,285 L431,285 L431,279 L429,279 L432,277 L429,271 L439,273 L440,279 L447,278 L446,284 L450,285 L461,278 L462,280 L464,282 L467,282 L466,283 L468,285 L467,286 L467,286 L473,290 L473,286 L467,286 L469,284 L466,282 L471,285 L499,272 L500,272 L503,274 L504,275 L501,273 L503,278 L508,279 L512,270 L518,267 L520,259 L520,264 L519,266 L516,270 L521,271 L519,248 L525,233 L531,231 L539,242 L544,238 L545,222 L540,222 L538,217 L541,216 L537,216 L538,210 L552,203 L570,207 L571,202 L587,200 L575,193 L576,188 L560,192 L561,189 L556,195 L554,194 L537,199 L538,198 L536,201 L533,201 L536,200 L537,199 L533,197 L535,194 L531,196 L531,193 L523,190 L524,179 L523,178 L525,177 L520,162 L525,156 L523,153 L527,154 L529,152 L529,149 L539,142 L545,131 L552,128 L551,121 L539,110 L541,102 L537,92 L539,86 L517,70 L524,67 L530,75 L548,77 L555,71 L556,61 L570,56 L579,62 L581,64 L578,71 L586,62 L599,61 L600,57 L608,61 L601,60 L604,64 L601,65 L611,65 L609,67 L611,68 L608,70 L607,72 L615,66 L615,104 L607,98 L603,97 L599,97 L615,110 L615,420 L610,418 L611,410 L604,406 L612,399 L612,395 L598,393 L600,392 L598,391 L596,389 L602,391 L605,388 L600,388 L600,383 L599,383 L599,382 L599,381 L598,380 L598,380 L599,388 L596,386 L584,402 L583,400 L583,414 L578,416 L579,412 L577,412 L575,433 L570,437 L570,444 L567,447 L572,460 L579,465 L578,468 L508,468 L509,457 L503,447 L490,440 L496,442 L489,434 L486,432 L483,433 L477,423 L479,422 L476,418 L475,410 L472,407 L471,407 L468,415 L465,400 L457,404 L455,407 L458,412 L456,414 L457,423 L465,432 L474,453 L484,455 L482,462 L492,468 L461,465 L443,441 L440,426 L430,420 L411,439 L403,432 L390,436 L388,441 L389,456 L373,468 L303,468 Z M321,283 L322,299 L319,310 L315,308 L297,320 L294,320 L297,317 L296,316 L291,318 L296,314 L290,314 L294,310 L289,311 L289,310 L302,303 L293,304 L301,295 L291,292 L296,287 L292,280 L304,281 L306,275 L301,274 L305,272 L305,267 L311,269 L312,264 L315,266 L313,269 L321,267 L324,273 L323,275 L325,275 L326,279 L325,276 L324,276 L325,280 L321,283 Z M259,108 L255,112 L259,114 L257,117 L266,120 L263,124 L267,124 L263,125 L267,127 L262,127 L266,129 L260,131 L261,133 L257,138 L254,138 L255,138 L254,138 L253,137 L253,136 L253,136 L243,145 L236,145 L229,150 L212,143 L200,145 L200,141 L209,137 L204,137 L208,133 L204,135 L202,130 L191,132 L190,129 L206,127 L201,125 L207,121 L186,121 L192,120 L190,116 L193,119 L195,118 L191,115 L196,116 L192,113 L195,114 L193,112 L194,111 L202,115 L198,110 L202,110 L196,109 L198,107 L210,113 L208,114 L210,117 L207,117 L212,125 L213,119 L217,120 L218,112 L223,117 L224,113 L228,111 L234,119 L232,111 L237,115 L240,110 L246,111 L245,106 L253,111 L257,108 L259,108 Z M65,126 L71,137 L62,138 L69,140 L67,143 L69,146 L62,144 L68,149 L62,149 L63,150 L65,152 L62,150 L61,148 L59,149 L63,154 L57,155 L60,158 L56,157 L50,160 L57,165 L51,163 L57,166 L55,171 L58,170 L52,174 L57,174 L55,177 L51,176 L55,177 L55,178 L55,178 L55,179 L49,180 L54,183 L47,183 L53,184 L48,185 L53,187 L47,187 L53,189 L42,190 L50,193 L50,198 L43,196 L44,194 L43,193 L43,195 L42,194 L40,199 L35,197 L38,196 L40,191 L35,197 L39,188 L30,191 L35,186 L28,188 L33,185 L35,182 L33,181 L32,184 L31,185 L29,186 L29,185 L32,182 L31,180 L23,185 L24,186 L23,187 L22,187 L23,186 L22,185 L13,187 L17,184 L12,185 L16,184 L13,182 L15,180 L12,183 L10,181 L12,180 L12,179 L7,179 L13,177 L12,176 L5,177 L10,175 L6,174 L9,170 L4,173 L8,169 L3,170 L5,167 L-2,163 L2,155 L-3,159 L-1,156 L-4,155 L-0,153 L-8,151 L-2,150 L-9,150 L-4,147 L-10,148 L-11,145 L-9,145 L-7,143 L-12,141 L-0,140 L-4,139 L-3,137 L-11,141 L-13,139 L-7,139 L-1,136 L-6,133 L3,137 L-2,132 L0,130 L-4,131 L-5,125 L-7,125 L-5,131 L-9,131 L-15,139 L-15,131 L-9,127 L-15,130 L-14,119 L-4,118 L-9,116 L-15,118 L-15,120 L-15,114 L-13,114 L-15,113 L-15,106 L0,100 L-15,104 L-15,95 L-9,98 L-3,97 L-15,94 L-15,89 L-10,90 L-5,92 L-1,93 L-6,91 L0,89 L-10,89 L-7,89 L-2,87 L-10,87 L-8,85 L-15,89 L-12,86 L-15,86 L-15,84 L-1,86 L-11,82 L-6,78 L-15,82 L-15,77 L-6,76 L-5,73 L-9,75 L-8,69 L-2,72 L-5,69 L-1,68 L-8,68 L-1,64 L-6,64 L-1,60 L-4,58 L-2,56 L-15,57 L-15,49 L-5,52 L-4,49 L-8,51 L-10,49 L-5,48 L-11,46 L-5,46 L-14,42 L-9,43 L-7,42 L-11,42 L-9,40 L-15,41 L-11,38 L-15,37 L-10,36 L-15,36 L-12,32 L-15,34 L-15,-28 L205,-28 L224,-25 L222,-24 L224,-20 L223,-16 L207,-23 L203,-24 L209,-21 L201,-22 L215,-17 L202,-17 L215,-15 L214,-12 L215,-10 L211,-9 L227,-7 L222,-3 L217,-6 L204,-9 L207,-6 L201,-4 L204,-4 L201,-1 L206,5 L206,-1 L217,2 L216,8 L203,11 L190,4 L200,6 L204,5 L190,3 L187,7 L178,1 L185,7 L181,7 L176,11 L166,7 L173,11 L163,12 L183,13 L165,16 L173,18 L172,20 L181,17 L186,21 L176,22 L181,23 L179,27 L186,22 L201,30 L197,34 L206,32 L201,36 L202,39 L207,35 L208,38 L205,39 L207,41 L202,42 L207,42 L205,43 L208,43 L205,45 L208,50 L202,50 L201,45 L200,50 L195,51 L186,37 L173,33 L170,35 L161,28 L156,26 L166,32 L157,35 L180,39 L170,43 L162,41 L164,43 L158,43 L162,44 L152,50 L173,51 L157,55 L165,57 L181,51 L204,55 L203,57 L191,60 L193,62 L188,62 L190,65 L173,76 L151,82 L147,79 L144,82 L146,84 L135,84 L128,76 L131,86 L123,90 L120,98 L114,103 L112,109 L104,107 L105,112 L98,112 L95,116 L95,113 L94,117 L90,114 L89,115 L89,115 L94,109 L89,107 L87,108 L90,110 L88,114 L84,113 L86,119 L78,117 L72,121 L75,122 L74,126 L65,126 Z M181,47 L176,49 L174,48 L160,50 L178,41 L181,47 Z M205,23 L199,22 L205,25 L201,26 L187,17 L197,16 L205,23 Z M348,315 L340,321 L327,314 L337,304 L336,299 L331,301 L335,295 L343,292 L345,294 L346,293 L343,290 L345,280 L343,283 L339,277 L344,270 L330,272 L330,275 L328,271 L332,263 L330,257 L333,257 L330,256 L331,253 L329,257 L327,256 L330,252 L326,255 L327,259 L324,265 L325,251 L329,245 L324,248 L322,246 L325,246 L321,246 L320,245 L326,240 L324,239 L326,237 L324,237 L326,236 L326,235 L323,236 L326,234 L323,229 L329,229 L326,226 L330,224 L329,218 L344,218 L334,228 L338,229 L335,234 L352,233 L347,247 L342,250 L347,252 L338,254 L350,257 L357,275 L365,282 L364,284 L367,289 L367,289 L367,290 L364,288 L361,288 L361,288 L367,292 L368,296 L366,300 L375,299 L379,303 L377,311 L369,320 L371,320 L370,321 L371,321 L371,321 L373,321 L376,321 L373,328 L355,328 L348,333 L341,331 L339,338 L335,334 L328,341 L324,340 L335,324 L344,324 L348,315 Z M429,458 L430,446 L435,440 L433,463 L429,458 Z M579,466 L594,467 L604,456 L615,454 L615,468 L579,466 Z";

const BYER = [
  { navn: "Bergen", region: "Vestlandet", p: [405, 193] as Punkt },
  { navn: "Molde", region: "Midt-Norge, Møre og Romsdal", p: [418, 160] as Punkt },
  { navn: "Oslo", region: "Østlandet", p: [445, 200] as Punkt },
];

const VALG: { id: Valgnavn; navn: string; arstid: Arstid; nao: number; bolge: number }[] = [
  { id: "pos", navn: "Positiv NAO", arstid: "vinter", nao: 2, bolge: 25 },
  { id: "neg", navn: "Negativ NAO", arstid: "vinter", nao: -2, bolge: 50 },
  { id: "gyda", navn: "Ekstremværet Gyda (jan. 2022)", arstid: "vinter", nao: 1.5, bolge: 30 },
  { id: "hans", navn: "Ekstremværet Hans (aug. 2023)", arstid: "sommer", nao: -1, bolge: 60 },
  { id: "omega", navn: "Omegablokkering", arstid: "vinter", nao: 0, bolge: 92 },
];

const FOKUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400";
const PANEL = "jnm-panel rounded-xl border border-slate-700 bg-slate-950";
const SERIF = { fontFamily: "Fraunces, ui-serif, Georgia, serif" };

function formater(verdi: number, desimaler = 0): string {
  const tekst = Math.abs(verdi).toFixed(desimaler);
  const minus = verdi < 0 && Number(tekst) !== 0 ? "−" : "";
  return minus + tekst.replace(".", ",");
}

function knapp(valgt: boolean): string {
  const farger = valgt
    ? "jnm-valgt border-sky-400 bg-sky-400 text-slate-950"
    : "jnm-knapp border-[#94a3b8] bg-slate-800 text-slate-100 hover:bg-slate-700";
  return `rounded-lg border px-3 py-2 text-sm font-medium ${FOKUS} ${farger}`;
}

function kurve(p: Punkt[]): Punkt[] {
  const ut: Punkt[] = [];
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(0, i - 1)];
    const b = p[i];
    const c = p[i + 1];
    const d = p[Math.min(p.length - 1, i + 2)];
    for (let j = 0; j < 16; j++) {
      const u = j / 16;
      const verdi = (k: 0 | 1) =>
        0.5 *
        (2 * b[k] +
          (c[k] - a[k]) * u +
          (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u +
          (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u);
      ut.push([verdi(0), verdi(1)]);
    }
  }
  ut.push(p[p.length - 1]);
  return ut;
}

const sti = (p: Punkt[]) => p.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");

function spiss(x: number, y: number, vx: number, vy: number, lengde: number, halv: number): string {
  const n = Math.hypot(vx, vy) || 1;
  const ux = vx / n;
  const uy = vy / n;
  return `${x + ux * lengde},${y + uy * lengde} ${x - uy * halv},${y + ux * halv} ${x + uy * halv},${y - ux * halv}`;
}

/* Punkter med jevn avstand langs en linje, med retning. */
function langs(p: Punkt[], start: number, mellomrom: number) {
  const ut: { x: number; y: number; vx: number; vy: number }[] = [];
  let neste = start;
  let lengde = 0;
  for (let i = 1; i < p.length; i++) {
    const [ax, ay] = p[i - 1];
    const vx = p[i][0] - ax;
    const vy = p[i][1] - ay;
    const del = Math.hypot(vx, vy);
    while (del > 0 && lengde + del >= neste) {
      const u = (neste - lengde) / del;
      ut.push({ x: ax + vx * u, y: ay + vy * u, vx: vx / del, vy: vy / del });
      neste += mellomrom;
    }
    lengde += del;
  }
  return ut;
}

function useBredde(start: number): [RefObject<HTMLDivElement | null>, number] {
  const ref = useRef<HTMLDivElement>(null);
  const [bredde, setBredde] = useState(start);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observator = new ResizeObserver(([post]) => {
      if (post.contentRect.width > 0) setBredde(post.contentRect.width);
    });
    observator.observe(element);
    return () => observator.disconnect();
  }, []);
  return [ref, bredde];
}

interface Tilstand {
  arstid: Arstid;
  nao: number;
  bolge: number;
  valg: Valgnavn | null;
}

function geometri({ arstid, nao, bolge, valg }: Tilstand) {
  const hans = valg === "hans";
  const gyda = valg === "gyda";
  const omega = !hans && !gyda && bolge >= 85;
  const sommer = arstid === "sommer";
  const bredde = Math.max(8, (15 + 3 * nao) * (sommer ? 0.65 : 1));
  const senterY = 250 - 32 * nao - (sommer ? 40 : 0);
  const fall = 20 + 12 * nao;
  const svak = Math.max(0, -nao);
  const utslag = Math.min(((bolge * (1 + 0.1 * svak) + 3 * svak) / 84) * 72, Math.max(0, 405 - senterY));
  const jetY = (x: number) => senterY + fall * (0.5 - x / 600) - utslag * Math.cos((2 * Math.PI * (x - 430)) / 380);

  let jet: Punkt[];
  if (hans) {
    jet = kurve([[-10, 185], [120, 145], [250, 170], [345, 270], [450, 325], [535, 275], [570, 170], [610, 135]]);
  } else if (omega) {
    const punkter: Punkt[] = [
      [-10, 262], [90, 258], [190, 298], [270, 322], [322, 285], [332, 230], [316, 160], [345, 88],
      [425, 55], [505, 88], [535, 160], [518, 240], [522, 295], [552, 322], [610, 300],
    ];
    jet = kurve(punkter.map(([x, y]): Punkt => [x, y - 6 * nao]));
  } else {
    jet = Array.from({ length: 63 }, (_, i): Punkt => [i * 10 - 10, jetY(i * 10 - 10)]);
  }

  const sorlig = !hans && !gyda && !omega && nao <= -1;
  let lav: Punkt[];
  let front: Punkt[] = [];
  let elv: Punkt[];
  let bane: Punkt[] = [];
  if (hans) {
    lav = [[470, 250], [232, 80]];
    elv = kurve([[580, 292], [545, 255], [505, 222], [461, 203]]);
  } else if (omega) {
    lav = [[255, 232], [556, 222]];
    front = kurve([[255, 232], [248, 276], [232, 320], [202, 365]]);
    elv = kurve([[270, 420], [286, 350], [292, 250], [290, 150], [286, 98]]);
    bane = kurve([[20, 205], [130, 195], [200, 205], [255, 232]]);
  } else {
    const avvik = gyda ? 85 : 36;
    bane = jet.map(([x, y]): Punkt => [x, Math.max(24, y - avvik)]);
    const paBane = (x: number): Punkt => [x, Math.max(45, jetY(x) - avvik)];
    lav = [paBane(gyda ? 250 : 245), paBane(105)];
    const [lx, ly] = lav[0];
    const form: Punkt[] = gyda ? [[0, 0], [-12, 55], [-40, 112], [-80, 165]] : [[0, 0], [-10, 50], [-35, 105], [-70, 160]];
    const frontSkala = Math.min(1, Math.max(0.3, (420 - ly) / 165));
    front = kurve(form.map(([dx, dy]): Punkt => [lx + dx, ly + dy * frontSkala]));
    if (gyda) elv = kurve([[225, 390], [270, 310], [330, 230], [402, 166]]);
    else if (sorlig) {
      const startX = lx + 35;
      elv = kurve([[startX, Math.min(425, ly + 75)], [startX + 65, Math.min(410, ly + 45)], [startX + 135, Math.min(395, ly + 30)]]);
    }
    else {
      const sy = Math.min(425, Math.max(330, ly + 190));
      elv = kurve([[225, sy], [255, sy - 55], [310, 250], [394, 190]]);
    }
  }
  const kilde: Luftkilde = hans ? "ost" : omega || sorlig ? "ingen" : "vest";
  return { hans, gyda, omega, sorlig, kilde, bredde, jet, lav, front, elv, bane, utslag };
}

function Kart({ tilstand, id }: { tilstand: Tilstand; id: string }) {
  const [ref, px] = useBredde(700);
  const smal = px < 520;
  const vx = 0;
  const vb = 600;
  const fs = Math.max(13, (13.5 * vb) / px);
  const g = geometri(tilstand);
  const r = smal ? Math.min(fs * 0.72, 16) : fs * 0.72;
  const ringer = tilstand.nao >= 1.5 || g.hans ? [24, 40, 54] : [24, 40];
  const vinder = g.hans
    ? [0, 90, 200, 285].map((grad) =>
        Array.from({ length: 9 }, (_, i): Punkt => {
          const v = ((grad - 20 + i * 5) * Math.PI) / 180;
          return [g.lav[0][0] + 68 * Math.cos(v), g.lav[0][1] - 68 * Math.sin(v)];
        }),
      )
    : [];

  const hinder: Hinder[] = [];
  const merk = (p: Punkt[], radius: number) => p.forEach(([x, y]) => hinder.push([x, y, radius]));
  merk(g.jet, g.bredde / 2 + 5);
  merk(g.elv, 9);
  merk(g.bane, 3);
  merk(g.front, 10);
  vinder.forEach((v) => merk(v, 7));
  merk(g.lav, r + 3);
  merk(BYER.map((b) => b.p), r + 2);
  if (g.omega) hinder.push([428, 118 - 6 * tilstand.nao, r + 3]);
  g.lav.forEach(([x, y]) => {
    ringer.forEach((rr) => {
      for (let k = 0; k < 40; k++) hinder.push([x + rr * Math.cos(k / 6.37), y + rr * Math.sin(k / 6.37), 1]);
    });
  });
  hinder.push([vx + vb - fs, fs, fs * 1.4], [vx + vb - fs, fs * 2.8, fs * 1.4]);

  const etiketter: { tekst: string; x: number; y: number; viktig: boolean }[] = [];
  const plasser = (tekst: string, kandidater: Punkt[], viktig = false) => {
    const b = tekst.length * fs * 0.55 + 6;
    const h = fs + 4;
    let beste: Punkt | null = null;
    let klaring = -Infinity;
    for (const [x, y] of kandidater) {
      if (x - b / 2 < vx + 2 || x + b / 2 > vx + vb - 2 || y - h / 2 < 2 || y + h / 2 > 438) continue;
      let minst = Infinity;
      for (const [hx, hy, hr] of hinder) {
        const dx = Math.max(x - b / 2 - hx, 0, hx - x - b / 2);
        const dy = Math.max(y - h / 2 - hy, 0, hy - y - h / 2);
        minst = Math.min(minst, Math.hypot(dx, dy) - hr);
      }
      if (minst > klaring) {
        klaring = minst;
        beste = [x, y];
      }
      if (minst >= 1) break;
    }
    if (!beste || (!viktig && klaring < 0)) return;
    const [x, y] = beste;
    etiketter.push({ tekst, x, y, viktig });
    for (let dx = -b / 2 + h / 2; dx <= b / 2 - h / 2 + 1; dx += h / 2) hinder.push([x + dx, y, h / 2]);
  };

  /* Kandidater i økende avstand rundt et punkt. */
  const rundt = (x: number, y: number): Punkt[] =>
    [26, 40, 56, 74].flatMap((d): Punkt[] => [
      [x, y - d], [x, y + d], [x - d, y - d / 2], [x + d, y - d / 2], [x - d, y + d / 2], [x + d, y + d / 2],
    ]);


  if (g.omega) {
    const skift = -6 * tilstand.nao;
    plasser("Rygg", [[425, 85 + skift], [425, 25 + skift], ...rundt(425, 55 + skift)], true);
    plasser("Britiske øyer", [[352, 392], [366, 392], [340, 396], [365, 365], [390, 350], [300, 345], [350, 368], [400, 300], [290, 240]]);
    plasser("Tråg", [[210, 355 + skift], [195, 335 + skift], [225, 372 + skift], [185, 312 + skift], ...rundt(255, 322 + skift)], true);
    plasser("Tråg", rundt(550, 322 + skift), true);
  } else if (g.hans) {
    plasser("Tråg", rundt(450, 325), true);
    plasser("Rygg", rundt(140, 146), true);
  } else if (g.utslag >= 20) {
    const topp = g.jet[44];
    const bunn = g.jet[25];
    const positiv = !g.gyda && tilstand.nao >= 1;
    if (!smal && positiv) plasser("Midt-Norge", [[505, 100], [512, 112], [500, 88], [475, 112], [455, 125], [490, 100], [440, 135]]);
    plasser("Rygg", rundt(topp[0], topp[1]), true);
    plasser("Tråg", rundt(bunn[0], bunn[1]), true);
  }
  plasser(
    "Island",
    g.gyda
      ? [[225, 126], [227, 96], [227, 158], [185, 100], [215, 180], [150, 150], [160, 70], [250, 60], [140, 120], [200, 190], [170, 200]]
      : [[225, 126], [227, 96], [227, 158], [185, 100], [215, 180]],
    false,
  );
  plasser("Norge", [[462, 78], [445, 60], [480, 45], [420, 100], [390, 128], [485, 130]]);
  plasser("Nord-Atlanteren", [[130, 380], [120, 340], [150, 410], [240, 55], [100, 290], [215, 210], [330, 100]]);
  plasser("Grønland", [[85, 65], [70, 100], [110, 45], [150, 45], [45, 130]]);
  if (!g.omega) plasser("Britiske øyer", [[365, 365], [390, 350], [300, 345], [265, 290], [350, 368], [400, 300], [290, 240]]);
  plasser("Sverige", [[487, 150], [490, 175], [480, 222], [505, 130], [500, 110]]);
  if (!smal) {
    if (!(!g.omega && !g.hans && !g.gyda && g.utslag >= 20 && tilstand.nao >= 1)) plasser("Midt-Norge", [[475, 112], [455, 125], [490, 100], [440, 135]]);
    plasser("Vestlandet", [[365, 190], [370, 215], [360, 165]]);
    plasser("Østlandet", g.omega ? [[455, 240], [440, 240], [480, 205], [490, 220], [465, 225]] : [[480, 205], [490, 220], [465, 225]], g.omega);
  }

  return (
    <div ref={ref} className="bg-[#0f172a]">
      <svg viewBox={`${vx} 0 ${vb} 440`} className="block h-auto w-full" role="img" aria-labelledby={`${id}-kart`}>
        <title id={`${id}-kart`}>
          Skjematisk kart over Nord-Atlanteren og Norge med nord opp. Kartet viser polarjetstrømmen, lavtrykk og fuktig luft. Byene er nummerert, 1 Bergen, 2 Molde og 3 Oslo.
        </title>
        <rect x={vx} width={vb} height={440} fill="#0f172a" />
        <path d={LAND} fill="#27364b" stroke="#94a3b8" strokeWidth={0.8} />
        <path d={SKANDINAVIA} fill="#27364b" stroke="#94a3b8" strokeWidth={0.8} />
        <path d={NORGE} fill="#475569" stroke="#e2e8f0" strokeWidth={0.9} />
        {g.lav.map(([x, y], i) =>
          (i === 1 && !g.omega ? ringer.slice(0, 1) : ringer).map((rr) => <circle key={`${i}-${rr}`} cx={x} cy={y} r={rr} fill="none" stroke="#cbd5e1" strokeWidth={1.2} />),
        )}
        {g.bane.length > 0 && <path d={sti(g.bane)} fill="none" stroke="#fb923c" strokeWidth={2.5} strokeDasharray="8 6" />}

        <path d={sti(g.jet)} fill="none" stroke="#0f172a" strokeWidth={g.bredde + 4} />
        <path d={sti(g.jet)} fill="none" stroke="#c4b5fd" strokeWidth={g.bredde} />
        {langs(g.jet, smal ? 200 : 60, 125)
          .map((p) => {
            const elvSlutt = g.elv[g.elv.length - 1];
            const iVeien = (x: number, y: number, sling: number) =>
              Math.hypot(x - BYER[1].p[0], y - BYER[1].p[1]) < 30 + sling || Math.hypot(x - elvSlutt[0], y - elvSlutt[1]) < 34 + sling;
            if (!iVeien(p.x, p.y, 0)) return p;
            let naermest = 0;
            g.jet.forEach(([x, y], k) => {
              if (Math.hypot(x - p.x, y - p.y) < Math.hypot(g.jet[naermest][0] - p.x, g.jet[naermest][1] - p.y)) naermest = k;
            });
            /* Flytt pilen langs jetstrømmen til nærmeste ledige sted. */
            for (let steg = 1; steg < g.jet.length; steg++) {
              for (const k of [naermest + steg, naermest - steg]) {
                if (k < 2 || k > g.jet.length - 3) continue;
                const [x, y] = g.jet[k];
                if (Math.hypot(x - p.x, y - p.y) > 90) continue;
                const fri =
                  !iVeien(x, y, 4) &&
                  BYER.every((b) => Math.hypot(x - b.p[0], y - b.p[1]) >= 26) &&
                  g.lav.every(([lx, ly]) => Math.hypot(x - lx, y - ly) >= 24) &&
                  x > 20 &&
                  x < 580;
                if (fri) return { x, y, vx: g.jet[k + 1][0] - g.jet[k - 1][0], vy: g.jet[k + 1][1] - g.jet[k - 1][1] };
              }
            }
            return p;
          })
          .map((p, i) => (
          <polygon
            key={i}
            points={spiss(p.x, p.y, p.vx, p.vy, g.bredde * 0.6 + 9, g.bredde * 0.5 + 6)}
            fill="#c4b5fd"
            stroke="#0f172a"
            strokeWidth={2}
          />
          ))}

        <path d={sti(g.elv)} fill="none" stroke="#0f172a" strokeWidth={13} strokeLinecap="round" />
        <path
          d={sti(g.elv)}
          fill="none"
          stroke="#34d399"
          strokeWidth={g.kilde === "vest" && tilstand.nao < 1 && !g.gyda ? 5 : g.gyda ? 12 : 9}
          strokeLinecap="round"
        />
        {(() => {
          const [ax, ay] = g.elv[g.elv.length - 4];
          const [bx, by] = g.elv[g.elv.length - 1];
          return <polygon points={spiss(bx, by, bx - ax, by - ay, 12, 10)} fill="#34d399" stroke="#0f172a" strokeWidth={1.5} />;
        })()}

        {g.front.length > 0 && (
          <g>
            <path d={sti(g.front)} fill="none" stroke="#38bdf8" strokeWidth={3.5} />
            {/* Linjen går fra lavtrykket og sørover, så trekantene peker østover. */}
            {langs(g.front, 24, 30).map((p, i) => (
              <polygon
                key={i}
                points={`${p.x - p.vx * 8},${p.y - p.vy * 8} ${p.x + p.vy * 12},${p.y - p.vx * 12} ${p.x + p.vx * 8},${p.y + p.vy * 8}`}
                fill="#38bdf8"
              />
            ))}
          </g>
        )}

        {vinder.map((v, i) => (
          <g key={i}>
            <path d={sti(v)} fill="none" stroke="#f8fafc" strokeWidth={3} />
            <polygon points={spiss(v[8][0], v[8][1], v[8][0] - v[7][0], v[8][1] - v[7][1], 10, 7)} fill="#f8fafc" />
          </g>
        ))}

        <g fontSize={fs} fontWeight={700} textAnchor="middle">
          {g.lav.map(([x, y], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r={r} fill="#0f172a" stroke="#f8fafc" strokeWidth={2} />
              <text x={x} y={y + fs * 0.35} fill="#f8fafc">
                L
              </text>
            </g>
          ))}
          {g.omega && (
            <g>
              <circle cx={428} cy={118 - 6 * tilstand.nao} r={r} fill="#0f172a" stroke="#fb923c" strokeWidth={2.5} />
              <text x={428} y={118 - 6 * tilstand.nao + fs * 0.35} fill="#fdba74">
                H
              </text>
            </g>
          )}
          {BYER.map((b, i) => (
            <g key={b.navn}>
              <circle cx={b.p[0]} cy={b.p[1]} r={r} fill="#facc15" stroke="#0f172a" strokeWidth={2} />
              <text x={b.p[0]} y={b.p[1] + fs * 0.35} fill="#0f172a">
                {i + 1}
              </text>
            </g>
          ))}
          {etiketter.map((e, i) => (
            <text
              key={`${e.tekst}-${i}`}
              x={e.x}
              y={e.y + fs * 0.35}
              fill={e.viktig ? "#f8fafc" : "#cbd5e1"}
              fontWeight={e.viktig ? 700 : 500}
              stroke="#0f172a"
              strokeWidth={4}
              paintOrder="stroke"
            >
              {e.tekst}
            </text>
          ))}
          <text x={vx + vb - fs} y={fs * 1.2} fill="#f8fafc" stroke="#0f172a" strokeWidth={4} paintOrder="stroke">
            N
          </text>
          <line x1={vx + vb - fs} y1={fs * 3.6} x2={vx + vb - fs} y2={fs * 2.2} stroke="#f8fafc" strokeWidth={3} />
          <polygon points={spiss(vx + vb - fs, fs * 2.3, 0, -1, fs * 0.8, fs * 0.45)} fill="#f8fafc" />
        </g>
      </svg>
    </div>
  );
}

function Snitt({ kilde, svak, omega, id }: { kilde: Luftkilde; svak: boolean; omega: boolean; id: string }) {
  const [ref, px] = useBredde(500);
  const W = px < 440 ? 350 : 560;
  const fs = Math.max(14, (13.5 * W) / px);
  const x = (andel: number) => andel * W;
  const regn = kilde !== "ingen";
  const ost = kilde === "ost";
  const fraHoyre = kilde !== "vest";
  const venstreKant = fraHoyre ? 34 : 14;
  const bane = `M${venstreKant} 222 C${x(0.2)} 222 ${x(0.3)} 215 ${x(0.39)} 170 C${x(0.44)} 135 ${x(0.47)} 122 ${x(0.52)} 122 C${x(0.6)} 122 ${x(0.63)} 160 ${x(0.72)} 178 C${x(0.82)} 198 ${x(0.9)} 198 ${W - 14} 198`;
  const skyX = ost ? 0.66 : 0.4;
  const draper = svak ? [-0.03, 0.04] : [-0.07, -0.035, 0, 0.035, 0.07];
  const rad2 = 22 + fs * 1.3;

  return (
    <div ref={ref} className="bg-[#0f172a]">
      <svg viewBox={`0 0 ${W} 330`} className="block h-auto w-full" role="img" aria-labelledby={`${id}-snitt`}>
        <title id={`${id}-snitt`}>
          {regn
            ? `Loddrett snitt med vest til venstre. Fuktig luft kommer fra ${ost ? "øst" : "vest"} og løftes over fjellene. Luvsiden er i ${ost ? "øst" : "vest"}.`
            : "Loddrett snitt med vest til venstre og øst til høyre. Ingen atmosfærisk elv treffer fjellene."}
        </title>
        <rect width={W} height={330} fill="#0f172a" />
        <defs>
          <clipPath id={`${id}-luv`}>
            <rect x={ost ? x(0.52) : 0} y={0} width={ost ? W - x(0.52) : x(0.52)} height={330} />
          </clipPath>
        </defs>
        <rect y={270} width={x(0.3)} height={30} fill="#1e40af" />
        <line x1={0} y1={270} x2={x(0.3)} y2={270} stroke="#60a5fa" strokeWidth={3} />

        {!omega && (
          <g fill={regn ? "#cbd5e1" : "#94a3b8"}>
            <ellipse cx={x(skyX)} cy={100} rx={x(regn && !svak ? 0.13 : 0.08)} ry={14} />
            <ellipse cx={x(skyX - 0.03)} cy={90} rx={x(0.06)} ry={16} />
            <ellipse cx={x(skyX + 0.04)} cy={92} rx={x(0.05)} ry={13} />
          </g>
        )}
        {regn && (
          <g stroke="#60a5fa" strokeWidth={svak ? 2.5 : 3.5} strokeLinecap="round">
            {draper.map((d) => (
              <line key={d} x1={x(skyX + d)} y1={116} x2={x(skyX + d) - 12} y2={270} />
            ))}
          </g>
        )}

        <path
          d={`M${x(0.28)} 300 L${x(0.3)} 270 L${x(0.42)} 215 L${x(0.47)} 225 L${x(0.52)} 165 L${x(0.58)} 205 L${x(0.63)} 195 L${x(0.72)} 235 L${W} 242 L${W} 300 Z`}
          fill="#475569"
          stroke="#cbd5e1"
          strokeWidth={2}
        />

        {!omega && (
          <g>
            <path d={bane} fill="none" stroke={regn ? "#fb923c" : "#38bdf8"} strokeWidth={regn && !svak ? 6 : 3} />
            {regn && (
              <path
                d={bane}
                fill="none"
                stroke="#34d399"
                strokeWidth={svak ? 3 : 6}
                clipPath={`url(#${id}-luv)`}
              />
            )}
            <polygon
              points={fraHoyre ? spiss(venstreKant, 222, -1, 0, 12, 9) : spiss(W - 14, 198, 1, 0, 12, 9)}
              fill={regn ? "#fb923c" : "#38bdf8"}
            />
          </g>
        )}

        <g fontSize={fs} fontWeight={700} textAnchor="middle" fill="#f8fafc">
          {regn ? (
            <g>
              <text x={x(ost ? 0.75 : 0.25)} y={28}>
                luvside
              </text>
              <text x={x(ost ? 0.25 : 0.75)} y={28}>
                leside
              </text>
              <text x={x(ost ? 0.75 : 0.25)} y={rad2} fill="#93c5fd">
                {svak ? "noe regn" : "kraftig regn"}
              </text>
              <text x={x(ost ? 0.25 : 0.75)} y={rad2} fill="#fdba74">
                {W < 400 ? "tørrere, varmere" : "tørrere og varmere"}
              </text>
            </g>
          ) : (
            <text x={x(0.5)} y={34}>
              {omega ? "Tørt og rolig" : "Lite eller ingen nedbør"}
            </text>
          )}
        </g>
        <g fontSize={fs} textAnchor="middle" fill="#f8fafc">
          <text x={x(0.14)} y={292}>
            havet
          </text>
          <text x={x(0.52)} y={260}>
            fjellene
          </text>
          <text x={x(0.82)} y={270}>
            innlandet
          </text>
          <text x={24} y={321} fill="#cbd5e1">
            vest
          </text>
          <text x={W - 24} y={321} fill="#cbd5e1">
            øst
          </text>
        </g>
      </svg>
    </div>
  );
}

function stasjoner(t: Tilstand): { vind: string; luft: string; vaer: string }[] {
  const g = geometri(t);
  const vinter = t.arstid === "vinter";
  if (g.hans) {
    return [
      { vind: "øst", luft: "Tørrere luft som har passert over fjell", vaer: "Skyet og mindre regn enn på Østlandet" },
      { vind: "nordøst", luft: "Fuktig luft fra øst", vaer: "Skyet, perioder med regn" },
      { vind: "sørøst og øst", luft: "Varm og fuktig luft fra sørøst og øst", vaer: "Langvarig regn og kraftige byger" },
    ];
  }
  if (g.gyda) {
    return [
      { vind: "sørvest", luft: "Mild og svært fuktig havluft", vaer: "Mye regn og sterk vind" },
      { vind: "vest", luft: "Mild og svært fuktig havluft", vaer: "Kraftig og vedvarende nedbør" },
      { vind: "sørvest", luft: "Mild luft, tørrere etter fjellene", vaer: "Mindre nedbør på lesiden" },
    ];
  }
  if (g.omega) {
    const rolig = {
      vind: "svak og skiftende retning",
      luft: vinter ? "Kald og tørr luft nær bakken" : "Tørr og ofte varm luft",
      vaer: vinter ? "Tørt og rolig, ofte kaldt" : "Tørt og rolig, ofte varmt",
    };
    return [rolig, rolig, rolig];
  }
  if (g.sorlig) {
    const luft = vinter ? "Kald luft fra nord og øst" : "Kjøligere luft fra nord og øst";
    return [
      { vind: "nordøst", luft, vaer: "For det meste opphold" },
      { vind: "nordøst", luft, vaer: vinter ? "Kaldt, snøbyger kan forekomme" : "Kjølig, enkelte byger" },
      { vind: "øst", luft, vaer: vinter ? "Kaldt, stedvis litt snø" : "Skiftende skydekke" },
    ];
  }
  const sterk = t.nao >= 1;
  const hav = vinter ? "Mild og fuktig havluft" : "Frisk og fuktig havluft";
  return [
    { vind: "sørvest", luft: hav, vaer: sterk ? "Kraftig regn og frisk vind" : "Regn og byger" },
    { vind: "sørvest", luft: hav, vaer: sterk ? "Regn og vind, mest mot fjellene" : "Skiftende vær med byger" },
    { vind: sterk ? "sørvest" : "vest", luft: "Tørrere luft som har passert fjellene", vaer: "Lite nedbør, perioder med opphold" },
  ];
}

function Symbol({ type }: { type: "jet" | "bane" | "elv" | "kjolig" | "front" | "vind" | "L" | "H" | "by" | "isobar" }) {
  return (
    <svg width="34" height="18" viewBox="0 0 34 18" aria-hidden="true" className="shrink-0">
      <rect width="34" height="18" rx="4" fill="#0f172a" />
      {type === "jet" && (
        <g>
          <line x1="3" y1="9" x2="23" y2="9" stroke="#c4b5fd" strokeWidth="6" />
          <polygon points="31,9 21,3 21,15" fill="#c4b5fd" />
        </g>
      )}
      {type === "bane" && <line x1="3" y1="9" x2="31" y2="9" stroke="#fb923c" strokeWidth="2.5" strokeDasharray="7 4" />}
      {type === "elv" && (
        <g>
          <line x1="3" y1="9" x2="23" y2="9" stroke="#34d399" strokeWidth="4" />
          <polygon points="31,9 22,4 22,14" fill="#34d399" />
        </g>
      )}
      {type === "kjolig" && (
        <g>
          <line x1="3" y1="9" x2="23" y2="9" stroke="#38bdf8" strokeWidth="3" />
          <polygon points="31,9 22,4 22,14" fill="#38bdf8" />
        </g>
      )}
      {type === "front" && (
        <g>
          <line x1="3" y1="13" x2="31" y2="13" stroke="#38bdf8" strokeWidth="2.5" />
          <polygon points="7,13 12,4 17,13" fill="#38bdf8" />
          <polygon points="19,13 24,4 29,13" fill="#38bdf8" />
        </g>
      )}
      {type === "vind" && (
        <g>
          <line x1="3" y1="9" x2="23" y2="9" stroke="#f8fafc" strokeWidth="2.5" />
          <polygon points="31,9 22,4 22,14" fill="#f8fafc" />
        </g>
      )}
      {(type === "L" || type === "H") && (
        <text x="17" y="14" fontSize="14" fontWeight="700" textAnchor="middle" fill={type === "L" ? "#f8fafc" : "#fdba74"}>
          {type}
        </text>
      )}
      {type === "by" && <circle cx="17" cy="9" r="6" fill="#facc15" />}
      {type === "isobar" && <path d="M4 14 Q17 0 30 14" fill="none" stroke="#cbd5e1" strokeWidth="1.5" />}
    </svg>
  );
}

export function JetNorgeModel() {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const [tilstand, setTilstand] = useState<Tilstand>({ arstid: "vinter", nao: 2, bolge: 25, valg: "pos" });
  const [forlatt, setForlatt] = useState(false);
  const { arstid, nao, bolge, valg } = tilstand;
  const g = geometri(tilstand);
  const vinter = arstid === "vinter";

  const endre = (ny: Partial<Tilstand>) => {
    if (valg === "gyda" || valg === "hans") setForlatt(true);
    setTilstand({ ...tilstand, ...ny, valg: null });
  };

  const naoNavn = nao >= 1 ? "positiv" : nao <= -1 ? "negativ" : "nær nøytral";
  const naoTekst = `${nao > 0 ? "+" : ""}${formater(nao, 1)}, ${naoNavn}`;
  const bolgeNavn =
    bolge >= 85 ? "omegablokkering" : bolge >= 70 ? "store bølger" : bolge >= 40 ? "tydelige Rossby-bølger" : bolge >= 15 ? "svake bølger" : "nesten rett, sonal strøm";

  let overskrift: string;
  let forklaring: string;
  if (g.hans) {
    overskrift = "Hans, forenklet skisse";
    forklaring =
      "Lavtrykket ligger nesten i ro over Sør-Sverige. Lufta går mot klokken rundt det og fører varm og fuktig luft fra sørøst og øst inn mot Østlandet. Regnet varer lenge og forsterkes der lufta løftes mot fjellene. Skissen er ikke et faktisk værkart.";
  } else if (g.gyda) {
    overskrift = "Gyda, forenklet skisse";
    forklaring =
      "En kraftig atmosfærisk elv, et smalt bånd med mye vanndamp, fører fuktig luft fra vest og sørvest mot Vestlandet og særlig Møre og Romsdal. Molde får kraftig nedbør når lufta løftes mot fjellene. Skissen er ikke et faktisk værkart.";
  } else if (g.omega) {
    overskrift = "Omegablokkering";
    forklaring =
      "Jetstrømmen følger en form som ligner den greske bokstaven Ω. Et høytrykk ligger over Skandinavia, med et lavtrykk i vest og et i øst. Den fuktige lufta ledes utenom høytrykket. Blokkeringen holder været på samme sted i flere dager.";
  } else if (nao >= 1) {
    overskrift = "Positiv NAO";
    forklaring =
      "Trykkforskjellen mellom Island og Asorene er stor. Polarjeten er sterk, og stormbanen ligger langt nord. Lavtrykk føres mot Island, Norskehavet og Norge, og mild og fuktig havluft når Vestlandet og Midt-Norge.";
  } else if (nao <= -1) {
    overskrift = "Negativ NAO";
    forklaring =
      "Trykkforskjellen mellom Island og Asorene er mindre. Polarjeten er svakere, ofte mer bølgete, og stormbanen ligger lenger sør mot Sørvest-Europa. Den atmosfæriske elven treffer ikke Norge. Nord-Europa får ofte kaldere luft, særlig om vinteren.";
  } else {
    overskrift = "Nær nøytral NAO";
    forklaring =
      "Trykkforskjellen mellom Island og Asorene er omtrent middels. Stormbanen går mellom ytterpunktene, og en svakere atmosfærisk elv kan nå Norge.";
  }

  const snittTekst =
    g.kilde === "ost"
      ? "Lufta går fra øst mot vest. Østsiden er nå luvside med kraftig nedbør, og vestsiden er leside."
      : g.kilde === "vest"
        ? "Fuktig luft løftes over fjellene og gir orografisk nedbør, altså nedbør når luft tvinges opp av terrenget. Luvsiden vender mot vinden i vest. På lesiden i øst synker lufta og blir tørrere og varmere."
        : g.omega
          ? "Høytrykket gir synkende luft og få skyer. Ingen atmosfærisk elv treffer fjellene."
          : "Ingen atmosfærisk elv treffer fjellene. Lufta over Vestlandet gir lite eller ingen orografisk nedbør.";

  const css = `
    html:not([data-tema="mork"]) .kapittel-lys .jnm-${id} {
      --color-slate-100: #f1f5f9;
      --color-slate-200: #e2e8f0;
      --color-slate-300: #cbd5e1;
      --color-slate-400: #94a3b8;
      --color-slate-600: #475569;
      --color-slate-700: #334155;
      --color-slate-800: #1e293b;
      --color-slate-900: #0f172a;
      --color-slate-950: #020617;
      --color-sky-400: #38bdf8;
      --color-sky-500: #0ea5e9;
      background:#ffffff;
      color:#0f172a;
      border-color:#cbd5e1;
    }
    html:not([data-tema="mork"]) .kapittel-lys .jnm-${id} .jnm-panel { background:#f8fafc; color:#0f172a; border-color:#cbd5e1; }
    html:not([data-tema="mork"]) .kapittel-lys .jnm-${id} .jnm-knapp { background:#f1f5f9; color:#0f172a; border-color:#64748b; }
    html:not([data-tema="mork"]) .kapittel-lys .jnm-${id} .jnm-knapp:hover { background:#e2e8f0; }
    html:not([data-tema="mork"]) .kapittel-lys .jnm-${id} .jnm-valgt { border-color:#075985; box-shadow:inset 0 0 0 1px #075985; }
    html:not([data-tema="mork"]) .kapittel-lys .jnm-${id} input[type="range"] { accent-color:#0284c7; }
    html:not([data-tema="mork"]) .kapittel-lys .jnm-${id} button:focus-visible,
    html:not([data-tema="mork"]) .kapittel-lys .jnm-${id} input:focus-visible { outline-color:#0369a1; }
    html:not([data-tema="mork"]) .kapittel-lys .jnm-${id} figure.jnm-panel {
      --color-background: #f8fafc;
      --color-foreground: #0f172a;
      --color-card: #f8fafc;
      --color-card-foreground: #0f172a;
      background:#f8fafc;
      color:#0f172a;
      border-color:#cbd5e1;
    }
  `;

  return (
    <section
      className={`jnm-${id} w-full rounded-2xl border border-slate-700 bg-slate-900 p-4 text-slate-100 sm:p-6`}
      style={{ fontFamily: '"Source Sans 3", "Source Sans Fallback", ui-sans-serif, system-ui, sans-serif' }}
      aria-labelledby={`${id}-tittel`}
    >
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <h2 id={`${id}-tittel`} className="text-2xl font-medium" style={SERIF}>
        Jetstrømmen og Norge
      </h2>
      <p className="mt-1">
        Polarjetstrømmen er et bånd med sterk vind høyt oppe, der kald luft i nord møter mildere luft i sør. Se hvordan plasseringen og formen påvirker været.
      </p>

      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Forhåndsinnstillinger">
        {VALG.map((v) => (
          <button
            key={v.id}
            type="button"
            aria-pressed={valg === v.id}
            className={knapp(valg === v.id)}
            onClick={() => {
              setForlatt(false);
              setTilstand({ arstid: v.arstid, nao: v.nao, bolge: v.bolge, valg: v.id });
            }}
          >
            {v.navn}
          </button>
        ))}
      </div>

      <div className="mt-3 grid items-start gap-3 lg:grid-cols-[minmax(0,1fr)_23rem]">
        <div className={`${PANEL} order-2 min-w-0 space-y-4 p-3 lg:order-2`}>
          <div role="group" aria-label="Årstid">
            <p className="mb-1 text-sm font-semibold">Årstid</p>
            <div className="flex gap-2">
              {(["vinter", "sommer"] as const).map((a) => (
                <button key={a} type="button" aria-pressed={arstid === a} className={knapp(arstid === a)} onClick={() => endre({ arstid: a })}>
                  {a === "vinter" ? "Vinter" : "Sommer"}
                </button>
              ))}
            </div>
            <p className="mt-1 text-sm">
              {vinter
                ? "Temperaturforskjellen mellom sør og nord er størst. Polarjeten er sterkere og ligger lenger sør."
                : "Temperaturforskjellen er mindre. Polarjeten er svakere og ligger lenger nord. NAO har størst betydning om vinteren."}
            </p>
          </div>
          <div>
            <label htmlFor={`${id}-nao`} className="flex flex-wrap justify-between gap-x-2 text-sm">
              <span className="font-semibold">NAO-indeks</span>
              <span className="font-semibold tabular-nums">{naoTekst}</span>
            </label>
            <input
              id={`${id}-nao`}
              type="range"
              min={-3}
              max={3}
              step={0.5}
              value={nao}
              aria-valuetext={naoTekst}
              onChange={(e) => endre({ nao: Number(e.target.value) })}
              className={`w-full accent-sky-400 ${FOKUS}`}
            />
            <p className="text-sm">
              NAO, den nordatlantiske oscillasjonen, beskriver forskjellen i lufttrykk mellom lavtrykket ved Island og høytrykket ved Asorene.
            </p>
          </div>
          <div>
            <label htmlFor={`${id}-bolge`} className="block text-sm font-semibold">
              Bølgehøyde og blokkering
            </label>
            <input
              id={`${id}-bolge`}
              type="range"
              min={0}
              max={100}
              step={1}
              value={bolge}
              aria-valuetext={`${bolge}, ${bolgeNavn}`}
              onChange={(e) => endre({ bolge: Number(e.target.value) })}
              className={`w-full accent-sky-400 ${FOKUS}`}
            />
            <p className="text-sm">
              <strong>
                {g.hans
                  ? "Jetstrømmen har et dypt tråg over Skandinavia"
                  : bolge >= 85
                    ? "Jetstrømmen danner en omegablokkering"
                    : bolge >= 70
                      ? "Jetstrømmen har store bølger"
                      : bolge >= 40
                        ? "Jetstrømmen har tydelige Rossby-bølger"
                        : bolge >= 15
                          ? "Jetstrømmen har svake bølger"
                          : "Jetstrømmen går nesten rett fra vest mot øst"}
              </strong>
            </p>
          </div>
          <p className="text-sm" aria-live="polite">
            {forlatt ? "Du har endret en kontroll, så kartet viser nå den generelle modellen." : ""}
          </p>
        </div>

        <figure className={`${PANEL} order-1 min-w-0 overflow-hidden lg:order-1`}>
          <figcaption className="px-3 py-2 font-semibold">
            Skjematisk kart, {vinter ? "vinter" : "sommer"}
          </figcaption>
          <Kart tilstand={tilstand} id={id} />
          <ul className="flex flex-wrap gap-x-4 gap-y-2 px-3 py-2 text-sm" aria-label="Tegnforklaring">
            <li className="flex items-center gap-2">
              <Symbol type="jet" />
              Polarjetstrømmen
            </li>
            {g.bane.length > 0 && (
              <li className="flex items-center gap-2">
                <Symbol type="bane" />
                Stormbanen
              </li>
            )}
            <li className="flex items-center gap-2">
              <Symbol type="elv" />
              Atmosfærisk elv
            </li>
            {g.front.length > 0 && (
              <li className="flex items-center gap-2">
                <Symbol type="front" />
                Kaldfront
              </li>
            )}
            {g.hans && (
              <li className="flex items-center gap-2">
                <Symbol type="vind" />
                Vind mot klokken
              </li>
            )}
            <li className="flex items-center gap-2">
              <Symbol type="L" />
              Lavtrykk
            </li>
            {g.omega && (
              <li className="flex items-center gap-2">
                <Symbol type="H" />
                Høytrykk
              </li>
            )}
            <li className="flex items-center gap-2">
              <Symbol type="isobar" />
              Isobar
            </li>
            <li className="flex items-center gap-2">
              <Symbol type="by" />1 Bergen, 2 Molde, 3 Oslo
            </li>
          </ul>
          <p className="px-3 pb-3 text-sm">
            Isobarer er linjer gjennom steder med samme lufttrykk. Stormbanen er veien lavtrykkene vanligvis følger fra vest mot øst. Et tråg er en buktning sørover i jetstrømmen, og en rygg er en buktning nordover. Store slike buktninger i vestavinden i høyden kalles Rossby-bølger. En atmosfærisk elv er et smalt bånd med mye vanndamp, som fører fuktig luft.
          </p>
        </figure>
      </div>

      <h3 className="mt-4 text-lg font-medium" style={SERIF}>
        Været på tre steder
      </h3>
      <p className="text-sm">Skjematiske beskrivelser. Vindretningen forteller hvor vinden kommer fra.</p>
      <div className="mt-2 grid gap-3 md:grid-cols-3">
        {stasjoner(tilstand).map((s, i) => (
          <article key={BYER[i].navn} className={`${PANEL} min-w-0 p-3`}>
            <h4 className="font-semibold">
              {i + 1} {BYER[i].navn}
            </h4>
            <p className="text-sm">{BYER[i].region}, skjematisk</p>
            <dl className="mt-2 space-y-1">
              {[
                ["Vind fra", s.vind],
                ["Lufttype", s.luft],
                ["Vær", s.vaer],
              ].map(([navn, verdi]) => (
                <div key={navn}>
                  <dt className="text-sm">{navn}</dt>
                  <dd className="font-semibold leading-snug">{verdi}</dd>
                </div>
              ))}
            </dl>
          </article>
        ))}
      </div>

      <div className="mt-3 grid items-start gap-3 lg:grid-cols-2">
        <figure className={`${PANEL} min-w-0 overflow-hidden`}>
          <figcaption className="px-3 py-2 font-semibold">Loddrett snitt over Vestlandet</figcaption>
          <Snitt kilde={g.kilde} svak={g.kilde === "vest" && nao < 1 && !g.gyda} omega={g.omega} id={id} />
          <ul className="flex flex-wrap gap-x-4 gap-y-2 px-3 py-2 text-sm" aria-label="Tegnforklaring">
            {!g.omega && (
              <li className="flex items-center gap-2">
                <Symbol type={g.kilde === "ingen" ? "kjolig" : "elv"} />
                {g.kilde === "ingen" ? "Kjøligere luft" : "Fuktig luft"}
            </li>
            )}
            {g.kilde !== "ingen" && (
              <>
                <li className="flex items-center gap-2">
                  <svg width="34" height="18" viewBox="0 0 34 18" aria-hidden="true" className="shrink-0">
                    <rect width="34" height="18" rx="4" fill="#0f172a" />
                    <line x1="4" y1="9" x2="30" y2="9" stroke="#fb923c" strokeWidth="4" />
                  </svg>
                  Tørrere luft på lesiden
                </li>
                <li className="flex items-center gap-2">
                  <svg width="34" height="18" viewBox="0 0 34 18" aria-hidden="true" className="shrink-0">
                    <rect width="34" height="18" rx="4" fill="#0f172a" />
                    <path d="M12 3 L9 14 M19 3 L16 14 M26 3 L23 14" stroke="#60a5fa" strokeWidth="2.5" />
                  </svg>
                  Regn
                </li>
              </>
            )}
            <li>Terrenget er skjematisk.</li>
          </ul>
          <p className="px-3 pb-3 text-sm">
            {snittTekst}
            {g.kilde !== "ingen" && " Dette henger sammen med føn i kapittel 6, der synkende luft på lesiden blir varm og tørr."}
          </p>
        </figure>
        <div className={`${PANEL} min-w-0 p-3 leading-relaxed`} aria-live="polite">
          <h3 className="text-lg font-medium" style={SERIF}>
            {overskrift}
          </h3>
          <p className="mt-1">{forklaring}</p>
          {!g.hans && !g.gyda && (
            <p className="mt-2">
              {bolge >= 85
                ? "NAO flytter mønsteret litt nordover eller sørover og endrer styrken, mens den store bølgehøyden bestemmer formen."
                : bolge >= 40
                  ? "Strømmen bukter seg tydelig. Rygger fører mildere luft nordover, og tråg fører kaldere luft sørover."
                  : "Strømmen har små buktninger og går i hovedsak fra vest mot øst."}
            </p>
          )}
          {!vinter && <p className="mt-2">NAO har størst betydning om vinteren.</p>}
        </div>
      </div>
    </section>
  );
}

export default JetNorgeModel;
