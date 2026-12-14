import { z } from "zod";
import {
  characterSchema,
  evidenceSchema,
  predictionModeSchema,
  predictionResultSchema,
} from "@/lib/schemas";

// Types are derived from the validation schemas so they can never drift apart.
export type Character = z.infer<typeof characterSchema>;
export type Evidence = z.infer<typeof evidenceSchema>;
export type PredictionMode = z.infer<typeof predictionModeSchema>;
export type PredictionResult = z.infer<typeof predictionResultSchema>;

export interface PredictionRequest {
  story: string;
}

export interface APIResponse<T> {
  data?: T;
  error?: string;
}

/** A prediction as it reaches the client (ids/dates serialised). */
export interface PredictionDTO {
  _id: string;
  story: string;
  result: Pick<PredictionResult, "mainPrediction" | "confidence" | "genre"> &
    Partial<Omit<PredictionResult, "mainPrediction" | "confidence" | "genre">>;
  isPublic?: boolean;
  upvotes: number;
  downvotes: number;
  isCorrect?: boolean | null;
  createdAt: string;
  userId?: { name: string };
}
