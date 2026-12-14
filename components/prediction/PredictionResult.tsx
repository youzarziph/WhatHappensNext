"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { PredictionResult as TPredictionResult } from "@/types";

interface Props {
  result: TPredictionResult;
  story: string;
  onReset: () => void;
  onRepredict: (newStory: string) => void;
}

const modeColors: Record<string, { bg: string; color: string; border: string }> = {
  most_likely:      { bg: "#003734", color: "#cbfffc", border: "#00827c" },
  dark_ending:      { bg: "#1a0000", color: "#ff8080", border: "#7f0000" },
  best_ending:      { bg: "#001a0d", color: "#80ffb0", border: "#007f3f" },
  unexpected_twist: { bg: "#1a1000", color: "#ffd080", border: "#7f5000" },
  most_emotional:   { bg: "#0d001a", color: "#d080ff", border: "#5f007f" },
};

const ConfidenceBar = ({ value, color }: { value: number; color: string }) => (
  <div style={{ width: "100%", backgroundColor: "#003734", borderRadius: "99px", height: "3px" }}>
    <motion.div
      initial={{ width: 0 }}
      animate={{ width: `${value}%` }}
      transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
      style={{ height: "3px", borderRadius: "99px", backgroundColor: color }}
    />
  </div>
);

const SurvivalBadge = ({ chance }: { chance: number }) => {
  const bg = chance >= 75 ? "#d1ffca" : chance >= 45 ? "#fff100" : "#fecaca";
  const color = chance >= 75 ? "#014701" : chance >= 45 ? "#4a3a00" : "#7f1d1d";
  return (
    <span style={{ fontSize: "11px", fontFamily: "JetBrains Mono, monospace", backgroundColor: bg, color, borderRadius: "20px", padding: "2px 10px", whiteSpace: "nowrap", fontWeight: 500 }}>
      {chance}%
    </span>
  );
};

