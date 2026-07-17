"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { shoes, type Shoe } from "@/lib/shoes";
import StatBar from "./StatBar";
import RatingModal, { type Aggregate } from "./RatingModal";

const STAT_KEYS = ["edging", "sensitivity", "hooking", "comfort"] as const;

// Hover-intent threshold: a brush shorter than this never switches the shoe,
// so passing over a card on the way to RATE won't hijack the selection.
const HOVER_DELAY = 80;

export default function ShoeSelector() {
  const [hovered, setHovered] = useState<Shoe>(shoes[0]);
  const [selected, setSelected] = useState<Shoe | null>(null);
  const [statsKey, setStatsKey] = useState(shoes[0].id);
  const [aggregates, setAggregates] = useState<Record<string, Aggregate>>({});
  const [rating, setRating] = useState(false);
  const [query, setQuery] = useState("");
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    fetch("/api/ratings")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => data && setAggregates(data))
      .catch(() => {});
  }, []);

  useEffect(() => () => cancelHover(), []);

  const hoveredAgg = aggregates[hovered.id];

  function cancelHover() {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
  }

  // Wait HOVER_DELAY before committing, so an accidental pass-over is ignored.
  function handleHover(shoe: Shoe) {
    cancelHover();
    hoverTimer.current = setTimeout(() => {
      setHovered(shoe);
      setStatsKey(shoe.id);
      setSelected(null);
    }, HOVER_DELAY);
  }

  // A deliberate click commits immediately, bypassing the hover delay.
  function handleClick(shoe: Shoe) {
    cancelHover();
    setHovered(shoe);
    setStatsKey(shoe.id);
    setSelected((prev) => (prev === shoe ? null : shoe));
  }

  const statLabels = ["Edging", "Sensitivity", "Hooking", "Comfort"];
  const statEntries: [string, number][] = STAT_KEYS.map((key, i) => [
    statLabels[i],
    hoveredAgg?.averages[key] ?? hovered.stats[key],
  ]);
  const hoveredVotes = hoveredAgg?.votes ?? 0;

  const q = query.trim().toLowerCase();
  const filteredShoes = q
    ? shoes.filter((s) => `${s.name} ${s.brand} ${s.type}`.toLowerCase().includes(q))
    : shoes;

  return (
    <div
      style={{
        width: "100vw",
        height: "100vh",
        background: "#ffffff",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          padding: "18px 24px",
          flexShrink: 0,
          position: "relative",
          zIndex: 20,
          background: "#ffffff",
        }}
      >
        <span style={{ fontSize: 22, color: "#000", fontWeight: 900, letterSpacing: "-1px" }}>
          {"<<<"}
        </span>
        <span style={{ fontSize: 16, color: "#000", fontWeight: 800, letterSpacing: "0.12em" }}>
          CLIMBING SHOES GUIDE
        </span>
      </div>

      {/* Body */}
      <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>

        {/* Hero image — centered, smaller, blends with white bg */}
        <AnimatePresence>
          <motion.div
            key={hovered.id}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -15 }}
            transition={{ duration: 0.35, ease: "easeInOut" }}
            style={{
              position: "absolute",
              inset: 0,
              pointerEvents: "none",
            }}
          >
            <Image
              src={hovered.image}
              alt={hovered.name}
              fill
              style={{
                objectFit: "contain",
                objectPosition: "center center",
                padding: "24px 260px",
              }}
              priority
            />
          </motion.div>
        </AnimatePresence>

        {/* Left floating cards */}
        <div
          style={{
            position: "absolute",
            left: 20,
            top: "50%",
            transform: "translateY(-50%)",
            zIndex: 10,
            display: "flex",
            flexDirection: "column",
            gap: 6,
          }}
        >
          {/* Search */}
          <div style={{ position: "relative", marginBottom: 4 }}>
            <span
              style={{
                position: "absolute",
                left: 22,
                top: "50%",
                transform: "translateY(-50%)",
                fontSize: 13,
                color: "#555",
                pointerEvents: "none",
              }}
            >
              {"⌕"}
            </span>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="SEARCH"
              style={{
                width: 310,
                boxSizing: "border-box",
                background: "#ffffff",
                border: "none",
                borderLeft: "0.2px solid #0a0a0a",
                borderBottom: "0.2px solid #0a0a0a",
                color: "#0a0a0a",
                fontSize: 12,
                fontWeight: 600,
                letterSpacing: "0.14em",
                padding: "15px 20px 15px 42px",
                outline: "none",
              }}
            />
          </div>

          {/* Scrollable list — exactly 6 cards tall, the rest scrolls */}
          <div
            className="shoe-list"
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 6,
              maxHeight: 6 * 88 + 5 * 6,
              overflowY: "auto",
              overflowX: "hidden",
            }}
          >
          {filteredShoes.length === 0 && (
            <div
              style={{
                width: 310,
                padding: "18px 24px",
                background: "rgba(40,40,40,0.82)",
                color: "#8a8a8a",
                fontSize: 12,
                letterSpacing: "0.08em",
                borderLeft: "4px solid transparent",
              }}
            >
              NO MATCHES
            </div>
          )}

          {filteredShoes.map((shoe) => {
            const isActive = hovered.id === shoe.id;
            return (
              <div
                key={shoe.id}
                onMouseEnter={() => handleHover(shoe)}
                onMouseLeave={cancelHover}
                onClick={() => handleClick(shoe)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  padding: "18px 20px",
                  paddingLeft: isActive ? 16 : 20,
                  background: isActive ? "#ffffff" : "rgba(40,40,40,0.82)",
                  cursor: "pointer",
                  borderLeft: isActive ? `4px solid ${shoe.accent}` : "4px solid transparent",
                  transition: "background 0.2s ease, border-left-color 0.2s ease",
                  width: 310,
                  height: 88,
                  flexShrink: 0,
                }}
              >
                <div
                  style={{
                    width: 68,
                    height: 48,
                    position: "relative",
                    flexShrink: 0,
                    borderRadius: 2,
                    overflow: "hidden",
                    background: "#ddd",
                  }}
                >
                  <Image src={shoe.image} alt={shoe.name} fill style={{ objectFit: "cover" }} />
                </div>
                <div>
                  <div
                    style={{
                      fontSize: 15,
                      fontWeight: 700,
                      color: isActive ? "#0a0a0a" : "#ffffff",
                      letterSpacing: "0.01em",
                    }}
                  >
                    {shoe.name}
                  </div>
                  <div
                    style={{
                      fontSize: 12,
                      color: isActive ? "#555" : "#bbb",
                      marginTop: 3,
                      letterSpacing: "0.02em",
                    }}
                  >
                    {shoe.type}
                  </div>
                </div>
              </div>
            );
          })}
          </div>
        </div>

        {/* Right floating stats panel */}
        <div
          style={{
            position: "absolute",
            right: 20,
            top: "50%",
            transform: "translateY(-50%)",
            zIndex: 10,
            width: 270,
            background: "#c8c8c8",
            padding: "24px 22px 18px",
          }}
        >
          <div
            style={{
              fontSize: 19,
              fontWeight: 800,
              color: "#111",
              letterSpacing: "0.04em",
              marginBottom: 22,
              lineHeight: 1.25,
            }}
          >
            {hovered.name.toUpperCase()}
          </div>
          {statEntries.map(([label, value], i) => (
            <StatBar
              key={`${statsKey}-${label}`}
              label={label}
              value={value}
              delay={i * 0.12}
              animate={true}
            />
          ))}
        </div>

        {/* Description overlay on click */}
        <AnimatePresence>
          {selected && (
            <motion.div
              key="desc"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.3 }}
              onClick={() => setSelected(null)}
              style={{
                position: "absolute",
                bottom: 70,
                left: "50%",
                transform: "translateX(-50%)",
                background: "rgba(0,0,0,0.88)",
                border: "1px solid rgba(255,255,255,0.15)",
                padding: "20px 28px",
                maxWidth: 460,
                zIndex: 20,
                cursor: "pointer",
              }}
            >
              <div style={{ fontSize: 12, color: "#aaa", marginBottom: 6, letterSpacing: "0.08em" }}>
                {selected.type}
              </div>
              <div style={{ fontSize: 14, color: "#fff", lineHeight: 1.65, fontWeight: 400 }}>
                {selected.description}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Rate button + vote count */}
        <div
          style={{
            position: "absolute",
            bottom: 20,
            right: 20,
            zIndex: 20,
            display: "flex",
            alignItems: "center",
            gap: 14,
          }}
        >
          <span style={{ fontSize: 12, color: "#666", fontWeight: 600, letterSpacing: "0.04em" }}>
            {hoveredVotes === 1 ? "1 vote" : `${hoveredVotes} votes`}
          </span>
          <button
            onClick={() => setRating(true)}
            style={{
              background: "#0a0a0a",
              color: "#ffffff",
              border: "none",
              padding: "14px 40px",
              fontSize: 13,
              fontWeight: 700,
              letterSpacing: "0.1em",
              cursor: "pointer",
            }}
          >
            RATE
          </button>
        </div>

        <AnimatePresence>
          {rating && (
            <RatingModal
              shoe={hovered}
              onClose={() => setRating(false)}
              onSubmitted={(aggregate) =>
                setAggregates((prev) => ({ ...prev, [hovered.id]: aggregate }))
              }
            />
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
