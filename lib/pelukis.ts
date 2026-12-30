/** Frame yang sudah dibongkar, beserta nomornya. */
export type Lembar = { i: number; g: ImageBitmap };

/** Petak peta gerak: lembar tempatnya berada, letaknya (0–1), dan skala nilainya. */
export type Petak = { lembar: number; x: number; y: number; lebar: number; tinggi: number; skala: number };

export type Pelukis = {
  /** Bisa membuat gambar di sela dua frame. */
  sela: boolean;
  /** Gambar satu frame, atau sela antara dua frame pada waktu t (0–1). */
  lukis(a: Lembar, fokus: number, b?: Lembar, t?: number, petak?: Petak): void;
  /** Simpan satu lembar peta gerak. */
  pasangPeta(n: number, g: ImageBitmap): void;
  buang(): void;
};

/** Bagian gambar (0–1) yang terlihat saat gambar menutup seluruh canvas. */
function potongan(cv: HTMLCanvasElement, g: ImageBitmap, fokus: number) {
  const s = Math.max(cv.width / g.width, cv.height / g.height);
  const lebar = cv.width / (g.width * s), tinggi = cv.height / (g.height * s);
  return { x: (1 - lebar) * fokus, y: (1 - tinggi) / 2, lebar, tinggi };
}

const TITIK = `#version 300 es
uniform vec4 potong;
out vec2 uv;
void main() {
  vec2 p = vec2(gl_VertexID == 1 ? 2. : 0., gl_VertexID == 2 ? 2. : 0.);
  uv = potong.xy + vec2(p.x, 1. - p.y) * potong.zw;
  gl_Position = vec4(p * 2. - 1., 0., 1.);
}`;

/*
 * Kedua frame digeser mengikuti arah gerak bendanya sampai bertemu di waktu t, baru disatukan.
 * Karena sudah berimpit, hasilnya tidak berbayang seperti crossfade biasa.
 */
const WARNA = `#version 300 es
precision highp float;
uniform sampler2D dari, ke, peta;
uniform vec4 petak;
uniform float t, skala;
in vec2 uv;
out vec4 warna;
float luar(vec2 p) { vec2 d = max(max(-p, p - 1.), 0.); return d.x + d.y; }
void main() {
  if (t <= 0.) { warna = vec4(texture(dari, uv).rgb, 1.); return; }
  vec2 tepi = .5 / vec2(textureSize(peta, 0));
  vec2 gerak = (texture(peta, clamp(petak.xy + uv * petak.zw, petak.xy + tepi, petak.xy + petak.zw - tepi)).rg * 255. - 128.) / 127. * skala;
  vec2 a = uv - gerak * t, b = uv + gerak * (1. - t);
  // Yang jatuh di luar gambar diambil dari frame satunya.
  float w = clamp(smoothstep(.3, .7, t) + (luar(a) - luar(b)) * 60., 0., 1.);
  warna = vec4(mix(texture(dari, a).rgb, texture(ke, b).rgb, w), 1.);
}`;

function pelukisGL(cv: HTMLCanvasElement, gl: WebGL2RenderingContext, pulih: () => void): Pelukis | null {
  const SIMPAN = 4; // frame yang disimpan sebagai tekstur
  let program: WebGLProgram | null = null;
  let letak: Record<"potong" | "petak" | "t" | "skala", WebGLUniformLocation | null>;
  let frame: { i: number; x: WebGLTexture }[] = [];
  const lembar = new Map<number, { g: ImageBitmap; x?: WebGLTexture }>();

  const tekstur = () => {
    const x = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, x);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
    return x;
  };

  const siapkan = () => {
    const p = gl.createProgram()!;
    for (const [jenis, isi] of [[gl.VERTEX_SHADER, TITIK], [gl.FRAGMENT_SHADER, WARNA]] as const) {
      const s = gl.createShader(jenis)!;
      gl.shaderSource(s, isi);
      gl.compileShader(s);
      gl.attachShader(p, s);
      gl.deleteShader(s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { gl.deleteProgram(p); return false; }
    program = p;
    gl.useProgram(p);
    ["dari", "ke", "peta"].forEach((n, k) => gl.uniform1i(gl.getUniformLocation(p, n), k));
    const cari = (n: string) => gl.getUniformLocation(p, n);
    letak = { potong: cari("potong"), petak: cari("petak"), t: cari("t"), skala: cari("skala") };
    return true;
  };

  const pakai = (unit: number, { i, g }: Lembar) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    const k = frame.findIndex((f) => f.i === i);
    let ada = frame[k];
    if (ada) {
      frame.splice(k, 1);
      gl.bindTexture(gl.TEXTURE_2D, ada.x);
    } else {
      // Tekstur paling lama tidak dipakai ditimpa isinya.
      const x = frame.length >= SIMPAN ? frame.shift()!.x : tekstur();
      ada = { i, x };
      gl.bindTexture(gl.TEXTURE_2D, x);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, g);
    }
    frame.push(ada);
  };

  const hilang = (e: Event) => e.preventDefault();
  const kembali = () => {
    frame = [];
    for (const l of lembar.values()) l.x = undefined;
    if (siapkan()) pulih();
  };
  if (!siapkan()) return null;
  cv.addEventListener("webglcontextlost", hilang);
  cv.addEventListener("webglcontextrestored", kembali);

  return {
    sela: true,
    pasangPeta(n, g) { lembar.set(n, { g }); },
    lukis(a, fokus, b, t = 0, petak) {
      if (gl.isContextLost()) return;
      const p = potongan(cv, a.g, fokus);
      const l = petak && lembar.get(petak.lembar);
      gl.viewport(0, 0, cv.width, cv.height);
      gl.uniform4f(letak.potong, p.x, p.y, p.lebar, p.tinggi);
      pakai(0, a);
      if (b && petak && l) {
        pakai(1, b);
        gl.activeTexture(gl.TEXTURE2);
        if (l.x) gl.bindTexture(gl.TEXTURE_2D, l.x);
        else {
          l.x = tekstur();
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, l.g);
        }
        gl.uniform4f(letak.petak, petak.x, petak.y, petak.lebar, petak.tinggi);
        gl.uniform1f(letak.skala, petak.skala);
        gl.uniform1f(letak.t, t);
      } else gl.uniform1f(letak.t, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    buang() {
      cv.removeEventListener("webglcontextlost", hilang);
      cv.removeEventListener("webglcontextrestored", kembali);
      for (const f of frame) gl.deleteTexture(f.x);
      for (const l of lembar.values()) { if (l.x) gl.deleteTexture(l.x); l.g.close(); }
      gl.deleteProgram(program);
    },
  };
}

function pelukis2D(cv: HTMLCanvasElement): Pelukis {
  const ctx = cv.getContext("2d", { alpha: false })!;
  return {
    sela: false,
    pasangPeta: (_, g) => g.close(),
    lukis({ g }, fokus) {
      const p = potongan(cv, g, fokus);
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(g, p.x * g.width, p.y * g.height, p.lebar * g.width, p.tinggi * g.height, 0, 0, cv.width, cv.height);
    },
    buang() {},
  };
}

/** Memakai WebGL2 kalau ada kartu grafisnya, selain itu canvas biasa tanpa gambar sela. */
export function buatPelukis(cv: HTMLCanvasElement, pulih: () => void): Pelukis {
  const gl = cv.getContext("webgl2", { alpha: false, antialias: false, depth: false, failIfMajorPerformanceCaveat: true });
  return (gl && pelukisGL(cv, gl, pulih)) || pelukis2D(cv);
}