export default function PredictionResult({ result, story, onReset, onRepredict }: Props) {
  const [activeMode, setActiveMode] = useState<string>("most_likely");
  const [editing, setEditing] = useState(false);
  const [editedStory, setEditedStory] = useState(story);

  const activeData = result.modes?.find(m => m.type === activeMode) || result.modes?.[0];
  const colors = modeColors[activeMode] || modeColors.most_likely;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>

      {/* Genre + reset */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span style={{ fontSize: "10px", fontWeight: 500, letterSpacing: "1.4px", textTransform: "uppercase", background: "linear-gradient(90deg, #cbfffc, #edfffe)", color: "#011d1c", borderRadius: "6px", padding: "4px 12px" }}>
            {result.genre}
          </span>
          <span style={{ fontSize: "11px", color: "#bbc7c6" }}>Genre detected</span>
        </div>
        <button
          onClick={onReset}
          style={{ background: "none", border: "none", cursor: "pointer", fontSize: "11px", color: "#bbc7c6", letterSpacing: "1px", textTransform: "uppercase", fontFamily: "Inter, sans-serif" }}
        >
          ← New story
        </button>
      </motion.div>

      {/* Story context */}
<motion.div
  initial={{ opacity: 0, y: 10 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ delay: 0.05 }}
  style={{ backgroundColor: "#011d1c", border: "1px solid #003734", borderRadius: "16px", padding: "20px 24px" }}
>
  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
      <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#00827c" }} />
      <span style={{ fontSize: "10px", fontWeight: 500, letterSpacing: "2px", textTransform: "uppercase", color: "#bbc7c6" }}>
        Your story
      </span>
    </div>
    <div style={{ display: "flex", gap: "8px" }}>
      {editing ? (
        <>
          <button
            onClick={() => {
              setEditing(false);
              onRepredict(editedStory);
            }}
            style={{
              background: "linear-gradient(90deg, #00827c, #cbfffc)",
              border: "none",
              borderRadius: "6px",
              padding: "4px 12px",
              fontSize: "10px",
              color: "#011d1c",
              fontWeight: 500,
              letterSpacing: "1px",
              textTransform: "uppercase",
              cursor: "pointer",
              fontFamily: "Inter, sans-serif",
            }}
          >
            Repredict →
          </button>
          <button
            onClick={() => { setEditing(false); setEditedStory(story); }}
            style={{
              background: "none",
              border: "1px solid #003734",
              borderRadius: "6px",
              padding: "4px 12px",
              fontSize: "10px",
              color: "#bbc7c6",
              letterSpacing: "1px",
              textTransform: "uppercase",
              cursor: "pointer",
              fontFamily: "Inter, sans-serif",
            }}
          >
            Cancel
          </button>
        </>
      ) : (
        <button
          onClick={() => setEditing(true)}
          style={{
            background: "none",
            border: "1px solid #003734",
            borderRadius: "6px",
            padding: "4px 12px",
            fontSize: "10px",
            color: "#bbc7c6",
            letterSpacing: "1px",
            textTransform: "uppercase",
            cursor: "pointer",
            fontFamily: "Inter, sans-serif",
          }}
          onMouseEnter={(e) => { e.currentTarget.style.borderColor = "#cbfffc"; e.currentTarget.style.color = "#cbfffc"; }}
          onMouseLeave={(e) => { e.currentTarget.style.borderColor = "#003734"; e.currentTarget.style.color = "#bbc7c6"; }}
        >
          Edit story
        </button>
      )}
    </div>
  </div>
  {editing ? (
    <textarea
      value={editedStory}
      onChange={(e) => setEditedStory(e.target.value)}
      rows={5}
      style={{
        width: "100%",
        background: "#003734",
        border: "1px solid #00827c",
        borderRadius: "8px",
        padding: "12px",
        fontSize: "14px",
        lineHeight: 1.6,
        color: "#ffffff",
        outline: "none",
        resize: "none",
        fontFamily: "Inter, sans-serif",
        boxSizing: "border-box",
      }}
    />
  ) : (
    <p style={{ fontSize: "14px", lineHeight: 1.6, color: "#bbc7c6", margin: 0, fontStyle: "italic" }}>
      {story}
    </p>
  )}
</motion.div>

      {/* Mode tabs */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}
      >
        {result.modes?.map((mode) => {
          const c = modeColors[mode.type] || modeColors.most_likely;
          const isActive = activeMode === mode.type;
          return (
            <button
              key={mode.type}
              onClick={() => setActiveMode(mode.type)}
              style={{
                fontSize: "10px",
                fontWeight: 500,
                letterSpacing: "1.2px",
                textTransform: "uppercase",
                padding: "8px 14px",
                borderRadius: "6px",
                border: `1px solid ${isActive ? c.border : "#003734"}`,
                backgroundColor: isActive ? c.bg : "transparent",
                color: isActive ? c.color : "#bbc7c6",
                cursor: "pointer",
                transition: "all 0.2s",
                fontFamily: "Inter, sans-serif",
              }}
            >
              {mode.label}
              <span style={{ marginLeft: "6px", opacity: 0.7 }}>{mode.confidence}%</span>
            </button>
          );
        })}
      </motion.div>

      {/* Active mode card */}
      <AnimatePresence mode="wait">
        {activeData && (
          <motion.div
            key={activeMode}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.3 }}
            style={{
              backgroundColor: colors.bg,
              border: `1px solid ${colors.border}`,
              borderRadius: "16px",
              padding: "24px",
              display: "flex",
              flexDirection: "column",
              gap: "16px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: colors.color }} />
              <span style={{ fontSize: "10px", fontWeight: 500, letterSpacing: "2px", textTransform: "uppercase", color: colors.color }}>
                {activeData.label}
              </span>
            </div>
            <p style={{ fontSize: "16px", lineHeight: 1.6, color: "#ffffff", margin: 0 }}>
              {activeData.prediction}
            </p>
            <div style={{ backgroundColor: "rgba(0,0,0,0.2)", borderRadius: "8px", padding: "12px 16px" }}>
              <p style={{ fontSize: "12px", color: "#bbc7c6", margin: 0, lineHeight: 1.5, fontStyle: "italic" }}>
                🔍 {activeData.reasoning}
              </p>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ fontSize: "10px", color: "#bbc7c6", letterSpacing: "1px", textTransform: "uppercase" }}>Confidence</span>
                <span style={{ fontSize: "11px", color: colors.color, fontFamily: "JetBrains Mono, monospace" }}>{activeData.confidence}%</span>
              </div>
              <ConfidenceBar value={activeData.confidence} color={colors.color} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* AI Detective Evidence */}
      {result.evidence && result.evidence.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          style={{ backgroundColor: "#011d1c", border: "1px solid #003734", borderRadius: "16px", padding: "24px", display: "flex", flexDirection: "column", gap: "16px" }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#00827c" }} />
            <span style={{ fontSize: "10px", fontWeight: 500, letterSpacing: "2px", textTransform: "uppercase", color: "#bbc7c6" }}>
              AI Detective — Evidence
            </span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {result.evidence.map((e, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + i * 0.1 }}
                style={{ display: "flex", gap: "12px", alignItems: "flex-start" }}
              >
                <span style={{ fontSize: "11px", color: "#00827c", fontFamily: "JetBrains Mono, monospace", flexShrink: 0, marginTop: "2px" }}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <p style={{ fontSize: "14px", color: "#ffffff", margin: "0 0 4px 0", fontWeight: 500 }}>{e.clue}</p>
                  <p style={{ fontSize: "12px", color: "#bbc7c6", margin: 0, lineHeight: 1.5 }}>{e.significance}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Character survival */}
      {activeData?.characters && activeData.characters.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          style={{ backgroundColor: "#011d1c", border: "1px solid #003734", borderRadius: "16px", padding: "24px", display: "flex", flexDirection: "column", gap: "16px" }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#00827c" }} />
            <span style={{ fontSize: "10px", fontWeight: 500, letterSpacing: "2px", textTransform: "uppercase", color: "#bbc7c6" }}>
              Survival chances
            </span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {activeData.characters.map((char, i) => (
              <motion.div
                key={char.name}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + i * 0.1 }}
                style={{ display: "flex", alignItems: "center", gap: "12px" }}
              >
                <span style={{ fontSize: "14px", color: "#ffffff", minWidth: "110px" }}>{char.name}</span>
                <div style={{ flex: 1 }}>
                  <ConfidenceBar value={char.survivalChance} color="#00827c" />
                </div>
                <SurvivalBadge chance={char.survivalChance} />
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* What If */}
      {result.whatIf && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          style={{ backgroundColor: "#003734", border: "1px solid #004a47", borderRadius: "16px", padding: "24px", display: "flex", flexDirection: "column", gap: "12px" }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#cbfffc" }} />
            <span style={{ fontSize: "10px", fontWeight: 500, letterSpacing: "2px", textTransform: "uppercase", color: "#cbfffc" }}>
              What If?
            </span>
          </div>
          <p style={{ fontSize: "15px", lineHeight: 1.6, color: "#bbc7c6", margin: 0 }}>
            {result.whatIf}
          </p>
        </motion.div>
      )}

      {/* Alternative timeline */}
      {result.alternativeTimeline && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          style={{ backgroundColor: "#011d1c", border: "1px solid #003734", borderRadius: "16px", padding: "24px", display: "flex", flexDirection: "column", gap: "12px" }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#00827c" }} />
            <span style={{ fontSize: "10px", fontWeight: 500, letterSpacing: "2px", textTransform: "uppercase", color: "#bbc7c6" }}>
              Alternative timeline
            </span>
          </div>
          <p style={{ fontSize: "15px", lineHeight: 1.6, color: "#bbc7c6", margin: 0 }}>
            {result.alternativeTimeline}
          </p>
        </motion.div>
      )}

    </div>
  );
}