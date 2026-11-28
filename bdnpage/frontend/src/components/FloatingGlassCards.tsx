import { motion, useReducedMotion } from "framer-motion";
import { Code2, Megaphone, PenTool } from "lucide-react";
import { GlassCard } from "./GlassCard";

const cards = [
  { icon: Code2, label: "Fullstack", meta: "React · Django", pos: { top: "8%", right: "6%" } },
  { icon: Megaphone, label: "Marketing", meta: "SEO · PPC", pos: { top: "38%", right: "-4%" } },
  { icon: PenTool, label: "Design", meta: "Brand · UI", pos: { bottom: "12%", right: "10%" } },
];

export function FloatingGlassCards() {
  const reduced = useReducedMotion();
  return (
    <div className="floating-glass-overlay" aria-hidden="true">
      {cards.map((card, index) => {
        const Icon = card.icon;
        return (
          <motion.div
            key={card.label}
            className="glass-card--floating"
            style={card.pos}
            initial={reduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 + index * 0.15, duration: 0.8 }}
          >
            <GlassCard>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <Icon size={18} />
                <div>
                  <span className="glass-card__label">{card.label}</span>
                  <span className="glass-card__meta">{card.meta}</span>
                </div>
              </div>
            </GlassCard>
          </motion.div>
        );
      })}
    </div>
  );
}