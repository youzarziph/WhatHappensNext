import { z } from "zod";

/** Clamp a model-produced number into 0-100 instead of rejecting the whole response. */
const percent = z
  .number()
  .transform((n) => Math.min(100, Math.max(0, Math.round(n))));

export const characterSchema = z.object({
  name: z.string().min(1).max(100),
  survivalChance: percent,
});

export const evidenceSchema = z.object({
  clue: z.string(),
  significance: z.string(),
});

export const MODE_TYPES = [
  "most_likely",
  "dark_ending",
  "best_ending",
  "unexpected_twist",
  "most_emotional",
] as const;

export const predictionModeSchema = z.object({
  type: z.enum(MODE_TYPES),
  label: z.string(),
  prediction: z.string(),
  confidence: percent,
  reasoning: z.string(),
  characters: z.array(characterSchema).default([]),
});

export const predictionResultSchema = z.object({
  mainPrediction: z.string().min(1),
  confidence: percent,
  genre: z.string().default("Unknown"),
  characters: z.array(characterSchema).default([]),
  modes: z.array(predictionModeSchema).min(1),
  evidence: z.array(evidenceSchema).default([]),
  alternativeTimeline: z.string().default(""),
  whatIf: z.string().default(""),
});

export const STORY_MIN = 20;
export const STORY_MAX = 3000;

export const predictRequestSchema = z.object({
  story: z
    .string()
    .trim()
    .min(STORY_MIN, "Story is too short. Give us more to work with.")
    .max(STORY_MAX, `Story is too long. Keep it under ${STORY_MAX} characters.`),
});

export const registerSchema = z.object({
  name: z.string().trim().min(1, "Name is required.").max(80),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email("Enter a valid email address.")),
  // bcrypt only uses the first 72 bytes, so cap there.
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(72, "Password must be at most 72 characters."),
});

export const voteSchema = z.object({ type: z.enum(["up", "down"]) });
export const accuracySchema = z.object({ isCorrect: z.boolean() });
