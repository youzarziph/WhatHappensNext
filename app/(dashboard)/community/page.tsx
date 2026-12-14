"use client";

import type { PredictionDTO } from "@/types";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { motion } from "framer-motion";
import Link from "next/link";
import PredictionCard from "@/components/prediction/PredictionCard";

export default function CommunityPage() {
  const { data: session } = useSession();
  const [predictions, setPredictions] = useState<PredictionDTO[]>([]);
  const [sort, setSort] = useState("top");
  const [genre, setGenre] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [votedIds, setVotedIds] = useState<Record<string, "up" | "down">>({});

  // Loading is derived: we're loading until the results for the *current* filters have arrived.
  const requestKey = `${page}|${sort}|${genre}`;
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const loading = loadedKey !== requestKey;

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams({ page: String(page), sort, genre });

    fetch(`/api/community?${params}`)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
      .then((data) => {
        if (cancelled) return;
        setPredictions(data.predictions || []);
        setTotal(data.total || 0);
        setPages(data.pages || 1);
        setLoadedKey(requestKey);
      })
      .catch(() => {
        if (cancelled) return;
        setPredictions([]);
        setLoadedKey(requestKey);
      });

    return () => {
      cancelled = true;
    };
  }, [page, sort, genre, requestKey]);

  const handleVote = async (id: string, type: "up" | "down") => {
    if (!session) return;

    try {
      const res = await fetch(`/api/predictions/${id}/vote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type }),
      });
      if (!res.ok) return; // e.g. voting on your own prediction: leave the UI unchanged

      // The server is the source of truth for counts and for what the vote now is.
      const { action, upvotes, downvotes } = (await res.json()) as {
        action: "added" | "changed" | "removed";
        upvotes: number;
        downvotes: number;
      };

      setPredictions((current) =>
        current.map((p) => (p._id === id ? { ...p, upvotes, downvotes } : p))
      );
      setVotedIds((v) => {
        const next = { ...v };
        if (action === "removed") delete next[id];
        else next[id] = type;
        return next;
      });
    } catch {
      // network error: nothing changed locally, so nothing to roll back
    }
  };

  return (
    <main style={{ minHeight: "100vh", backgroundColor: "#012624", fontFamily: "Inter, sans-serif", color: "#fff" }}>
      <div style={{ maxWidth: "800px", margin: "0 auto", padding: "80px 24px 60px" }}>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: "40px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
            <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#00827c" }} />
            <span style={{ fontSize: "10px", fontWeight: 500, letterSpacing: "2.4px", textTransform: "uppercase", color: "#bbc7c6" }}>
              {total} public predictions
            </span>
          </div>
          <h1 style={{ fontSize: "36px", fontWeight: 700, letterSpacing: "-1px", color: "#fff", margin: 0 }}>
            Community Feed
          </h1>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          style={{ display: "flex", gap: "8px", marginBottom: "32px", flexWrap: "wrap", alignItems: "center" }}
        >
          {["top", "new"].map((s) => (
            <button
              key={s}
              onClick={() => { setSort(s); setPage(1); }}
              style={{
                fontSize: "10px",
                fontWeight: 500,
                letterSpacing: "1.4px",
                textTransform: "uppercase",
                padding: "8px 16px",
                borderRadius: "6px",
                border: `1px solid ${sort === s ? "#00827c" : "#003734"}`,
                backgroundColor: sort === s ? "#003734" : "transparent",
                color: sort === s ? "#cbfffc" : "#bbc7c6",
                cursor: "pointer",
                fontFamily: "Inter, sans-serif",
                transition: "all 0.2s",
              }}
            >
              {s === "top" ? "Top" : "New"}
            </button>
          ))}

          <input
            type="text"
            value={genre}
            onChange={(e) => { setGenre(e.target.value); setPage(1); }}
            placeholder="Filter by genre..."
            style={{
              backgroundColor: "#011d1c",
              border: "1px solid #003734",
              borderRadius: "6px",
              padding: "8px 16px",
              fontSize: "13px",
              color: "#ffffff",
              outline: "none",
              fontFamily: "Inter, sans-serif",
              width: "180px",
            }}
          />
        </motion.div>

        {!session && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{ backgroundColor: "#003734", border: "1px solid #00827c", borderRadius: "12px", padding: "14px 20px", marginBottom: "24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}
          >
            <span style={{ fontSize: "13px", color: "#bbc7c6" }}>Sign in to vote on predictions</span>
            <Link href="/login" style={{ fontSize: "11px", color: "#cbfffc", letterSpacing: "1px", textTransform: "uppercase", textDecoration: "underline", textUnderlineOffset: "3px" }}>
              Sign in
            </Link>
          </motion.div>
        )}

        {loading && (
          <div style={{ display: "flex", justifyContent: "center", padding: "60px 0" }}>
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
              style={{ width: "28px", height: "28px", border: "2px solid #00827c", borderTopColor: "transparent", borderRadius: "50%" }}
            />
          </div>
        )}

        {!loading && predictions.length === 0 && (
          <div style={{ textAlign: "center", padding: "80px 0" }}>
            <p style={{ color: "#bbc7c6", fontSize: "14px", marginBottom: "8px" }}>No public predictions yet.</p>
            <p style={{ color: "#bbc7c6", fontSize: "13px" }}>Be the first — make a prediction and publish it!</p>
            <Link href="/" style={{ color: "#cbfffc", fontSize: "13px", textDecoration: "underline", textUnderlineOffset: "3px", display: "inline-block", marginTop: "12px" }}>
              Make a prediction
            </Link>
          </div>
        )}

        {!loading && predictions.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {predictions.map((p) => (
              <PredictionCard
                key={p._id}
                prediction={p}
                showVotes={true}
                onVote={handleVote}
                votedIds={votedIds}
                isLoggedIn={!!session}
              />
            ))}
          </div>
        )}

        {pages > 1 && (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", marginTop: "40px", paddingTop: "32px", borderTop: "1px solid #003734" }}>
            {page > 1 && (
              <button onClick={() => setPage(p => p - 1)} style={{ padding: "8px 14px", fontSize: "13px", borderRadius: "6px", border: "1px solid #003734", color: "#bbc7c6", background: "none", cursor: "pointer" }}>←</button>
            )}
            {Array.from({ length: pages }, (_, i) => i + 1).map((pageNum) => (
              <button
                key={pageNum}
                onClick={() => setPage(pageNum)}
                style={{ padding: "8px 14px", fontSize: "13px", borderRadius: "6px", border: "1px solid #003734", background: pageNum === page ? "#00827c" : "none", color: pageNum === page ? "#fff" : "#bbc7c6", cursor: "pointer" }}
              >
                {pageNum}
              </button>
            ))}
            {page < pages && (
              <button onClick={() => setPage(p => p + 1)} style={{ padding: "8px 14px", fontSize: "13px", borderRadius: "6px", border: "1px solid #003734", color: "#bbc7c6", background: "none", cursor: "pointer" }}>→</button>
            )}
          </div>
        )}

      </div>
    </main>
  );
}
