"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { motion, type Variants } from "framer-motion";

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 40 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.7, delay: i * 0.1, ease: "easeOut" },
  }),
};

const features = [
  { icon: "⚡", title: "5 Prediction modes", desc: "Most likely, dark ending, best ending, unexpected twist, and most emotional — all at once." },
  { icon: "🔍", title: "AI Detective", desc: "Evidence cards extracted from your story explain exactly why each prediction was made." },
  { icon: "❤️", title: "Survival chances", desc: "Each character gets a survival percentage — different for every ending mode." },
  { icon: "🔀", title: "What If?", desc: "Explore alternate universes where the main character makes a completely different choice." },
  { icon: "👥", title: "Community feed", desc: "Publish your predictions, vote on others, and track accuracy when the story concludes." },
  { icon: "🏆", title: "Leaderboard", desc: "Compete to become the top predictor. Track streaks and build your reputation." },
];

const modes = [
  { type: "most_likely", label: "Most likely", desc: "The most probable outcome based on story context", bg: "#003734", border: "#00827c", color: "#cbfffc" },
  { type: "dark_ending", label: "Dark ending", desc: "The worst possible outcome for all characters", bg: "#1a0000", border: "#7f0000", color: "#ff8080" },
  { type: "best_ending", label: "Best ending", desc: "The most hopeful resolution possible", bg: "#001a0d", border: "#007f3f", color: "#80ffb0" },
  { type: "unexpected_twist", label: "Unexpected twist", desc: "A shocking outcome nobody saw coming", bg: "#1a1000", border: "#7f5000", color: "#ffd080" },
  { type: "most_emotional", label: "Most emotional", desc: "The most emotionally devastating outcome", bg: "#0d001a", border: "#5f007f", color: "#d080ff" },
];

const steps = [
  { num: "01", title: "Paste your story", desc: "Copy any scene, chapter, or summary from any story, anime, movie, or book. Up to 3000 characters." },
  { num: "02", title: "AI analyzes it", desc: "Our AI extracts characters, evidence clues, and story context to build 5 different predictions." },
  { num: "03", title: "Explore and share", desc: "Switch between modes, check survival chances, and publish your prediction for the community to vote on." },
];

