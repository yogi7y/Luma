import { ViewCode } from "./ViewCode";
import { FoundationTitle } from "./FoundationGuide";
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

export function TypeScale() {
  return (
    <section id="type">
      <ViewCode name={"Type scale"} />
      <div className="cap">
        <FoundationTitle topic="Type scale" />
        <span className="tail">Figtree · Size / line height in px</span>
      </div>
      <div className="frame">
        <div id="scale">
          <div className="specRow specHead">
            <span>Style</span>
            <span>Preview</span>
            <span>Desktop</span>
            <span>Weight</span>
            <span>Tracking</span>
          </div>
          {roleNames.map((role) => {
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
                  {samples[role]}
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
