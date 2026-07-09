import { auth } from "@/auth";
import { getUserPredictions } from "@/services/user";
import { redirect } from "next/navigation";
import Link from "next/link";
import PublishButton from "@/components/prediction/PublishButton";
import AccuracyButton from "@/components/prediction/AccuracyButton";

interface Props {
  searchParams: Promise<{ page?: string; search?: string }>;
}

export default async function HistoryPage({ searchParams }: Props) {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  const { page, search } = await searchParams;
  const currentPage = parseInt(page || "1");
  const searchQuery = search || "";

  const { predictions, total, pages } = await getUserPredictions(
    (session.user as any).id,
    currentPage,
    searchQuery
  );

  return (
    <main style={{ minHeight: "100vh", backgroundColor: "#012624", fontFamily: "Inter, sans-serif", color: "#fff" }}>
      <div style={{ maxWidth: "800px", margin: "0 auto", padding: "80px 24px 60px" }}>

        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "40px" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
              <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#00827c" }} />
              <span style={{ fontSize: "10px", fontWeight: 500, letterSpacing: "2.4px", textTransform: "uppercase", color: "#bbc7c6" }}>
                {total} prediction{total !== 1 ? "s" : ""}
              </span>
            </div>
            <h1 style={{ fontSize: "36px", fontWeight: 700, letterSpacing: "-1px", color: "#fff", margin: 0 }}>
              Your History
            </h1>
          </div>
          <Link
            href="/"
            style={{
              background: "linear-gradient(90deg, #00827c, #cbfffc)",
              color: "#011d1c",
              fontSize: "11px",
              fontWeight: 500,
              letterSpacing: "1.4px",
              textTransform: "uppercase",
              textDecoration: "none",
              borderRadius: "6px",
              padding: "12px 20px",
            }}
          >
            New Prediction ↗
          </Link>
        </div>

        {/* Search */}
        <form method="GET" style={{ marginBottom: "32px" }}>
          <div style={{ display: "flex", gap: "12px", width: "100%" }}>
            <input
              type="text"
              name="search"
              defaultValue={searchQuery}
              placeholder="Search by story, genre, or prediction..."
              style={{
                flex: 1,
                minWidth: 0,
                backgroundColor: "#011d1c",
                border: "1px solid #003734",
                borderRadius: "8px",
                padding: "12px 16px",
                fontSize: "14px",
                color: "#ffffff",
                outline: "none",
                fontFamily: "Inter, sans-serif",
              }}
            />
            <button
              type="submit"
              style={{
                background: "linear-gradient(90deg, #00827c, #cbfffc)",
                color: "#011d1c",
                fontSize: "11px",
                fontWeight: 500,
                letterSpacing: "1.4px",
                textTransform: "uppercase",
                border: "none",
                borderRadius: "6px",
                padding: "12px 20px",
                cursor: "pointer",
                flexShrink: 0,
              }}
            >
              Search
            </button>
            {searchQuery && (
              <Link
                href="/history"
                style={{
                  backgroundColor: "#003734",
                  color: "#bbc7c6",
                  fontSize: "11px",
                  letterSpacing: "1.4px",
                  textTransform: "uppercase",
                  textDecoration: "none",
                  borderRadius: "6px",
                  padding: "12px 20px",
                  flexShrink: 0,
                  display: "flex",
                  alignItems: "center",
                }}
              >
                Clear
              </Link>
            )}
          </div>
        </form>

        {/* Results */}
        {predictions.length === 0 ? (
          <div style={{ textAlign: "center", padding: "80px 0" }}>
            <p style={{ color: "#bbc7c6", fontSize: "14px" }}>
              {searchQuery ? "No predictions match your search." : "No predictions yet."}
            </p>
            <Link href="/" style={{ color: "#cbfffc", fontSize: "13px", textDecoration: "underline", textUnderlineOffset: "3px" }}>
              Make your first prediction
            </Link>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {predictions.map((p: any) => (
              <div
                key={p._id.toString()}
                style={{
                  backgroundColor: "#011d1c",
                  border: "1px solid #003734",
                  borderRadius: "16px",
                  padding: "20px 24px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "10px",
                }}
              >
                {/* Top row: genre + publish + date */}
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span style={{
                    fontSize: "10px",
                    fontWeight: 500,
                    letterSpacing: "1.4px",
                    textTransform: "uppercase",
                    background: "linear-gradient(90deg, #cbfffc, #edfffe)",
                    color: "#011d1c",
                    borderRadius: "6px",
                    padding: "3px 10px",
                  }}>
                    {p.result.genre}
                  </span>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <PublishButton predictionId={p._id.toString()} initialIsPublic={p.isPublic} />
                    <span style={{ fontSize: "11px", color: "#bbc7c6" }}>
                      {new Date(p.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                {/* Story */}
                <p style={{ fontSize: "14px", color: "#bbc7c6", margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {p.story}
                </p>

                {/* Prediction */}
                <p style={{ fontSize: "14px", color: "#ffffff", margin: 0, lineHeight: 1.5 }}>
                  {p.result.mainPrediction}
                </p>

                {/* Bottom row: confidence + accuracy */}
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <span style={{ fontSize: "10px", color: "#bbc7c6", letterSpacing: "1px", textTransform: "uppercase" }}>Confidence</span>
                    <span style={{ fontSize: "11px", color: "#cbfffc", fontWeight: 500 }}>{p.result.confidence}%</span>
                  </div>
                  <AccuracyButton predictionId={p._id.toString()} initialAccuracy={p.isCorrect ?? null} />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {pages > 1 && (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", marginTop: "40px", paddingTop: "32px", borderTop: "1px solid #003734" }}>
            {currentPage > 1 && (
              <Link
                href={`/history?page=${currentPage - 1}${searchQuery ? `&search=${searchQuery}` : ""}`}
                style={{ padding: "8px 14px", fontSize: "13px", borderRadius: "6px", border: "1px solid #003734", color: "#bbc7c6", textDecoration: "none" }}
              >
                ←
              </Link>
            )}
            {Array.from({ length: pages }, (_, i) => i + 1).map((pageNum) => (
              <Link
                key={pageNum}
                href={`/history?page=${pageNum}${searchQuery ? `&search=${searchQuery}` : ""}`}
                style={{
                  padding: "8px 14px",
                  fontSize: "13px",
                  borderRadius: "6px",
                  border: "1px solid #003734",
                  textDecoration: "none",
                  backgroundColor: pageNum === currentPage ? "#00827c" : "transparent",
                  color: pageNum === currentPage ? "#ffffff" : "#bbc7c6",
                }}
              >
                {pageNum}
              </Link>
            ))}
            {currentPage < pages && (
              <Link
                href={`/history?page=${currentPage + 1}${searchQuery ? `&search=${searchQuery}` : ""}`}
                style={{ padding: "8px 14px", fontSize: "13px", borderRadius: "6px", border: "1px solid #003734", color: "#bbc7c6", textDecoration: "none" }}
              >
                →
              </Link>
            )}
          </div>
        )}

      </div>
    </main>
  );
}
