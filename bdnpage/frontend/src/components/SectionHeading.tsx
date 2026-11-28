import type { ReactNode } from "react";
import { Reveal } from "./Reveal";

type SectionHeadingProps = {
  kicker: string;
  title: ReactNode;
  lead?: ReactNode;
  align?: "left" | "center";
};

export function SectionHeading({
  kicker,
  title,
  lead,
  align = "left",
}: SectionHeadingProps) {
  return (
    <Reveal className={`section-head section-head--${align}`}>
      <span className="eyebrow">
        <span className="eyebrow-dot" aria-hidden="true" />
        {kicker}
      </span>
      <h2 className="section-title">{title}</h2>
      {lead && <p className="section-lead">{lead}</p>}
    </Reveal>
  );
}
