import mongoose, { Schema, Document, Model } from "mongoose";

export interface IVote extends Document {
  predictionId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  type: "up" | "down";
  createdAt: Date;
}

const VoteSchema = new Schema<IVote>({
  predictionId: { type: Schema.Types.ObjectId, ref: "Prediction", required: true },
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  type: { type: String, enum: ["up", "down"], required: true },
  createdAt: { type: Date, default: Date.now },
});

VoteSchema.index({ predictionId: 1, userId: 1 }, { unique: true });

const VoteModel =
  (mongoose.models.Vote as Model<IVote> | undefined) ??
  mongoose.model<IVote>("Vote", VoteSchema);

export default VoteModel;