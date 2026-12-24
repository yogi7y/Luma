import { CommandMenu } from "@luma/web";
import { applications, patterns } from "./Patterns";
import { Palette, SquareMousePointer, Layers, Component } from "lucide-react";
export function CommandPalette() {
  const entries = [
    {
      name: "Foundations",
      hash: "#foundations",
      meta: "Gallery",
      icon: Layers,
    },
    {
      name: "Components",
      hash: "#components",
      meta: "Gallery",
      icon: Component,
    },
    {
      name: "Buttons",
      hash: "#buttons",
      meta: "Component",
      icon: SquareMousePointer,
    },
    { name: "Tabs", hash: "#tabs", meta: "Component", icon: Palette },
    ...patterns
      .filter((p) => p.slug !== "command-palette")
      .map((p) => ({ ...p, hash: "#patterns/" + p.slug, meta: "Pattern" })),
    ...applications.map((p) => ({
      ...p,
      hash: "#applications/" + p.slug,
      meta: "Application",
    })),
  ];
  return (
    <CommandMenu
      inline
      onClose={() => {
        location.hash = "#patterns";
      }}
      commands={Object.fromEntries(
        entries.map(({ name, hash }) => [
          name,
          () => {
            location.hash = hash;
          },
        ]),
      )}
      icons={Object.fromEntries(entries.map(({ name, icon }) => [name, icon]))}
      destinations={Object.fromEntries(
        entries.map(({ name, hash, meta }) => [
          name,
          { link: new URL(hash, location.href).href, meta },
        ]),
      )}
    />
  );
}
