"use client";

import React, { useEffect, useRef, useState } from "react";
import { RotateCw } from "lucide-react";
import { cn } from "@/lib/utils";

interface Point {
  x: number;
  y: number;
  px: number;
  py: number;
  w: number;
}

type Constraint = [number, number, number];

function integrate(pts: Point[], dt: number, gravity: number, damping: number) {
  for (const p of pts) {
    if (!p.w) continue;
    const vx = (p.x - p.px) * damping;
    const vy = (p.y - p.py) * damping;
    p.px = p.x;
    p.py = p.y;
    p.x += vx;
    p.y += vy + gravity * dt * dt;
  }
}

function solve(pts: Point[], constraints: Constraint[], iterations: number) {
  for (let it = 0; it < iterations; it++) {
    for (const [i, j, rest] of constraints) {
      const a = pts[i];
      const b = pts[j];
      const wSum = a.w + b.w;
      if (!wSum) continue;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy) || 1e-6;
      const diff = (dist - rest) / (dist * wSum);
      a.x += dx * diff * a.w;
      a.y += dy * diff * a.w;
      b.x -= dx * diff * b.w;
      b.y -= dy * diff * b.w;
    }
  }
}

function makeStrapTexture(
  lengthPx: number,
  widthPx: number,
  dpr: number,
  opts: { color: string; ink: string; label: string; plain?: boolean },
): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(widthPx * dpr));
  c.height = Math.max(1, Math.round(lengthPx * dpr));
  const ctx = c.getContext("2d");
  if (!ctx) return c;

  ctx.setTransform(0, dpr, -dpr, 0, c.width, 0);
  ctx.fillStyle = opts.color;
  ctx.fillRect(0, 0, lengthPx, widthPx);

  if (!opts.plain) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, lengthPx, widthPx);
    ctx.clip();
    ctx.fillStyle = opts.ink;
    ctx.textBaseline = "middle";
    ctx.font = `700 ${Math.round(widthPx * 0.42)}px ui-sans-serif, system-ui, sans-serif`;
    const step = ctx.measureText(opts.label).width + widthPx * 1.4;
    for (let x = widthPx * 0.5; x < lengthPx; x += step) {
      ctx.globalAlpha = 0.92;
      ctx.fillText(opts.label, x, widthPx * 0.52);
    }
    ctx.restore();
  }

  ctx.strokeStyle = opts.ink;
  ctx.globalAlpha = 0.35;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, 1.5);
  ctx.lineTo(lengthPx, 1.5);
  ctx.moveTo(0, widthPx - 1.5);
  ctx.lineTo(lengthPx, widthPx - 1.5);
  ctx.stroke();

  return c;
}

export interface LanyardBadgeProps {
  badgeTitle?: string;
  badgeSubtitle?: string;
  holderName?: string;
  holderRole?: string;
  holderPhotoUrl?: string;
  programCode?: string;
  strapLabel?: string;
  strapColor?: string;
  inkColor?: string;
  accentColor?: string;
  cardWidth?: number;
  height?: number;
  className?: string;
}

