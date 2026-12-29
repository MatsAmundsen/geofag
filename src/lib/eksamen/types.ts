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
   * «nedtrekk»: prompt er ren tekst der alternativene i nedtrekksmenyer (gruppene som starter med
   * «la stå tom») vises som en tydelig valgliste. Bare visning. Ingen tekst endres.
   */
  promptFormat?: "nedtrekk";
  /**
   * Udirs ordrette oppgavetekst (markdown) som ikke ligger i `prompt`. Vises i en egen boks under
   * oppgaveteksten med kilden «Utdanningsdirektoratet, eksamen REA3043 <semester år>». Figurplasser er
   * blockquote: kursiv beskrivelse, så Udirs bildetekst og kildelinje.
   */
  supplement?: string;
  /**
   * Om supplement er hele oppgaveteksten («hel») eller resten etter `prompt` («rest»). Standard:
   * «hel» når `prompt` er tom, ellers «rest».
   */
  supplementPart?: "hel" | "rest";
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
