"use client";

import { motion } from "framer-motion";

type Props = {
  label: string;
  value: number;
  delay: number;
  animate: boolean;
};

export default function StatBar({ label, value, delay, animate }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={animate ? { opacity: 1, y: 0 } : { opacity: 0, y: 6 }}
      transition={{ duration: 0.3, delay }}
      className="mb-3"
    >
      <div className="flex justify-between items-center mb-1">
        <span style={{ fontSize: 11, color: "#333", fontWeight: 600, letterSpacing: "0.03em" }}>
          {label}
        </span>
        <span style={{ fontSize: 11, color: "#333", fontWeight: 700 }}>{value}</span>
      </div>
      <div
        style={{
          height: 14,
          background: "#b8b8b8",
          borderRadius: 0,
          overflow: "hidden",
          position: "relative",
        }}
      >
        <motion.div
          initial={{ width: 0 }}
          animate={animate ? { width: `${value}%` } : { width: 0 }}
          transition={{ duration: 0.6, delay: delay + 0.1, ease: "easeOut" }}
          style={{
            height: "100%",
            background: "#ffffff",
            position: "absolute",
            left: 0,
            top: 0,
          }}
        />
        <motion.div
          initial={{ left: 0 }}
          animate={animate ? { left: `calc(${value}% - 10px)` } : { left: 0 }}
          transition={{ duration: 0.6, delay: delay + 0.1, ease: "easeOut" }}
          style={{
            width: 10,
            height: "100%",
            background: "#1a1a1a",
            position: "absolute",
            top: 0,
          }}
        />
      </div>
    </motion.div>
  );
}
