export interface Character {
  name: string;
  survivalChance: number;
}

export interface Evidence {
  clue: string;
  significance: string;
}

export interface PredictionMode {
  type: "most_likely" | "dark_ending" | "best_ending" | "unexpected_twist" | "most_emotional";
  label: string;
  prediction: string;
  confidence: number;
  reasoning: string;
  characters: Character[];
}

export interface PredictionResult {
  mainPrediction: string;
  confidence: number;
  characters: Character[];
  alternativeTimeline: string;
  genre: string;
  modes: PredictionMode[];
  evidence: Evidence[];
  whatIf: string;
}

export interface PredictionRequest {
  story: string;
  mode?: string;
}

export interface APIResponse<T> {
  data?: T;
  error?: string;
}