import { useState } from 'react';
import {
  QrCode,
  Sparkles,
  Palette,
  Smartphone,
  ArrowRight,
  Check,
  ExternalLink,
  Layers,
  Zap,
  Music,
  MessageCircle,
  Store,
  Image as ImageIcon,
} from 'lucide-react';
import { TEMPLATE_LIST, getThemeTemplate } from '../config/themePresets';

const HERO_DEMOS = [
  { id: 'cobalt_cafe', label: 'Cobalt Poster' },
  { id: 'retro_poster', label: 'Retro Poster' },
  { id: 'chalk_zine', label: 'Black Zine' },
  { id: 'japanese_fusion', label: 'Japanese' },
  { id: 'moody_photo', label: 'Moody Photo' },
];

export default function LandingPage() {
  const [activePreview, setActivePreview] = useState('cobalt_cafe');
  const previewTpl = getThemeTemplate(activePreview);

  const dashboardUrl =
    window.location.hostname === '165.101.18.101'
      ? 'http://165.101.18.101:8091/'
      : 'https://dashboard.kedaimenu.pro';

  const demoBaseUrl = '/?subdomain=lokabrew';

  return (
    <div className="min-h-screen bg-[#09090B] text-zinc-100 font-sans selection:bg-amber-500/25 selection:text-amber-300 overflow-x-clip">
      {/* Ambient Top Glow */}
      <div className="pointer-events-none fixed inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_at_top,rgba(229,154,84,0.16),transparent_68%)] z-0" />

      {/* STICKY GLASS NAVBAR */}
      <header className="sticky top-0 z-40 bg-[#09090B]/80 backdrop-blur-xl border-b border-white/[0.08]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <a href="/" className="flex items-center gap-2.5 shrink-0">
            <img
              src="/kedaimenu-logo.png"
              alt="KedaiMenu"
              className="h-7 sm:h-8 w-auto object-contain"
            />
          </a>

          <nav className="hidden md:flex items-center gap-7 text-xs font-medium text-zinc-400">
            <a href="#templates" className="hover:text-white transition-colors">10 Template</a>
            <a href="#fitur" className="hover:text-white transition-colors">Fitur</a>
            <a href="#cara-kerja" className="hover:text-white transition-colors">Cara Kerja</a>
            <a href="#harga" className="hover:text-white transition-colors">Harga</a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-2.5">
            <a
              href={dashboardUrl}
              className="px-3 sm:px-4 py-2 rounded-xl text-xs font-semibold text-zinc-300 hover:text-white border border-white/10 hover:bg-white/[0.05] transition-colors"
            >
              Masuk
            </a>
            <a
              href={`${demoBaseUrl}&template=${activePreview}`}
              className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold bg-amber-400 hover:bg-amber-300 text-zinc-950 transition-colors shadow-sm"
            >
              <span>Demo Live</span>
              <ArrowRight size={14} />
            </a>
          </div>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-12 sm:pt-20 pb-16 sm:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/25 text-amber-300 text-xs font-semibold">
              <Sparkles size={13} />
              <span>Digital QR Menu &amp; Self-Order untuk Kafe &amp; Resto</span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.35rem] font-extrabold tracking-tight text-white leading-[1.08]">
              Menu Digital yang Bikin Kedai Kamu{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-orange-400 to-amber-500">
                Kelihatan Kelas Agensi.
              </span>
            </h1>

            <p className="text-sm sm:text-base text-zinc-400 leading-relaxed max-w-xl mx-auto lg:mx-0">
              Bukan sekadar daftar harga biasa. Pilih dari <strong className="text-zinc-200">10 template estetik</strong> (Poster Kopi, Retro Diner, Black Zine, hingga Fine Dining), upload background sendiri, cetak QR meja, dan terima pesanan langsung ke kasir.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3 pt-1">
              <a
                href={dashboardUrl}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-white hover:bg-zinc-200 text-zinc-950 font-display font-bold text-sm transition-all shadow-lg"
              >
                <span>Buka Dashboard Kedai</span>
                <ArrowRight size={16} />
              </a>
              <a
                href={`${demoBaseUrl}&template=${activePreview}`}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-white/[0.06] hover:bg-white/[0.1] text-white border border-white/10 font-display font-bold text-sm transition-all"
              >
                <Smartphone size={16} className="text-amber-400" />
                <span>Coba Demo LOKABREW</span>
              </a>
            </div>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 pt-2 text-xs text-zinc-400">
              <span className="inline-flex items-center gap-1.5">
                <Check size={14} className="text-emerald-400" /> 10 Template Siap Pakai
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check size={14} className="text-emerald-400" /> Upload Background Sendiri
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check size={14} className="text-emerald-400" /> Sinkron 1-Klik ke BuildyPOS
              </span>
            </div>
          </div>

          {/* Right: Interactive Live Template Phone Preview */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="flex flex-wrap justify-center gap-1.5 mb-4">
              {HERO_DEMOS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setActivePreview(d.id)}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-bold transition-all ${
                    activePreview === d.id
                      ? 'bg-amber-400 text-zinc-950 shadow'
                      : 'bg-white/[0.06] text-zinc-300 border border-white/10 hover:bg-white/10'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>

            <div className="w-full max-w-[300px] rounded-[2.2rem] border-[7px] border-zinc-800 bg-zinc-950 shadow-[0_25px_70px_rgba(0,0,0,0.65)] overflow-hidden">
              <div
                className="p-4 min-h-[380px] flex flex-col justify-between transition-all duration-300"
                style={{
                  backgroundColor: previewTpl.pageBg,
                  color: previewTpl.textPrimary,
                }}
              >
                <div>
                  <div
                    className="rounded-2xl p-4 mb-3"
                    style={{
                      background: previewTpl.heroGradient(previewTpl.defaultColor),
                      color: previewTpl.heroText,
                      border: previewTpl.id === 'cobalt_cafe' ? '2px solid #0B4EA2' : previewTpl.cardBorder,
                    }}
                  >
                    <p className="text-[10px] font-bold uppercase tracking-widest opacity-80">
                      {previewTpl.name}
                    </p>
                    <p className="font-display text-xl font-extrabold mt-0.5">LOKABREW</p>
                    <p className="text-[11px] opacity-80">Specialty Coffee &amp; Eatery</p>
                  </div>

                  <div className="space-y-2">
                    {[
                      { name: 'Virgin Mojito', price: 'Rp 18.000' },
                      { name: 'Es Kopi Susu Aren', price: 'Rp 22.000' },
                      { name: 'Matcha Latte', price: 'Rp 26.000' },
                    ].map((it) => (
                      <div
                        key={it.name}
                        className="px-3 py-2.5 flex items-center justify-between text-xs"
                        style={{
                          backgroundColor: previewTpl.cardBg,
                          border: previewTpl.cardBorder,
                          borderRadius: previewTpl.cardRadius,
                          boxShadow: previewTpl.cardShadow,
                        }}
                      >
                        <span className="font-bold">{it.name}</span>
                        <span className="font-extrabold tabular-nums" style={{ color: previewTpl.defaultColor }}>
                          {it.price}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <a
                  href={`${demoBaseUrl}&template=${activePreview}`}
                  className="mt-4 w-full py-2.5 rounded-xl text-center text-xs font-extrabold block shadow-sm"
                  style={{
                    backgroundColor: previewTpl.defaultColor,
                    color: previewTpl.accentTextOnBtn || '#FFFFFF',
                  }}
                >
                  Buka Preview Fullscreen →
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 10 TEMPLATE SHOWCASE */}
      <section id="templates" className="relative z-10 border-t border-white/[0.07] py-16 sm:py-20 bg-[#0C0C0F]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
              Theme Studio
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-white mt-2">
              10 Gaya Desain Siap Pakai, Ganti Kapan Saja.
            </h2>
            <p className="text-sm text-zinc-400 mt-2">
              Dari poster kopi bergaya cetak, retro fast-food, black zine, sampai fine dining — klik kartu mana saja untuk lihat demo langsung.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            {TEMPLATE_LIST.map((tpl) => (
              <a
                key={tpl.id}
                href={`${demoBaseUrl}&template=${tpl.id}`}
                className="group bg-[#111114] hover:bg-[#16161B] rounded-2xl border border-white/[0.08] hover:border-amber-500/40 p-3.5 flex flex-col justify-between gap-3 transition-all"
              >
                <div>
                  {/* Mini Visual Swatch */}
                  <div
                    className="h-24 rounded-xl p-2.5 flex flex-col justify-between border border-black/15 mb-3 overflow-hidden"
                    style={{ backgroundColor: tpl.previewBg }}
                  >
                    <div
                      className="h-5 rounded-md flex items-center px-2"
                      style={{ backgroundColor: tpl.previewAccent }}
                    >
                      <span
                        className="text-[9px] font-black uppercase tracking-wider"
                        style={{ color: tpl.accentTextOnBtn || '#FFFFFF' }}
                      >
                        MENU
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <div
                        className="h-9 rounded-md"
                        style={{
                          backgroundColor: tpl.previewCard,
                          border: tpl.id === 'neo_retro' || tpl.id === 'cobalt_cafe' ? `1.5px solid ${tpl.previewAccent}` : 'none',
                        }}
                      />
                      <div
                        className="h-9 rounded-md"
                        style={{
                          backgroundColor: tpl.previewCard,
                          border: tpl.id === 'neo_retro' || tpl.id === 'cobalt_cafe' ? `1.5px solid ${tpl.previewAccent}` : 'none',
                        }}
                      />
                    </div>
                  </div>

                  <h3 className="font-display font-bold text-xs text-white group-hover:text-amber-300 transition-colors">
                    {tpl.name}
                  </h3>
                  <p className="text-[11px] text-zinc-500 mt-0.5 line-clamp-2 leading-snug">
                    {tpl.tagline}
                  </p>
                </div>

                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-400">
                  Preview <ExternalLink size={11} />
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* FITUR UNGGULAN (BENTO GRID) */}
      <section id="fitur" className="relative z-10 border-t border-white/[0.07] py-16 sm:py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
              Fitur Lengkap
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-white mt-2">
              Semua yang Dibutuhkan Kedai Modern
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              {
                icon: Palette,
                title: '10 Template + 7 Font + 3 Layout',
                desc: 'Pilih Grid 2 Kolom, List Editorial, Photo Focus, atau Poster Cetak — ganti kapan saja dengan live preview HP.',
              },
              {
                icon: ImageIcon,
                title: 'Upload Background Sendiri',
                desc: 'Pakai foto interior kedai atau tekstur unik. Otomatis dikompres ringan + slider overlay gelap agar teks selalu tajam.',
              },
              {
                icon: QrCode,
                title: 'QR Code Meja dengan Logo Bulat',
                desc: 'Generate QR unik per meja (Meja 01, VIP, Outdoor) dengan logo kedai di tengahnya, siap cetak PNG resolusi tinggi.',
              },
              {
                icon: Zap,
                title: 'Sinkron 1-Klik ke BuildyPOS',
                desc: 'Pakai BuildyPOS? Harga & stok habis otomatis sinkron ke KEDAIMENU, dan pesanan pelanggan langsung masuk POS & dapur KDS.',
              },
              {
                icon: Store,
                title: 'Bisa Jalan Standalone',
                desc: 'Belum pakai POS? Tetap bisa jalan 100% mandiri. Kelola kategori, menu, foto, add-on, dan order masuk dari dashboard ringan.',
              },
              {
                icon: MessageCircle,
                title: 'Order Online, WA & Musik Kedai',
                desc: 'Keranjang smooth tanpa install aplikasi, dukungan notifikasi WhatsApp, dan ambience musik latar untuk pengalaman pelanggan.',
              },
            ].map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="bg-[#111114] rounded-2xl border border-white/[0.08] p-6 space-y-3"
                >
                  <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center">
                    <Icon size={20} />
                  </div>
                  <h3 className="font-display font-bold text-base text-white">{f.title}</h3>
                  <p className="text-xs text-zinc-400 leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CARA KERJA */}
      <section id="cara-kerja" className="relative z-10 border-t border-white/[0.07] py-16 sm:py-20 bg-[#0C0C0F]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
              Mulai dalam 5 Menit
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white mt-2">
              3 Langkah Simpel Go-Digital
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                step: '01',
                title: 'Isi Menu atau Sync BuildyPOS',
                desc: 'Tambahkan kategori, foto, dan harga menu — atau hubungkan 1-klik dari akun BuildyPOS Anda.',
              },
              {
                step: '02',
                title: 'Pilih Template & Cetak QR',
                desc: 'Pilih dari 10 gaya desain di Theme Studio, upload logo/background, lalu unduh QR Code tiap meja.',
              },
              {
                step: '03',
                title: 'Pelanggan Scan & Pesan',
                desc: 'Pelanggan tinggal scan pakai kamera HP tanpa install aplikasi. Pesanan langsung masuk ke kasir!',
              },
            ].map((s) => (
              <div
                key={s.step}
                className="bg-[#111114] rounded-2xl border border-white/[0.08] p-6 space-y-2.5"
              >
                <span className="font-display text-3xl font-extrabold text-amber-400/80">
                  {s.step}
                </span>
                <h3 className="font-display font-bold text-base text-white">{s.title}</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HARGA */}
      <section id="harga" className="relative z-10 border-t border-white/[0.07] py-16 sm:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
              Harga Transparan
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-white mt-2">
              Pilih Sesuai Kebutuhan Kedai Anda
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Standalone Plan */}
            <div className="bg-[#111114] rounded-3xl border border-white/[0.08] p-7 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                    Standalone
                  </span>
                  <h3 className="font-display text-xl font-extrabold text-white mt-1">
                    KedaiMenu Pro
                  </h3>
                  <p className="text-xs text-zinc-400 mt-1">
                    Cocok untuk kedai yang fokus menu digital QR estetik &amp; self-order ringan.
                  </p>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="font-display text-3xl font-extrabold text-white">Rp 29.000</span>
                  <span className="text-xs text-zinc-500">/ bulan</span>
                </div>
                <ul className="space-y-2.5 text-xs text-zinc-300">
                  {[
                    'Subdomain unik namakedai.kedaimenu.pro',
                    'Akses semua 10 Template + 7 Font + 3 Layout',
                    'Upload Background Kustom + Overlay Slider',
                    'QR Code Meja dengan Logo Bulat',
                    'Keranjang & Order Online Pelanggan',
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <Check size={14} className="text-emerald-400 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <a
                href={dashboardUrl}
                className="w-full py-3 rounded-xl text-center text-xs font-bold bg-white/[0.08] hover:bg-white/[0.14] text-white border border-white/10 transition-colors"
              >
                Mulai Standalone
              </a>
            </div>

            {/* Bundle BuildyPOS */}
            <div className="relative bg-gradient-to-b from-amber-500/12 to-[#111114] rounded-3xl border border-amber-500/40 p-7 flex flex-col justify-between space-y-6 shadow-xl">
              <span className="absolute -top-3 right-6 px-3 py-1 rounded-full bg-amber-400 text-zinc-950 text-[10px] font-extrabold uppercase tracking-wider">
                Paling Populer · 1 Tagihan
              </span>
              <div className="space-y-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                    All-in-One F&amp;B
                  </span>
                  <h3 className="font-display text-xl font-extrabold text-white mt-1">
                    Bundle BuildyPOS Cafe
                  </h3>
                  <p className="text-xs text-zinc-400 mt-1">
                    Kasir POS lengkap + Dapur KDS + Stok + Gratis Koneksi KEDAIMENU!
                  </p>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="font-display text-3xl font-extrabold text-white">Rp 50.000</span>
                  <span className="text-xs text-zinc-400">/ bulan</span>
                </div>
                <ul className="space-y-2.5 text-xs text-zinc-200">
                  {[
                    'Semua fitur KedaiMenu Pro (10 Template & Custom BG)',
                    'Sinkron Harga & Stok 1-Klik dari BuildyPOS',
                    'Order Pelanggan Otomatis Masuk POS & Layar Dapur (KDS)',
                    'Aplikasi Kasir, Shift, Struk Thermal & Laporan Laba Rugi',
                    'Cukup 1 Tagihan Terpusat — Tanpa Bayar Dobel',
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <Check size={14} className="text-amber-400 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <a
                href="https://buildypos.store/register-store"
                target="_blank"
                rel="noreferrer"
                className="w-full py-3 rounded-xl text-center text-xs font-extrabold bg-amber-400 hover:bg-amber-300 text-zinc-950 transition-colors"
              >
                Daftar Bundle di BuildyPOS →
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA + FOOTER */}
      <footer className="relative z-10 border-t border-white/[0.08] bg-[#060608] py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex flex-col items-center sm:items-start gap-2">
            <img
              src="/kedaimenu-logo.png"
              alt="KedaiMenu"
              className="h-7 w-auto object-contain"
            />
            <p className="text-xs text-zinc-500">
              Menu Digital Estetik &amp; Self-Order · Bagian dari Ekosistem BuildyWeb
            </p>
          </div>
          <div className="flex items-center gap-5 text-xs text-zinc-400">
            <a href={`${demoBaseUrl}`} className="hover:text-white transition-colors">
              Demo LOKABREW
            </a>
            <a href={dashboardUrl} className="hover:text-white transition-colors">
              Dashboard Owner
            </a>
            <a href="https://buildypos.store" target="_blank" rel="noreferrer" className="hover:text-white transition-colors">
              BuildyPOS
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
