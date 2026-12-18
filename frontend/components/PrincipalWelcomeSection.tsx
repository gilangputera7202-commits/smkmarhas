export default function PrincipalWelcomeSection() {
  return (
    <section
      id="profil"
      className="cv-auto relative flex min-h-screen flex-col justify-end overflow-hidden bg-white pt-28 pb-0 text-slate-900 sm:pt-32"
    >
      {/* Subtle quiet editorial accents (radial gradients without heavy GPU blur) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -left-20 h-96 w-96"
        style={{
          background:
            "radial-gradient(circle, rgba(244,196,48,0.12) 0%, rgba(244,196,48,0) 70%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-2 bottom-2 h-80 w-80"
        style={{
          background:
            "radial-gradient(circle, rgba(148,163,184,0.14) 0%, rgba(148,163,184,0) 70%)",
        }}
      />

      <div className="relative mx-auto grid w-full max-w-[1200px] grid-cols-1 items-end gap-12 px-6 sm:px-10 lg:grid-cols-12 lg:gap-14">
        {/* Left: Cutout with organic colorful editorial splash behind (not boxy) */}
        <div className="relative order-2 flex justify-center lg:order-1 lg:col-span-5 lg:justify-start">
          {/* Layered organic color shapes behind Ibu Kepala Sekolah */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-1/2 h-[300px] w-[300px] -translate-x-1/2 rounded-[44%_56%_62%_38%/48%_42%_58%_52%] sm:h-[360px] sm:w-[360px] lg:left-4 lg:h-[410px] lg:w-[410px] lg:translate-x-0"
            style={{
              background:
                "linear-gradient(to top right, rgba(226,232,240,0.65), rgba(241,245,249,0.85), rgba(254,240,138,0.68))",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-4 left-0 h-36 w-36 sm:h-44 sm:w-44"
            style={{
              background:
                "radial-gradient(circle, rgba(244,196,48,0.22) 0%, rgba(244,196,48,0) 70%)",
            }}
          />
          {/* Subtle decorative dot pattern on top-left */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-12 left-4 hidden h-28 w-28 opacity-45 sm:block"
            style={{
              backgroundImage:
                "radial-gradient(#94a3b8 1.5px, transparent 1.5px)",
              backgroundSize: "12px 12px",
            }}
          />

          <div className="relative z-10 flex flex-col items-center">
            <img
              src="/images/kepsek-cutout.webp"
              srcSet="/images/home/kepsek-cutout-224.webp 224w, /images/home/kepsek-cutout-384.webp 384w, /images/home/kepsek-cutout-544.webp 544w, /images/kepsek-cutout.webp 843w"
              sizes="(min-width:1280px) 338px, (min-width:1024px) 314px, (min-width:640px) 259px, 211px"
              width={843}
              height={1400}
              alt="Hj. Siti Maryam, S.H., M.M. - Kepala SMK Marhas Margahayu"
              loading="lazy"
              decoding="async"
              className="h-[350px] w-auto object-contain object-bottom sm:h-[430px] sm:drop-shadow-[0_14px_24px_rgba(15,23,42,0.14)] lg:h-[520px] xl:h-[560px]"
            />
            {/* Soft dark gradient base under the portrait for crisp name legibility */}
            <div
              className="relative -mt-16 w-full max-w-[330px] rounded-2xl px-5 py-4 text-center text-white shadow-[0_14px_32px_rgba(15,23,42,0.24)] sm:-mt-20 sm:backdrop-blur-md"
              style={{
                background:
                  "linear-gradient(to top, #092117, rgba(13,44,31,0.95), rgba(15,110,71,0.88))",
              }}
            >
              <p className="font-display text-base font-bold tracking-wide text-white sm:text-lg">
                Hj. Siti Maryam, S.H., M.M.
              </p>
              <p className="mt-0.5 text-[11px] font-semibold tracking-[0.14em] text-[#fde047] uppercase">
                Kepala SMK Marhas Margahayu
              </p>
            </div>
          </div>
        </div>

        {/* Right: Asymmetrical Editorial Pull-Quote with Balanced Spacing */}
        <div className="order-1 relative pt-2 pb-2 sm:pb-4 lg:order-2 lg:col-span-7 lg:self-center lg:py-14">
          {/* Oversized decorative serif quote mark behind text */}
          <span
            aria-hidden="true"
            className="font-serif-quote pointer-events-none absolute -top-7 left-0 text-[7.5rem] italic leading-none text-slate-200/90 select-none sm:-top-11 sm:-left-4 sm:text-[10rem]"
          >
            &ldquo;
          </span>

          {/* Slightly tilted organic tag */}
          <div className="relative z-10 inline-block -rotate-1 rounded-full bg-[#fef3c7] px-4 py-1.5 text-[11px] font-bold tracking-[0.18em] text-[#92400e] uppercase">
            Sambutan Kepala Sekolah
          </div>

          <h2 className="font-serif-quote relative z-10 mt-5 text-2xl font-medium italic leading-snug text-slate-900 sm:text-3xl lg:text-[2.25rem]">
            Mencetak generasi yang{" "}
            <span className="font-sans text-[0.92em] font-extrabold not-italic tracking-tight text-[#0f6e47]">
              kompeten, berkarakter,
            </span>{" "}
            dan siap melangkah ke dunia industri.
          </h2>

          <blockquote className="relative z-10 mt-6 sm:pl-5">
            <p className="font-serif-quote text-lg leading-[1.8] text-slate-600 sm:text-[1.2rem]">
              &ldquo;Selamat datang di{" "}
              <span className="font-sans font-semibold text-slate-900">
                SMK Marhas Margahayu
              </span>
              . Sebagai{" "}
              <span className="font-semibold italic text-[#a16207]">
                SMK Pusat Keunggulan
              </span>
              , kami hadir memadukan keterampilan vokasi modern, teknologi, dan
              nilai akhlak mulia untuk menyambut masa depan gemilang pada{" "}
              <span className="font-display font-bold tracking-wide text-slate-900">
                SPMB 2027
              </span>
              .&rdquo;
            </p>
          </blockquote>

          {/* Staggered Signature-style Sign-off */}
          <div className="relative z-10 mt-8 flex flex-col items-start sm:pl-10">
            <span className="font-signature text-3xl leading-none text-[#0f6e47] sm:text-4xl">
              Hj. Siti Maryam, S.H., M.M.
            </span>
            <p className="mt-1.5 text-xs font-semibold tracking-[0.14em] text-slate-500 uppercase">
              Kepala SMK Marhas Margahayu · Pusat Keunggulan
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
