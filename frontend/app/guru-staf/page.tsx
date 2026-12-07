"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import ManagementOrgTree, { type OrgMember } from "@/components/ManagementOrgTree";
import ReusableEmbedShowcase from "@/components/ReusableEmbedShowcase";
import SubpageHeroBanner from "@/components/SubpageHeroBanner";
import { publicFetch, resolveMediaUrl } from "@/lib/api";

interface TeacherApiRow {
  id: string;
  slug?: string | null;
  fullName: string;
  roleTitle: string;
  unit: string;
  bio?: string | null;
  isLeadership?: boolean;
  orgTier?: number;
  reportsToId?: string | null;
  sortOrder?: number;
  photoUrl?: string | null;
}

function computeInitials(fullName: string): string {
  const parts = fullName
    .replace(/[^a-zA-Z\s]/g, "")
    .trim()
    .split(/\s+/);
  return ((parts[0]?.[0] || "S") + (parts[1]?.[0] || "M")).toUpperCase();
}

export default function GuruStafPage() {
  const [members, setMembers] = useState<OrgMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(false);
  const [activeUnit, setActiveUnit] = useState("Semua");
  const [query, setQuery] = useState("");

  const fetchAllTeachers = useCallback(async (isMounted?: () => boolean) => {
    const data = await publicFetch<TeacherApiRow[]>("/public/teachers");
    if (isMounted && !isMounted()) return;
    if (data === null) {
      setFetchError(true);
      setMembers([]);
    } else {
      setFetchError(false);
      setMembers(
        data.map((row) => ({
          id: row.id,
          slug: row.slug ?? null,
          name: row.fullName,
          role: row.roleTitle,
          unit: row.unit,
          bio: row.bio,
          isLeadership: Boolean(row.isLeadership),
          orgTier: row.orgTier ?? (row.isLeadership ? 2 : 4),
          reportsToId: row.reportsToId ?? null,
          sortOrder: row.sortOrder ?? 0,
          photo: row.photoUrl || undefined,
          initials: computeInitials(row.fullName),
        })),
      );
    }
    setLoading(false);
  }, []);

  const handleReload = useCallback(() => {
    setLoading(true);
    setFetchError(false);
    void fetchAllTeachers();
  }, [fetchAllTeachers]);

  useEffect(() => {
    let active = true;
    const raf = window.requestAnimationFrame(() => {
      void fetchAllTeachers(() => active);
    });
    return () => {
      active = false;
      window.cancelAnimationFrame(raf);
    };
  }, [fetchAllTeachers]);

  const units = useMemo(() => {
    const unique = Array.from(new Set(members.map((m) => m.unit)));
    return ["Semua", ...unique];
  }, [members]);

  const leaders = useMemo(
    () => members.filter((m) => m.isLeadership),
    [members],
  );

  const filteredStaff = useMemo(() => {
    const q = query.trim().toLowerCase();
    return members.filter((person) => {
      const matchUnit = activeUnit === "Semua" || person.unit === activeUnit;
      const matchQuery =
        !q ||
        person.name.toLowerCase().includes(q) ||
        person.role.toLowerCase().includes(q) ||
        person.unit.toLowerCase().includes(q);
      return matchUnit && matchQuery;
    });
  }, [members, activeUnit, query]);

  return (
    <div className="min-h-screen bg-white text-[#0b2340]">
      <SubpageHeroBanner
        badge="Tenaga Pendidik"
        title="Guru & Staf Profesional SMK Marhas"
        subtitle="Didukung pendidik berpengalaman, praktisi industri tersertifikasi, serta staf layanan pendidikan yang berdedikasi."
        image="/images/hero-marhas-bg.webp"
        imageAlt="Kampus SMK Marhas Margahayu"
        metaTitle="Pendidik & Tenaga Kependidikan"
        metaSub="PPLG • Teknik Mesin • Manajemen"
        ctaLabel="Hubungi Sekolah"
        ctaHref="/kontak"
      />

      <main className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 sm:py-16">
        {/* Jajaran Pimpinan Sekolah dalam Struktur Organisasi Hierarkis */}
        {leaders.length > 0 && (
          <section className="mb-14">
            <div className="border-b border-slate-100 pb-4">
              <p className="text-xs font-semibold tracking-[0.2em] text-[#007cc3] uppercase">
                Struktur Manajemen
              </p>
              <h2 className="font-display mt-1 text-2xl font-bold tracking-tight text-[#0b2340] sm:text-3xl">
                Pimpinan Sekolah
              </h2>
            </div>

            <ManagementOrgTree members={members} />
          </section>
        )}

        {/* Seluruh Guru & Staf + Filter Unit */}
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 md:flex-row md:items-end">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#0b2340] sm:text-3xl">
              Direktori Guru &amp; Tenaga Kependidikan
            </h2>
            <p className="mt-1.5 text-sm text-slate-500">
              Ketua program keahlian, guru produktif, koordinator BKK, dan staf
              layanan pendidikan SMK Marhas Margahayu.
              {!loading && members.length > 0 && (
                <span className="ml-2 inline-flex items-center rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-[#007cc3]">
                  {filteredStaff.length} dari {members.length} personel
                </span>
              )}
            </p>
          </div>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama guru atau jabatan..."
            className="w-full rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-xs text-[#0b2340] focus:border-[#007cc3] focus:bg-white focus:outline-none md:w-64"
          />
        </div>

        {/* Unit Filter Pills */}
        {units.length > 1 && (
          <div className="mt-5 flex flex-wrap items-center gap-2">
            {units.map((unit) => (
              <button
                key={unit}
                type="button"
                onClick={() => setActiveUnit(unit)}
                className={`cursor-pointer rounded-full px-4 py-2 text-xs font-semibold transition ${
                  activeUnit === unit
                    ? "bg-[#007cc3] text-white shadow-xs"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
                }`}
              >
                {unit}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="overflow-hidden rounded-[22px] border border-slate-200/80 bg-white"
              >
                <div className="aspect-[4/4.2] w-full animate-pulse bg-slate-100" />
                <div className="space-y-2.5 p-5">
                  <div className="h-4 w-28 animate-pulse rounded-full bg-slate-100" />
                  <div className="h-5 w-3/4 animate-pulse rounded bg-slate-100" />
                  <div className="h-3.5 w-1/2 animate-pulse rounded bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        ) : fetchError || members.length === 0 ? (
          <div className="mt-8 rounded-[22px] border border-slate-200/80 bg-slate-50 p-10 text-center">
            <p className="text-sm font-semibold text-[#0b2340]">
              {fetchError
                ? "Gagal memuat data guru & staf dari server."
                : "Belum ada data guru & staf yang aktif."}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Pastikan layanan backend aktif dan data guru/staf sudah terisi.
            </p>
            <button
              type="button"
              onClick={handleReload}
              className="mt-4 cursor-pointer rounded-full bg-[#007cc3] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#0066a3]"
            >
              Muat Ulang Data
            </button>
          </div>
        ) : filteredStaff.length === 0 ? (
          <div className="mt-8 rounded-[22px] border border-slate-200/80 bg-slate-50 p-8 text-center">
            <p className="text-sm font-semibold text-[#0b2340]">
              Tidak ada personel yang sesuai dengan filter atau pencarian.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {filteredStaff.map((person) => {
              const detailHref = `/guru-staf/${person.slug || person.id}`;
              return (
                <Link
                  key={`${person.id}-${person.name}`}
                  href={detailHref}
                  prefetch={false}
                  className="group flex flex-col overflow-hidden rounded-[22px] border border-slate-200/80 bg-white shadow-[0_6px_22px_rgba(11,35,64,0.04)] transition hover:-translate-y-0.5 hover:border-[#007cc3]/40 hover:shadow-[0_14px_30px_rgba(11,35,64,0.08)]"
                >
                  <div className="relative flex aspect-[4/4.5] w-full items-end justify-center overflow-hidden bg-gradient-to-b from-sky-50 via-[#eef5fc] to-slate-100">
                    {person.photo ? (
                      <img
                        src={resolveMediaUrl(person.photo)}
                        alt={person.name}
                        loading="lazy"
                        decoding="async"
                        className={
                          person.photo.includes("cutout")
                            ? "h-full w-full object-contain object-bottom px-4 pt-4 transition-transform duration-300 group-hover:scale-[1.03]"
                            : "h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                        }
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#eef4fc] to-slate-100">
                        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#007cc3]/15 font-display text-2xl font-bold text-[#007cc3]">
                          {person.initials}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <span className="inline-flex w-fit rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#007cc3]">
                      {person.unit}
                    </span>
                    <h3 className="mt-2.5 text-base font-bold leading-snug text-[#0b2340] group-hover:text-[#007cc3]">
                      {person.name}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-slate-500">
                      {person.role}
                    </p>
                    {person.bio && (
                      <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-slate-500 italic">
                        &ldquo;{person.bio}&rdquo;
                      </p>
                    )}
                    <span className="mt-auto pt-3 text-[11px] font-semibold text-[#007cc3] opacity-90 group-hover:underline">
                      Lihat Profil &amp; Motivasi &rarr;
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>

      <ReusableEmbedShowcase
        pageKey="guru-staf"
        eyebrow="Apresiasi Guru & Pendidik"
        title="Momen Kebersamaan & Hari Guru SMK Marhas"
        subtitle="Video dokumentasi kegiatan guru, pembinaan vokasi, dan peringatan Hari Guru Nasional."
      />
    </div>
  );
}
