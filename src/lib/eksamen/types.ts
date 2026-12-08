export type ExamKind = "eksamen" | "eksempel";
export type TaskKind = "interaktiv" | "skrive";

export type ExamTask = {
  number: number;
  title: string;
  kind: TaskKind;
  needsFigure: boolean;
  /** Udirs oppgavetekst slik den er hentet. Kan være tom når bare et sammendrag finnes. */
  prompt: string;
  /** «md»: prompt er markdown (avskrift med tabeller og lister). Standard er ren tekst. */
  format?: "md";
  /**
   * Resten av oppgaven gjengitt i egne ord (ikke Udirs ordlyd), ordrett fra GeoBOT2s
   * oppgaveoversikt. Vises i en egen, merket boks under oppgaveteksten.
   */
  supplement?: string;
  /** Innledning til et nytt tema, vist øverst i første oppgave i temaet (markdown). */
  themeIntro?: string;
};

export type ExamSet = {
  slug: string;
  label: string;
  season: "H" | "V" | null;
  year: number | null;
  kind: ExamKind;
  complete: boolean;
  officialUrl: string;
  /** Whether interactive keys were checked against published Udir forhåndssensur/sensorveiledning. */
  fasitSource: "udir" | "eget";
  themes: string[];
  tasks: ExamTask[];
  /** Informasjonssiden foran oppgavene (markdown), når den er avskrevet. */
  intro?: string;
  /** Kildelista bakerst i settet (markdown), når den er avskrevet. */
  sources?: string;
};
