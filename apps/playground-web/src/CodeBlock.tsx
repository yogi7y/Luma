import { useEffect, useState, type ReactNode } from "react";
import { Button } from "@luma/web";
import { Copy, Check } from "lucide-react";
import "./CodeBlock.css";

const syntax = new RegExp(
  [
    String.raw`(?<comment>\/\/[^\n]*|\/\*[\s\S]*?\*\/)`,
    String.raw`(?<string>"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')`,
    "(?<template>`(?:\\\\.|[^`\\\\])*`)",
    String.raw`(?<tag><\/?[\w$.:-]+|\/>)`,
    String.raw`(?<prop>\b[\w$-]+(?==(?!=|>)))`,
    String.raw`(?<keyword>\b(?:import|export|from|as|type|const|let|function|return|if|else|async|await|new|default)\b|=>)`,
    String.raw`(?<literal>\b(?:true|false|null|undefined|\d+(?:\.\d+)?)\b)`,
    String.raw`(?<call>\b[\w$]+(?=\())`,
  ].join("|"),
  "g",
);

function highlight(code: string) {
  const parts: ReactNode[] = [];
  let offset = 0;
  for (const match of code.matchAll(syntax)) {
    const groups = match.groups!;
    const kind = Object.keys(groups).find((key) => groups[key] !== undefined);
    parts.push(
      code.slice(offset, match.index),
      <span key={match.index} className={"token-" + kind}>
        {match[0]}
      </span>,
    );
    offset = match.index + match[0].length;
  }
  parts.push(code.slice(offset));
  return parts;
}

function CopyCode({
  code,
  language = "TSX",
}: {
  code: string;
  language?: string;
}) {
  const [status, setStatus] = useState("");
  useEffect(() => {
    if (!status) return;
    const timer = setTimeout(() => setStatus(""), 3000);
    return () => clearTimeout(timer);
  }, [status]);

  async function copy() {
    setStatus("");
    try {
      await navigator.clipboard.writeText(code);
      setStatus("Copied");
    } catch {
      setStatus("Select and copy the code manually.");
    }
  }
  return (
    <div className="exampleCodeBar">
      <span>{language}</span>
      <span role="status">{status}</span>
      <Button
        size="small"
        variant="quiet"
        aria-label="Copy code"
        onPress={copy}
      >
        {status === "Copied" ? (
          <Check aria-hidden size={15} />
        ) : (
          <Copy aria-hidden size={15} />
        )}
        Copy
      </Button>
    </div>
  );
}

export function CodeBlock({
  code,
  language = "TSX",
}: {
  code: string;
  language?: string;
}) {
  const splitProps =
    code.length > 48 &&
    code.startsWith("<") &&
    code.endsWith("/>") &&
    !code.includes("\n");
  return (
    <div className="exampleCode">
      <CopyCode language={language} key={code} code={code} />
      <pre>
        <code className={splitProps ? "splitProps" : undefined}>
          {highlight(code)}
        </code>
      </pre>
    </div>
  );
}
