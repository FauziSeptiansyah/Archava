import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

let lenis: Lenis | null = null;

export const kurangiGerak = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Scroll halus yang sinkron dengan ScrollTrigger. Mengembalikan fungsi pembersih. */
export function mulaiGulir() {
  gsap.registerPlugin(ScrollTrigger);
  if (kurangiGerak()) return () => {};
  const l = new Lenis({ lerp: 0.11 });
  lenis = l;
  l.on("scroll", ScrollTrigger.update);
  const detak = (t: number) => l.raf(t * 1000);
  gsap.ticker.add(detak);
  gsap.ticker.lagSmoothing(0);
  return () => {
    gsap.ticker.remove(detak);
    l.destroy();
    lenis = null;
  };
}

export function gulirKe(tujuan: number | string, durasi = 1.4) {
  if (lenis) return lenis.scrollTo(tujuan, { duration: durasi, offset: typeof tujuan === "string" ? -60 : 0 });
  if (typeof tujuan === "number") window.scrollTo(0, tujuan);
  else document.querySelector(tujuan)?.scrollIntoView();
}
