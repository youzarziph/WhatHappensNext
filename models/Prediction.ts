import mongoose, { Schema, Document, Model } from "mongoose";
import type { PredictionResult } from "@/types";

export interface IPrediction extends Document {
  userId: mongoose.Types.ObjectId;
  story: string;
  result: PredictionResult;
  isPublic: boolean;
  upvotes: number;
  downvotes: number;
  isCorrect: boolean | null;
  createdAt: Date;
}

const CharacterSchema = new Schema(
  { name: String, survivalChance: Number },
  { _id: false }
);

const PredictionSchema = new Schema<IPrediction>({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  story: { type: String, required: true },
  result: {
    mainPrediction: String,
    confidence: Number,
    genre: String,
    characters: [CharacterSchema],
    modes: [
      new Schema(
        {
          type: { type: String },
          label: String,
          prediction: String,
          confidence: Number,
          reasoning: String,
          characters: [CharacterSchema],
        },
        { _id: false }
      ),
    ],
    evidence: [new Schema({ clue: String, significance: String }, { _id: false })],
    alternativeTimeline: String,
    whatIf: String,
  },
  isPublic: { type: Boolean, default: false },
  upvotes: { type: Number, default: 0 },
  downvotes: { type: Number, default: 0 },
  isCorrect: { type: Boolean, default: null },
  createdAt: { type: Date, default: Date.now },
});

// History page: a user's predictions, newest first.
PredictionSchema.index({ userId: 1, createdAt: -1 });
// Community page: public predictions by votes / recency.
PredictionSchema.index({ isPublic: 1, upvotes: -1, createdAt: -1 });
PredictionSchema.index({ isPublic: 1, createdAt: -1 });

const PredictionModel =
  (mongoose.models.Prediction as Model<IPrediction> | undefined) ??
  mongoose.model<IPrediction>("Prediction", PredictionSchema);

export default PredictionModel;
