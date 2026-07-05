"use client";

import { useState, useEffect } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  const handleSubmit = async () => {
    setError("");
    setLoading(true);
    const res = await signIn("credentials", { email, password, redirect: false });
    setLoading(false);
    if (res?.error) { setError("Invalid email or password."); return; }
    router.push("/");
    router.refresh();
  };

  return (
    <main style={{ minHeight: "100vh", backgroundColor: "#012624", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px" }}>
      <div style={{ width: "100%", maxWidth: "400px" }}>
        <div style={{ marginBottom: "40px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
            <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#00827c" }} />
            <span style={{ fontSize: "10px", fontWeight: 500, letterSpacing: "2.4px", textTransform: "uppercase", color: "#bbc7c6" }}>Welcome back</span>
          </div>
          <h1 style={{ fontSize: "36px", fontWeight: 700, color: "#ffffff", letterSpacing: "-1px", margin: 0 }}>Sign in</h1>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <label style={{ fontSize: "10px", fontWeight: 500, letterSpacing: "2px", textTransform: "uppercase", color: "#bbc7c6" }}>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              style={{
                width: "100%",
                backgroundColor: "#011d1c",
                border: "1px solid #003734",
                borderRadius: "8px",
                padding: "14px 16px",
                fontSize: "14px",
                color: "#ffffff",
                outline: "none",
                fontFamily: "Inter, sans-serif",
                boxSizing: "border-box",
              }}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <label style={{ fontSize: "10px", fontWeight: 500, letterSpacing: "2px", textTransform: "uppercase", color: "#bbc7c6" }}>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              style={{
                width: "100%",
                backgroundColor: "#011d1c",
                border: "1px solid #003734",
                borderRadius: "8px",
                padding: "14px 16px",
                fontSize: "14px",
                color: "#ffffff",
                outline: "none",
                fontFamily: "Inter, sans-serif",
                boxSizing: "border-box",
              }}
            />
          </div>

          {error && <p style={{ fontSize: "12px", color: "#ef4444", margin: 0 }}>{error}</p>}

          <button
            onClick={handleSubmit}
            disabled={!mounted || loading || !email || !password}
            style={{
              width: "100%",
              background: !mounted || loading || !email || !password ? "#003734" : "linear-gradient(90deg, #00827c, #cbfffc)",
              color: !mounted || loading || !email || !password ? "#bbc7c6" : "#011d1c",
              fontSize: "11px",
              fontWeight: 500,
              padding: "16px",
              borderRadius: "6px",
              border: "none",
              cursor: !mounted || loading || !email || !password ? "not-allowed" : "pointer",
              letterSpacing: "1.4px",
              textTransform: "uppercase",
              transition: "all 0.2s",
              marginTop: "8px",
            }}
          >
            {loading ? "Signing in..." : "Sign in →"}
          </button>
        </div>

        <p style={{ textAlign: "center", fontSize: "13px", color: "#bbc7c6", marginTop: "24px" }}>
          Don't have an account?{" "}
          <Link href="/register" style={{ color: "#cbfffc", textDecoration: "underline", textUnderlineOffset: "3px" }}>
            Sign up
          </Link>
        </p>
      </div>
    </main>
  );
}