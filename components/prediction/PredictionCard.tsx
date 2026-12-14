"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { PredictionDTO } from "@/types";

interface Props {
  prediction: PredictionDTO;
  showVotes?: boolean;
  onVote?: (id: string, type: "up" | "down") => void;
  votedIds?: Record<string, "up" | "down">;
  isLoggedIn?: boolean;
}

const ConfidenceBar = ({ value }: { value: number }) => (
  <div style={{ width: "100%", backgroundColor: "#003734", borderRadius: "99px", height: "3px" }}>
    <div style={{ width: `${value}%`, height: "3px", borderRadius: "99px", background: "linear-gradient(90deg, #00827c, #cbfffc)" }} />
  </div>
);

export default function PredictionCard({ prediction: p, showVotes, onVote, votedIds = {}, isLoggedIn }: Props) {
  const [expanded, setExpanded] = useState(false);
  const [accuracy, setAccuracy] = useState<boolean | null>(p.isCorrect ?? null);
  const [accuracyLoading, setAccuracyLoading] = useState(false);

  const handleAccuracy = async (isCorrect: boolean) => {
    if (!isLoggedIn || accuracyLoading) return;
    setAccuracyLoading(true);
    try {
      const res = await fetch(`/api/predictions/${p._id}/accuracy`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isCorrect }),
      });
      if (res.ok) setAccuracy(isCorrect);
    } finally {
      setAccuracyLoading(false);
    }
  };

  return (
    <motion.div
      layout
      style={{
        backgroundColor: "#011d1c",
        border: "1px solid #003734",
        borderRadius: "16px",
        overflow: "hidden",
        cursor: "pointer",
      }}
      whileHover={{ borderColor: "#00827c" }}
      transition={{ duration: 0.2 }}
    >
      {/* Main row */}
      <div
        onClick={() => setExpanded(!expanded)}
        style={{ padding: "20px 24px", display: "flex", gap: "16px" }}
      >
        {/* Vote column */}
        {showVotes && (
          <div
            style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", flexShrink: 0, minWidth: "32px" }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => onVote?.(p._id, "up")}
              disabled={!isLoggedIn}
              style={{ background: "none", border: "none", padding: "2px", color: votedIds[p._id] === "up" ? "#cbfffc" : "#bbc7c6", cursor: isLoggedIn ? "pointer" : "not-allowed", fontSize: "12px", lineHeight: 1, transition: "color 0.2s" }}
            >▲</button>
            <span style={{ fontSize: "12px", color: (p.upvotes - p.downvotes) > 0 ? "#cbfffc" : (p.upvotes - p.downvotes) < 0 ? "#ff8080" : "#bbc7c6", fontFamily: "JetBrains Mono, monospace", fontWeight: 500 }}>
              {p.upvotes - p.downvotes}
            </span>
            <button
              onClick={() => onVote?.(p._id, "down")}
              disabled={!isLoggedIn}
              style={{ background: "none", border: "none", padding: "2px", color: votedIds[p._id] === "down" ? "#ff8080" : "#bbc7c6", cursor: isLoggedIn ? "pointer" : "not-allowed", fontSize: "12px", lineHeight: 1, transition: "color 0.2s" }}
            >▼</button>
          </div>
        )}

        {/* Content */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px", flexWrap: "wrap" }}>
            <span style={{ fontSize: "10px", fontWeight: 500, letterSpacing: "1.4px", textTransform: "uppercase", background: "linear-gradient(90deg, #cbfffc, #edfffe)", color: "#011d1c", borderRadius: "6px", padding: "3px 10px" }}>
              {p.result.genre}
            </span>
            {p.userId?.name && (
              <span style={{ fontSize: "11px", color: "#bbc7c6" }}>by {p.userId.name}</span>
            )}
            <span style={{ fontSize: "11px", color: "#bbc7c6", marginLeft: "auto" }}>
              {new Date(p.createdAt).toLocaleDateString()}
            </span>
            <span style={{ fontSize: "11px", color: expanded ? "#cbfffc" : "#bbc7c6", transition: "color 0.2s" }}>
              {expanded ? "▲" : "▼"}
            </span>
          </div>

          <p style={{ fontSize: "13px", color: "#bbc7c6", margin: "0 0 6px 0", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {p.story}
          </p>

          <p style={{ fontSize: "14px", color: "#ffffff", margin: 0, lineHeight: 1.5 }}>
            {p.result.mainPrediction}
          </p>

          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "10px" }}>
            <span style={{ fontSize: "10px", color: "#bbc7c6", letterSpacing: "1px", textTransform: "uppercase" }}>Confidence</span>
            <span style={{ fontSize: "11px", color: "#cbfffc", fontFamily: "JetBrains Mono, monospace" }}>{p.result.confidence}%</span>
          </div>
        </div>
      </div>

      {/* Expanded content */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            style={{ overflow: "hidden" }}
          >
            <div style={{ padding: "0 24px 24px", display: "flex", flexDirection: "column", gap: "16px", borderTop: "1px solid #003734" }}>

              {/* Full story */}
              <div style={{ paddingTop: "16px" }}>
                <p style={{ fontSize: "10px", fontWeight: 500, letterSpacing: "2px", textTransform: "uppercase", color: "#bbc7c6", margin: "0 0 8px 0" }}>Full Story</p>
                <p style={{ fontSize: "13px", color: "#bbc7c6", margin: 0, lineHeight: 1.6 }}>{p.story}</p>
              </div>

              {/* Characters */}
              {p.result.characters && p.result.characters.length > 0 && (
                <div>
                  <p style={{ fontSize: "10px", fontWeight: 500, letterSpacing: "2px", textTransform: "uppercase", color: "#bbc7c6", margin: "0 0 12px 0" }}>Survival Chances</p>
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    {p.result.characters.map((char) => (
                      <div key={char.name} style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        <span style={{ fontSize: "13px", color: "#fff", minWidth: "100px" }}>{char.name}</span>
                        <div style={{ flex: 1 }}><ConfidenceBar value={char.survivalChance} /></div>
                        <span style={{ fontSize: "11px", color: "#cbfffc", fontFamily: "JetBrains Mono, monospace" }}>{char.survivalChance}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* What If */}
              {p.result.whatIf && (
                <div style={{ backgroundColor: "#003734", borderRadius: "10px", padding: "14px 16px" }}>
                  <p style={{ fontSize: "10px", fontWeight: 500, letterSpacing: "2px", textTransform: "uppercase", color: "#cbfffc", margin: "0 0 8px 0" }}>What If?</p>
                  <p style={{ fontSize: "13px", color: "#bbc7c6", margin: 0, lineHeight: 1.6 }}>{p.result.whatIf}</p>
                </div>
              )}

              {/* Alternative timeline */}
              {p.result.alternativeTimeline && (
                <div style={{ backgroundColor: "#011d1c", border: "1px solid #003734", borderRadius: "10px", padding: "14px 16px" }}>
                  <p style={{ fontSize: "10px", fontWeight: 500, letterSpacing: "2px", textTransform: "uppercase", color: "#bbc7c6", margin: "0 0 8px 0" }}>Alternative Timeline</p>
                  <p style={{ fontSize: "13px", color: "#bbc7c6", margin: 0, lineHeight: 1.6 }}>{p.result.alternativeTimeline}</p>
                </div>
              )}

              {/* Accuracy voting */}
              <div style={{ display: "flex", alignItems: "center", gap: "8px", paddingTop: "8px", borderTop: "1px solid #003734" }}>
                <span style={{ fontSize: "10px", color: "#bbc7c6", letterSpacing: "1px", textTransform: "uppercase" }}>
                  Was this accurate?
                </span>
                <button
                  onClick={(e) => { e.stopPropagation(); handleAccuracy(true); }}
                  disabled={!isLoggedIn || accuracyLoading}
                  style={{
                    fontSize: "10px",
                    fontWeight: 500,
                    letterSpacing: "1px",
                    textTransform: "uppercase",
                    padding: "4px 12px",
                    borderRadius: "6px",
                    border: `1px solid ${accuracy === true ? "#00827c" : "#003734"}`,
                    backgroundColor: accuracy === true ? "#003734" : "transparent",
                    color: accuracy === true ? "#cbfffc" : "#bbc7c6",
                    cursor: isLoggedIn ? "pointer" : "not-allowed",
                    fontFamily: "Inter, sans-serif",
                    transition: "all 0.2s",
                  }}
                >
                  Yes
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); handleAccuracy(false); }}
                  disabled={!isLoggedIn || accuracyLoading}
                  style={{
                    fontSize: "10px",
                    fontWeight: 500,
                    letterSpacing: "1px",
                    textTransform: "uppercase",
                    padding: "4px 12px",
                    borderRadius: "6px",
                    border: `1px solid ${accuracy === false ? "#7f0000" : "#003734"}`,
                    backgroundColor: accuracy === false ? "#1a0000" : "transparent",
                    color: accuracy === false ? "#ff8080" : "#bbc7c6",
                    cursor: isLoggedIn ? "pointer" : "not-allowed",
                    fontFamily: "Inter, sans-serif",
                    transition: "all 0.2s",
                  }}
                >
                  No
                </button>
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
