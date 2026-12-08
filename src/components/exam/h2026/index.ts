/** Figurene til H2026 utgjør flere hundre kB, så de lastes bare på H2026-siden. */
import { lazy } from "react";
export const H2026TaskFigureLazy = lazy(() => import("./task-figure").then((m) => ({ default: m.H2026TaskFigure })));
/** Oppgavene som har egen figur (holdes i synk med scripts/build-h2026-figures.mts). */
export const H2026_FIGURE_TASKS = new Set([3, 5, 6, 8, 9, 12, 13, 18, 19, 21, 22, 24]);
