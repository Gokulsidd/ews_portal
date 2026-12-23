"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown } from "lucide-react";
import { fieldClass } from "./fieldStyles";

const norm = (s) => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const LIST_MAX = 240;

/**
 * Type-ahead combobox (WAI-ARIA). The list renders in a body portal with fixed
 * positioning, so it is never clipped by or able to resize the form layout, and
 * flips upward when there isn't room below.
 *
 * options: [{ value, label, hint?, search? }]  — `search` adds extra match text.
 */
export default function Combobox({
  options,
  value,
  onChange,
  onBlur,
  displayValue,
  placeholder,
  invalid,
  inputId,
  className = "",
  listMinWidth = 0,
  leading = null,
  ariaLabel,
  disabled,
}) {
  const uid = useId();
  const listId = `${uid}-list`;
  const anchorRef = useRef(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [pos, setPos] = useState(null);

  const selected = options.find((o) => o.value === value) || null;

  const filtered = useMemo(() => {
    const q = norm(query.trim()).replace(/^\+/, "");
    if (!q) return options;
    const rank = (o) => {
      const label = norm(o.label);
      const extra = norm(`${o.value} ${o.search || ""}`);
      if (extra.split(" ").includes(q)) return 0;
      if (label.startsWith(q)) return 1;
      if (label.split(/[\s-]/).some((w) => w.startsWith(q))) return 2;
      if (label.includes(q) || extra.includes(q)) return 3;
      return 9;
    };
    return options
      .map((o) => [o, rank(o)])
      .filter(([, r]) => r < 9)
      .sort((a, b) => a[1] - b[1])
      .map(([o]) => o);
  }, [options, query]);

  const place = useCallback(() => {
    const el = anchorRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const below = window.innerHeight - r.bottom;
    const up = below < LIST_MAX + 16 && r.top > below;
    setPos({
      left: r.left,
      width: Math.max(r.width, listMinWidth),
      ...(up ? { bottom: window.innerHeight - r.top + 4 } : { top: r.bottom + 4 }),
      maxHeight: Math.min(LIST_MAX, (up ? r.top : below) - 12),
    });
  }, [listMinWidth]);

  useLayoutEffect(() => {
    if (open) place();
  }, [open, filtered.length, place]);

  useEffect(() => {
    if (!open) return undefined;
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open, place]);

  const close = () => {
    setOpen(false);
    setQuery("");
  };

  const choose = (o) => {
    onChange(o.value);
    close();
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(filtered.length - 1, i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(0, i - 1));
    } else if (e.key === "Enter" && open && filtered[active]) {
      e.preventDefault();
      choose(filtered[active]);
    } else if (e.key === "Escape") {
      close();
    }
  };

  return (
    <div ref={anchorRef} className="relative">
      {leading}
      <input
        id={inputId}
        role="combobox"
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-invalid={invalid || undefined}
        autoComplete="off"
        disabled={disabled}
        placeholder={placeholder}
        value={open ? query : displayValue(selected)}
        onFocus={() => setOpen(true)}
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(0);
          setOpen(true);
        }}
        onBlur={() => {
          close();
          onBlur?.();
        }}
        onKeyDown={onKeyDown}
        className={fieldClass({ error: invalid }, `pr-8 ${className}`)}
      />
      <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 text-fg-subtle" aria-hidden="true" />

      {open &&
        pos &&
        createPortal(
          <ul
            id={listId}
            role="listbox"
            style={{ position: "fixed", zIndex: 80, ...pos }}
            className="overflow-y-auto rounded-md border border-line-strong bg-surface-elevated py-1 shadow-lg"
          >
            {filtered.length === 0 && <li className="px-3 py-2 text-xs text-fg-muted">No results</li>}
            {filtered.map((o, i) => (
              <li
                key={o.value}
                role="option"
                aria-selected={o.value === value}
                ref={(el) => i === active && el?.scrollIntoView({ block: "nearest" })}
                // mousedown fires before the input blurs, so the pick isn't lost
                onMouseDown={(e) => {
                  e.preventDefault();
                  choose(o);
                }}
                onMouseEnter={() => setActive(i)}
                className={`flex cursor-pointer items-center justify-between gap-3 px-3 py-1.5 text-sm ${
                  i === active ? "bg-fg/[0.06] text-fg" : "text-fg-muted"
                }`}
              >
                <span className="truncate">{o.label}</span>
                <span className="flex shrink-0 items-center gap-1.5 text-[11px] text-fg-subtle">
                  {o.hint}
                  {o.value === value && <Check className="size-3.5 text-[var(--rg-accent)]" aria-hidden="true" />}
                </span>
              </li>
            ))}
          </ul>,
          document.body
        )}
    </div>
  );
}
