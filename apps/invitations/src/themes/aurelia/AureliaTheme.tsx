import { FormEvent, useMemo, useRef, useState } from "react";
import {
  ArrowIcon,
  GiftBoxIcon,
  GiftProviderLogo,
  buildInstagramProfileUrl,
  copyToClipboard,
  detectGiftPaymentKind,
  getGuestNameFromUrl,
  useCountdown,
  useRevealOnScroll,
} from "@temu-janji/shared";
import type { AureliaDemoData } from "../../data/demos/aurelia";
import {
  useInvitationSubmissions,
  type InvitationSubmitCallbacks,
} from "../../lib/useInvitationSubmissions";
import "./aurelia.css";

function Ornament() {
  return (
    <svg aria-hidden="true" className="ornament" viewBox="0 0 180 32" fill="none">
      <path d="M5 16H67M113 16H175" stroke="currentColor" strokeWidth=".7" />
      <path
        d="M90 4c-2 6-7 10-14 12 7 2 12 6 14 12 2-6 7-10 14-12-7-2-12-6-14-12Z"
        stroke="currentColor"
        strokeWidth=".7"
      />
      <circle cx="90" cy="16" r="2.3" fill="currentColor" />
    </svg>
  );
}

function FloralStem({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={`floral-stem ${className}`}
      viewBox="0 0 180 300"
      fill="none"
    >
      <path
        d="M30 286c36-65 44-140 100-234M70 201c-27-5-42-20-45-47 28 3 44 18 45 47ZM95 145c25-7 39-24 40-50-26 5-41 22-40 50ZM113 96C94 85 88 69 94 48c19 10 26 26 19 48ZM52 242c-18-7-29-21-30-42 21 5 31 19 30 42ZM126 62c-3-18 4-33 20-44 4 19-3 34-20 44Z"
        stroke="currentColor"
        strokeWidth="1.1"
      />
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <rect x="8" y="8" width="11" height="11" rx="1" />
      <path d="M16 8V5H5v11h3" />
    </svg>
  );
}

function formatParentsLines(parents: string) {
  const parts = parents.split(" & ");
  if (parts.length !== 2) return parents;
  return (
    <>
      {parts[0]}
      <br />
      &amp; {parts[1]}
    </>
  );
}

