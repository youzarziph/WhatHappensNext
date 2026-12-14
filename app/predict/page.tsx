"use client";

import { useState } from "react";
import { motion, type Variants } from "framer-motion";
import PredictionForm from "@/components/prediction/PredictionForm";
import PredictionResult from "@/components/prediction/PredictionResult";
import Particles from "@/components/ui/Particles";
import { PredictionResult as TPredictionResult } from "@/types";

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: i * 0.1, ease: "easeOut" },
  }),
};

export default function PredictPage() {
  const [result, setResult] = useState<TPredictionResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [story, setStory] = useState("");

  const handleResult = (data: TPredictionResult) => {
    setResult(data);
    setLoading(false);
  };

  const handleLoading = (isLoading: boolean, storyText?: string) => {
    if (isLoading) {
      setResult(null);
      setLoading(true);
      if (storyText) setStory(storyText);
    }
  };

  const handleRepredict = async (newStory: string) => {
    setStory(newStory);
    setResult(null);
    setLoading(true);
    try {
      const res = await fetch("/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ story: newStory }),
      });
      const json = await res.json();
      if (json.data) setResult(json.data);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={{ minHeight: "100vh", backgroundColor: "#012624", position: "relative" }}>
      <Particles />
      <div style={{ maxWidth: "720px", margin: "0 auto", padding: "80px 24px 48px", position: "relative", zIndex: 1 }}>

        {!result && !loading && (
          <>
            <motion.div custom={0} initial="hidden" animate="visible" variants={fadeUp}
              style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "20px" }}>
              <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#00827c" }} />
              <p style={{ fontSize: "10px", fontWeight: 500, letterSpacing: "2.4px", color: "#bbc7c6", textTransform: "uppercase", margin: 0 }}>
                AI Story Engine
              </p>
            </motion.div>

            <motion.h1 custom={1} initial="hidden" animate="visible" variants={fadeUp}
              style={{ fontSize: "clamp(48px, 8vw, 80px)", fontWeight: 700, lineHeight: 0.95, letterSpacing: "-2.4px", color: "#ffffff", margin: "0 0 24px 0" }}>
              WHAT HAPPENS{" "}<span style={{ color: "#cbfffc" }}>NEXT?</span>
            </motion.h1>

            <motion.p custom={2} initial="hidden" animate="visible" variants={fadeUp}
              style={{ fontSize: "18px", lineHeight: 1.5, letterSpacing: "-0.02em", color: "#bbc7c6", maxWidth: "480px", margin: "0 0 48px 0" }}>
              Paste any story, anime scene, book chapter, or movie summary.
              Get an AI prediction of what comes next.
            </motion.p>

            <motion.div custom={3} initial="hidden" animate="visible" variants={fadeUp}>
              <PredictionForm onResult={handleResult} onLoading={handleLoading} />
            </motion.div>
          </>
        )}

        {loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "16px", padding: "96px 0" }}>
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
              style={{ width: "32px", height: "32px", border: "2px solid #00827c", borderTopColor: "transparent", borderRadius: "50%" }}
            />
            <p style={{ fontSize: "12px", color: "#bbc7c6", letterSpacing: "1px", textTransform: "uppercase" }}>
              Analyzing your story...
            </p>
          </motion.div>
        )}

        {!loading && result && (
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: "easeOut" }}>
            <PredictionResult
              result={result}
              story={story}
              onReset={() => { setResult(null); setStory(""); }}
              onRepredict={handleRepredict}
            />
          </motion.div>
        )}

      </div>
    </main>
  );
}
