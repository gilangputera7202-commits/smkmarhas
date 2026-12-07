"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  MotionValue,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  BookOpen,
  Code2,
  Cpu,
  Gamepad2,
  LayoutDashboard,
  QrCode,
} from "lucide-react";
import { cn } from "@/lib/utils";

function useDockItemSize(
  mouseX: MotionValue<number>,
  baseItemSize: number,
  magnification: number,
  distance: number,
  ref: React.RefObject<HTMLDivElement | null>,
  spring: { mass: number; stiffness: number; damping: number },
) {
  const mouseDistance = useTransform(mouseX, (val) => {
    if (typeof val !== "number" || Number.isNaN(val)) return 0;
    const rect = ref.current?.getBoundingClientRect() ?? {
      x: 0,
      width: baseItemSize,
    };
    return val - rect.x - baseItemSize / 2;
  });

  const targetSize = useTransform(
    mouseDistance,
    [-distance, 0, distance],
    [baseItemSize, magnification, baseItemSize],
  );

  return useSpring(targetSize, spring);
}

function DockItem({
  icon,
  label,
  active,
  badgeCount,
  onClick,
  mouseX,
}: {
  icon: React.ReactNode;
  label: string;
  active: boolean;
  badgeCount?: number;
  onClick: () => void;
  mouseX: MotionValue<number>;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const isHovered = useMotionValue(0);
  const spring = useMemo(
    () => ({ mass: 0.1, stiffness: 160, damping: 13 }),
    [],
  );
  const size = useDockItemSize(mouseX, 48, 72, 170, ref, spring);
  const [showLabel, setShowLabel] = useState(false);

  useEffect(() => {
    const unsub = isHovered.on("change", (v) => setShowLabel(v === 1));
    return () => unsub();
  }, [isHovered]);

  return (
    <motion.div
      ref={ref}
      style={{ width: size, height: size }}
      onHoverStart={() => isHovered.set(1)}
      onHoverEnd={() => isHovered.set(0)}
      onFocus={() => isHovered.set(1)}
      onBlur={() => isHovered.set(0)}
      onClick={onClick}
      tabIndex={0}
      role="button"
      aria-label={label}
      className={cn(
        "relative inline-flex cursor-pointer items-center justify-center rounded-2xl border shadow-md transition-colors",
        active
          ? "border-[#007cc3] bg-[#007cc3] text-white"
          : "border-slate-200/90 bg-white text-slate-700 hover:border-sky-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200",
      )}
    >
      {icon}

      {badgeCount !== undefined && badgeCount > 0 && (
        <span className="absolute -top-1.5 -right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-slate-950">
          {badgeCount}
        </span>
      )}

      <AnimatePresence>
        {showLabel && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.15 }}
            className="pointer-events-none absolute bottom-[calc(100%+10px)] left-1/2 z-40 -translate-x-1/2 rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap text-white shadow-lg dark:bg-white dark:text-slate-900"
          >
            {label}
          </motion.div>
        )}
      </AnimatePresence>

      {active && (
        <span className="absolute -bottom-2 h-1 w-1 rounded-full bg-[#007cc3] dark:bg-sky-400" />
      )}
    </motion.div>
  );
}

