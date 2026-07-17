"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import type { Shoe } from "@/lib/shoes";

const STAT_KEYS = ["edging", "sensitivity", "hooking", "comfort"] as const;
type StatKey = (typeof STAT_KEYS)[number];

export type Aggregate = {
  votes: number;
  averages: Record<StatKey, number | null>;
};

type Props = {
  shoe: Shoe;
  onClose: () => void;
  onSubmitted: (aggregate: Aggregate) => void;
};

const LABELS: Record<StatKey, string> = {
  edging: "Edging",
  sensitivity: "Sensitivity",
  hooking: "Hooking",
  comfort: "Comfort",
};

export default function RatingModal({ shoe, onClose, onSubmitted }: Props) {
  const [scores, setScores] = useState<Record<StatKey, number>>({
    edging: shoe.stats.edging,
    sensitivity: shoe.stats.sensitivity,
    hooking: shoe.stats.hooking,
    comfort: shoe.stats.comfort,
  });
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit() {
    setStatus("submitting");
    setError(null);
    try {
      const res = await fetch("/api/ratings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ shoeId: shoe.id, ratings: scores }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error ?? "Something went wrong");
      }
      const aggregate: Aggregate = await res.json();
      setStatus("success");
      onSubmitted(aggregate);
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 100,
        background: "rgba(0,0,0,0.6)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <motion.div
        initial={{ scale: 0.94, y: 12 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.94, y: 12 }}
        transition={{ duration: 0.2 }}
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 420,
          maxWidth: "90vw",
          background: "#141414",
          border: "1px solid rgba(255,255,255,0.12)",
          padding: "28px 30px 24px",
        }}
      >
        <div style={{ fontSize: 11, color: "#888", letterSpacing: "0.12em", marginBottom: 4 }}>
          RATE THIS SHOE
        </div>
        <div style={{ fontSize: 20, fontWeight: 800, color: "#fff", marginBottom: 22 }}>
          {shoe.name}
        </div>

        {status === "success" ? (
          <div style={{ padding: "24px 0" }}>
            <div style={{ fontSize: 16, fontWeight: 700, color: "#4ade80", marginBottom: 8 }}>
              Thanks for your vote!
            </div>
            <div style={{ fontSize: 13, color: "#bbb", lineHeight: 1.6 }}>
              Your rating has been averaged into the community score.
            </div>
            <button
              onClick={onClose}
              style={{
                marginTop: 22,
                width: "100%",
                background: "#ffffff",
                color: "#0a0a0a",
                border: "none",
                padding: "13px 0",
                fontSize: 13,
                fontWeight: 700,
                letterSpacing: "0.08em",
                cursor: "pointer",
              }}
            >
              CLOSE
            </button>
          </div>
        ) : (
          <>
            {STAT_KEYS.map((key) => (
              <div key={key} style={{ marginBottom: 16 }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: 6,
                  }}
                >
                  <span style={{ fontSize: 12, color: "#ddd", fontWeight: 600 }}>
                    {LABELS[key]}
                  </span>
                  <span style={{ fontSize: 12, color: "#fff", fontWeight: 700 }}>
                    {scores[key]}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={scores[key]}
                  onChange={(e) =>
                    setScores((prev) => ({ ...prev, [key]: Number(e.target.value) }))
                  }
                  disabled={status === "submitting"}
                  style={{ width: "100%", accentColor: shoe.accent, cursor: "pointer" }}
                />
              </div>
            ))}

            {error && (
              <div style={{ fontSize: 12, color: "#f87171", marginTop: 4, marginBottom: 8 }}>
                {error}
              </div>
            )}

            <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
              <button
                onClick={onClose}
                disabled={status === "submitting"}
                style={{
                  flex: 1,
                  background: "transparent",
                  color: "#bbb",
                  border: "1px solid rgba(255,255,255,0.2)",
                  padding: "13px 0",
                  fontSize: 13,
                  fontWeight: 600,
                  letterSpacing: "0.06em",
                  cursor: status === "submitting" ? "default" : "pointer",
                }}
              >
                CANCEL
              </button>
              <button
                onClick={handleSubmit}
                disabled={status === "submitting"}
                style={{
                  flex: 2,
                  background: "#ffffff",
                  color: "#0a0a0a",
                  border: "none",
                  padding: "13px 0",
                  fontSize: 13,
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  cursor: status === "submitting" ? "default" : "pointer",
                  opacity: status === "submitting" ? 0.6 : 1,
                }}
              >
                {status === "submitting" ? "SUBMITTING…" : "SUBMIT VOTE"}
              </button>
            </div>
          </>
        )}
      </motion.div>
    </motion.div>
  );
}
