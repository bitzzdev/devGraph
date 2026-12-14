"use client";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactElement,
} from "react";
import { ChevronDown, ChevronUp, Search, X } from "lucide-react";

export type TreeItem = {
  /** Stable, unique value submitted on selection. */
  value: string;
  /** Human-readable label. */
  label: string;
  /** Children for nested groups. When set the node is a folder. */
  children?: readonly TreeItem[];
  /** Whether the leaf/folder is currently disabled. */
  disabled?: boolean;
};

type TreeNodeRenderer = (
  item: TreeItem,
  ctx: {
    selected: boolean;
    disabled: boolean;
    toggle: () => void;
    hasChildren: boolean;
    collapsed: boolean;
  },
) => ReactElement;

interface TreeSelectProps {
  value: string;
  onChange: (value: string) => void;
  items: readonly TreeItem[];
  ariaLabel: string;
  placeholder?: string;
  renderNode?: TreeNodeRenderer;
  width?: string | number;
  hideSearch?: boolean;
  collapsed?: Record<string, boolean>;
  disabled?: boolean;
}

const DEFAULT_HEIGHT = 260;

function defaultRenderNode(
  item: TreeItem,
  ctx: {
    selected: boolean;
    disabled: boolean;
    toggle: () => void;
    hasChildren: boolean;
    collapsed: boolean;
  },
): ReactElement {
  const { selected, disabled, toggle, hasChildren, collapsed } = ctx;

  return (
    <button
      type="button"
      role="treeitem"
      aria-selected={selected}
      aria-disabled={disabled || undefined}
      disabled={disabled}
      aria-expanded={hasChildren ? !collapsed : undefined}
      onClick={toggle}
      onMouseDown={(e) => {
        if (item.disabled) e.preventDefault();
      }}
      style={{
        display: "flex",
        alignItems: "center",
        width: "100%",
        paddingLeft: 8,
        paddingRight: 8,
        paddingTop: 5,
        paddingBottom: 5,
        fontSize: 13,
        color: disabled ? "#9aa0ab" : selected ? "#00865d" : "var(--ink)",
        background: selected ? "#e7f6f1" : "transparent",
        border: "none",
        borderRadius: 6,
        cursor: disabled ? "not-allowed" : "pointer",
        textAlign: "left",
        textDecoration: disabled ? "line-through" : "none",
        transition: "background 0.08s ease",
      }}
    >
      {hasChildren ? (
        <span style={{ marginRight: 6, fontSize: 11, lineHeight: 1 }}>
          {collapsed ? "▸" : "▾"}
        </span>
      ) : (
        <span style={{ marginRight: 6, opacity: 0.45 }}>&nbsp;</span>
      )}
      {item.label}
    </button>
  );
}

