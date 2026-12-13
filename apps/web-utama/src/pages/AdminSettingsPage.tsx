import { StudioLayout } from "../components/admin/StudioLayout";
import { PRICING_PLANS } from "../data/pricing";
import { STUDIO_INFO, createWhatsAppLink } from "../data/studio";
import {
  PACKAGE_TIER_PRESETS,
  STUDIO_MUSIC_OPTIONS,
  type PackageTier,
} from "../types/customer";

export function AdminSettingsPage() {
  const invitationsBaseUrl =
    import.meta.env.VITE_INVITATIONS_URL?.trim() ||
    (import.meta.env.DEV ? "http://localhost:5174" : "Belum disetel");

  return (
    <StudioLayout headerLabel="Pengaturan Studio">
      <div className="border-b border-[#e9e0d5] pb-7">
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8e8175]">
          Temu Janji Studio · Settings
        </p>
        <h1 className="mt-3 text-4xl tracking-tight text-[#28231f] sm:text-5xl">
          Pengaturan Studio
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#8e8175]">
          Ringkasan identitas brand, kontak WhatsApp resmi, daftar paket harga,
          musik latar, dan alamat aplikasi yang sedang aktif.
        </p>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="border border-[#e9e0d5] bg-[#f1ede5]/55 p-6">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8e8175]">
            Identitas &amp; Kontak
          </p>
          <dl className="mt-4 space-y-3 text-sm">
            <div>
              <dt className="text-[10px] uppercase tracking-[0.16em] text-[#8e8175]">
                Nama Studio
              </dt>
              <dd className="mt-0.5 font-medium text-[#28231f]">
                {STUDIO_INFO.displayName} ({STUDIO_INFO.initials})
              </dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-[0.16em] text-[#8e8175]">
                Tagline
              </dt>
              <dd className="mt-0.5 text-[#40362f]">{STUDIO_INFO.tagline}</dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-[0.16em] text-[#8e8175]">
                WhatsApp Pemesanan
              </dt>
              <dd className="mt-1 flex flex-wrap items-center gap-3">
                <span className="font-mono text-[#28231f]">
                  {STUDIO_INFO.whatsappDisplay}
                </span>
                <a
                  href={createWhatsAppLink()}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs underline text-[#40362f]"
                >
                  Tes Tautan WhatsApp
                </a>
              </dd>
            </div>
          </dl>
        </section>

        <section className="border border-[#e9e0d5] bg-[#f1ede5]/55 p-6">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8e8175]">
            Alamat Aplikasi Aktif
          </p>
          <dl className="mt-4 space-y-3 text-sm">
            <div>
              <dt className="text-[10px] uppercase tracking-[0.16em] text-[#8e8175]">
                Website Utama &amp; Admin
              </dt>
              <dd className="mt-0.5 font-mono text-xs text-[#28231f]">
                {typeof window !== "undefined" ? window.location.origin : "-"}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-[0.16em] text-[#8e8175]">
                Aplikasi Undangan Publik (VITE_INVITATIONS_URL)
              </dt>
              <dd className="mt-0.5 font-mono text-xs text-[#28231f]">
                {invitationsBaseUrl}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-[0.16em] text-[#8e8175]">
                Keamanan &amp; Penyimpanan
              </dt>
              <dd className="mt-0.5 text-xs text-[#5c5249]">
                Database, Auth Admin, Edge Functions, dan Bucket Galeri Private
                aktif di Supabase (Singapore).
              </dd>
            </div>
          </dl>
        </section>
      </div>

      <section className="mt-6 border border-[#e9e0d5] bg-[#f1ede5]/55 p-6">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8e8175]">
          Paket &amp; Harga Aktif
        </p>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {PRICING_PLANS.map((plan) => {
            const tierKey = plan.name.toLowerCase() as PackageTier;
            const preset = PACKAGE_TIER_PRESETS[tierKey];
            return (
              <div
                key={plan.name}
                className="border border-[#e9e0d5] bg-[#f8f6f1] p-4"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="font-['Italiana',serif] text-2xl text-[#28231f]">
                    {plan.name}
                  </h2>
                  <span className="text-sm font-semibold text-[#40362f]">
                    {plan.price}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-[#8e8175]">
                  {plan.priceNote}
                </p>
                {preset && (
                  <p className="mt-3 text-[11px] text-[#5c5249]">
                    Default fitur:{" "}
                    {preset.features.showCountdown ? "Countdown, " : ""}
                    {preset.features.showGift ? "Hadiah, " : ""}
                    {preset.features.showRsvp ? "RSVP, " : ""}
                    {preset.features.showWishes ? "Ucapan" : "Tampilan inti saja"}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="mt-6 border border-[#e9e0d5] bg-[#f1ede5]/55 p-6">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8e8175]">
          Koleksi Musik Latar Studio
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {STUDIO_MUSIC_OPTIONS.map((track) => (
            <div
              key={track.id}
              className="flex items-center justify-between border border-[#e9e0d5] bg-[#f8f6f1] px-4 py-3 text-xs"
            >
              <div>
                <p className="font-medium text-[#28231f]">{track.label}</p>
                <p className="text-[11px] text-[#8e8175]">
                  Cocok untuk: {track.suggestedFor}
                </p>
              </div>
              <span className="font-mono text-[10px] text-[#8e8175]">
                {track.id}
              </span>
            </div>
          ))}
        </div>
      </section>
    </StudioLayout>
  );
}