export function LanyardBadge({
  badgeTitle = "PROGRAM KEAHLIAN",
  badgeSubtitle = "SMK MARHAS MARGAHAYU · PUSAT KEUNGGULAN",
  holderName = "H. M. Taufik Azhari, S.T., Gr.",
  holderRole = "KETUA PROGRAM KEAHLIAN",
  holderPhotoUrl = "/images/staff/h-m-taufik-azhari.webp",
  programCode = "ID-PPLG-2027",
  strapLabel = "SMK MARHAS MARGAHAYU",
  strapColor = "#0b2340",
  inkColor = "#f4c430",
  accentColor = "#007cc3",
  cardWidth = 224,
  height = 445,
  className,
}: LanyardBadgeProps) {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cardAnchorRef = useRef<HTMLDivElement | null>(null);
  const cardFlipRef = useRef<HTMLDivElement | null>(null);
  const flipTriggerRef = useRef<() => void>(() => {});
  const [flipped, setFlipped] = useState(false);
  const flippedRef = useRef(false);

  const cardH = Math.round(cardWidth * 1.46);
  const ringR = Math.max(7, Math.round(cardWidth * 0.036));
  const clipH = Math.round(cardWidth * 0.1);

  useEffect(() => {
    const container = sectionRef.current;
    const canvas = canvasRef.current;
    const cardEl = cardAnchorRef.current;
    const flipEl = cardFlipRef.current;
    const ctx = canvas?.getContext("2d");
    if (!container || !canvas || !cardEl || !flipEl || !ctx) return;

    const strapW = Math.max(14, Math.round(cardWidth * 0.095));
    const tailLen = strapW * 2.1;
    const cardMassDist = ringR * 2 + clipH + cardH * 0.52;
    const segs = 13;
    const dt = 1 / 120;
    const gravity = 2300;
    let iterations = window.innerWidth < 768 ? 10 : 16;

    let pts: Point[] = [];
    let constraints: Constraint[] = [];
    let leftIds: number[] = [];
    let rightIds: number[] = [];
    let tailIds: number[] = [];
    let joinIdx = 0;
    let hookIdx = 0;
    let bottomIdx = 0;
    let segRest = 1;
    let dpr = 1;
    let viewW = 1;
    let viewH = 1;
    let strapTex: HTMLCanvasElement | null = null;
    let tailTex: HTMLCanvasElement | null = null;
    let inViewport = true;

    const spin = { a: flippedRef.current ? Math.PI : 0, v: 0 };
    let targetSpin = spin.a;

    const addPt = (x: number, y: number, w: number) => {
      pts.push({ x, y, px: x, py: y, w });
      return pts.length - 1;
    };

    const makeStrand = (from: number, to: number, count: number, slack: number) => {
      const a = pts[from];
      const b = pts[to];
      const rest = (Math.hypot(b.x - a.x, b.y - a.y) * slack) / count;
      const ids = [from];
      for (let i = 1; i < count; i++) {
        ids.push(
          addPt(
            a.x + ((b.x - a.x) * i) / count,
            a.y + ((b.y - a.y) * i) / count,
            1,
          ),
        );
      }
      ids.push(to);
      for (let i = 0; i < count; i++) {
        constraints.push([ids[i], ids[i + 1], rest]);
      }
      return { ids, rest };
    };

    const rebuild = () => {
      const isCompact = window.innerWidth < 768;
      dpr = Math.min(window.devicePixelRatio || 1, isCompact ? 1.35 : 2);
      iterations = isCompact ? 10 : 16;
      viewW = Math.max(1, container.clientWidth);
      viewH = Math.max(1, container.clientHeight);
      canvas.width = Math.round(viewW * dpr);
      canvas.height = Math.round(viewH * dpr);

      pts = [];
      constraints = [];
      const cx = viewW / 2;
      const spread = Math.min(viewW * 0.17, cardWidth * 0.52);
      const topY = -strapW * 1.6;
      const joinY = Math.max(
        46,
        Math.min(viewH * 0.24, viewH - (tailLen + ringR * 2 + clipH + cardH) - 18),
      );

      const leftTop = addPt(cx - spread, topY, 0);
      joinIdx = addPt(cx, joinY, 1.35);
      const leftStrand = makeStrand(leftTop, joinIdx, segs, 1.02);

      const rightTop = addPt(cx + spread, topY, 0);
      const rightStrand = makeStrand(rightTop, joinIdx, segs, 1.02);

      hookIdx = addPt(cx, joinY + tailLen, 0.8);
      const tailStrand = makeStrand(joinIdx, hookIdx, 3, 1);

      bottomIdx = addPt(cx, joinY + tailLen + cardMassDist, 0.28);
      constraints.push([hookIdx, bottomIdx, cardMassDist]);

      leftIds = leftStrand.ids;
      rightIds = rightStrand.ids;
      tailIds = tailStrand.ids;
      segRest = leftStrand.rest;

      strapTex = makeStrapTexture(segRest * segs + 4, strapW, dpr, {
        color: strapColor,
        ink: inkColor,
        label: strapLabel,
      });
      tailTex = makeStrapTexture(tailLen + 4, strapW * 0.82, dpr, {
        color: strapColor,
        ink: inkColor,
        label: strapLabel,
        plain: true,
      });

      // Gentle initial swing impulse
      pts[bottomIdx].x += cardWidth * 0.35;
      pts[bottomIdx].px = pts[bottomIdx].x - 1.5;
      spin.v = 3.2;
    };

    const drawRibbon = (
      ids: number[],
      tex: HTMLCanvasElement,
      stepLen: number,
      shadeSign: number,
    ) => {
      const tw = tex.width;
      for (let i = 0; i < ids.length - 1; i++) {
        const p0 = pts[ids[i]];
        const p1 = pts[ids[i + 1]];
        const dx = (p1.x - p0.x) * dpr;
        const dy = (p1.y - p0.y) * dpr;
        const len = Math.hypot(dx, dy) || 1e-6;
        const ux = dx / len;
        const uy = dy / len;
        const nx = uy;
        const ny = -ux;
        const sy = i * stepLen * dpr;
        const sh = stepLen * dpr;
        const stretch = len / sh;

        ctx.setTransform(
          nx,
          ny,
          ux * stretch,
          uy * stretch,
          p0.x * dpr - (nx * tw) / 2 - ux * stretch * sy,
          p0.y * dpr - (ny * tw) / 2 - uy * stretch * sy,
        );
        const drawH = Math.min(sh + 1.5, tex.height - sy);
        if (drawH > 0) {
          ctx.drawImage(tex, 0, sy, tw, drawH, 0, sy, tw, drawH);
        }
        const shade = 0.18 * (1 - Math.max(0, nx * shadeSign));
        ctx.fillStyle = `rgba(0,0,0,${shade.toFixed(3)})`;
        ctx.fillRect(0, sy, tw, sh + 1);
      }
    };

    const drawHardware = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (!strapTex || !tailTex) return;

      ctx.imageSmoothingEnabled = true;
      drawRibbon(leftIds, strapTex, segRest, -1);
      drawRibbon(rightIds, strapTex, segRest, 1);
      drawRibbon(tailIds, tailTex, tailLen / 3, 0);

      const jPt = pts[joinIdx];
      const hPt = pts[hookIdx];
      const angle = Math.atan2(hPt.x - jPt.x, hPt.y - jPt.y);
      const u = strapW / 20;

      ctx.setTransform(dpr, 0, 0, dpr, jPt.x * dpr, jPt.y * dpr);
      ctx.rotate(-angle);
      ctx.fillStyle = "#cbd5e1";
      ctx.beginPath();
      ctx.roundRect(-14 * u, -12 * u, 28 * u, 16 * u, 3 * u);
      ctx.fill();

      ctx.setTransform(dpr, 0, 0, dpr, hPt.x * dpr, (hPt.y + ringR * 0.8) * dpr);
      ctx.lineWidth = Math.max(2.2, ringR * 0.36);
      ctx.strokeStyle = "#94a3b8";
      ctx.beginPath();
      ctx.arc(0, 0, ringR, 0, Math.PI * 2);
      ctx.stroke();
    };

    const syncDomCard = () => {
      const hPt = pts[hookIdx];
      const bPt = pts[bottomIdx];
      const swing = Math.atan2(bPt.x - hPt.x, bPt.y - hPt.y);
      cardEl.style.transform = `translate3d(${(hPt.x - cardWidth / 2).toFixed(2)}px,${(hPt.y + ringR).toFixed(2)}px,0) rotate(${(-swing).toFixed(4)}rad)`;
      flipEl.style.transform = `perspective(1000px) rotateY(${spin.a.toFixed(4)}rad)`;
    };

    let drag: {
      id: number;
      ox: number;
      oy: number;
      tx: number;
      ty: number;
      sx: number;
      sy: number;
      moved: boolean;
    } | null = null;

    const toLocal = (e: PointerEvent) => {
      const r = container.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top] as const;
    };

    let rafId = 0;
    let acc = 0;
    let prevNow = performance.now();
    let elapsed = 0;

    const wakeLoop = () => {
      if (!inViewport || rafId || document.hidden) return;
      prevNow = performance.now();
      rafId = requestAnimationFrame(loop);
    };

    const doFlip = () => {
      targetSpin = targetSpin === 0 ? Math.PI : 0;
      const nextFlip = targetSpin !== 0;
      flippedRef.current = nextFlip;
      setFlipped(nextFlip);
      wakeLoop();
    };
    flipTriggerRef.current = doFlip;

    const onDown = (e: PointerEvent) => {
      if (e.button > 0) return;
      const [lx, ly] = toLocal(e);
      const hPt = pts[hookIdx];
      drag = {
        id: e.pointerId,
        ox: hPt.x - lx,
        oy: hPt.y - ly,
        tx: hPt.x,
        ty: hPt.y,
        sx: lx,
        sy: ly,
        moved: false,
      };
      pts[hookIdx].w = 0;
      cardEl.setPointerCapture(e.pointerId);
      cardEl.style.cursor = "grabbing";
      wakeLoop();
    };

    const onMove = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const [lx, ly] = toLocal(e);
      drag.tx = lx + drag.ox;
      drag.ty = ly + drag.oy;
      if (Math.hypot(lx - drag.sx, ly - drag.sy) > 5) drag.moved = true;
    };

    const onUp = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      if (!drag.moved) doFlip();
      drag = null;
      pts[hookIdx].w = 0.8;
      cardEl.style.cursor = "grab";
    };

    cardEl.addEventListener("pointerdown", onDown);
    cardEl.addEventListener("pointermove", onMove);
    cardEl.addEventListener("pointerup", onUp);
    cardEl.addEventListener("pointercancel", onUp);

    const loop = (now: number) => {
      if (!inViewport || document.hidden) {
        rafId = 0;
        return;
      }
      acc += Math.min(0.05, (now - prevNow) / 1000);
      prevNow = now;
      let steps = 0;
      while (acc >= dt && steps < 6) {
        acc -= dt;
        steps++;
        elapsed += dt;
        if (drag) {
          const hPt = pts[hookIdx];
          hPt.px = hPt.x;
          hPt.py = hPt.y;
          hPt.x += (drag.tx - hPt.x) * 0.35;
          hPt.y += (drag.ty - hPt.y) * 0.35;
        } else if (elapsed < 3.5) {
          pts[bottomIdx].x += 16 * Math.sin(elapsed * 0.8) * dt * dt;
        }
        integrate(pts, dt, gravity, 0.992);
        solve(pts, constraints, iterations);
        const vx = (pts[bottomIdx].x - pts[bottomIdx].px) / dt;
        spin.v += (-(spin.a - targetSpin) * 18 - spin.v * 3.4 + vx * 0.025) * dt;
        spin.a += spin.v * dt;
      }
      drawHardware();
      syncDomCard();

      const bPt = pts[bottomIdx];
      const hPt = pts[hookIdx];
      const motionDelta =
        Math.hypot(bPt.x - bPt.px, bPt.y - bPt.py) +
        Math.hypot(hPt.x - hPt.px, hPt.y - hPt.py);
      if (
        !drag &&
        elapsed >= 3.5 &&
        motionDelta < 0.03 &&
        Math.abs(spin.v) < 0.015 &&
        Math.abs(spin.a - targetSpin) < 0.015
      ) {
        spin.a = targetSpin;
        spin.v = 0;
        syncDomCard();
        rafId = 0;
        return;
      }

      rafId = requestAnimationFrame(loop);
    };

    rebuild();
    drawHardware();
    syncDomCard();
    rafId = requestAnimationFrame(loop);

    const io = new IntersectionObserver(
      ([entry]) => {
        const visible = Boolean(entry?.isIntersecting);
        const wasVisible = inViewport;
        inViewport = visible;
        if (visible && !wasVisible && !rafId) {
          prevNow = performance.now();
          rafId = requestAnimationFrame(loop);
        }
      },
      { rootMargin: "150px" },
    );
    io.observe(container);

    const ro = new ResizeObserver(() => {
      if (
        Math.abs(container.clientWidth - viewW) >= 2 ||
        Math.abs(container.clientHeight - viewH) >= 2
      ) {
        rebuild();
        drawHardware();
        syncDomCard();
      }
    });
    ro.observe(container);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      cardEl.removeEventListener("pointerdown", onDown);
      cardEl.removeEventListener("pointermove", onMove);
      cardEl.removeEventListener("pointerup", onUp);
      cardEl.removeEventListener("pointercancel", onUp);
    };
  }, [cardWidth, cardH, ringR, clipH, strapColor, inkColor, strapLabel]);

  const faceBaseStyle: React.CSSProperties = {
    position: "absolute",
    inset: 0,
    borderRadius: 16,
    overflow: "hidden",
    backfaceVisibility: "hidden",
    WebkitBackfaceVisibility: "hidden",
    boxShadow: "0 20px 42px -12px rgba(11,35,64,0.38)",
  };

  return (
    <div
      ref={sectionRef}
      style={{ height }}
      className={cn("relative w-full overflow-hidden select-none", className)}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 block h-full w-full"
      />

      <div
        ref={cardAnchorRef}
        role="button"
        tabIndex={0}
        aria-label="Kartu Lanyard Siswa. Tarik untuk mengayun, klik untuk membalik."
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            flipTriggerRef.current();
          }
        }}
        style={{
          width: cardWidth,
          height: cardH + ringR + clipH,
          transformOrigin: "50% 0",
          cursor: "grab",
          touchAction: "none",
          willChange: "transform",
        }}
        className="absolute top-0 left-0 outline-none"
      >
        {/* Metallic Clip */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            left: "50%",
            top: 0,
            width: Math.round(cardWidth * 0.08),
            height: clipH + 10,
            transform: "translateX(-50%)",
            borderRadius: 5,
            background: "linear-gradient(90deg, #f8fafc, #94a3b8 52%, #e2e8f0)",
            boxShadow: "0 1px 3px rgba(0,0,0,0.3)",
            zIndex: 3,
          }}
        />

        <div
          ref={cardFlipRef}
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: ringR + Math.round(clipH * 0.6),
            height: cardH,
            transformStyle: "preserve-3d",
          }}
        >
          {/* FRONT FACE - Canva-Inspired Vertical ID Card with Kaprog Portrait & Barcode */}
          <div
            style={faceBaseStyle}
            className="flex flex-col justify-between border border-slate-200 bg-white text-[#0b2340]"
          >
            {/* Curved Header Crest Colored Dynamically */}
            <div
              style={{
                background: `linear-gradient(135deg, ${strapColor} 0%, ${accentColor} 100%)`,
              }}
              className="relative rounded-b-[40%] px-3 pt-2.5 pb-12 text-center text-white"
            >
              <div className="mx-auto mb-2 h-1.5 w-10 rounded-full bg-black/30" />
              <div className="flex items-center justify-center gap-1.5">
                <img
                  src="/images/logo-marhas.webp"
                  alt="Logo SMK Marhas"
                  className="h-5 w-5 object-contain"
                />
                <span className="text-[9px] font-extrabold tracking-[0.16em] text-amber-300 uppercase">
                  SMK MARHAS
                </span>
              </div>
              <p className="font-display mt-1 text-[11px] font-black tracking-wide text-white uppercase">
                {badgeTitle}
              </p>
            </div>

            {/* Centered Protruding Kaprog Portrait overlapping Curved Crest */}
            <div className="-mt-10 flex flex-col items-center px-3 text-center">
              <div className="h-[88px] w-[88px] overflow-hidden rounded-full border-[3.5px] border-white bg-slate-100 shadow-[0_8px_20px_rgba(11,35,64,0.18)]">
                <img
                  src={holderPhotoUrl}
                  alt={holderName}
                  draggable={false}
                  decoding="async"
                  className="h-full w-full object-cover object-top"
                />
              </div>

              <h4 className="font-display mt-2.5 line-clamp-2 text-[13px] leading-tight font-extrabold text-[#0b2340]">
                {holderName}
              </h4>
              <p
                style={{ color: accentColor }}
                className="mt-0.5 line-clamp-1 text-[9px] font-bold tracking-[0.12em] uppercase"
              >
                {holderRole}
              </p>
            </div>

            {/* Clean Bottom Specs + Scannable Vector Barcode Strip */}
            <div className="space-y-2 border-t border-slate-100 px-3.5 pt-2 pb-3 text-center">
              <p className="truncate text-[8px] font-semibold tracking-wider text-slate-400 uppercase">
                {badgeSubtitle}
              </p>

              {/* Minimal Crisp Barcode SVG */}
              <div className="flex flex-col items-center">
                <svg
                  viewBox="0 0 180 26"
                  className="h-5 w-36 text-[#0b2340]"
                  aria-hidden="true"
                >
                  {[
                    2, 6, 9, 14, 18, 24, 27, 31, 37, 40, 44, 50, 54, 57, 63,
                    68, 71, 76, 82, 85, 91, 96, 100, 106, 110, 114, 120, 124,
                    129, 134, 138, 144, 148, 152, 158, 163, 168, 173,
                  ].map((x, idx) => (
                    <rect
                      key={x}
                      x={x}
                      y="0"
                      width={idx % 3 === 0 ? 2.5 : idx % 2 === 0 ? 1.5 : 1}
                      height="24"
                      fill="currentColor"
                    />
                  ))}
                </svg>
                <span className="mt-0.5 font-mono text-[8.5px] font-bold tracking-[0.2em] text-[#0b2340]">
                  {programCode}
                </span>
              </div>
            </div>
          </div>

          {/* BACK FACE */}
          <div
            style={{ ...faceBaseStyle, transform: "rotateY(180deg)" }}
            className="flex flex-col justify-between border border-slate-200 bg-[#f8fafc] p-5 text-[#0b2340]"
          >
            <div className="mx-auto h-2 w-12 rounded-full bg-slate-300" />

            <div className="space-y-2.5 text-left">
              <span
                style={{ backgroundColor: accentColor }}
                className="inline-block rounded-full px-2.5 py-0.5 text-[9px] font-bold tracking-wider text-white uppercase"
              >
                AKSES LABORATORIUM &amp; TEFA
              </span>
              <p className="font-display text-sm font-extrabold leading-snug">
                Kartu Praktik Industri &amp; Portofolio Karya Siswa
              </p>
              <p className="text-[10px] leading-relaxed text-slate-600">
                Berlaku untuk kegiatan Project-Based Learning, Workshop Standar
                Industri, serta Uji Sertifikasi Kompetensi SMK Marhas Margahayu.
              </p>
            </div>

            <div className="rounded-xl bg-[#0b2340] px-3 py-2.5 text-center text-white">
              <p className="font-mono text-[10px] font-bold tracking-widest text-amber-300">
                SMKMARHAS.SCH.ID
              </p>
              <p className="mt-0.5 text-[9px] text-slate-300">
                Tarik tali atau klik kartu untuk membalik
              </p>
            </div>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => flipTriggerRef.current()}
        className="absolute top-3 right-3 z-20 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-200/80 bg-white/90 px-3 py-1.5 text-[11px] font-bold text-[#0b2340] shadow-sm backdrop-blur-xs transition hover:bg-white dark:border-slate-700 dark:bg-slate-900/90 dark:text-white"
      >
        <RotateCw className="h-3 w-3 text-[#007cc3]" />
        <span>{flipped ? "Sisi Depan" : "Balik Kartu"}</span>
      </button>
    </div>
  );
}

export default LanyardBadge;
