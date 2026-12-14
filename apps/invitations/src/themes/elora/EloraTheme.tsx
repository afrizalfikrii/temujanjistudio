import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowIcon,
  GiftBoxIcon,
  GiftProviderLogo,
  copyToClipboard,
  detectGiftPaymentKind,
  getGuestNameFromUrl,
  useCountdown,
  useRevealOnScroll,
} from "@temu-janji/shared";
import type { EloraDemoData } from "../../data/demos/elora";
import {
  useInvitationSubmissions,
  type InvitationSubmitCallbacks,
} from "../../lib/useInvitationSubmissions";
import "./elora.css";

function LeafSprig({
  className = "",
  flip = false,
}: {
  className?: string;
  flip?: boolean;
}) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 160 260"
      fill="none"
      style={{ transform: flip ? "scaleX(-1)" : undefined }}
    >
      <path d="M25 246C61 188 73 130 127 23" />
      <path d="M63 178C37 164 29 139 32 116C55 124 70 143 63 178Z" />
      <path d="M78 143C105 137 122 116 125 92C101 96 82 111 78 143Z" />
      <path d="M92 108C71 91 67 68 74 47C94 58 103 80 92 108Z" />
      <path d="M111 64C129 56 139 39 138 21C119 24 106 40 111 64Z" />
      <path d="M47 211C25 203 12 184 13 163C35 168 49 186 47 211Z" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.5" />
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

function SectionTitle({
  eyebrow,
  children,
  intro,
}: {
  eyebrow: string;
  children: React.ReactNode;
  intro?: string;
}) {
  return (
    <header className="section-heading">
      <span className="eyebrow">{eyebrow}</span>
      <h2>{children}</h2>
      {intro && <p>{intro}</p>}
    </header>
  );
}

function formatParentsBreak(parents: string) {
  return parents;
}

