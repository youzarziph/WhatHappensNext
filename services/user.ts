import { isValidObjectId } from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { UserFacingError } from "@/lib/errors";
import { escapeRegex } from "@/lib/utils";
import PredictionModel from "@/models/Prediction";
import VoteModel from "@/models/Vote";
import type { PredictionResult } from "@/types";

const assertValidId = (id: string) => {
  if (!isValidObjectId(id)) throw new UserFacingError("Prediction not found.", 404);
};

export const savePrediction = async (
  userId: string,
  story: string,
  result: PredictionResult
) => {
  await connectDB();
  await PredictionModel.create({ userId, story, result });
};

export const getUserPredictions = async (
  userId: string,
  page: number = 1,
  search: string = ""
) => {
  await connectDB();

  const limit = 5;
  page = Number.isFinite(page) && page >= 1 ? Math.floor(page) : 1;
  const skip = (page - 1) * limit;

  const query: Record<string, unknown> = { userId };

  const term = search.trim().slice(0, 100);
  if (term) {
    const pattern = escapeRegex(term);
    query.$or = [
      { story: { $regex: pattern, $options: "i" } },
      { "result.genre": { $regex: pattern, $options: "i" } },
      { "result.mainPrediction": { $regex: pattern, $options: "i" } },
    ];
  }

  const [predictions, total] = await Promise.all([
    PredictionModel.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    PredictionModel.countDocuments(query),
  ]);

  return {
    predictions,
    total,
    pages: Math.ceil(total / limit),
    page,
  };
};
 
export const getDashboardStats = async (userId: string) => {
  await connectDB();

  const predictions = await PredictionModel.find({ userId }).lean();

  const total = predictions.length;

  if (total === 0) {
    return {
      total: 0,
      avgConfidence: 0,
      topGenre: "N/A",
      genreBreakdown: [],
      predictionsOverTime: [],
      modeUsage: [],
      confidenceTrend: [],
      activityHeatmap: [],
    };
  }

  const avgConfidence = Math.round(
    predictions.reduce((sum, p) => sum + p.result.confidence, 0) / total
  );

  const genreCounts: Record<string, number> = {};
  predictions.forEach((p) => {
    const g = p.result.genre || "Unknown";
    genreCounts[g] = (genreCounts[g] || 0) + 1;
  });

  const topGenre = Object.entries(genreCounts).sort((a, b) => b[1] - a[1])[0][0];

  const genreBreakdown = Object.entries(genreCounts).map(([genre, count]) => ({
    genre,
    count,
  }));

  const timeCounts: Record<string, { count: number; totalConfidence: number }> = {};
  predictions.forEach((p) => {
    const date = new Date(p.createdAt).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
    if (!timeCounts[date]) timeCounts[date] = { count: 0, totalConfidence: 0 };
    timeCounts[date].count += 1;
    timeCounts[date].totalConfidence += p.result.confidence;
  });

  const predictionsOverTime = Object.entries(timeCounts).map(([date, data]) => ({
    date,
    count: data.count,
  }));

  const confidenceTrend = Object.entries(timeCounts).map(([date, data]) => ({
    date,
    avgConfidence: Math.round(data.totalConfidence / data.count),
  }));

  // Mode usage
  const modeCounts: Record<string, number> = {
    most_likely: 0,
    dark_ending: 0,
    best_ending: 0,
    unexpected_twist: 0,
    most_emotional: 0,
  };

  predictions.forEach((p) => {
    if (p.result.modes && Array.isArray(p.result.modes)) {
      p.result.modes.forEach((m) => {
        if (modeCounts[m.type] !== undefined) modeCounts[m.type]++;
      });
    }
  });

  const modeLabels: Record<string, string> = {
    most_likely: "Most Likely",
    dark_ending: "Dark Ending",
    best_ending: "Best Ending",
    unexpected_twist: "Unexpected",
    most_emotional: "Emotional",
  };

  const modeUsage = Object.entries(modeCounts).map(([type, count]) => ({
    mode: modeLabels[type] || type,
    count,
  }));

  // Activity heatmap — last 52 weeks
  const heatmap: Record<string, number> = {};
  const now = new Date();
  for (let i = 364; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().split("T")[0];
    heatmap[key] = 0;
  }

  predictions.forEach((p) => {
    const key = new Date(p.createdAt).toISOString().split("T")[0];
    if (heatmap[key] !== undefined) heatmap[key]++;
  });

  const activityHeatmap = Object.entries(heatmap).map(([date, count]) => ({
    date,
    count,
  }));

  return {
    total,
    avgConfidence,
    topGenre,
    genreBreakdown,
    predictionsOverTime,
    confidenceTrend,
    modeUsage,
    activityHeatmap,
  };
};
 
export const getPublicPredictions = async (
  page: number = 1,
  genre: string = "",
  sort: string = "top"
) => {
  await connectDB();

  const limit = 10;
  page = Number.isFinite(page) && page >= 1 ? Math.floor(page) : 1;
  const skip = (page - 1) * limit;

  const query: Record<string, unknown> = { isPublic: true };
  const g = genre.trim().slice(0, 50);
  if (g) query["result.genre"] = { $regex: escapeRegex(g), $options: "i" };

  // _id is a tiebreaker so pagination order is stable when scores are equal.
  const sortOption: Record<string, 1 | -1> =
    sort === "top"
      ? { upvotes: -1, createdAt: -1, _id: -1 }
      : { createdAt: -1, _id: -1 };

  const [predictions, total] = await Promise.all([
    PredictionModel.find(query)
      .sort(sortOption)
      .skip(skip)
      .limit(limit)
      .populate("userId", "name")
      .lean(),
    PredictionModel.countDocuments(query),
  ]);

  return {
    predictions,
    total,
    pages: Math.ceil(total / limit),
    page,
  };
};