export default function AureliaTheme({
  data,
  onSubmitRsvp,
  onSubmitWish,
}: { data: AureliaDemoData } & InvitationSubmitCallbacks) {
  const themeRootRef = useRef<HTMLDivElement | null>(null);
  const introSectionRef = useRef<HTMLElement | null>(null);

  const [opened, setOpened] = useState(false);

  useRevealOnScroll({
    containerRef: themeRootRef,
    enabled: true,
  });
  const [copied, setCopied] = useState(false);
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [rsvpSent, setRsvpSent] = useState(false);
  const [wishes, setWishes] = useState(data.initialWishes);
  const [wishName, setWishName] = useState("");
  const [wishMessage, setWishMessage] = useState("");
  const showCountdown = data.features?.showCountdown ?? true;
  const showGift = data.features?.showGift ?? true;
  const showRsvp = data.features?.showRsvp ?? true;
  const showWishes = data.features?.showWishes ?? true;
  const guestName = getGuestNameFromUrl();
  const {
    rsvpSubmitting,
    rsvpError,
    wishSubmitting,
    wishError,
    wishNotice,
    runRsvp,
    runWish,
  } = useInvitationSubmissions({ onSubmitRsvp, onSubmitWish });

  const countdown = useCountdown(data.eventDateIso);

  const countdownItems = useMemo(
    () => [
      ["Hari", countdown.days],
      ["Jam", countdown.hours],
      ["Menit", countdown.minutes],
      ["Detik", countdown.seconds],
    ],
    [countdown],
  );

  const openInvitation = () => {
    setOpened(true);
    window.setTimeout(() => {
      introSectionRef.current?.focus({ preventScroll: true });
      introSectionRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 350);
  };

  const handleCopyAccount = async () => {
    const cleanAccount = data.gift.accountNumber.replace(/\s+/g, "");
    const ok = await copyToClipboard(cleanAccount);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleCopyAddress = async () => {
    const addr = data.gift.giftAddress?.trim();
    if (!addr) return;
    const ok = await copyToClipboard(addr);
    if (ok) {
      setCopiedAddress(true);
      window.setTimeout(() => setCopiedAddress(false), 1800);
    }
  };

  const submitRsvp = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formEl = event.currentTarget;
    const form = new FormData(formEl);
    const guestName = String(form.get("name") ?? "").trim();
    const attendance =
      String(form.get("attendance") ?? "") === "no" ? "not_attending" : "attending";
    const guestCount =
      attendance === "not_attending" ? 0 : Number(form.get("guests") ?? 1);
    if (!guestName) return;

    void runRsvp({ guestName, attendance, guestCount }, () => {
      setRsvpSent(true);
      formEl.reset();
    });
  };

  const submitWish = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = wishName.trim();
    const trimmedMessage = wishMessage.trim();
    if (!trimmedName || !trimmedMessage) return;

    void runWish({ guestName: trimmedName, message: trimmedMessage }, () => {
      setWishes((current) => [
        { name: trimmedName, message: trimmedMessage },
        ...current,
      ]);
      setWishName("");
      setWishMessage("");
    });
  };

  return (
    <div className="theme-aurelia" ref={themeRootRef}>
      <main className={opened ? "invitation is-open" : "invitation"}>
        <section className="hero" id="home">
          <img
            className="hero-image"
            src={data.heroImageUrl}
            alt={data.heroImageAlt}
            fetchPriority="high"
            decoding="async"
          />
          <div className="hero-wash" />
          <div className="hero-frame" aria-hidden="true">
            <span className="corner corner-tl" />
            <span className="corner corner-tr" />
            <span className="corner corner-bl" />
            <span className="corner corner-br" />
          </div>
          <FloralStem className="hero-floral" />
          <div className="hero-content">
            <p className="eyebrow">{data.heroEyebrow}</p>
            <h1>
              <span>{data.groom.shortName}</span>
              <em>&amp;</em>
              <span>{data.bride.shortName}</span>
            </h1>
            <div className="hero-date">
              <span>{data.heroDayName}</span>
              <strong>{data.heroDateDisplay}</strong>
            </div>
            {guestName && (
              <div style={{ margin: "1rem 0 0.5rem" }}>
                <p style={{ fontSize: "0.7rem", letterSpacing: "0.18em", textTransform: "uppercase", opacity: 0.78 }}>
                  Kepada Yth. Bapak/Ibu/Saudara/i
                </p>
                <p style={{ marginTop: "0.25rem", fontSize: "1.15rem", fontWeight: 500 }}>
                  {guestName}
                </p>
              </div>
            )}
            {!opened ? (
              <button className="primary-button hero-button" type="button" onClick={openInvitation}>
                Buka Undangan <ArrowIcon />
              </button>
            ) : (
              <a className="scroll-cue" href="#intro">
                <span>Gulir untuk melanjutkan</span>
                <i />
              </a>
            )}
          </div>
        </section>

        <nav className="floating-nav" aria-label="Navigasi undangan">
          <a href="#home">{data.navMonogram}</a>
          <div>
            <a href="#story">Kisah</a>
            <a href="#details">Acara</a>
            <a href="#rsvp">RSVP</a>
          </div>
        </nav>

        <section className="intro section-pad" id="intro" ref={introSectionRef} tabIndex={-1}>
          <div className="section-index" data-reveal="">{data.introIndex}</div>
          <p className="eyebrow dark" data-reveal="" data-reveal-delay="1">{data.introEyebrow}</p>
          <div data-reveal="" data-reveal-delay="1">
            <Ornament />
          </div>
          <blockquote data-reveal="" data-reveal-delay="2">{data.quote}</blockquote>
          <p className="intro-copy" data-reveal="" data-reveal-delay="2">{data.introMessage}</p>
          <div className="monogram" data-reveal="" data-reveal-delay="3">
            {data.monogramLeft} <span>&amp;</span> {data.monogramRight}
          </div>
        </section>

        <section className="couple section-pad" id="couple">
          <div className="section-heading split-heading" data-reveal="">
            <div>
              <p className="eyebrow dark">{data.coupleEyebrow}</p>
              <h2>
                {data.coupleTitleLead}
                <br />
                <em>{data.coupleTitleEmphasis}</em>
              </h2>
            </div>
            <p>{data.coupleSubtitle}</p>
          </div>

          <article className="person bride" data-reveal="" data-reveal-delay="1">
            <div className="person-image-wrap">
              <img src={data.bride.photoUrl} alt={`Potret ${data.bride.shortName}`} loading="lazy" decoding="async" />
              <span>01</span>
            </div>
            <div className="person-copy">
              <p className="role">The Bride</p>
              <h3>
                {data.bride.shortName}
                <br />
                {data.bride.fullName}
              </h3>
              <div className="fine-line" />
              <p>{data.bride.childOrder}</p>
              <strong>{formatParentsLines(data.bride.parents)}</strong>
              {(() => {
                const brideIgUrl = buildInstagramProfileUrl(data.bride.instagram);
                return brideIgUrl ? (
                  <a
                    href={brideIgUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {data.bride.instagram}
                  </a>
                ) : null;
              })()}
            </div>
          </article>

          <article className="person groom" data-reveal="" data-reveal-delay="2">
            <div className="person-image-wrap">
              <img src={data.groom.photoUrl} alt={`Potret ${data.groom.shortName}`} loading="lazy" decoding="async" />
              <span>02</span>
            </div>
            <div className="person-copy">
              <p className="role">The Groom</p>
              <h3>
                {data.groom.shortName}
                <br />
                {data.groom.fullName}
              </h3>
              <div className="fine-line" />
              <p>{data.groom.childOrder}</p>
              <strong>{formatParentsLines(data.groom.parents)}</strong>
              {(() => {
                const groomIgUrl = buildInstagramProfileUrl(data.groom.instagram);
                return groomIgUrl ? (
                  <a
                    href={groomIgUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {data.groom.instagram}
                  </a>
                ) : null;
              })()}
            </div>
          </article>
        </section>

        <section className="story section-pad" id="story">
          <FloralStem className="story-floral" />
          <div className="section-heading centered" data-reveal="">
            <p className="eyebrow dark">{data.storyEyebrow}</p>
            <h2>
              {data.storyTitleLead}
              <br />
              <em>{data.storyTitleEmphasis}</em>
            </h2>
          </div>
          <div className="timeline">
            {data.story.map((item, index) => (
              <article
                className="timeline-item"
                key={`${item.year}-${index}`}
                data-reveal=""
                data-reveal-delay={String(Math.min(index + 1, 5))}
              >
                <div className="timeline-year">{item.year}</div>
                <div className="timeline-dot">
                  <span>{index + 1}</span>
                </div>
                <div className="timeline-copy">
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="details section-pad" id="details">
          <div className="details-intro" data-reveal="">
            <p className="eyebrow">{data.detailsEyebrow}</p>
            <h2>
              {data.detailsTitleLead}
              <br />
              <em>{data.detailsTitleEmphasis}</em>
            </h2>
            <p>{data.detailsSubtitle}</p>
          </div>
          <div className="events">
            {data.events.map((eventItem, index) => (
              <article
                className="event"
                key={eventItem.title}
                data-reveal=""
                data-reveal-delay={String(Math.min(index + 1, 5))}
              >
                <div className="event-number">0{index + 1}</div>
                <div>
                  <p className="event-label">{eventItem.label}</p>
                  <h3>{eventItem.title}</h3>
                  <dl>
                    <div>
                      <dt>Hari &amp; Tanggal</dt>
                      <dd>{eventItem.dateText}</dd>
                    </div>
                    <div>
                      <dt>Waktu</dt>
                      <dd>{eventItem.timeText}</dd>
                    </div>
                    <div>
                      <dt>Tempat</dt>
                      <dd>{eventItem.venueName}</dd>
                    </div>
                    <div>
                      <dt>Alamat</dt>
                      <dd>{eventItem.address}</dd>
                    </div>
                  </dl>
                </div>
              </article>
            ))}
          </div>
          <a
            className="primary-button light-button"
            href={data.events[0]?.mapsUrl ?? "https://maps.google.com"}
            target="_blank"
            rel="noreferrer"
          >
            Lihat Lokasi <ArrowIcon />
          </a>
        </section>

        {showCountdown && (
        <section className="countdown-section section-pad">
          <p className="eyebrow dark" data-reveal="">{data.countdownEyebrow}</p>
          <h2 data-reveal="" data-reveal-delay="1">{data.countdownTitle}</h2>
          <div className="countdown" aria-label="Hitung mundur hari pernikahan" data-reveal="" data-reveal-delay="2">
            {countdownItems.map(([label, value]) => (
              <div key={label}>
                <strong>{String(value).padStart(2, "0")}</strong>
                <span>{label}</span>
              </div>
            ))}
          </div>
          <p className="countdown-date">{data.countdownDateLabel}</p>
        </section>
        )}

        <section className="gallery section-pad" id="gallery">
          <div className="section-heading gallery-heading" data-reveal="">
            <div>
              <p className="eyebrow dark">{data.galleryEyebrow}</p>
              <h2>
                {data.galleryTitleLead}
                <br />
                <em>{data.galleryTitleEmphasis}</em>
              </h2>
            </div>
            <p>{data.gallerySubtitle}</p>
          </div>
          <div className="gallery-grid">
            {data.gallery[0] && (
              <figure className="gallery-featured" data-reveal="" data-reveal-delay="1">
                <img src={data.gallery[0].src} alt={data.gallery[0].alt} loading="lazy" decoding="async" />
                {data.gallery[0].caption && (
                  <figcaption>{data.gallery[0].caption}</figcaption>
                )}
              </figure>
            )}
            {data.gallery[1] && (
              <figure className="gallery-tall" data-reveal="" data-reveal-delay="2">
                <img src={data.gallery[1].src} alt={data.gallery[1].alt} loading="lazy" decoding="async" />
              </figure>
            )}
            {data.gallery[2] && (
              <figure className="gallery-small" data-reveal="" data-reveal-delay="3">
                <img src={data.gallery[2].src} alt={data.gallery[2].alt} loading="lazy" decoding="async" />
              </figure>
            )}
            {data.gallery[3] && (
              <figure className="gallery-wide" data-reveal="" data-reveal-delay="4">
                <img src={data.gallery[3].src} alt={data.gallery[3].alt} loading="lazy" decoding="async" />
              </figure>
            )}
          </div>
        </section>

        {showGift && (
        <section className="gift section-pad" id="gift">
          <div className="gift-copy" data-reveal="">
            <p className="eyebrow dark">{data.giftEyebrow}</p>
            <h2>{data.giftTitle}</h2>
            <p>{data.giftDescription}</p>
          </div>
          <div style={{ display: "grid", gap: "1.25rem" }} data-reveal="" data-reveal-delay="1">
            {Boolean(
              (data.gift.bankName?.trim() && data.gift.bankName.trim() !== "-") ||
                (data.gift.accountNumber?.trim() && data.gift.accountNumber.trim() !== "-"),
            ) && (() => {
              const paymentKind = detectGiftPaymentKind(data.gift.bankName);
              const isEwallet = paymentKind === "ewallet";
              return (
                <div className="bank-details">
                  <div
                    className="bank-mark"
                    style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}
                  >
                    {isEwallet ? <GiftProviderLogo providerName={data.gift.bankName} /> : <GiftProviderLogo providerName={data.gift.bankName} />}
                    <span>{data.gift.bankName}</span>
                  </div>
                  <p>{isEwallet ? "Nomor E-Wallet" : "Nomor Rekening · Transfer Bank"}</p>
                  <strong>{data.gift.accountNumber}</strong>
                  <span>{data.gift.accountHolder}</span>
                  <button type="button" onClick={handleCopyAccount} className={copied ? "copied" : ""}>
                    <CopyIcon /> {copied ? "Nomor tersalin" : isEwallet ? "Salin nomor e-wallet" : "Salin nomor rekening"}
                  </button>
                </div>
              );
            })()}

            {(data.gift.giftAddress?.trim() || data.gift.giftMapsUrl?.trim()) && (
              <div className="bank-details">
                <div
                  className="bank-mark"
                  style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}
                >
                  <GiftBoxIcon />
                  <span>Kirim Kado Fisik</span>
                </div>
                {data.gift.accountHolder?.trim() && data.gift.accountHolder.trim() !== "-" && (
                  <p>Penerima: {data.gift.accountHolder}</p>
                )}
                {data.gift.giftAddress?.trim() && (
                  <span style={{ display: "block", marginTop: "0.35rem", lineHeight: 1.6 }}>
                    {data.gift.giftAddress}
                  </span>
                )}
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginTop: "0.9rem" }}>
                  {data.gift.giftAddress?.trim() && (
                    <button
                      type="button"
                      onClick={handleCopyAddress}
                      className={copiedAddress ? "copied" : ""}
                    >
                      <CopyIcon /> {copiedAddress ? "Alamat tersalin" : "Salin alamat"}
                    </button>
                  )}
                  {data.gift.giftMapsUrl?.trim() && (
                    <a
                      href={data.gift.giftMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ display: "inline-flex", alignItems: "center", textDecoration: "underline", color: "inherit" }}
                    >
                      Buka Google Maps
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>
        )}

        {showRsvp && (
        <section className="rsvp section-pad" id="rsvp">
          <div className="rsvp-panel" data-reveal="">
            <div className="rsvp-heading">
              <p className="eyebrow">{data.rsvpEyebrow}</p>
              <h2>
                {data.rsvpTitleLead}
                <br />
                <em>{data.rsvpTitleEmphasis}</em>
              </h2>
              {data.rsvpDeadline && (
                <p>Mohon konfirmasi kehadiran paling lambat {data.rsvpDeadline}.</p>
              )}
            </div>
            {rsvpSent ? (
              <div className="success-message" role="status">
                <Ornament />
                <h3>Terima kasih</h3>
                <p>Konfirmasi Anda telah kami terima. Sampai jumpa di hari bahagia kami.</p>
                <button type="button" onClick={() => setRsvpSent(false)}>
                  Ubah jawaban
                </button>
              </div>
            ) : (
              <form className="rsvp-form" onSubmit={submitRsvp}>
                <label>
                  <span>Nama lengkap</span>
                  <input name="name" placeholder="Tuliskan nama Anda" required />
                </label>
                <label>
                  <span>Konfirmasi kehadiran</span>
                  <select name="attendance" defaultValue="" required>
                    <option value="" disabled>
                      Pilih jawaban
                    </option>
                    <option value="yes">Ya, saya akan hadir</option>
                    <option value="no">Maaf, saya tidak dapat hadir</option>
                  </select>
                </label>
                <label>
                  <span>Jumlah tamu</span>
                  <select name="guests" defaultValue="1">
                    <option value="1">1 orang</option>
                    <option value="2">2 orang</option>
                  </select>
                </label>
                <label>
                  <span>Pesan untuk kedua mempelai</span>
                  <textarea name="message" rows={4} placeholder="Tuliskan doa dan harapan..." />
                </label>
                {rsvpError && (
                  <p role="alert" style={{ color: "#f7d6d0", fontSize: "0.85rem" }}>
                    {rsvpError}
                  </p>
                )}
                <button className="primary-button light-button" type="submit" disabled={rsvpSubmitting}>
                  {rsvpSubmitting ? "Mengirim..." : "Kirim Konfirmasi"} <ArrowIcon />
                </button>
              </form>
            )}
          </div>
        </section>
        )}

        {showWishes && (
        <section className="wishes section-pad" id="wishes">
          <div className="section-heading wishes-heading" data-reveal="">
            <div>
              <p className="eyebrow dark">{data.wishesEyebrow}</p>
              <h2>
                {data.wishesTitleLead}
                <br />
                <em>{data.wishesTitleEmphasis}</em>
              </h2>
            </div>
            <p>{data.wishesSubtitle}</p>
          </div>
          <div className="wishes-layout">
            <form onSubmit={submitWish} className="wish-form">
              <label>
                <span>Nama</span>
                <input
                  value={wishName}
                  onChange={(event) => setWishName(event.target.value)}
                  placeholder="Nama Anda"
                  required
                />
              </label>
              <label>
                <span>Ucapan &amp; doa</span>
                <textarea
                  value={wishMessage}
                  onChange={(event) => setWishMessage(event.target.value)}
                  placeholder="Tuliskan pesan yang tulus..."
                  rows={5}
                  required
                />
              </label>
              {wishError && (
                <p role="alert" style={{ color: "#6b2d24", fontSize: "0.85rem" }}>
                  {wishError}
                </p>
              )}
              {wishNotice && (
                <p role="status" style={{ color: "#334629", fontSize: "0.85rem" }}>
                  {wishNotice}
                </p>
              )}
              <button className="text-button" type="submit" disabled={wishSubmitting}>
                {wishSubmitting ? "Mengirim..." : "Kirim ucapan"} <ArrowIcon />
              </button>
            </form>
            <div className="wish-list" aria-live="polite">
              {wishes.map((wish, index) => (
                <article key={`${wish.name}-${index}`}>
                  <div className="wish-initial">{wish.name.charAt(0)}</div>
                  <div>
                    <h3>{wish.name}</h3>
                    <p>{wish.message}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
        )}

        <section className="closing">
          <img src={data.closingImageUrl ?? data.heroImageUrl} alt={`${data.groom.shortName} dan ${data.bride.shortName}`} loading="lazy" decoding="async" />
          <div className="closing-overlay" />
          <FloralStem className="closing-floral" />
          <div className="closing-content" data-reveal="">
            <p className="eyebrow">{data.closingEyebrow}</p>
            <h2>{data.closingTitle}</h2>
            <p>{data.closingMessage}</p>
            <Ornament />
            <h3>
              {data.groom.shortName} <em>&amp;</em> {data.bride.shortName}
            </h3>
            <span>{data.heroDateDisplay}</span>
          </div>
          <footer>
            <p>{data.footerLabel}</p>
            <a href="#home">Kembali ke atas ↑</a>
          </footer>
        </section>
      </main>
    </div>
  );
}