export default function EloraTheme({
  data,
  onSubmitRsvp,
  onSubmitWish,
}: { data: EloraDemoData } & InvitationSubmitCallbacks) {
  const themeRootRef = useRef<HTMLDivElement | null>(null);
  const introSectionRef = useRef<HTMLElement | null>(null);
  const [copied, setCopied] = useState(false);
  const [copiedAddress, setCopiedAddress] = useState(false);

  useRevealOnScroll({
    containerRef: themeRootRef,
    enabled: true,
  });
  const [rsvpSent, setRsvpSent] = useState(false);
  const [wishName, setWishName] = useState("");
  const [wishMessage, setWishMessage] = useState("");
  const [wishes, setWishes] = useState(data.initialWishes);
  const rsvpTimeoutRef = useRef<number | null>(null);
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

  useEffect(() => {
    return () => {
      if (rsvpTimeoutRef.current) {
        window.clearTimeout(rsvpTimeoutRef.current);
      }
    };
  }, []);

  const countdownItems = useMemo(
    () => [
      ["Hari", countdown.days],
      ["Jam", countdown.hours],
      ["Menit", countdown.minutes],
      ["Detik", countdown.seconds],
    ],
    [countdown],
  );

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
      formEl.reset();
      setRsvpSent(true);
      if (rsvpTimeoutRef.current) {
        window.clearTimeout(rsvpTimeoutRef.current);
      }
      rsvpTimeoutRef.current = window.setTimeout(() => setRsvpSent(false), 4000);
    });
  };

  const submitWish = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = wishName.trim();
    const trimmedMessage = wishMessage.trim();
    if (!trimmedName || !trimmedMessage) return;

    void runWish({ guestName: trimmedName, message: trimmedMessage }, () => {
      setWishes((current) => [
        {
          name: trimmedName,
          message: trimmedMessage,
          time: "Baru saja",
        },
        ...current,
      ]);
      setWishName("");
      setWishMessage("");
    });
  };

  return (
    <div className="theme-elora" ref={themeRootRef}>
      <main>
        <section className="hero" id="home">
          <div className="hero-copy">
            <div>
              <span className="eyebrow">{data.heroEyebrow}</span>
              <h1>
                {data.groom.shortName} <i>&amp;</i>
                <br />
                {data.bride.shortName}
              </h1>
            </div>
            <div className="hero-meta">
              <p>{data.heroDateText}</p>
              {guestName && (
                <div style={{ margin: "0.75rem 0" }}>
                  <p style={{ fontSize: "0.7rem", letterSpacing: "0.18em", textTransform: "uppercase", opacity: 0.78 }}>
                    Kepada Yth. Bapak/Ibu/Saudara/i
                  </p>
                  <p style={{ marginTop: "0.2rem", fontSize: "1.1rem", fontWeight: 500 }}>
                    {guestName}
                  </p>
                </div>
              )}
              <a
                className="text-button"
                href="#intro"
                onClick={(e) => {
                  e.preventDefault();
                  introSectionRef.current?.focus({ preventScroll: true });
                  introSectionRef.current?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                Buka Undangan <ArrowIcon />
              </a>
            </div>
          </div>
          <div className="hero-image-wrap">
            <img src={data.heroImageUrl} alt={data.heroImageAlt} fetchPriority="high" decoding="async" />
            <div className="hero-date" aria-hidden="true">
              {data.heroDateParts.map((part) => (
                <span key={part}>{part}</span>
              ))}
            </div>
          </div>
          <LeafSprig className="hero-sprig" flip />
          <span className="vertical-note">{data.verticalNote}</span>
        </section>

        <section className="intro section-pad" id="intro" ref={introSectionRef} tabIndex={-1}>
          <LeafSprig className="intro-sprig" />
          <div className="intro-inner" data-reveal="">
            <span className="eyebrow">{data.introEyebrow}</span>
            <p className="quote">{data.quote}</p>
            <div className="fine-rule" />
            <p className="intro-message">{data.introMessage}</p>
          </div>
        </section>

        <section className="couple section-pad" id="couple">
          <SectionTitle eyebrow={data.coupleEyebrow}>
            {data.coupleTitleLine1}
            <br /> {data.coupleTitleLine2}
          </SectionTitle>
          <div className="couple-layout">
            <article className="person person-bride" data-reveal="">
              <div className="person-image">
                <img src={data.bride.photoUrl} alt={`Potret ${data.bride.shortName}`} loading="lazy" decoding="async" />
                <span>01</span>
              </div>
              <div className="person-copy">
                <span className="eyebrow">THE BRIDE</span>
                <h3>{data.bride.fullName}</h3>
                <p>
                  {data.bride.childOrder}
                  <br />
                  {formatParentsBreak(data.bride.parents)}
                </p>
              </div>
            </article>
            <div className="couple-ampersand" aria-hidden="true">
              &amp;
            </div>
            <article className="person person-groom" data-reveal="" data-reveal-delay="1">
              <div className="person-image">
                <img src={data.groom.photoUrl} alt={`Potret ${data.groom.shortName}`} loading="lazy" decoding="async" />
                <span>02</span>
              </div>
              <div className="person-copy">
                <span className="eyebrow">THE GROOM</span>
                <h3>{data.groom.fullName}</h3>
                <p>
                  {data.groom.childOrder}
                  <br />
                  {formatParentsBreak(data.groom.parents)}
                </p>
              </div>
            </article>
          </div>
        </section>

        <section className="story section-pad">
          <SectionTitle eyebrow={data.storyEyebrow} intro={data.storyIntro}>
            {data.storyTitleLine1}
            <br /> {data.storyTitleLine2}
          </SectionTitle>
          <div className="timeline">
            {data.story.map((item, idx) => (
              <article
                className={item.photoUrl ? "story-item with-photo" : "story-item"}
                key={`${item.year}-${idx}`}
                data-reveal=""
                data-reveal-delay={String(Math.min(idx + 1, 5))}
              >
                <div className="story-year">{item.year}</div>
                <div className="story-dot" />
                <div className="story-copy">
                  {item.label && <span className="eyebrow">{item.label}</span>}
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
                {item.photoUrl && (
                  <img
                    src={item.photoUrl}
                    alt="Tangan pasangan dengan cincin"
                    loading="lazy"
                    decoding="async"
                  />
                )}
              </article>
            ))}
          </div>
        </section>

        <section className="details section-pad" id="details">
          <div className="details-intro" data-reveal="">
            <SectionTitle eyebrow={data.detailsEyebrow}>{data.detailsTitle}</SectionTitle>
            <p>{data.detailsIntro}</p>
            <LeafSprig className="details-sprig" flip />
          </div>
          <div className="event-list">
            {data.events.map((eventItem, index) => (
              <article
                className="event"
                key={eventItem.label}
                data-reveal=""
                data-reveal-delay={String(Math.min(index + 1, 5))}
              >
                <div className="event-number">0{index + 1}</div>
                <div>
                  <span className="eyebrow">{eventItem.label}</span>
                  <h3>{eventItem.dateText}</h3>
                  <p className="event-time">{eventItem.timeText}</p>
                  <div className="event-place">
                    <strong>{eventItem.venueName}</strong>
                    <p>{eventItem.address}</p>
                  </div>
                </div>
                <a
                  className="map-link"
                  href={eventItem.mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  <PinIcon /> Lihat Peta
                </a>
              </article>
            ))}
          </div>
        </section>

        {showCountdown && (
        <section className="countdown-section">
          <div className="countdown-image">
            <img src={data.countdownImageUrl} alt={data.countdownImageAlt} loading="lazy" decoding="async" />
          </div>
          <div className="countdown-copy" data-reveal="">
            <span className="eyebrow">{data.countdownEyebrow}</span>
            <h2>{data.countdownTitle}</h2>
            <div className="countdown" aria-label="Hitung mundur hari pernikahan">
              {countdownItems.map(([label, value]) => (
                <div className="countdown-item" key={label}>
                  <strong>{String(value).padStart(2, "0")}</strong>
                  <span>{label}</span>
                </div>
              ))}
            </div>
            <a className="calendar-link" href="#rsvp">
              Simpan Tanggal <ArrowIcon />
            </a>
          </div>
        </section>
        )}

        <section className="gallery section-pad">
          <SectionTitle eyebrow={data.galleryEyebrow} intro={data.galleryIntro}>
            {data.galleryTitleLine1}
            <br /> {data.galleryTitleLine2}
          </SectionTitle>
          <div className="gallery-grid">
            {data.gallery[0] && (
              <figure className="gallery-main" data-reveal="" data-reveal-delay="1">
                <img src={data.gallery[0].src} alt={data.gallery[0].alt} loading="lazy" decoding="async" />
                {data.gallery[0].caption && (
                  <figcaption>{data.gallery[0].caption}</figcaption>
                )}
              </figure>
            )}
            {data.gallery[1] && (
              <figure className="gallery-wide" data-reveal="" data-reveal-delay="2">
                <img src={data.gallery[1].src} alt={data.gallery[1].alt} loading="lazy" decoding="async" />
              </figure>
            )}
            {data.gallery[2] && (
              <figure className="gallery-small" data-reveal="" data-reveal-delay="3">
                <img src={data.gallery[2].src} alt={data.gallery[2].alt} loading="lazy" decoding="async" />
              </figure>
            )}
            {data.gallery[3] && (
              <figure className="gallery-tall" data-reveal="" data-reveal-delay="4">
                <img src={data.gallery[3].src} alt={data.gallery[3].alt} loading="lazy" decoding="async" />
              </figure>
            )}
          </div>
        </section>

        {showGift && (
        <section className="gift section-pad">
          <div className="gift-copy" data-reveal="">
            <span className="eyebrow">{data.giftEyebrow}</span>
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
                <div className="bank-card">
                  <div className="bank-top">
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "0.45rem" }}>
                      <GiftProviderLogo providerName={data.gift.bankName} />
                      <span>{data.gift.bankName}</span>
                    </span>
                    <span>{isEwallet ? "E-WALLET" : data.bankCardType}</span>
                  </div>
                  <div className="account-number">{data.gift.accountNumber}</div>
                  <div className="bank-bottom">
                    <div>
                      <small>ATAS NAMA</small>
                      <strong>{data.gift.accountHolder}</strong>
                    </div>
                    <button type="button" onClick={handleCopyAccount}>
                      <CopyIcon /> {copied ? "Tersalin" : isEwallet ? "Salin Nomor" : "Salin Rekening"}
                    </button>
                  </div>
                </div>
              );
            })()}

            {(data.gift.giftAddress?.trim() || data.gift.giftMapsUrl?.trim()) && (
              <div className="bank-card">
                <div className="bank-top">
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "0.45rem" }}>
                    <GiftBoxIcon />
                    <span>Kirim Kado Fisik</span>
                  </span>
                  <span>ALAMAT</span>
                </div>
                {data.gift.accountHolder?.trim() && data.gift.accountHolder.trim() !== "-" && (
                  <p style={{ marginTop: "0.75rem", fontSize: "0.9rem", opacity: 0.9 }}>
                    Penerima: <strong>{data.gift.accountHolder}</strong>
                  </p>
                )}
                {data.gift.giftAddress?.trim() && (
                  <p style={{ marginTop: "0.4rem", fontSize: "0.92rem", lineHeight: 1.6 }}>
                    {data.gift.giftAddress}
                  </p>
                )}
                <div className="bank-bottom" style={{ marginTop: "1rem", flexWrap: "wrap", gap: "0.75rem" }}>
                  {data.gift.giftAddress?.trim() && (
                    <button type="button" onClick={handleCopyAddress}>
                      <CopyIcon /> {copiedAddress ? "Alamat Tersalin" : "Salin Alamat"}
                    </button>
                  )}
                  {data.gift.giftMapsUrl?.trim() && (
                    <a
                      href={data.gift.giftMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ display: "inline-block", textDecoration: "underline", color: "inherit", fontSize: "0.85rem" }}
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
          <div className="rsvp-heading" data-reveal="">
            <span className="eyebrow">{data.rsvpEyebrow}</span>
            <h2>{data.rsvpTitle}</h2>
            {data.rsvpDeadline && (
              <p>Mohon konfirmasi kehadiran Anda paling lambat {data.rsvpDeadline}.</p>
            )}
          </div>
          <form className="rsvp-form" data-reveal="" data-reveal-delay="1" onSubmit={submitRsvp}>
            <label>
              <span>Nama lengkap</span>
              <input required name="name" placeholder="Tuliskan nama Anda" />
            </label>
            <div className="form-row">
              <label>
                <span>Konfirmasi kehadiran</span>
                <select required name="attendance" defaultValue="">
                  <option value="" disabled>
                    Pilih jawaban
                  </option>
                  <option value="yes">Ya, saya akan hadir</option>
                  <option value="no">Maaf, belum dapat hadir</option>
                </select>
              </label>
              <label>
                <span>Jumlah tamu</span>
                <select required name="guests" defaultValue="1">
                  <option value="1">1 orang</option>
                  <option value="2">2 orang</option>
                  <option value="3">3 orang</option>
                  <option value="4">4 orang</option>
                </select>
              </label>
            </div>
            <label>
              <span>
                Pesan untuk mempelai <em>(opsional)</em>
              </span>
              <textarea name="message" placeholder="Tulis pesan hangat Anda..." />
            </label>
            {rsvpError && (
              <p role="alert" style={{ color: "#6b2d24", fontSize: "0.85rem" }}>
                {rsvpError}
              </p>
            )}
            <button className="primary-button" type="submit" disabled={rsvpSubmitting}>
              {rsvpSubmitting ? "Mengirim..." : "Kirim Konfirmasi"} <ArrowIcon />
            </button>
            {rsvpSent && (
              <p className="form-success" role="status">
                Terima kasih, konfirmasi Anda telah kami terima.
              </p>
            )}
          </form>
        </section>
        )}

        {showWishes && (
        <section className="wishes section-pad">
          <SectionTitle eyebrow={data.wishesEyebrow} intro={data.wishesIntro}>
            {data.wishesTitleLine1}
            <br /> {data.wishesTitleLine2}
          </SectionTitle>
          <div className="wishes-layout">
            <form className="wish-form" onSubmit={submitWish}>
              <label>
                <span>Nama</span>
                <input
                  required
                  value={wishName}
                  onChange={(event) => setWishName(event.target.value)}
                  placeholder="Nama Anda"
                />
              </label>
              <label>
                <span>Ucapan &amp; doa</span>
                <textarea
                  required
                  value={wishMessage}
                  onChange={(event) => setWishMessage(event.target.value)}
                  placeholder="Tuliskan pesan yang tulus..."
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
              <button className="primary-button" type="submit" disabled={wishSubmitting}>
                {wishSubmitting ? "Mengirim..." : "Kirim Ucapan"} <ArrowIcon />
              </button>
            </form>
            <div className="wish-list" aria-live="polite">
              {wishes.map((wish, index) => (
                <article className="wish" key={`${wish.name}-${index}`}>
                  <div className="wish-mark">“</div>
                  <p>{wish.message}</p>
                  <footer>
                    <strong>{wish.name}</strong>
                    {wish.time && <span>{wish.time}</span>}
                  </footer>
                </article>
              ))}
            </div>
          </div>
        </section>
        )}

        <section className="closing">
          <img src={data.closingImageUrl} alt={data.closingImageAlt} loading="lazy" decoding="async" />
          <div className="closing-overlay" />
          <div className="closing-copy" data-reveal="">
            <span className="eyebrow">{data.closingEyebrow}</span>
            <p>{data.closingMessage}</p>
            <h2>
              {data.groom.shortName} <i>&amp;</i> {data.bride.shortName}
            </h2>
            <span className="closing-date">{data.closingDateDisplay}</span>
          </div>
          <LeafSprig className="closing-sprig" />
        </section>
        <footer className="site-footer">
          <span>{data.footerMonogram}</span>
          <p>{data.footerText}</p>
          <a href="#home">Kembali ke atas ↑</a>
        </footer>
      </main>
    </div>
  );
}
