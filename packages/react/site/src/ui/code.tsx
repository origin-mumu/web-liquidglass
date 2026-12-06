import { useEffect, useRef, useState } from "react";
import { highlight } from "sugar-high";

import { useText } from "../i18n";

export function Code({ children, plain = false }: { children: string; plain?: boolean }) {
  const t = useText();
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  const source = children.trim();
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    try {
      // Only a secure page may write to the clipboard.
      await navigator.clipboard.writeText(source);
    } catch {
      return;
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1200);
  };
  return (
    <div className="code">
      <button type="button" className="code-copy" aria-label={t("Copy code", "复制代码") as string} onClick={() => void copy()}>
        {copied ? t("Copied", "已复制") : t("Copy", "复制")}
      </button>
      <pre>{plain ? <code>{source}</code> : <code dangerouslySetInnerHTML={{ __html: highlight(source) }} />}</pre>
    </div>
  );
}
