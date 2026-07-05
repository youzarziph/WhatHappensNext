"use client";

import { useState, useEffect } from "react";
import { PredictionResult } from "@/types";

interface Props {
  onResult: (result: PredictionResult) => void;
  onLoading: (loading: boolean, story?: string) => void;
}

export default function PredictionForm({ onResult, onLoading }: Props) {
  const [story, setStory] = useState("");
  const [error, setError] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleSubmit = async () => {
    setError("");
    onLoading(true, story);

    try {
      const res = await fetch("/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ story }),
      });

      const json = await res.json();

      if (!res.ok || json.error) {
        setError(json.error || "Something went wrong.");
        return;
      }

      onResult(json.data);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      onLoading(false);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
      <div style={{
        backgroundColor: "#011d1c",
        borderRadius: "16px",
        padding: "24px",
        display: "flex",
        flexDirection: "column",
        gap: "16px",
        border: "1px solid #003734",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#00827c" }} />
          <label style={{
            fontSize: "10px",
            fontWeight: 500,
            letterSpacing: "2.4px",
            textTransform: "uppercase",
            color: "#bbc7c6",
          }}>
            Your Story
          </label>
        </div>
        <textarea
          value={story}
          onChange={(e) => setStory(e.target.value)}
          onKeyDown={(e) => {if (e.key === "Enter" && !e.shiftKey) { e.preventDefault();if (story.trim().length >= 20) handleSubmit();}}}
          placeholder="Naruto has entered the battlefield. Madara has revealed his true power..."
          rows={7}
          style={{
            width: "100%",
            background: "transparent",
            border: "none",
            outline: "none",
            resize: "none",
            fontSize: "16px",
            lineHeight: 1.5,
            letterSpacing: "-0.02em",
            color: "#ffffff",
            fontFamily: "Inter, sans-serif",
          }}
        />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{
            fontSize: "11px",
            fontFamily: "JetBrains Mono, monospace",
            color: "#bbc7c6",
            letterSpacing: "1px",
          }}>
            {story.length} / 3000
          </span>
          {error && (
            <span style={{ fontSize: "12px", color: "#ef4444" }}>{error}</span>
          )}
        </div>
      </div>

      <button
        onClick={handleSubmit}
        disabled={!mounted || story.trim().length < 20}
        style={{
          width: "100%",
          background: !mounted || story.trim().length < 20
            ? "#003734"
            : "linear-gradient(90deg, #00827c, #cbfffc)",
          color: !mounted || story.trim().length < 20 ? "#bbc7c6" : "#011d1c",
          fontSize: "11px",
          fontWeight: 500,
          padding: "16px",
          borderRadius: "6px",
          border: "none",
          cursor: !mounted || story.trim().length < 20 ? "not-allowed" : "pointer",
          letterSpacing: "1.4px",
          textTransform: "uppercase",
          transition: "all 0.2s",
        }}
      >
        Predict What Happens Next →
      </button>
    </div>
  );
}