/** Publish / unpublish. Only the owner can do this: ownership is part of the query itself. */
export const togglePublic = async (predictionId: string, userId: string) => {
  assertValidId(predictionId);
  await connectDB();

  const prediction = await PredictionModel.findOne({ _id: predictionId, userId })
    .select("isPublic")
    .lean();
  if (!prediction) throw new UserFacingError("Prediction not found.", 404);

  const isPublic = !prediction.isPublic;
  await PredictionModel.updateOne({ _id: predictionId, userId }, { $set: { isPublic } });
  return isPublic;
};

/** Mark a prediction as having come true / not. Owner only. */
export const setAccuracy = async (
  predictionId: string,
  userId: string,
  isCorrect: boolean
) => {
  assertValidId(predictionId);
  await connectDB();

  const updated = await PredictionModel.findOneAndUpdate(
    { _id: predictionId, userId },
    { $set: { isCorrect } },
    { returnDocument: "after" }
  ).lean();
  if (!updated) throw new UserFacingError("Prediction not found.", 404);
  return isCorrect;
};

/**
 * Cast, change or remove a vote. Counters on the prediction are recomputed from the
 * Vote collection after every change, so they can never drift out of sync.
 */
export const votePrediction = async (
  predictionId: string,
  userId: string,
  type: "up" | "down"
) => {
  assertValidId(predictionId);
  await connectDB();

  const prediction = await PredictionModel.findOne({ _id: predictionId, isPublic: true })
    .select("userId")
    .lean();
  if (!prediction) throw new UserFacingError("Prediction not found.", 404);
  if (String(prediction.userId) === userId) {
    throw new UserFacingError("You can't vote on your own prediction.", 403);
  }

  const existing = await VoteModel.findOne({ predictionId, userId });
  let action: "added" | "changed" | "removed";

  if (existing && existing.type === type) {
    await VoteModel.deleteOne({ _id: existing._id });
    action = "removed";
  } else {
    // Upsert is safe against double-clicks racing past the unique index.
    await VoteModel.updateOne(
      { predictionId, userId },
      { $set: { type } },
      { upsert: true }
    );
    action = existing ? "changed" : "added";
  }

  const [upvotes, downvotes] = await Promise.all([
    VoteModel.countDocuments({ predictionId, type: "up" }),
    VoteModel.countDocuments({ predictionId, type: "down" }),
  ]);
  await PredictionModel.updateOne({ _id: predictionId }, { $set: { upvotes, downvotes } });

  return { action, upvotes, downvotes };
};

export interface LeaderboardEntry {
  _id: unknown;
  name: string;
  totalUpvotes: number;
  totalPredictions: number;
  avgConfidence: number;
}

export const getLeaderboard = async () => {
  await connectDB();

  const result = await PredictionModel.aggregate<LeaderboardEntry>([
    { $match: { isPublic: true } },
    {
      $group: {
        _id: "$userId",
        totalUpvotes: { $sum: "$upvotes" },
        totalPredictions: { $sum: 1 },
        avgConfidence: { $avg: "$result.confidence" },
      },
    },
    { $sort: { totalUpvotes: -1 } },
    { $limit: 10 },
    {
      $lookup: {
        from: "users",
        localField: "_id",
        foreignField: "_id",
        as: "user",
      },
    },
    { $unwind: "$user" },
    {
      $project: {
        name: "$user.name",
        totalUpvotes: 1,
        totalPredictions: 1,
        avgConfidence: { $round: ["$avgConfidence", 0] },
      },
    },
  ]);

  return result;
};

export const getUserStreak = async (userId: string) => {
  await connectDB();

  const predictions = await PredictionModel.find({ userId })
    .sort({ createdAt: -1 })
    .lean();

  if (predictions.length === 0) return { current: 0, longest: 0 };

  const dates = [...new Set(
    predictions.map(p => new Date(p.createdAt).toISOString().split("T")[0])
  )].sort().reverse();

  let currentStreak = 0;
  let longestStreak = 0;
  let tempStreak = 1;

  const today = new Date().toISOString().split("T")[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];

  if (dates[0] !== today && dates[0] !== yesterday) {
    currentStreak = 0;
  } else {
    currentStreak = 1;
    for (let i = 1; i < dates.length; i++) {
      const prev = new Date(dates[i - 1]);
      const curr = new Date(dates[i]);
      const diff = (prev.getTime() - curr.getTime()) / 86400000;
      if (diff === 1) {
        currentStreak++;
      } else {
        break;
      }
    }
  }

  for (let i = 1; i < dates.length; i++) {
    const prev = new Date(dates[i - 1]);
    const curr = new Date(dates[i]);
    const diff = (prev.getTime() - curr.getTime()) / 86400000;
    if (diff === 1) {
      tempStreak++;
      longestStreak = Math.max(longestStreak, tempStreak);
    } else {
      tempStreak = 1;
    }
  }

  longestStreak = Math.max(longestStreak, currentStreak);

  return { current: currentStreak, longest: longestStreak };
};