export default function LandingPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const pts = Array.from({ length: 40 }, () => ({
      x: Math.random() * canvas.width, y: Math.random() * canvas.height,
      r: Math.random() * 1.5 + 0.5, vx: (Math.random() - 0.5) * 0.2, vy: (Math.random() - 0.5) * 0.2,
      c: Math.random() > 0.5 ? "#00827c" : "#cbfffc", o: Math.random() * 0.3 + 0.1,
    }));
    let animId: number;
    const loop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pts.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = canvas.width; if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height; if (p.y > canvas.height) p.y = 0;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.c; ctx.globalAlpha = p.o; ctx.fill();
      });
      ctx.globalAlpha = 1;
      animId = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(animId);
  }, []);

  return (
    <main style={{ backgroundColor: "#012624", minHeight: "100vh", fontFamily: "Inter, sans-serif", color: "#fff" }}>
      <canvas ref={canvasRef} style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 0 }} />

      {/* Hero */}
      <section style={{ position: "relative", zIndex: 1, padding: "120px 48px 100px", textAlign: "center" }}>
        <motion.div custom={0} initial="hidden" animate="visible" variants={fadeUp}
          style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "rgba(0,130,124,0.15)", border: "1px solid rgba(0,130,124,0.3)", borderRadius: "99px", padding: "6px 16px", marginBottom: "32px" }}>
          <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#00827c" }} />
          <span style={{ fontSize: "10px", fontWeight: 500, letterSpacing: "2px", textTransform: "uppercase", color: "#cbfffc" }}>AI Story Prediction Engine</span>
        </motion.div>

        <motion.h1 custom={1} initial="hidden" animate="visible" variants={fadeUp}
          style={{ fontSize: "clamp(52px, 9vw, 90px)", fontWeight: 700, lineHeight: 1.0, letterSpacing: "-2.5px", color: "#fff", margin: "0 0 24px 0" }}>
          WHAT HAPPENS<br /><span style={{ color: "#cbfffc" }}>NEXT?</span>
        </motion.h1>

        <motion.p custom={2} initial="hidden" animate="visible" variants={fadeUp}
          style={{ fontSize: "18px", color: "#bbc7c6", lineHeight: 1.6, maxWidth: "500px", margin: "0 auto 48px" }}>
          Paste any story, anime scene, book chapter, or movie summary. Our AI predicts 5 different outcomes with evidence, survival chances, and alternate timelines.
        </motion.p>

        <motion.div custom={3} initial="hidden" animate="visible" variants={fadeUp} style={{ display: "flex", gap: "12px", justifyContent: "center" }}>
          <Link href="/predict" style={{
            background: "linear-gradient(90deg, #00827c, #cbfffc)", color: "#011d1c",
            fontSize: "12px", fontWeight: 600, letterSpacing: "1.4px", textTransform: "uppercase",
            textDecoration: "none", borderRadius: "6px", padding: "16px 32px",
          }}>
            Start predicting ↗
          </Link>
          <Link href="/community" style={{
            background: "transparent", color: "#bbc7c6",
            fontSize: "12px", fontWeight: 500, letterSpacing: "1.4px", textTransform: "uppercase",
            textDecoration: "none", border: "1px solid #003734", borderRadius: "6px", padding: "16px 32px",
          }}>
            View community
          </Link>
        </motion.div>

        <motion.div custom={4} initial="hidden" animate="visible" variants={fadeUp}
          style={{ display: "flex", gap: "48px", justifyContent: "center", marginTop: "80px", paddingTop: "48px", borderTop: "1px solid #003734" }}>
          {[
            { num: "5", label: "Prediction modes" },
            { num: "AI", label: "Evidence analysis" },
            { num: "∞", label: "Stories supported" },
            { num: "Free", label: "No credit card" },
          ].map((s) => (
            <div key={s.label}>
              <div style={{ fontSize: "32px", fontWeight: 700, color: "#cbfffc", letterSpacing: "-1px" }}>{s.num}</div>
              <div style={{ fontSize: "11px", color: "#bbc7c6", letterSpacing: "1px", textTransform: "uppercase", marginTop: "4px" }}>{s.label}</div>
            </div>
          ))}
        </motion.div>
      </section>

      {/* Features */}
      <section style={{ position: "relative", zIndex: 1, padding: "80px 48px" }}>
        <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} style={{ marginBottom: "48px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "16px" }}>
              <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#00827c" }} />
              <span style={{ fontSize: "10px", fontWeight: 500, letterSpacing: "2px", textTransform: "uppercase", color: "#bbc7c6" }}>Features</span>
            </div>
            <h2 style={{ fontSize: "42px", fontWeight: 700, letterSpacing: "-1.5px", color: "#fff", margin: "0 0 16px" }}>More than a prediction</h2>
            <p style={{ fontSize: "16px", color: "#bbc7c6", lineHeight: 1.6, maxWidth: "480px" }}>Every story gets a full breakdown — not just what happens next, but why, and what could have gone differently.</p>
          </motion.div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px" }}>
            {features.map((f, i) => (
              <motion.div key={f.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}
                style={{ background: "#011d1c", border: "1px solid #003734", borderRadius: "16px", padding: "28px", transition: "border-color 0.2s" }}
                whileHover={{ borderColor: "#00827c" }}>
                <div style={{ fontSize: "24px", marginBottom: "16px" }}>{f.icon}</div>
                <div style={{ fontSize: "15px", fontWeight: 600, color: "#fff", marginBottom: "8px" }}>{f.title}</div>
                <div style={{ fontSize: "13px", color: "#bbc7c6", lineHeight: 1.6 }}>{f.desc}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Modes */}
      <section style={{ position: "relative", zIndex: 1, padding: "80px 48px", background: "#011d1c", borderTop: "1px solid #003734", borderBottom: "1px solid #003734" }}>
        <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} style={{ marginBottom: "40px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "16px" }}>
              <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#00827c" }} />
              <span style={{ fontSize: "10px", fontWeight: 500, letterSpacing: "2px", textTransform: "uppercase", color: "#bbc7c6" }}>Prediction modes</span>
            </div>
            <h2 style={{ fontSize: "42px", fontWeight: 700, letterSpacing: "-1.5px", color: "#fff", margin: 0 }}>Every ending, explored</h2>
          </motion.div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: "12px" }}>
            {modes.map((m, i) => (
              <motion.div key={m.type} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}
                style={{ background: m.bg, border: `1px solid ${m.border}`, borderRadius: "12px", padding: "20px 16px" }}>
                <div style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "1.4px", textTransform: "uppercase", color: m.color, marginBottom: "8px" }}>{m.label}</div>
                <div style={{ fontSize: "12px", color: "#bbc7c6", lineHeight: 1.5 }}>{m.desc}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section style={{ position: "relative", zIndex: 1, padding: "80px 48px" }}>
        <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} style={{ marginBottom: "48px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "16px" }}>
              <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#00827c" }} />
              <span style={{ fontSize: "10px", fontWeight: 500, letterSpacing: "2px", textTransform: "uppercase", color: "#bbc7c6" }}>How it works</span>
            </div>
            <h2 style={{ fontSize: "42px", fontWeight: 700, letterSpacing: "-1.5px", color: "#fff", margin: 0 }}>Three steps to a prediction</h2>
          </motion.div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "40px" }}>
            {steps.map((s, i) => (
              <motion.div key={s.num} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
                <div style={{ fontSize: "11px", fontFamily: "JetBrains Mono, monospace", color: "#00827c", letterSpacing: "1px", marginBottom: "12px" }}>{s.num}</div>
                <div style={{ fontSize: "20px", fontWeight: 600, color: "#fff", marginBottom: "12px" }}>{s.title}</div>
                <div style={{ fontSize: "14px", color: "#bbc7c6", lineHeight: 1.6 }}>{s.desc}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ position: "relative", zIndex: 1, textAlign: "center", padding: "100px 48px", background: "radial-gradient(ellipse at center, rgba(0,130,124,0.08) 0%, transparent 70%)", borderTop: "1px solid #003734" }}>
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <h2 style={{ fontSize: "52px", fontWeight: 700, letterSpacing: "-1.5px", color: "#fff", marginBottom: "16px" }}>Ready to predict?</h2>
          <p style={{ fontSize: "16px", color: "#bbc7c6", marginBottom: "40px" }}>Join the community. Make your first prediction in under a minute.</p>
          <Link href="/predict" style={{
            background: "linear-gradient(90deg, #00827c, #cbfffc)", color: "#011d1c",
            fontSize: "13px", fontWeight: 600, letterSpacing: "1.4px", textTransform: "uppercase",
            textDecoration: "none", borderRadius: "6px", padding: "18px 40px", display: "inline-block",
          }}>
            Start predicting for free ↗
          </Link>
        </motion.div>
      </section>

      {/* Footer */}
      <footer style={{ position: "relative", zIndex: 1, padding: "32px 48px", borderTop: "1px solid #003734", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: "12px", fontWeight: 600, letterSpacing: "2px", textTransform: "uppercase", color: "#cbfffc" }}>What Happens Next?</span>
        <span style={{ fontSize: "11px", color: "#bbc7c6" }}>Built with Next.js, MongoDB, and Google Gemini</span>
      </footer>
    </main>
  );
}
