/**
 * Bare for serveren (importeres fra server-data.ts). Ferdige, faglig kontrollerte og
 * språkvaskede løsningsforslag fra GeoBOT2 og Pedagog, lagt inn ordrett.
 * Kilde: /workspace/geofag2-eksamen-kontroll/losning-vasket/<SETT>.md (8.12.2026).
 */
import eksempel from "./eksempel.md?raw";
import h2023 from "./h2023.md?raw";
import h2024 from "./h2024.md?raw";
import h2025 from "./h2025.md?raw";
import h2026 from "./h2026.md?raw";
import v2024 from "./v2024.md?raw";
import v2025 from "./v2025.md?raw";
import v2026 from "./v2026.md?raw";

export const LOSNING_MD: Record<string, string> = {
  v2026,
  h2026,
  h2025,
  v2025,
  h2024,
  v2024,
  h2023,
  eksempel,
};
