import clientData from "@/lib/data/quiz-client.json";
import type { MatchCluster, QuizQuestion } from "@/lib/scoring";

export interface ClientArtwork {
  src: string;
  srcSet: string | null;
  width: number | null;
  height: number | null;
  alt: string;
  credit: string | null;
  license: string | null;
  source: string | null;
  generated: boolean;
  symbolic: boolean;
}

export interface ClientSaint {
  slug: string;
  name: string;
  gender: string;
  description: string;
  heroSummary: string | null;
  feastDay: string | null;
  feastNote: string | null;
  dates: string | null;
  origin: string | null;
  patronOf: string | null;
  prayer: string | null;
  image: ClientArtwork;
}

interface QuizClientData {
  version: string;
  questions: QuizQuestion[];
  clusters: { Male: MatchCluster[]; Female: MatchCluster[] };
  saints: Record<string, ClientSaint>;
}

const data = clientData as unknown as QuizClientData;

export const QUIZ_QUESTIONS: QuizQuestion[] = data.questions;
export const QUIZ_CLUSTERS = data.clusters;
export const QUIZ_SAINTS: Record<string, ClientSaint> = data.saints;
export const MATCHING_VERSION_LABEL: string = data.version;

/** Total steps a visitor completes, including the opening question. */
export const QUIZ_TOTAL_STEPS = QUIZ_QUESTIONS.length + 1;

export function clientSaint(slug: string): ClientSaint | null {
  return QUIZ_SAINTS[slug] ?? null;
}
