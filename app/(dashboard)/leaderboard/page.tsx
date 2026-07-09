import { auth } from "@/auth";
import { getLeaderboard, getUserStreak } from "@/services/user";
import Link from "next/link";

export default async function LeaderboardPage() {
  const session = await auth();
  const leaderboard = await getLeaderboard();
  const streak = session?.user ? await getUserStreak((session.user as any).id) : null;

  return (
    <main style={{ minHeight: "100vh", backgroundColor: "#012624", fontFamily: "Inter, sans-serif", color: "#fff" }}>
      <div style={{ maxWidth: "800px", margin: "0 auto", padding: "80px 24px 60px" }}>

        {/* Header */}
        <div style={{ marginBottom: "40px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
            <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#00827c" }} />
            <span style={{ fontSize: "10px", fontWeight: 500, letterSpacing: "2.4px", textTransform: "uppercase", color: "#bbc7c6" }}>
              Top predictors
            </span>
          </div>
          <h1 style={{ fontSize: "36px", fontWeight: 700, letterSpacing: "-1px", color: "#fff", margin: 0 }}>
            Leaderboard
          </h1>
        </div>

        {/* Streak card */}
        {streak && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "32px" }}>
            <div style={{ backgroundColor: "#011d1c", border: "1px solid #003734", borderRadius: "16px", padding: "20px 24px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
                <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#00827c" }} />
                <span style={{ fontSize: "10px", fontWeight: 500, letterSpacing: "2px", textTransform: "uppercase", color: "#bbc7c6" }}>Current Streak</span>
              </div>
              <p style={{ fontSize: "40px", fontWeight: 700, color: streak.current > 0 ? "#cbfffc" : "#bbc7c6", margin: 0, letterSpacing: "-1px" }}>
                {streak.current} <span style={{ fontSize: "16px", fontWeight: 400 }}>days</span>
              </p>
            </div>
            <div style={{ backgroundColor: "#011d1c", border: "1px solid #003734", borderRadius: "16px", padding: "20px 24px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
                <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#00827c" }} />
                <span style={{ fontSize: "10px", fontWeight: 500, letterSpacing: "2px", textTransform: "uppercase", color: "#bbc7c6" }}>Longest Streak</span>
              </div>
              <p style={{ fontSize: "40px", fontWeight: 700, color: "#cbfffc", margin: 0, letterSpacing: "-1px" }}>
                {streak.longest} <span style={{ fontSize: "16px", fontWeight: 400 }}>days</span>
              </p>
            </div>
          </div>
        )}

        {/* Leaderboard */}
        {leaderboard.length === 0 ? (
          <div style={{ textAlign: "center", padding: "80px 0" }}>
            <p style={{ color: "#bbc7c6", fontSize: "14px", marginBottom: "8px" }}>No public predictions yet.</p>
            <Link href="/" style={{ color: "#cbfffc", fontSize: "13px", textDecoration: "underline", textUnderlineOffset: "3px" }}>
              Make a prediction and publish it
            </Link>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {leaderboard.map((user: any, i: number) => (
              <div
                key={user._id}
                style={{
                  backgroundColor: i === 0 ? "#003734" : "#011d1c",
                  border: `1px solid ${i === 0 ? "#00827c" : "#003734"}`,
                  borderRadius: "16px",
                  padding: "18px 24px",
                  display: "flex",
                  alignItems: "center",
                  gap: "16px",
                }}
              >
                <span style={{
                  fontSize: i < 3 ? "20px" : "14px",
                  fontWeight: 700,
                  color: i === 0 ? "#cbfffc" : i === 1 ? "#bbc7c6" : i === 2 ? "#ffd080" : "#444",
                  minWidth: "32px",
                  fontFamily: "JetBrains Mono, monospace",
                }}>
                  {i === 0 ? "01" : i === 1 ? "02" : i === 2 ? "03" : `${String(i + 1).padStart(2, "0")}`}
                </span>

                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: "15px", fontWeight: 500, color: "#fff", margin: "0 0 2px 0" }}>
                    {user.name}
                  </p>
                  <p style={{ fontSize: "11px", color: "#bbc7c6", margin: 0, letterSpacing: "0.5px" }}>
                    {user.totalPredictions} predictions · {user.avgConfidence}% avg confidence
                  </p>
                </div>

                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "2px" }}>
                  <span style={{ fontSize: "18px", fontWeight: 700, color: "#cbfffc", fontFamily: "JetBrains Mono, monospace" }}>
                    {user.totalUpvotes}
                  </span>
                  <span style={{ fontSize: "10px", color: "#bbc7c6", letterSpacing: "1px", textTransform: "uppercase" }}>
                    upvotes
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </main>
  );
}