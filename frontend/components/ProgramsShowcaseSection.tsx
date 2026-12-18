import Link from "next/link";
import { programSrcSet } from "@/lib/home-images";
import { ArrowUpRightIcon } from "@/components/Navbar";

type ProgramShowcaseItem = {
  code: string;
  title: string;
  description: string;
  meta: string;
  href: string;
  image: string;
  width: number;
  height: number;
  alt: string;
  ctaLabel: string;
  ctaTone: "dark" | "gold";
};

const PROGRAMS: ProgramShowcaseItem[] = [
  {
    code: "PPLG",
    title: "Pengembangan Perangkat Lunak & Gim",
    description:
      "Mendalami rekayasa web & mobile, UI/UX design, cloud computing, dan pengembangan gim interaktif berbasis proyek industri nyata.",
    meta: "4 Rombel · Pemrograman & Gim",
    href: "/jurusan/pplg",
    image: "/images/fasilitas-coding.webp",
    width: 1200,
    height: 800,
    alt: "Siswa Program Keahlian PPLG SMK Marhas Margahayu praktikum di laboratorium komputer",
    ctaLabel: "Jelajahi Program PPLG",
    ctaTone: "dark",
  },
  {
    code: "Teknik Mesin",
    title: "Teknik Mesin Plus Otomotif",
    description:
      "Menguasai pemesinan presisi, CNC, gambar teknik CAD/CAM, fabrikasi logam, serta perawatan sistem otomotif modern.",
    meta: "5 Rombel · CNC & Otomotif",
    href: "/jurusan/teknik-mesin",
    image: "/images/tmo-hero-bg.webp",
    width: 1920,
    height: 1080,
    alt: "Siswa Program Keahlian Teknik Mesin Plus Otomotif SMK Marhas Margahayu praktik di bengkel mesin",
    ctaLabel: "Jelajahi Teknik Mesin",
    ctaTone: "gold",
  },
];

/**
 * Full-page vocational program showcase combining both programs inside one
 * smooth rounded frame spanning the entire viewport height with neutral hover details.
 */
export default function ProgramsShowcaseSection() {
  return (
    <section
      id="jurusan"
      className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-white px-3 pt-20 pb-4 text-slate-900 sm:px-5 sm:pt-24 sm:pb-5 md:h-screen md:min-h-[680px] lg:px-7 lg:pt-24 lg:pb-6"
    >
      {/* Compact Header */}
      <div className="mx-auto mb-3 shrink-0 text-center sm:mb-4">
        <span className="inline-flex items-center rounded-full bg-slate-100 px-3.5 py-1 text-[11px] font-bold tracking-[0.18em] text-slate-700 uppercase">
          Jurusan
        </span>
        <h2 className="font-display mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl lg:text-[2.2rem]">
          Program Keahlian
        </h2>
      </div>

      {/* Full-Page Unified Smooth Rounded 2-in-1 Showcase */}
      <div className="mx-auto w-full max-w-[1440px] flex-1 min-h-0 overflow-hidden rounded-[26px] bg-slate-100 shadow-[0_24px_60px_rgba(15,23,42,0.12)] ring-1 ring-slate-200/80 sm:rounded-[34px]">
        <div className="grid h-full grid-cols-1 divide-y divide-white/30 md:grid-cols-2 md:divide-x md:divide-y-0">
          {PROGRAMS.map((program) => (
            <Link
              key={program.code}
              href={program.href}
              prefetch={false}
              className="group/item relative block h-[300px] overflow-hidden focus:outline-none sm:h-[360px] md:h-full"
            >
              <img
                src={program.image}
                width={program.width}
                height={program.height}
                srcSet={programSrcSet(program.image)}
                sizes="(min-width:1440px) 720px, (min-width:768px) 50vw, 100vw"
                alt={program.alt}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover/item:scale-105 group-focus-visible/item:scale-105"
              />

              {/* Clear photo at rest; subtle neutral bottom readability edge + pure dark-neutral hover */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent md:from-black/45 md:via-transparent md:to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 hidden bg-black/58 opacity-0 transition-opacity duration-300 md:block md:group-hover/item:opacity-100 md:group-focus-visible/item:opacity-100"
              />

              <div className="absolute inset-x-0 bottom-0 z-10 p-5 text-white sm:p-7 lg:p-9">
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center rounded-full border border-white/25 bg-black/45 px-3 py-1 text-[11px] font-bold tracking-[0.14em] text-[#fde047] uppercase backdrop-blur-md">
                    {program.code}
                  </span>
                  <span className="text-[11px] font-semibold tracking-wide text-white/90 md:opacity-0 md:transition-opacity md:duration-300 md:group-hover/item:opacity-100 md:group-focus-visible/item:opacity-100">
                    {program.meta}
                  </span>
                </div>

                <h3 className="font-display mt-2.5 text-xl font-bold leading-snug text-white drop-shadow-sm sm:text-2xl lg:text-[1.65rem]">
                  {program.title}
                </h3>

                {/* Description visible on mobile and revealed smoothly on neutral desktop hover */}
                <div className="grid grid-rows-[1fr] opacity-100 md:grid-rows-[0fr] md:opacity-0 md:transition-all md:duration-300 md:ease-out md:group-hover/item:grid-rows-[1fr] md:group-hover/item:opacity-100 md:group-focus-visible/item:grid-rows-[1fr] md:group-focus-visible/item:opacity-100">
                  <div className="overflow-hidden">
                    <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-white/95 sm:text-[15px]">
                      {program.description}
                    </p>
                    <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-[#fde047]">
                      Selengkapnya <ArrowUpRightIcon className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Action Buttons Directly Below Full-Page Image */}
      <div className="mx-auto mt-3.5 flex w-full max-w-[1440px] shrink-0 flex-wrap items-center justify-center gap-3 sm:mt-4">
        {PROGRAMS.map((program) => (
          <Link
            key={program.href}
            href={program.href}
            prefetch={false}
            className={
              program.ctaTone === "dark"
                ? "inline-flex w-full items-center justify-center gap-2 rounded-full bg-slate-900 px-6 py-2.5 text-xs font-bold text-white shadow-[0_10px_24px_rgba(15,23,42,0.16)] transition-all hover:-translate-y-0.5 hover:bg-slate-800 sm:w-auto sm:text-sm"
                : "inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#f4c430] px-6 py-2.5 text-xs font-bold text-slate-900 shadow-[0_10px_24px_rgba(244,196,48,0.28)] transition-all hover:-translate-y-0.5 hover:bg-[#eab308] sm:w-auto sm:text-sm"
            }
          >
            <span>{program.ctaLabel}</span>
            <ArrowUpRightIcon className="h-4 w-4" />
          </Link>
        ))}
      </div>
    </section>
  );
}
