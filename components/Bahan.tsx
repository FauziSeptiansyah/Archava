const BAHAN = [
  { foto: "travertin", nama: "Batu travertin", isi: "Dipasang per blok dengan lapisan mendatar, dari dinding luar sampai masuk ke ruang dalam." },
  { foto: "kayu", nama: "Bilah kayu", isi: "Menyaring matahari sore di kamar atas tanpa menutup pandangan." },
  { foto: "perunggu", nama: "Logam perunggu", isi: "Membingkai pintu masuk. Warnanya menua pelan-pelan dan tidak perlu dicat." },
];

export default function Bahan({ gambar }: { gambar: string }) {
  return (
    <section id="bahan" className="bg-tinta text-white">
      <div className="mx-auto max-w-[90rem] px-5 py-24 md:px-10 md:py-32">
        <h2 className="judul max-w-[18ch] text-[clamp(2.1rem,4.2vw,4rem)]">Tiga bahan untuk seluruh rumah</h2>
        <ul className="mt-12 grid gap-10 md:mt-16 md:grid-cols-[5fr_4fr_3fr] md:gap-5">
          {BAHAN.map((b) => (
            <li key={b.foto}>
              <img src={`${gambar}/${b.foto}.jpg`} alt={`Tampak dekat ${b.nama.toLowerCase()} pada rumah`} loading="lazy" decoding="async" className="h-80 w-full object-cover md:h-[34rem]" />
              <h3 className="judul mt-5 text-[1.4rem]">{b.nama}</h3>
              <p className="mt-1.5 max-w-[40ch] text-white/80">{b.isi}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
