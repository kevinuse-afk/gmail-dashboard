"use client";
import { useState } from "react";

interface Props {
  title: string;
  icon?: string;
  defaultOpen?: boolean;
  forceOpen?: boolean;
  children: React.ReactNode;
}

export default function CollapsibleSection({ title, icon, defaultOpen = false, forceOpen, children }: Props) {
  const [open, setOpen] = useState(defaultOpen);
  const isOpen = forceOpen !== undefined ? forceOpen : open;

  return (
    <section style={{
      background: "linear-gradient(180deg, var(--surface) 0%, var(--bg-2) 100%)",
      border: "1px solid var(--border)",
      borderRadius: 12,
      overflow: "hidden",
      boxShadow: "inset 0 1px 0 color-mix(in oklch, white 5%, transparent)",
    }}>
      <button
        onClick={() => setOpen((o) => !o)}
        style={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "14px 20px",
          background: "none",
          border: "none",
          cursor: "pointer",
          textAlign: "left",
          color: "inherit",
          fontFamily: "inherit",
        }}
      >
        <span style={{
          display: "inline-block",
          width: 4,
          height: 4,
          borderRadius: "50%",
          background: "var(--text-mute)",
          flexShrink: 0,
        }} />
        <span style={{
          fontSize: 11,
          textTransform: "uppercase",
          letterSpacing: "0.1em",
          color: "var(--text-mute)",
          fontWeight: 600,
          flex: 1,
        }}>
          {icon && <span style={{ marginRight: 6 }}>{icon}</span>}
          {title}
        </span>
        <span style={{
          color: "var(--text-mute)",
          fontSize: 12,
          transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
          transition: "transform 0.2s",
        }}>▼</span>
      </button>
      <div style={{
        display: isOpen ? "block" : "none",
        padding: "0 20px 20px",
      }}>
        {children}
      </div>
    </section>
  );
}
