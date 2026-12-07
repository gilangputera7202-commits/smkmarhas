"use client";

import { RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { resolveMediaUrl } from "@/lib/api";

export interface OrgMember {
  id: string;
  slug?: string | null;
  name: string;
  role: string;
  unit: string;
  bio?: string | null;
  isLeadership?: boolean;
  orgTier?: number;
  reportsToId?: string | null;
  sortOrder?: number;
  photo?: string;
  initials: string;
}

interface OrgNode {
  member: OrgMember;
  children: OrgNode[];
}

interface CanvasTransform {
  x: number;
  y: number;
  scale: number;
}

const MIN_SCALE = 0.3;
const MAX_SCALE = 2.2;

function clampScale(value: number): number {
  return Math.min(MAX_SCALE, Math.max(MIN_SCALE, value));
}

function compareOrgMembers(a: OrgMember, b: OrgMember): number {
  const tierDiff = (a.orgTier ?? 4) - (b.orgTier ?? 4);
  if (tierDiff !== 0) return tierDiff;
  const sortDiff = (a.sortOrder ?? 99) - (b.sortOrder ?? 99);
  if (sortDiff !== 0) return sortDiff;
  return a.name.localeCompare(b.name, "id");
}

function isAdministrativeStaffNode(node: OrgNode): boolean {
  return (
    node.children.length === 0 &&
    /\b(kepala\s*tu|tata\s*usaha|bendahara)\b/i.test(node.member.role)
  );
}

/** Builds top-down leadership hierarchy from active `isLeadership` records. */
function buildOrgHierarchy(members: OrgMember[]): OrgNode[] {
  const leaders = members.filter((m) => m.isLeadership).sort(compareOrgMembers);
  if (leaders.length === 0) return [];

  const nodeMap = new Map<string, OrgNode>();
  for (const leader of leaders) {
    nodeMap.set(leader.id, { member: leader, children: [] });
  }

  const hasCycle = (childId: string, parentId: string): boolean => {
    let cur: string | null | undefined = parentId;
    const visited = new Set<string>([childId]);
    while (cur) {
      if (visited.has(cur)) return true;
      visited.add(cur);
      cur = nodeMap.get(cur)?.member.reportsToId;
    }
    return false;
  };

  const roots: OrgNode[] = [];
  const orphans: OrgNode[] = [];

  for (const leader of leaders) {
    const node = nodeMap.get(leader.id)!;
    const parent = leader.reportsToId
      ? nodeMap.get(leader.reportsToId)
      : undefined;

    if (
      parent &&
      parent.member.id !== leader.id &&
      !hasCycle(leader.id, parent.member.id)
    ) {
      parent.children.push(node);
    } else if (
      (leader.orgTier ?? 4) <= 1 ||
      !leaders.some((l) => (l.orgTier ?? 4) <= 1)
    ) {
      roots.push(node);
    } else {
      orphans.push(node);
    }
  }

  if (roots.length > 0 && orphans.length > 0) {
    roots[0].children.push(...orphans);
  } else if (roots.length === 0) {
    roots.push(...orphans);
  }

  const sortSubtree = (node: OrgNode) => {
    node.children.sort((a, b) => compareOrgMembers(a.member, b.member));
    node.children.forEach(sortSubtree);
  };
  roots.forEach(sortSubtree);

  return roots;
}

function OrgPillNode({
  member,
  variant = "standard",
  onNodeLinkClick,
}: {
  member: OrgMember;
  variant?: "head" | "staff" | "standard" | "compact";
  onNodeLinkClick?: (e: ReactMouseEvent<HTMLAnchorElement>) => void;
}) {
  const photoSrc = member.photo ? resolveMediaUrl(member.photo) : "";
  const isCutout = photoSrc.includes("cutout");
  const detailHref = `/guru-staf/${member.slug || member.id}`;

  const pillWidth =
    variant === "head"
      ? "w-[280px]"
      : variant === "staff"
        ? "w-[225px]"
        : variant === "compact"
          ? "w-[215px]"
          : "w-[225px]";

  const avatarSize =
    variant === "head"
      ? "h-28 w-28"
      : variant === "compact"
        ? "h-20 w-20"
        : "h-24 w-24";

  return (
    <Link
      href={detailHref}
      prefetch={false}
      onClick={onNodeLinkClick}
      title={`Lihat profil & motivasi ${member.name}`}
      className="group flex flex-col items-center focus:outline-none"
    >
      {photoSrc &&
        (isCutout ? (
          <img
            src={photoSrc}
            alt={member.name}
            draggable={false}
            loading="lazy"
            decoding="async"
            className={`relative z-10 -mb-0.5 block w-auto select-none object-contain object-bottom transition-transform duration-200 group-hover:scale-[1.03] ${
              variant === "head"
                ? "h-36 max-w-[190px]"
                : "h-28 max-w-[150px]"
            }`}
          />
        ) : (
          <img
            src={photoSrc}
            alt={member.name}
            draggable={false}
            loading="lazy"
            decoding="async"
            className={`relative z-10 mb-2.5 block select-none rounded-full border-[3px] border-white bg-slate-100 object-cover object-top shadow-sm transition-transform duration-200 group-hover:scale-[1.04] group-hover:ring-2 group-hover:ring-[#007cc3]/40 ${avatarSize}`}
          />
        ))}

      <div
        className={`relative z-20 flex min-h-[84px] flex-col justify-center rounded-xl bg-[#f8c851] px-5 py-3 text-center shadow-[0_6px_18px_rgba(11,35,64,0.08)] transition group-hover:bg-[#f5be35] group-hover:shadow-[0_10px_24px_rgba(11,35,64,0.12)] ${pillWidth}`}
      >
        <p
          className={`font-display font-bold leading-snug text-[#0b2340] ${
            variant === "head"
              ? "text-[15px]"
              : variant === "compact"
                ? "text-[13px]"
                : "text-[13px]"
          }`}
        >
          {member.name}
        </p>
        <p className="mt-1 text-[11px] font-medium leading-snug text-[#0b2340]/85">
          {member.role}
        </p>
      </div>
    </Link>
  );
}

/** Balanced 2-column sub-grid with clean central spine & horizontal arms attached to box centers. */
function MultiChildBranch({
  nodes,
  onNodeLinkClick,
}: {
  nodes: OrgNode[];
  onNodeLinkClick?: (e: ReactMouseEvent<HTMLAnchorElement>) => void;
}) {
  const rows: OrgNode[][] = [];
  for (let i = 0; i < nodes.length; i += 2) {
    rows.push(nodes.slice(i, i + 2));
  }

  return (
    <div className="relative flex flex-col items-center">
      <div className="h-9 w-0.5 bg-[#007cc3]" aria-hidden="true" />

      <div className="relative flex flex-col gap-7">
        {rows.map((row, rowIdx) => {
          const isFirstRow = rowIdx === 0;
          const isLastRow = rowIdx === rows.length - 1;
          const isSingle = row.length === 1;

          if (isSingle) {
            return (
              <div
                key={row[0].member.id}
                className="relative flex justify-center pt-2"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-7 left-1/2 h-9 w-0.5 -translate-x-1/2 bg-[#007cc3]"
                />
                <OrgPillNode
                  member={row[0].member}
                  variant="compact"
                  onNodeLinkClick={onNodeLinkClick}
                />
              </div>
            );
          }

          return (
            <div
              key={row.map((n) => n.member.id).join("-")}
              className="relative grid grid-cols-2 items-end gap-x-10"
            >
              {/* Central vertical spine segment */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute left-1/2 w-0.5 -translate-x-1/2 bg-[#007cc3] ${
                  isFirstRow ? "top-0" : "-top-7"
                } ${isLastRow ? "bottom-[42px]" : "bottom-0"}`}
              />

              {/* Left child with horizontal arm into box center */}
              <div className="relative flex items-end justify-end">
                <OrgPillNode
                  member={row[0].member}
                  variant="compact"
                  onNodeLinkClick={onNodeLinkClick}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-[42px] -right-5 h-0.5 w-5 bg-[#007cc3]"
                />
              </div>

              {/* Right child with horizontal arm into box center */}
              <div className="relative flex items-end justify-start">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-[42px] -left-5 h-0.5 w-5 bg-[#007cc3]"
                />
                <OrgPillNode
                  member={row[1].member}
                  variant="compact"
                  onNodeLinkClick={onNodeLinkClick}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function ManagementOrgTree({
  members,
}: {
  members: OrgMember[];
}) {
  const roots = useMemo(() => buildOrgHierarchy(members), [members]);

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStateRef = useRef<{
    active: boolean;
    startDist: number;
    startMidX: number;
    startMidY: number;
    baseTransform: CanvasTransform;
  }>({
    active: false,
    startDist: 1,
    startMidX: 0,
    startMidY: 0,
    baseTransform: { x: 0, y: 0, scale: 0.9 },
  });
  const dragStateRef = useRef<{
    active: boolean;
    pointerId: number | null;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  }>({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
  });

  const [transform, setTransform] = useState<CanvasTransform>({
    x: 0,
    y: 0,
    scale: 0.9,
  });
  const transformRef = useRef<CanvasTransform>({ x: 0, y: 0, scale: 0.9 });
  const [isDragging, setIsDragging] = useState(false);
  const [ready, setReady] = useState(false);
  const didDragRef = useRef(false);

  const applyTransform = useCallback(
    (
      updater:
        | CanvasTransform
        | ((prev: CanvasTransform) => CanvasTransform),
    ) => {
      setTransform((prev) => {
        const next = typeof updater === "function" ? updater(prev) : updater;
        transformRef.current = next;
        return next;
      });
    },
    [],
  );

  const fitToView = useCallback(() => {
    const viewport = viewportRef.current;
    const content = contentRef.current;
    if (!viewport || !content) return;

    const vw = viewport.clientWidth;
    const vh = viewport.clientHeight;
    const cw = content.offsetWidth;
    const ch = content.offsetHeight;
    if (!vw || !vh || !cw || !ch) return;

    const nextScale = clampScale(
      Math.min(1, (vw - 32) / cw, (vh - 32) / ch),
    );
    const nextX = (vw - cw * nextScale) / 2;
    const nextY = Math.max(12, (vh - ch * nextScale) / 2);

    applyTransform({ x: nextX, y: nextY, scale: nextScale });
    setReady(true);
  }, [applyTransform]);

  useEffect(() => {
    if (roots.length === 0) return;

    let rafId = window.requestAnimationFrame(() => {
      fitToView();
    });

    const viewport = viewportRef.current;
    const content = contentRef.current;
    if (!viewport || !content) {
      return () => window.cancelAnimationFrame(rafId);
    }

    const observer = new ResizeObserver(() => {
      window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(() => {
        fitToView();
      });
    });

    observer.observe(viewport);
    observer.observe(content);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [roots, fitToView]);

  const zoomAtPoint = useCallback(
    (nextScaleRaw: number, anchorX?: number, anchorY?: number) => {
      const viewport = viewportRef.current;
      if (!viewport) return;

      const cx = anchorX ?? viewport.clientWidth / 2;
      const cy = anchorY ?? viewport.clientHeight / 2;

      applyTransform((prev) => {
        const nextScale = clampScale(nextScaleRaw);
        if (Math.abs(nextScale - prev.scale) < 0.001) return prev;
        const ratio = nextScale / prev.scale;
        return {
          scale: nextScale,
          x: cx - (cx - prev.x) * ratio,
          y: cy - (cy - prev.y) * ratio,
        };
      });
    },
    [applyTransform],
  );

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const rect = viewport.getBoundingClientRect();
      zoomAtPoint(
        transform.scale * (e.deltaY < 0 ? 1.12 : 0.89),
        e.clientX - rect.left,
        e.clientY - rect.top,
      );
    };

    viewport.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      viewport.removeEventListener("wheel", onWheel);
    };
  }, [transform.scale, zoomAtPoint]);

  const beginPinchFromActivePointers = () => {
    const viewport = viewportRef.current;
    if (!viewport || pointersRef.current.size < 2) return;
    const rect = viewport.getBoundingClientRect();
    const pts = Array.from(pointersRef.current.values());
    const p1x = pts[0].x - rect.left;
    const p1y = pts[0].y - rect.top;
    const p2x = pts[1].x - rect.left;
    const p2y = pts[1].y - rect.top;

    pinchStateRef.current = {
      active: true,
      startDist: Math.max(12, Math.hypot(p2x - p1x, p2y - p1y)),
      startMidX: (p1x + p2x) / 2,
      startMidY: (p1y + p2y) / 2,
      baseTransform: { ...transformRef.current },
    };
    dragStateRef.current.active = false;
    dragStateRef.current.pointerId = null;
    didDragRef.current = true;
    setIsDragging(true);
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 2) {
      if (!e.currentTarget.hasPointerCapture(e.pointerId)) {
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // ignore pointer capture error on synthetic events
        }
      }
      beginPinchFromActivePointers();
      return;
    }

    if (pointersRef.current.size === 1) {
      didDragRef.current = false;
      pinchStateRef.current.active = false;
      dragStateRef.current = {
        active: true,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        originX: transformRef.current.x,
        originY: transformRef.current.y,
      };
    }
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!pointersRef.current.has(e.pointerId)) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    // 2-finger pinch-to-zoom + simultaneous 2-finger pan on mobile/touchscreens
    if (pointersRef.current.size >= 2) {
      if (!pinchStateRef.current.active) {
        beginPinchFromActivePointers();
      }
      const viewport = viewportRef.current;
      if (!viewport) return;
      const rect = viewport.getBoundingClientRect();
      const pts = Array.from(pointersRef.current.values());
      const p1x = pts[0].x - rect.left;
      const p1y = pts[0].y - rect.top;
      const p2x = pts[1].x - rect.left;
      const p2y = pts[1].y - rect.top;

      const curDist = Math.max(12, Math.hypot(p2x - p1x, p2y - p1y));
      const curMidX = (p1x + p2x) / 2;
      const curMidY = (p1y + p2y) / 2;

      const { startDist, startMidX, startMidY, baseTransform } =
        pinchStateRef.current;
      const nextScale = clampScale(baseTransform.scale * (curDist / startDist));
      const worldX = (startMidX - baseTransform.x) / baseTransform.scale;
      const worldY = (startMidY - baseTransform.y) / baseTransform.scale;

      applyTransform({
        scale: nextScale,
        x: curMidX - worldX * nextScale,
        y: curMidY - worldY * nextScale,
      });
      return;
    }

    const drag = dragStateRef.current;
    if (!drag.active || drag.pointerId !== e.pointerId) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (!didDragRef.current && Math.hypot(dx, dy) > 5) {
      didDragRef.current = true;
      setIsDragging(true);
      if (!e.currentTarget.hasPointerCapture(e.pointerId)) {
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // ignore
        }
      }
    }
    if (didDragRef.current) {
      applyTransform((prev) => ({
        ...prev,
        x: drag.originX + dx,
        y: drag.originY + dy,
      }));
    }
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(e.pointerId);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    }

    if (pointersRef.current.size >= 2) {
      beginPinchFromActivePointers();
      return;
    }

    pinchStateRef.current.active = false;

    // Seamlessly transition from 2-finger pinch to 1-finger pan without canvas jump
    if (pointersRef.current.size === 1) {
      const [remainingId, remainingPt] = Array.from(
        pointersRef.current.entries(),
      )[0];
      dragStateRef.current = {
        active: true,
        pointerId: remainingId,
        startX: remainingPt.x,
        startY: remainingPt.y,
        originX: transformRef.current.x,
        originY: transformRef.current.y,
      };
      return;
    }

    dragStateRef.current.active = false;
    dragStateRef.current.pointerId = null;
    setIsDragging(false);
  };

  const handleNodeLinkClick = useCallback(
    (e: ReactMouseEvent<HTMLAnchorElement>) => {
      if (didDragRef.current) {
        e.preventDefault();
        didDragRef.current = false;
      }
    },
    [],
  );

  if (roots.length === 0) return null;

  return (
    <div className="mt-8 bg-white py-4 sm:py-6">
      <h3 className="font-display mb-2 text-center text-2xl font-extrabold tracking-wide text-[#007cc3] uppercase sm:mb-4 sm:text-3xl">
        Struktur Organisasi
      </h3>
      <p className="mb-4 text-center text-xs font-medium text-slate-500 sm:mb-6">
        <span className="sm:hidden">
          Cubit 2 jari untuk memperbesar/memperkecil · Geser untuk melihat bagan
        </span>
        <span className="hidden sm:inline">
          Gunakan Ctrl + Scroll atau tombol +/- untuk memperbesar · Klik &amp; geser kanvas untuk melihat bagan
        </span>
      </p>

      <div
        ref={viewportRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={{ touchAction: "none" }}
        className={`relative h-[540px] w-full select-none overflow-hidden rounded-2xl border border-slate-200/80 bg-white sm:h-[620px] lg:h-[700px] ${
          isDragging ? "cursor-grabbing" : "cursor-grab"
        }`}
      >
        {/* Minimal Zoom In / Zoom Out / Reset control */}
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute right-3 bottom-3 z-30 flex items-center gap-1 rounded-full border border-slate-200 bg-white/95 p-1 shadow-sm"
        >
          <button
            type="button"
            onClick={() => zoomAtPoint(transform.scale - 0.15)}
            disabled={transform.scale <= MIN_SCALE + 0.01}
            title="Zoom Out"
            aria-label="Zoom Out"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ZoomOut className="h-4 w-4" />
          </button>

          <span className="min-w-[46px] text-center text-xs font-bold tabular-nums text-[#0b2340]">
            {Math.round(transform.scale * 100)}%
          </span>

          <button
            type="button"
            onClick={() => zoomAtPoint(transform.scale + 0.15)}
            disabled={transform.scale >= MAX_SCALE - 0.01}
            title="Zoom In"
            aria-label="Zoom In"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ZoomIn className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={fitToView}
            title="Reset"
            aria-label="Reset Zoom"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-100"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>

        <div
          ref={contentRef}
          style={{
            transform: `translate3d(${transform.x}px, ${transform.y}px, 0) scale(${transform.scale})`,
            transformOrigin: "0 0",
            opacity: ready ? 1 : 0,
          }}
          className={`inline-flex w-max flex-col items-center gap-10 p-10 will-change-transform ${
            isDragging
              ? ""
              : "transition-[transform,opacity] duration-200 ease-out"
          }`}
        >
          {roots.map((root) => {
            const staffNodes = root.children.filter(isAdministrativeStaffNode);
            const divisionNodes = root.children.filter(
              (child) => !isAdministrativeStaffNode(child),
            );

            return (
              <div key={root.member.id} className="flex flex-col items-center">
                {/* Tier 1: Kepala Sekolah */}
                <OrgPillNode
                  member={root.member}
                  variant="head"
                  onNodeLinkClick={handleNodeLinkClick}
                />

                {/* Line-and-Staff Row: Kepala TU & Bendahara branching left/right off main spine */}
                {staffNodes.length > 0 && (
                  <div className="relative py-7">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-[#007cc3]"
                    />

                    <div className="grid grid-cols-2 items-end gap-x-24 gap-y-7">
                      {staffNodes.map((staff, idx) => {
                        const isLeft = idx % 2 === 0;
                        return (
                          <div
                            key={staff.member.id}
                            className={`relative flex items-end ${
                              isLeft ? "justify-end" : "justify-start"
                            }`}
                          >
                            <div
                              aria-hidden="true"
                              className={`pointer-events-none absolute bottom-[42px] h-0.5 w-12 bg-[#007cc3] ${
                                isLeft ? "-right-12" : "-left-12"
                              }`}
                            />
                            <OrgPillNode
                              member={staff.member}
                              variant="staff"
                              onNodeLinkClick={handleNodeLinkClick}
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Tier 2 Wakasek Row */}
                {divisionNodes.length > 0 && (
                  <>
                    <div
                      className="h-9 w-0.5 bg-[#007cc3]"
                      aria-hidden="true"
                    />

                    <div className="relative flex items-start justify-center">
                      {divisionNodes.map((division, idx) => {
                        const isFirst = idx === 0;
                        const isLast = idx === divisionNodes.length - 1;
                        const count = divisionNodes.length;

                        return (
                          <div
                            key={division.member.id}
                            className="relative flex shrink-0 flex-col items-center px-5 pt-8"
                          >
                            {count === 1 ? (
                              <div
                                aria-hidden="true"
                                className="pointer-events-none absolute top-0 left-1/2 h-8 w-0.5 -translate-x-1/2 bg-[#007cc3]"
                              />
                            ) : isFirst ? (
                              <div
                                aria-hidden="true"
                                className="pointer-events-none absolute top-0 left-1/2 right-0 h-8 rounded-tl-xl border-t-2 border-l-2 border-[#007cc3]"
                              />
                            ) : isLast ? (
                              <div
                                aria-hidden="true"
                                className="pointer-events-none absolute top-0 left-0 right-1/2 h-8 rounded-tr-xl border-t-2 border-r-2 border-[#007cc3]"
                              />
                            ) : (
                              <>
                                <div
                                  aria-hidden="true"
                                  className="pointer-events-none absolute top-0 left-0 right-0 border-t-2 border-[#007cc3]"
                                />
                                <div
                                  aria-hidden="true"
                                  className="pointer-events-none absolute top-0 left-1/2 h-8 w-0.5 -translate-x-1/2 bg-[#007cc3]"
                                />
                              </>
                            )}

                            <OrgPillNode
                              member={division.member}
                              variant="standard"
                              onNodeLinkClick={handleNodeLinkClick}
                            />

                            {division.children.length === 1 && (
                              <div className="flex flex-col items-center">
                                <div
                                  className="h-9 w-0.5 bg-[#007cc3]"
                                  aria-hidden="true"
                                />
                                <OrgPillNode
                                  member={division.children[0].member}
                                  variant="compact"
                                  onNodeLinkClick={handleNodeLinkClick}
                                />
                              </div>
                            )}

                            {division.children.length > 1 && (
                              <MultiChildBranch
                                nodes={division.children}
                                onNodeLinkClick={handleNodeLinkClick}
                              />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
