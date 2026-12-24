import { useRef, useState, useLayoutEffect } from "react";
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
  const names = options.map((path) => path.split("/").at(-1)!);
  const [narrow, resize] = useState(() => window.innerWidth <= 600);
  useLayoutEffect(() => {
    if (!open) return;
    const update = () => resize(window.innerWidth <= 600);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [open]);
  const restore = useRef(false);
  useLayoutEffect(() => {
    if (!open && restore.current) {
      trigger.current?.focus({ preventScroll: true });
      restore.current = false;
    }
  }, [open]);
  const [file, choose] = useState(options[0]);
  const path = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const viewport = path.current?.closest(".lu-content");
    if (viewport) viewport.scrollTop = 0;
  }, [file]);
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
          flush={narrow}
          startExpanded={narrow}
          title={name + " · Code"}
          onClose={() => {
            restore.current = !!document.activeElement?.closest(".lu-canvas");
            show(false);
          }}
        >
          <Stack gap={16}>
            <Dropdown
              label="Source file"
              value={names[options.indexOf(file)]}
              options={names}
              searchable={false}
              clearable={false}
              onChange={(value) =>
                value && choose(options[names.indexOf(value)])
              }
            />
            <span ref={path} className="source-path">
              {file}
            </span>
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
