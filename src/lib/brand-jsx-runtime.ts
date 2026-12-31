import { jsx as reactJsx, jsxs as reactJsxs } from "react/jsx-runtime";
import { Fragment } from "react";

const skip = new Set(["script", "style", "title", "textarea", "option", "code", "svg"]);
const brand = /(0xRay(?:AI)?)/g;

function brandChild(child: unknown): unknown {
  if (Array.isArray(child)) {
    let changed = false;
    const next = child.map((item) => {
      const result = brandChild(item);
      if (result !== item) changed = true;
      return result;
    });
    return changed ? next : child;
  }
  if (typeof child !== "string" || !child.includes("0xRay")) return child;
  const parts = child.split(brand);
  const rendered = parts.map((part, i) =>
    i % 2 === 1
      ? reactJsx("span", { className: "brand-inline-wordmark", children: part }, i)
      : part,
  );
  if (parts.length === 3 && !parts[0] && !parts[2]) {
    return reactJsx("span", { className: "brand-inline-wordmark", children: parts[1] });
  }
  // Keep surrounding text together when the parent is a flex or grid container.
  return reactJsx("span", { children: rendered });
}

export function brandProps<T>(type: unknown, props: T): T {
  if (
    (typeof type !== "string" && type !== Fragment) ||
    (typeof type === "string" && skip.has(type)) ||
    !props ||
    typeof props !== "object"
  ) {
    return props;
  }
  const p = props as { children?: unknown; className?: unknown };
  if (p.children === undefined) return props;
  if (
    typeof p.className === "string" &&
    /\b(recap-wordmark|brand-inline-wordmark)\b/.test(p.className)
  ) {
    return props;
  }
  const children = brandChild(p.children);
  return children === p.children ? props : { ...props, children };
}

export const jsx: typeof reactJsx = (type, props, key) =>
  reactJsx(type, brandProps(type, props), key);
export const jsxs: typeof reactJsxs = (type, props, key) =>
  reactJsxs(type, brandProps(type, props), key);
export { Fragment } from "react/jsx-runtime";
export type { JSX } from "react/jsx-runtime";
