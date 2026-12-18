// Only local school photos have pre-generated variants. CMS uploads keep
// their original URLs and the full-size image remains available for zoom.
const programs = new Map([
  ["/images/fasilitas-coding.webp", 1200],
  ["/images/tmo-hero-bg.webp", 1920],
]);

export function programSrcSet(src: string) {
  const width = programs.get(src);
  if (!width) return undefined;
  const name = src.slice("/images/".length, -".webp".length);
  return [
    ...[192, 480, 768, 1024].map((w) => `/images/home/${name}-${w}.webp ${w}w`),
    `${src} ${width}w`,
  ].join(", ");
}