const STUDENT_DOCK_APPS = [
  {
    id: "simbengkel",
    label: "SIMBENGKEL ERP",
    badge: 3,
    stack: "Next.js · NestJS · MySQL",
    desc: "Sistem manajemen antrean servis kendaraan, order suku cadang, dan riwayat mekanik real-time.",
    image: "/images/fasilitas-coding.webp",
    icon: <LayoutDashboard className="h-5 w-5" />,
  },
  {
    id: "ekantin",
    label: "E-Kantin QRIS",
    stack: "React Native · Express",
    desc: "Aplikasi pemesanan menu kantin sekolah tanpa antre dengan integrasi saldo siswa dan cetak struk instan.",
    image: "/images/fasilitas-coding.webp",
    icon: <QrCode className="h-5 w-5" />,
  },
  {
    id: "eperpus",
    label: "Pustaka Digital",
    badge: 1,
    stack: "TypeScript · Prisma",
    desc: "Katalog peminjaman buku, jurnal modul kejuruan, dan pengingat pengembalian otomatis berbasis barcode.",
    image: "/images/kurikulum-pplg.webp",
    icon: <BookOpen className="h-5 w-5" />,
  },
  {
    id: "gamedev",
    label: "Nusantara Quest 2D",
    stack: "Godot Engine · GDScript",
    desc: "Gim edukasi petualangan sejarah dan logika algoritma karya ekstrakurikuler Game Dev PPLG.",
    image: "/images/bg-pplg.webp",
    icon: <Gamepad2 className="h-5 w-5" />,
  },
  {
    id: "iot",
    label: "Smart Lab Monitor",
    stack: "ESP32 · MQTT · WebSocket",
    desc: "Dashboard pemantau suhu ruang server, kelembapan, serta kontrol akses pintu laboratorium PPLG.",
    image: "/images/kurikulum-ukk.webp",
    icon: <Cpu className="h-5 w-5" />,
  },
  {
    id: "judge",
    label: "Arena Latihan LKS",
    stack: "Docker · Node.js",
    desc: "Platform latihan soal algoritma dan pengujian REST API otomatis bagi kontingen LKS Web Technologies.",
    image: "/images/kurikulum-pkl.webp",
    icon: <Code2 className="h-5 w-5" />,
  },
];

export function AppDockDemo({ className }: { className?: string }) {
  const [activeAppId, setActiveAppId] = useState(STUDENT_DOCK_APPS[0].id);
  const mouseX = useMotionValue(Infinity);

  const activeApp =
    STUDENT_DOCK_APPS.find((a) => a.id === activeAppId) ?? STUDENT_DOCK_APPS[0];

  return (
    <div
      className={cn(
        "relative flex h-[420px] w-full flex-col justify-between py-2",
        className,
      )}
    >
      {/* Active Student App Spotlight (Single clean panel, no outer box) */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeApp.id}
          initial={{ opacity: 0, y: 10, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.98 }}
          transition={{ duration: 0.22 }}
          className="grid grid-cols-1 items-center gap-5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:grid-cols-12 sm:p-5 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="aspect-[16/10] overflow-hidden rounded-xl bg-slate-100 sm:col-span-5 dark:bg-slate-800">
            <img
              src={activeApp.image}
              alt={activeApp.label}
              decoding="async"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="sm:col-span-7">
            <span className="inline-block rounded-full bg-sky-500/12 px-3 py-0.5 font-mono text-[11px] font-bold text-[#007cc3] dark:text-sky-300">
              {activeApp.stack}
            </span>
            <h4 className="font-display mt-2 text-lg font-bold text-slate-900 sm:text-xl dark:text-white">
              {activeApp.label}
            </h4>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-300">
              {activeApp.desc}
            </p>
            <p className="mt-3 text-[11px] font-semibold text-slate-400">
              Arahkan kursor ke Dock di bawah dan klik ikon untuk mengganti aplikasi
            </p>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Spring Magnification Dock Bar */}
      <div className="flex h-24 items-end justify-center">
        <motion.div
          onMouseMove={(e) => mouseX.set(e.clientX)}
          onMouseLeave={() => mouseX.set(Infinity)}
          role="toolbar"
          aria-label="Launcher Aplikasi Karya Siswa"
          className="flex h-16 items-end gap-3 rounded-[24px] border border-slate-200/90 bg-white/85 px-4 pb-2.5 shadow-xl backdrop-blur-xl dark:border-slate-700/80 dark:bg-slate-900/85"
        >
          {STUDENT_DOCK_APPS.map((app) => (
            <DockItem
              key={app.id}
              icon={app.icon}
              label={app.label}
              active={app.id === activeAppId}
              badgeCount={app.badge}
              onClick={() => setActiveAppId(app.id)}
              mouseX={mouseX}
            />
          ))}
        </motion.div>
      </div>
    </div>
  );
}

export default AppDockDemo;
