"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  CartesianGrid,
} from "recharts";

interface Props {
  genreBreakdown: { genre: string; count: number }[];
  predictionsOverTime: { date: string; count: number }[];
  confidenceTrend: { date: string; avgConfidence: number }[];
  modeUsage: { mode: string; count: number }[];
  activityHeatmap: { date: string; count: number }[];
}

const COLORS = ["#00827c", "#cbfffc", "#004a47", "#bbc7c6", "#edfffe", "#003734"];

const MODE_COLORS: Record<string, string> = {
  "Most Likely": "#cbfffc",
  "Dark Ending": "#ff8080",
  "Best Ending": "#80ffb0",
  "Unexpected": "#ffd080",
  "Emotional": "#d080ff",
};

const cardStyle = {
  background: "#011d1c",
  borderRadius: "16px",
  padding: "24px",
  border: "1px solid #003734",
};

const labelStyle = {
  display: "flex",
  alignItems: "center",
  gap: "8px",
  marginBottom: "20px",
};

interface TooltipProps {
  active?: boolean;
  payload?: { value?: number | string }[];
  label?: string | number;
}

const CustomTooltip = ({ active, payload, label }: TooltipProps) => {
  if (active && payload && payload.length) {
    return (
      <div style={{ background: "#003734", border: "1px solid #00827c", borderRadius: "8px", padding: "8px 14px" }}>
        <p style={{ fontSize: "11px", color: "#bbc7c6", margin: "0 0 4px 0" }}>{label}</p>
        <p style={{ fontSize: "13px", color: "#cbfffc", margin: 0, fontWeight: 500 }}>{payload[0].value}</p>
      </div>
    );
  }
  return null;
};

const getHeatmapColor = (count: number) => {
  if (count === 0) return "#003734";
  if (count === 1) return "#005a56";
  if (count === 2) return "#00827c";
  if (count >= 3) return "#cbfffc";
  return "#003734";
};

export default function DashboardCharts({
  genreBreakdown,
  predictionsOverTime,
  confidenceTrend,
  modeUsage,
  activityHeatmap,
}: Props) {

  const weeks: { date: string; count: number }[][] = [];
  for (let i = 0; i < activityHeatmap.length; i += 7) {
    weeks.push(activityHeatmap.slice(i, i + 7));
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>

      {/* Row 1: Predictions over time + Confidence trend */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>

        <div style={cardStyle}>
          <div style={labelStyle}>
            <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#00827c" }} />
            <span style={{ fontSize: "10px", fontWeight: 500, letterSpacing: "2px", textTransform: "uppercase", color: "#bbc7c6" }}>
              Predictions Over Time
            </span>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={predictionsOverTime} barSize={16}>
              <XAxis dataKey="date" tick={{ fill: "#bbc7c6", fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#bbc7c6", fontSize: 10 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(0,130,124,0.1)" }} />
              <defs>
                <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#cbfffc" />
                  <stop offset="100%" stopColor="#00827c" />
                </linearGradient>
              </defs>
              <Bar dataKey="count" fill="url(#barGrad)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div style={cardStyle}>
          <div style={labelStyle}>
            <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#00827c" }} />
            <span style={{ fontSize: "10px", fontWeight: 500, letterSpacing: "2px", textTransform: "uppercase", color: "#bbc7c6" }}>
              Confidence Trend
            </span>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={confidenceTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#003734" />
              <XAxis dataKey="date" tick={{ fill: "#bbc7c6", fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#bbc7c6", fontSize: 10 }} axisLine={false} tickLine={false} domain={[0, 100]} />
              <Tooltip content={<CustomTooltip />} />
              <defs>
                <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#00827c" />
                  <stop offset="100%" stopColor="#cbfffc" />
                </linearGradient>
              </defs>
              <Line type="monotone" dataKey="avgConfidence" stroke="url(#lineGrad)" strokeWidth={2} dot={{ fill: "#cbfffc", r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Row 2: Genre breakdown + Mode usage */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>

        <div style={cardStyle}>
          <div style={labelStyle}>
            <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#00827c" }} />
            <span style={{ fontSize: "10px", fontWeight: 500, letterSpacing: "2px", textTransform: "uppercase", color: "#bbc7c6" }}>
              Genre Breakdown
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <ResponsiveContainer width="50%" height={160}>
              <PieChart>
                <Pie data={genreBreakdown} dataKey="count" nameKey="genre" cx="50%" cy="50%" innerRadius={40} outerRadius={70} paddingAngle={3}>
                  {genreBreakdown.map((_, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: "#003734", border: "none", borderRadius: "8px", color: "#fff", fontSize: "12px" }} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "6px" }}>
              {genreBreakdown.map((item, index) => (
                <div key={item.genre} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <div style={{ width: "8px", height: "8px", borderRadius: "2px", background: COLORS[index % COLORS.length], flexShrink: 0 }} />
                  <span style={{ fontSize: "11px", color: "#bbc7c6", flex: 1 }}>{item.genre}</span>
                  <span style={{ fontSize: "11px", color: "#cbfffc" }}>{item.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={cardStyle}>
          <div style={labelStyle}>
            <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#00827c" }} />
            <span style={{ fontSize: "10px", fontWeight: 500, letterSpacing: "2px", textTransform: "uppercase", color: "#bbc7c6" }}>
              Prediction Mode Usage
            </span>
          </div>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={modeUsage} layout="vertical" barSize={12}>
              <XAxis type="number" tick={{ fill: "#bbc7c6", fontSize: 10 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <YAxis type="category" dataKey="mode" tick={{ fill: "#bbc7c6", fontSize: 10 }} axisLine={false} tickLine={false} width={70} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(0,130,124,0.1)" }} />
              <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                {modeUsage.map((entry, index) => (
                  <Cell key={index} fill={MODE_COLORS[entry.mode] || "#00827c"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Row 3: Activity heatmap */}
      <div style={cardStyle}>
        <div style={labelStyle}>
          <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#00827c" }} />
          <span style={{ fontSize: "10px", fontWeight: 500, letterSpacing: "2px", textTransform: "uppercase", color: "#bbc7c6" }}>
            Activity — Last 12 Months
          </span>
        </div>
        <div style={{ display: "flex", gap: "3px", overflowX: "auto", paddingBottom: "8px" }}>
          {weeks.map((week, wi) => (
            <div key={wi} style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
              {week.map((day, di) => (
                <div
                  key={di}
                  title={`${day.date}: ${day.count} prediction${day.count !== 1 ? "s" : ""}`}
                  style={{
                    width: "12px",
                    height: "12px",
                    borderRadius: "2px",
                    backgroundColor: getHeatmapColor(day.count),
                    transition: "transform 0.1s",
                    cursor: "default",
                  }}
                />
              ))}
            </div>
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "6px", marginTop: "8px" }}>
          <span style={{ fontSize: "10px", color: "#bbc7c6" }}>Less</span>
          {["#003734", "#005a56", "#00827c", "#cbfffc"].map((c, i) => (
            <div key={i} style={{ width: "12px", height: "12px", borderRadius: "2px", backgroundColor: c }} />
          ))}
          <span style={{ fontSize: "10px", color: "#bbc7c6" }}>More</span>
        </div>
      </div>

    </div>
  );
}
