"use client";

import { useState } from "react";

interface Props {
  predictionId: string;
  initialAccuracy?: boolean | null;
}

export default function AccuracyButton({ predictionId, initialAccuracy = null }: Props) {
  const [accuracy, setAccuracy] = useState<boolean | null>(initialAccuracy);
  const [loading, setLoading] = useState(false);

  const handleMark = async (isCorrect: boolean) => {
    if (loading) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/predictions/${predictionId}/accuracy`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isCorrect }),
      });
      if (res.ok) setAccuracy(isCorrect);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
      <span style={{ fontSize: "10px", color: "#bbc7c6", letterSpacing: "1px", textTransform: "uppercase" }}>
        Accurate?
      </span>
      <button
        onClick={() => handleMark(true)}
        disabled={loading}
        style={{
          fontSize: "10px",
          fontWeight: 500,
          letterSpacing: "1px",
          textTransform: "uppercase",
          padding: "3px 10px",
          borderRadius: "6px",
          border: `1px solid ${accuracy === true ? "#00827c" : "#003734"}`,
          backgroundColor: accuracy === true ? "#003734" : "transparent",
          color: accuracy === true ? "#cbfffc" : "#bbc7c6",
          cursor: loading ? "not-allowed" : "pointer",
          fontFamily: "Inter, sans-serif",
          transition: "all 0.2s",
        }}
      >
        Yes
      </button>
      <button
        onClick={() => handleMark(false)}
        disabled={loading}
        style={{
          fontSize: "10px",
          fontWeight: 500,
          letterSpacing: "1px",
          textTransform: "uppercase",
          padding: "3px 10px",
          borderRadius: "6px",
          border: `1px solid ${accuracy === false ? "#7f0000" : "#003734"}`,
          backgroundColor: accuracy === false ? "#1a0000" : "transparent",
          color: accuracy === false ? "#ff8080" : "#bbc7c6",
          cursor: loading ? "not-allowed" : "pointer",
          fontFamily: "Inter, sans-serif",
          transition: "all 0.2s",
        }}
      >
        No
      </button>
    </div>
  );
}