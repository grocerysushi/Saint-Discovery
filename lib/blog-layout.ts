import type { JSONContent } from "@tiptap/core";
import { slugify } from "./blog";

const text = (node: JSONContent): string => node.text ?? (node.content ?? []).map(text).join(" ");

export type HeadingAnchor = { id: string; legacyId: string; text: string; level: number };

// Descriptive fragment ids, with the old article-section-N id kept as an alias
// when it does not collide. The alias is what already-indexed jump links use.
export function headingAnchors(nodes: JSONContent[]) {
  const used = new Set<string>();
  const anchors = new Map<number, HeadingAnchor>();
  nodes.forEach((node, index) => {
    if (node.type !== "heading") return;
    const label = (node.content ?? []).map(part => (typeof part.text === "string" ? part.text : "")).join("");
    const legacyId = `article-section-${index}`;
    const base = slugify(label);
    let id = base || legacyId;
    let n = 2;
    while (used.has(id)) {
      const suffix = `-${n++}`;
      const stem = base || legacyId;
      id = `${stem.slice(0, Math.max(1, 100 - suffix.length))}${suffix}`;
    }
    used.add(id);
    const alias = id !== legacyId && !used.has(legacyId) ? legacyId : "";
    if (alias) used.add(alias);
    const level = typeof node.attrs?.level === "number" ? node.attrs.level : 2;
    anchors.set(index, { id, legacyId: alias || id, text: label, level });
  });
  return anchors;
}

export function articleLayout(nodes: JSONContent[]) {
  const leadIndex = nodes[0]?.type === "paragraph" && text(nodes[0]).trim() ? 0 : -1;
  return { leadIndex };
}
