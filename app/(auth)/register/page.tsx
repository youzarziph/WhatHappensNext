"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  const handleSubmit = async () => {
    setError("");
    setLoading(true);
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });
    const json = await res.json();
    setLoading(false);
    if (!res.ok) { setError(json.error || "Something went wrong."); return; }
    router.push("/login");
  };

  const inputStyle = {
    width: "100%",
    backgroundColor: "#011d1c",
    border: "1px solid #003734",
    borderRadius: "8px",
    padding: "14px 16px",
    fontSize: "14px",
    color: "#ffffff",
    outline: "none",
    fontFamily: "Inter, sans-serif",
    boxSizing: "border-box" as const,
  };

  const labelStyle = {
    fontSize: "10px",
    fontWeight: 500,
    letterSpacing: "2px",
    textTransform: "uppercase" as const,
    color: "#bbc7c6",
  };

  return (
    <main style={{ minHeight: "100vh", backgroundColor: "#012624", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px" }}>
      <div style={{ width: "100%", maxWidth: "400px" }}>
        <div style={{ marginBottom: "40px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
            <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#00827c" }} />
            <span style={{ fontSize: "10px", fontWeight: 500, letterSpacing: "2.4px", textTransform: "uppercase", color: "#bbc7c6" }}>Get started</span>
          </div>
          <h1 style={{ fontSize: "36px", fontWeight: 700, color: "#ffffff", letterSpacing: "-1px", margin: 0 }}>Create account</h1>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <label style={labelStyle}>Name</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" style={inputStyle} />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <label style={labelStyle}>Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" style={inputStyle} />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <label style={labelStyle}>Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" style={inputStyle} />
          </div>

          {error && <p style={{ fontSize: "12px", color: "#ef4444", margin: 0 }}>{error}</p>}

          <button
            onClick={handleSubmit}
            disabled={!mounted || loading || !name || !email || !password}
            style={{
              width: "100%",
              background: !mounted || loading || !name || !email || !password ? "#003734" : "linear-gradient(90deg, #00827c, #cbfffc)",
              color: !mounted || loading || !name || !email || !password ? "#bbc7c6" : "#011d1c",
              fontSize: "11px",
              fontWeight: 500,
              padding: "16px",
              borderRadius: "6px",
              border: "none",
              cursor: !mounted || loading || !name || !email || !password ? "not-allowed" : "pointer",
              letterSpacing: "1.4px",
              textTransform: "uppercase",
              transition: "all 0.2s",
              marginTop: "8px",
            }}
          >
            {loading ? "Creating account..." : "Create account →"}
          </button>
        </div>

        <p style={{ textAlign: "center", fontSize: "13px", color: "#bbc7c6", marginTop: "24px" }}>
          Already have an account?{" "}
          <Link href="/login" style={{ color: "#cbfffc", textDecoration: "underline", textUnderlineOffset: "3px" }}>
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}