export function TreeSelect({
  value,
  onChange,
  items,
  ariaLabel,
  placeholder = "Search…",
  renderNode = defaultRenderNode,
  width,
  hideSearch = false,
  collapsed: collapsedProp = {},
  disabled = false,
}: TreeSelectProps) {
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const [collapsed, setCollapsed] =
    useState<Record<string, boolean>>(collapsedProp);
  const activeIndexRef = useRef(-1);
  const listRef = useRef<HTMLDivElement>(null);

  // Flatten tree into renderable rows after search + collapse.
  const rows = useMemo(() => {
    const q = (query ?? "").toLowerCase();

    function walk(
      list: readonly TreeItem[],
      depth: number,
      path: string,
      forceShow: boolean,
    ): { item: TreeItem; depth: number; path: string }[] {
      const rows: { item: TreeItem; depth: number; path: string }[] = [];

      list.forEach((item) => {
        const p = path ? `${path}/${item.value}` : item.value;
        const matchesQuery =
          item.label.toLowerCase().includes(q) ||
          item.value.toLowerCase().includes(q);

        let descendantMatched = false;
        let childRows: { item: TreeItem; depth: number; path: string }[] = [];

        if (item.children && item.children.length > 0) {
          const recursiveResult = walk(
            item.children,
            depth + 1,
            p,
            forceShow || matchesQuery,
          );
          descendantMatched = recursiveResult.some(
            (r) =>
              r.item.label.toLowerCase().includes(q) ||
              r.item.value.toLowerCase().includes(q),
          );
          childRows = recursiveResult;
        }

        const show = matchesQuery || forceShow || descendantMatched;
        if (!show) return;

        rows.push({ item, depth, path: p });

        const isFolder = item.children && item.children.length > 0;
        const isCollapsed = !!collapsed[p];
        if (isFolder && (!isCollapsed || !!q)) {
          rows.push(...childRows);
        }
      });

      return rows;
    }

    const result = walk(items, 0, "", false);
    return result;
  }, [items, query, collapsed]);

  const toggleNode = useCallback((path: string) => {
    setCollapsed((c) => ({ ...c, [path]: !c[path] }));
  }, []);

  const selectItem = useCallback(
    (itemValue: string) => {
      onChange(itemValue);
      setFocused(false);
      setQuery("");
    },
    [onChange],
  );

  const isSelected = (itemValue: string) => itemValue === value;
  const isCollapsed = (path: string) => !!collapsed[path];

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (rows.length === 0) return;
      let next = activeIndexRef.current;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        next = Math.min(next + 1, rows.length - 1);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        next = Math.max(next - 1, 0);
      } else if (e.key === "Enter") {
        e.preventDefault();
        const row =
          next < 0 && query
            ? rows.find((r) => !r.item.children?.length)
            : rows[next < 0 ? 0 : next];
        if (row) {
          const hasKids = row.item.children && row.item.children.length > 0;
          if (hasKids && !row.item.disabled) {
            toggleNode(row.path);
          } else if (!row.item.disabled) {
            selectItem(row.item.value);
          }
        }
      } else if (e.key === "Escape") {
        setFocused(false);
        setQuery("");
      } else if (e.key === "ArrowRight") {
        const row = rows[next < 0 ? 0 : next];
        if (row) {
          const hasKids = row.item.children && row.item.children.length > 0;
          if (hasKids && isCollapsed(row.path) && !row.item.disabled) {
            e.preventDefault();
            toggleNode(row.path);
          }
        }
      } else if (e.key === "ArrowLeft") {
        const row = rows[next < 0 ? 0 : next];
        if (row) {
          const hasKids = row.item.children && row.item.children.length > 0;
          if (hasKids && !isCollapsed(row.path) && !row.item.disabled) {
            e.preventDefault();
            toggleNode(row.path);
          } else if (!hasKids) {
            const parts = row.path.split("/");
            parts.pop();
            const parentPath = parts.join("/");
            if (parentPath) {
              e.preventDefault();
              toggleNode(parentPath);
            }
          }
        }
      }
      activeIndexRef.current = next;
    },
    [query, rows, toggleNode, selectItem, isCollapsed],
  );

  useEffect(() => {
    const list = listRef.current;
    const selected = list?.querySelector('[aria-selected="true"]');
    if (!list || !selected || query) return;
    const item = selected.getBoundingClientRect();
    list.scrollTop +=
      item.top -
      list.getBoundingClientRect().top -
      (list.clientHeight - item.height) / 2;
  }, [value, query]);
  const handleFocus = () => setFocused(true);
  const handleBlur = () => setFocused(false);

  return (
    <div
      role="tree"
      aria-label={ariaLabel}
      aria-multiselectable="false"
      style={{
        width: typeof width === "number" ? width + "px" : (width ?? "100%"),
        maxWidth: "100%",
        display: "flex",
        flexDirection: "column",
      }}
      className="dg-treeselect"
    >
      {!hideSearch && (
        <div style={{ position: "relative", marginBottom: 6, width: "100%" }}>
          <Search
            size={14}
            style={{
              position: "absolute",
              left: 10,
              top: "50%",
              transform: "translateY(-50%)",
              color: focused ? "#00865d" : "#9aa0ab",
              pointerEvents: "none",
            }}
          />
          <input
            role="searchbox"
            aria-label={ariaLabel + " search"}
            type="text"
            value={query}
            onChange={(e) => {
              activeIndexRef.current = -1;
              setQuery(e.target.value);
            }}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            placeholder={placeholder}
            autoComplete="off"
            spellCheck={false}
            style={{
              width: "100%",
              paddingLeft: 32,
              paddingRight: 10,
              paddingTop: 7,
              paddingBottom: 7,
              fontSize: 13,
              border: `1px solid ${focused ? "#00865d" : "var(--rule)"}`,
              borderRadius: 8,
              background: "var(--surface)",
              color: "var(--ink)",
              outline: "none",
              boxSizing: "border-box",
            }}
          />
          {query.length > 0 && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setQuery("")}
              style={{
                position: "absolute",
                right: 8,
                top: "50%",
                transform: "translateY(-50%)",
                border: "none",
                background: "transparent",
                cursor: "pointer",
                padding: 2,
                borderRadius: 4,
                color: "#9aa0ab",
              }}
            >
              <X size={14} />
            </button>
          )}
        </div>
      )}
      <div
        ref={listRef}
        role="listbox"
        aria-label={ariaLabel}
        style={{
          maxHeight: DEFAULT_HEIGHT,
          overflowY: "auto",
          border: `1px solid ${focused ? "#00865d" : "var(--rule)"}`,
          borderTop: hideSearch
            ? `1px solid ${focused ? "#00865d" : "var(--rule)"}`
            : "none",
          borderRadius: 8,
          background: "var(--surface)",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {rows.length === 0 ? (
          <div
            role="none"
            style={{ padding: 10, fontSize: 12, color: "#9aa0ab" }}
          >
            No matches
          </div>
        ) : (
          rows.map((row) => {
            const isFolder = row.item.children && row.item.children.length > 0;
            const selected = isSelected(row.item.value);
            const disabledItem = !!row.item.disabled || disabled;
            return (
              <div
                key={row.path}
                role="none"
                style={{
                  paddingLeft: 4 + row.depth * 14,
                  outline: selected ? "2px solid #00865d" : "none",
                  outlineOffset: -2,
                }}
              >
                {renderNode(row.item, {
                  selected,
                  disabled: disabledItem,
                  toggle: () => {
                    if (!disabledItem) {
                      if (isFolder) toggleNode(row.path);
                      else selectItem(row.item.value);
                    }
                  },
                  hasChildren: isFolder,
                  collapsed: isCollapsed(row.path),
                })}
                {isFolder && (
                  <span
                    style={{
                      marginLeft: "auto",
                      marginRight: 6,
                      fontSize: 10,
                      color: "#9aa0ab",
                      userSelect: "none",
                    }}
                  >
                    {isCollapsed(row.path) ? "expand" : "collapse"}
                  </span>
                )}
              </div>
            );
          })
        )}
      </div>
      {query.length > 0 && rows.length === 0 && (
        <div role="none" style={{ padding: 8, fontSize: 12, color: "#9aa0ab" }}>
          No matches for “{query}”
        </div>
      )}
    </div>
  );
}
