import { useState } from "react";
import { Type } from "lucide-react";
import { roleNames, typography, type Role } from "@luma/core";
import "./TypeScale.css";

const samples: Record<Role, string> = {
  display: "Quarterly review",
  "heading-xl": "Activity overview",
  "heading-lg": "Recent projects",
  "heading-md": "Account details",
  "heading-sm": "Design review",
  "body-lg": "A quieter place to plan your week.",
  "body-md": "Your changes are saved automatically.",
  "body-sm": "Visible to everyone in this workspace",
  "label-lg": "Create workspace",
  "label-md": "Add a teammate",
  "label-sm": "In progress",
  caption: "Updated 12 minutes ago",
  "metric-lg": "$84,290",
  "metric-md": "12,408",
  "metric-sm": "+18.4%",
  "code-md": "GET /projects/4821",
  "code-sm": "INV-2026-0042",
};
const compact: Role[] = [
  "display",
  "heading-lg",
  "body-md",
  "label-md",
  "caption",
  "metric-md",
  "code-md",
];

export function TypeScale() {
  const [expanded, setExpanded] = useState(false);
  const [custom, setCustom] = useState("");
  return (
    <section id="type">
      <div className="cap">
        <span className="num">01</span>
        <h2>Type scale</h2>
        <span className="tail">Figtree · Size / line height in px</span>
      </div>
      <div className="frame">
        <div className="typeTools">
          <button
            type="button"
            id="allStyles"
            aria-expanded={expanded}
            aria-controls="scale"
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? "Show fewer styles" : "Show all styles"}
          </button>
          <label className="field">
            <Type size={18} aria-hidden="true" />
            <input
              type="search"
              id="specimen"
              placeholder="Try your own text"
              aria-label="Preview custom text"
              maxLength={100}
              value={custom}
              onChange={(event) => setCustom(event.target.value)}
            />
          </label>
        </div>
        <div id="scale">
          <div className="specRow specHead">
            <span>Style</span>
            <span>Preview</span>
            <span>Desktop</span>
            <span>Weight</span>
            <span>Tracking</span>
          </div>
          {(expanded ? roleNames : compact).map((role) => {
            const [family, level] = role.split("-");
            const name =
              family[0].toUpperCase() +
              family.slice(1) +
              (level ? " " + level.toUpperCase() : "");
            const style = typography(role);
            const { fontSize, lineHeight, fontWeight, letterSpacing } = style;
            const tracking = Math.round((letterSpacing / fontSize) * 1000) / 10;
            return (
              <div className="specRow" key={role}>
                <span>{name}</span>
                <span
                  className="specText"
                  style={{ ...style, lineHeight: lineHeight + "px" }}
                >
                  {custom || samples[role]}
                </span>
                <span data-key="Desktop">
                  {fontSize} / {lineHeight}
                </span>
                <span data-key="Weight">{fontWeight}</span>
                <span data-key="Tracking">
                  {tracking ? tracking + "%" : "0"}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
