import { connectDB } from "@/lib/mongodb";
import PredictionModel from "@/models/Prediction";
import { PredictionResult } from "@/types";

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
  const skip = (page - 1) * limit;

  const query: any = { userId };

  if (search) {
    query.$or = [
      { story: { $regex: search, $options: "i" } },
      { "result.genre": { $regex: search, $options: "i" } },
      { "result.mainPrediction": { $regex: search, $options: "i" } },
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
      p.result.modes.forEach((m: any) => {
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