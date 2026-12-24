import { useRef, useState } from "react";
import { CodeXml } from "lucide-react";
import { Button, Canvas, Dropdown, Stack } from "@luma/web";
import { CodeBlock } from "./CodeBlock";
import { examples, files } from "./sources.generated";
import "./ViewCode.css";
export function ViewCode({
  name,
  fixed = false,
}: {
  name: string;
  fixed?: boolean;
}) {
  const trigger = useRef<HTMLButtonElement | null>(null);
  const [open, show] = useState(false);
  const options = examples[name];
  const [file, choose] = useState(options[0]);
  return (
    <>
      <Button
        variant="secondary"
        data-canvas-access=""
        className={"code-float" + (fixed ? " code-fixed" : "")}
        title="View code"
        aria-label={"View code for " + name}
        aria-expanded={open}
        onClick={(e) => {
          trigger.current = e.currentTarget;
          e.currentTarget.focus({ preventScroll: true });
          show(true);
        }}
      >
        <CodeXml size={18} />
      </Button>
      {open && (
        <Canvas
          title={name + " · Code"}
          onClose={() => {
            show(false);
            if (document.activeElement?.closest(".lu-canvas"))
              trigger.current?.focus({ preventScroll: true });
          }}
        >
          <Stack gap={16}>
            <Dropdown
              label="Source file"
              value={file}
              options={options}
              searchable={false}
              clearable={false}
              onChange={(value) => value && choose(value)}
            />
            <CodeBlock
              key={file}
              code={files[file]}
              language={file.split(".").at(-1)?.toUpperCase()}
            />
          </Stack>
        </Canvas>
      )}
    </>
  );
}
