"use client";

import { useState } from "react";

interface Props {
  predictionId: string;
  initialIsPublic?: boolean;
}

export default function PublishButton({ predictionId, initialIsPublic = false }: Props) {
  const [isPublic, setIsPublic] = useState(initialIsPublic);
  const [loading, setLoading] = useState(false);

  const handleToggle = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/predictions/${predictionId}/publish`, {
        method: "POST",
      });
      const data = await res.json();
      if (res.ok) setIsPublic(data.isPublic);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleToggle}
      disabled={loading}
      style={{
        fontSize: "10px",
        fontWeight: 500,
        letterSpacing: "1.2px",
        textTransform: "uppercase",
        padding: "4px 12px",
        borderRadius: "6px",
        border: `1px solid ${isPublic ? "#00827c" : "#003734"}`,
        backgroundColor: isPublic ? "#003734" : "transparent",
        color: isPublic ? "#cbfffc" : "#bbc7c6",
        cursor: loading ? "not-allowed" : "pointer",
        fontFamily: "Inter, sans-serif",
        transition: "all 0.2s",
      }}
      onMouseEnter={(e) => {
        if (!loading) {
          e.currentTarget.style.borderColor = "#cbfffc";
          e.currentTarget.style.color = "#cbfffc";
        }
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = isPublic ? "#00827c" : "#003734";
        e.currentTarget.style.color = isPublic ? "#cbfffc" : "#bbc7c6";
      }}
    >
      {loading ? "..." : isPublic ? "✓ Published" : "Publish"}
    </button>
  );
}