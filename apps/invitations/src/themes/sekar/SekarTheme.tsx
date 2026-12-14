import { FormEvent, useEffect, useRef, useState } from "react";
import {
  ArrowIcon,
  GiftBoxIcon,
  GiftProviderLogo,
  copyToClipboard,
  detectGiftPaymentKind,
  useCountdown,
  useInvitationAudio,
  useRevealOnScroll,
  getGuestNameFromUrl,
  type WishItem,
} from "@temu-janji/shared";
import type { SekarDemoData } from "../../data/demos/sekar";
import {
  useInvitationSubmissions,
  type InvitationSubmitCallbacks,
} from "../../lib/useInvitationSubmissions";
import "./sekar.css";

interface SekarThemeProps extends InvitationSubmitCallbacks {
  data: SekarDemoData;
}

const NAV_ITEMS = [
  { id: "home", label: "Beranda" },
  { id: "couple", label: "Mempelai" },
  { id: "event", label: "Acara" },
  { id: "gallery", label: "Galeri" },
  { id: "rsvp", label: "RSVP" },
] as const;

function GununganMark() {
  return (
    <svg
      className="gunungan-mark"
      viewBox="0 0 80 112"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M40 6C30 22 14 42 12 68C11 82 18 96 28 104H52C62 96 69 82 68 68C66 42 50 22 40 6Z"
        stroke="currentColor"
        strokeWidth="1.3"
      />
      <path
        d="M40 16C33 29 22 46 21 68C20 79 25 90 32 97H48C55 90 60 79 59 68C58 46 47 29 40 16Z"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeOpacity="0.65"
      />
      <path d="M40 18V98" stroke="currentColor" strokeWidth="1" strokeOpacity="0.7" />
      <path
        d="M40 44C34 49 30 55 28 62M40 44C46 49 50 55 52 62M40 62C33 67 28 74 26 82M40 62C47 67 52 74 54 82"
        stroke="currentColor"
        strokeWidth="0.95"
        strokeLinecap="round"
        strokeOpacity="0.7"
      />
      <circle cx="40" cy="34" r="2.2" fill="currentColor" />
    </svg>
  );
}

function KawungCorner({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 120 120" fill="none" aria-hidden="true">
      <circle cx="60" cy="60" r="52" stroke="currentColor" strokeWidth="0.8" strokeDasharray="3 4" />
      <ellipse cx="60" cy="34" rx="11" ry="20" stroke="currentColor" strokeWidth="1" />
      <ellipse cx="60" cy="86" rx="11" ry="20" stroke="currentColor" strokeWidth="1" />
      <ellipse cx="34" cy="60" rx="20" ry="11" stroke="currentColor" strokeWidth="1" />
      <ellipse cx="86" cy="60" rx="20" ry="11" stroke="currentColor" strokeWidth="1" />
      <circle cx="60" cy="60" r="4" fill="currentColor" />
    </svg>
  );
}

function KawungDivider() {
  return (
    <div className="kawung-divider" aria-hidden="true">
      <span />
      <svg width="26" height="26" viewBox="0 0 28 28" fill="none">
        <ellipse cx="14" cy="7" rx="3.2" ry="5.5" stroke="currentColor" strokeWidth="1" />
        <ellipse cx="14" cy="21" rx="3.2" ry="5.5" stroke="currentColor" strokeWidth="1" />
        <ellipse cx="7" cy="14" rx="5.5" ry="3.2" stroke="currentColor" strokeWidth="1" />
        <ellipse cx="21" cy="14" rx="5.5" ry="3.2" stroke="currentColor" strokeWidth="1" />
        <circle cx="14" cy="14" r="1.5" fill="currentColor" />
      </svg>
      <span />
    </div>
  );
}

function MusicNoteIcon() {
  return (
    <svg className="pusaka-music-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M9 17.5a2.5 2.5 0 1 1-1.8-2.4V6.6l10-2.1v8.9a2.5 2.5 0 1 1-1.8-2.4V7.2l-6.4 1.3v9Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MobileNavIcon({ id }: { id: (typeof NAV_ITEMS)[number]["id"] }) {
  switch (id) {
    case "home":
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4.5v-5.5h-5V21H5a1 1 0 0 1-1-1v-9.5Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "couple":
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="9" cy="8.5" r="3" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="15.5" cy="9.5" r="2.5" stroke="currentColor" strokeWidth="1.5" />
          <path
            d="M4 19a5 5 0 0 1 10 0M14 19a4 4 0 0 1 6 0"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case "event":
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="4" y="5.5" width="16" height="14.5" rx="2" stroke="currentColor" strokeWidth="1.5" />
          <path d="M8 3.5v4M16 3.5v4M4 10h16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case "gallery":
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="4" y="5" width="16" height="14" rx="2" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="9" cy="10" r="1.3" fill="currentColor" />
          <path
            d="m6.5 16.5 4.2-4 3 2.8 2.1-2 2.7 3.2"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "rsvp":
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M4.5 6.5h15a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1Z"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path d="m4.5 7.5 7.5 5.2 7.5-5.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
  }
}

export default function SekarTheme({
  data,
  onSubmitRsvp,
  onSubmitWish,
}: SekarThemeProps) {
  const themeRootRef = useRef<HTMLDivElement | null>(null);
  const pembukaSectionRef = useRef<HTMLElement | null>(null);
  const [opened, setOpened] = useState(false);

  useRevealOnScroll({
    containerRef: themeRootRef,
    enabled: true,
  });
  const [activeNav, setActiveNav] = useState<(typeof NAV_ITEMS)[number]["id"]>("home");
  const [musicUiTapped, setMusicUiTapped] = useState(false);
  const [showMusicNote, setShowMusicNote] = useState(false);
  const audio = useInvitationAudio(data.musicUrl);
  const musicTapped = audio.hasAudio ? audio.isPlaying : musicUiTapped;
  const showCountdown = data.features?.showCountdown ?? true;
  const showGift = data.features?.showGift ?? true;
  const showRsvp = data.features?.showRsvp ?? true;
  const showWishes = data.features?.showWishes ?? true;
  const guestName = getGuestNameFromUrl();
  const [copiedAccount, setCopiedAccount] = useState(false);
  const [copiedAddress, setCopiedAddress] = useState(false);

  const [rsvpName, setRsvpName] = useState("");
  const [rsvpAttendance, setRsvpAttendance] = useState<"Hadir" | "Tidak Hadir">("Hadir");
  const [rsvpGuests, setRsvpGuests] = useState("2");
  const [rsvpSubmitted, setRsvpSubmitted] = useState<{
    name: string;
    attendance: "Hadir" | "Tidak Hadir";
    guests: string;
  } | null>(null);

  const [wishName, setWishName] = useState("");
  const [wishMessage, setWishMessage] = useState("");
  const [wishes, setWishes] = useState<WishItem[]>(data.initialWishes);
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
    const handleScroll = () => {
      const scrollY = window.scrollY;
      if (scrollY > 140) {
        setOpened(true);
      }

      const sections: { id: (typeof NAV_ITEMS)[number]["id"]; target: string }[] = [
        { id: "home", target: "home" },
        { id: "couple", target: "couple" },
        { id: "event", target: "event" },
        { id: "gallery", target: "gallery" },
        { id: "rsvp", target: "rsvp" },
      ];

      let current: (typeof NAV_ITEMS)[number]["id"] = "home";
      const probe = scrollY + window.innerHeight * 0.35;

      for (const item of sections) {
        const el = document.getElementById(item.target);
        if (el && el.offsetTop <= probe) {
          current = item.id;
        }
      }

      setActiveNav(current);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!showMusicNote) return;
    const timer = window.setTimeout(() => {
      setShowMusicNote(false);
    }, 3200);
    return () => window.clearTimeout(timer);
  }, [showMusicNote]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleOpenInvitation = () => {
    setOpened(true);
    if (audio.hasAudio) audio.play();
    pembukaSectionRef.current?.focus({ preventScroll: true });
    scrollToSection("pembuka");
  };

  const handleMusicButtonClick = () => {
    if (audio.hasAudio) {
      audio.toggle();
      return;
    }
    setMusicUiTapped((prev) => !prev);
    setShowMusicNote(true);
  };

  const handleCopyAccount = async () => {
    const ok = await copyToClipboard(data.gift.accountNumber);
    if (ok) {
      setCopiedAccount(true);
      window.setTimeout(() => setCopiedAccount(false), 2600);
    }
  };

  const handleCopyAddress = async () => {
    const addr = data.gift.giftAddress?.trim();
    if (!addr) return;
    const ok = await copyToClipboard(addr);
    if (ok) {
      setCopiedAddress(true);
      window.setTimeout(() => setCopiedAddress(false), 2600);
    }
  };

  const handleRsvpSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = rsvpName.trim();
    if (!trimmedName) return;
    const attendanceValue = rsvpAttendance === "Hadir" ? "attending" : "not_attending";
    const guestsValue = rsvpAttendance === "Hadir" ? Number(rsvpGuests) : 0;

    void runRsvp(
      {
        guestName: trimmedName,
        attendance: attendanceValue,
        guestCount: guestsValue,
      },
      () => {
        setRsvpSubmitted({
          name: trimmedName,
          attendance: rsvpAttendance,
          guests: rsvpAttendance === "Hadir" ? rsvpGuests : "0",
        });
      },
    );
  };

  const handleWishSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = wishName.trim();
    const trimmedMessage = wishMessage.trim();
    if (!trimmedName || !trimmedMessage) return;

    void runWish({ guestName: trimmedName, message: trimmedMessage }, () => {
      setWishes((prev) => [
        { name: trimmedName, message: trimmedMessage, time: "Baru saja" },
        ...prev,
      ]);
      setWishName("");
      setWishMessage("");
    });
  };

  return (
    <div className="theme-sekar" ref={themeRootRef}>
      {/* Desktop Top Navigation */}
      <nav
        className={`pusaka-desktop-nav ${opened ? "is-visible" : ""}`}
        aria-label="Navigasi Undangan"
      >
        <a
          href="#home"
          className="nav-brand"
          onClick={(e) => {
            e.preventDefault();
            scrollToSection("home");
          }}
        >
          {data.monogram}
        </a>
        <div className="nav-links">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={activeNav === item.id ? "is-active" : ""}
              onClick={(e) => {
                e.preventDefault();
                scrollToSection(item.id);
              }}
            >
              {item.label}
            </a>
          ))}
        </div>
      </nav>

      {/* Mobile Floating Bottom Navigation */}
      <nav
        className={`pusaka-mobile-nav ${opened ? "is-visible" : ""}`}
        aria-label="Navigasi Mobile"
      >
        {NAV_ITEMS.map((item) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            className={activeNav === item.id ? "is-active" : ""}
            onClick={(e) => {
              e.preventDefault();
              scrollToSection(item.id);
            }}
          >
            <MobileNavIcon id={item.id} />
            <span>{item.label}</span>
          </a>
        ))}
      </nav>

      {/* UI-Only Floating Music Button (Slot siap untuk audio gamelan di tahap berikutnya) */}
      <div className="pusaka-music-wrap" data-music-ready={Boolean(data.musicUrl)}>
        {showMusicNote && (
          <div className="pusaka-music-note" role="status" aria-live="polite">
            Audio gamelan segera tersedia
          </div>
        )}
        <button
          type="button"
          className={`pusaka-music-btn ${musicTapped ? "is-tapped" : ""}`}
          onClick={handleMusicButtonClick}
          aria-label="Tombol pratinjau musik gamelan (UI saja, audio belum aktif)"
          aria-pressed={musicTapped}
        >
          <MusicNoteIcon />
          <span>Gamelan · UI</span>
        </button>
      </div>

      {/* 1. Hero & Pembuka */}
      <header id="home" className="hero">
        <KawungCorner className="hero-corner-kawung hero-corner-kawung--tl" />
        <KawungCorner className="hero-corner-kawung hero-corner-kawung--br" />

        <div className="hero-grid">
          <div className="hero-arch-wrap">
            <div className="arch-frame">
              <img src={data.heroImageUrl} alt={data.heroImageAlt} fetchPriority="high" decoding="async" />
            </div>
            <div className="hero-location">{data.heroLocationBadge}</div>
          </div>

          <div className="hero-copy">
            <p className="eyebrow">{data.heroEyebrow}</p>
            <h1>
              {data.bride.shortName} &amp; {data.groom.shortName}
            </h1>
            <div className="hero-divider" aria-hidden="true" />
            <p className="hero-date">{data.heroDateDisplay}</p>
            {guestName && (
              <div style={{ margin: "0.85rem 0" }}>
                <p style={{ fontSize: "0.7rem", letterSpacing: "0.18em", textTransform: "uppercase", opacity: 0.8 }}>
                  Kepada Yth. Bapak/Ibu/Saudara/i
                </p>
                <p style={{ marginTop: "0.25rem", fontSize: "1.15rem", fontWeight: 500 }}>
                  {guestName}
                </p>
              </div>
            )}
            <button
              type="button"
              className="pusaka-btn pusaka-btn--solid"
              onClick={handleOpenInvitation}
            >
              <span>Buka Undangan</span>
              <ArrowIcon />
            </button>
            <p className="hero-scroll-note">Gulir perlahan atau tekan tombol di atas</p>
          </div>
        </div>
      </header>

      {/* 2. Atur Pambuka */}
      <section id="pembuka" className="intro section-pad" ref={pembukaSectionRef} tabIndex={-1}>
        <div className="intro-inner" data-reveal="">
          <GununganMark />
          <p className="eyebrow">{data.introEyebrow}</p>
          <h2 className="intro-greeting">{data.introGreeting}</h2>
          <blockquote className="intro-quote">{data.quote}</blockquote>
          <p className="intro-translation">{data.introQuoteTranslation}</p>
          <KawungDivider />
          <p className="intro-copy">{data.introMessage}</p>
          <div className="intro-monogram">{data.monogram}</div>
        </div>
      </section>

      {/* 3. Profil Mempelai */}
      <section id="couple" className="couple section-pad">
        <div className="couple-header" data-reveal="">
          <p className="eyebrow">{data.coupleEyebrow}</p>
          <h2>{data.coupleTitle}</h2>
          <p>{data.coupleSubtitle}</p>
        </div>

        <div className="couple-grid">
          <article className="person-card" data-reveal="" data-reveal-delay="1">
            <div className="person-arch">
              <img src={data.bride.photoUrl} alt={data.bride.fullName} loading="lazy" decoding="async" />
            </div>
            <p className="person-role">Mempelai Wanita</p>
            <h3>{data.bride.fullName}</h3>
            <div className="person-rule" aria-hidden="true" />
            <p className="person-order">{data.bride.childOrder}</p>
            <p className="person-parents">{data.bride.parents}</p>
            {data.bride.instagram && (
              <a
                href={`https://instagram.com/${data.bride.instagram.replace(/^@/, "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="person-ig"
              >
                {data.bride.instagram}
              </a>
            )}
          </article>

          <div className="couple-bridge" aria-hidden="true">
            &amp;
          </div>

          <article className="person-card" data-reveal="" data-reveal-delay="2">
            <div className="person-arch">
              <img src={data.groom.photoUrl} alt={data.groom.fullName} loading="lazy" decoding="async" />
            </div>
            <p className="person-role">Mempelai Pria</p>
            <h3>{data.groom.fullName}</h3>
            <div className="person-rule" aria-hidden="true" />
            <p className="person-order">{data.groom.childOrder}</p>
            <p className="person-parents">{data.groom.parents}</p>
            {data.groom.instagram && (
              <a
                href={`https://instagram.com/${data.groom.instagram.replace(/^@/, "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="person-ig"
              >
                {data.groom.instagram}
              </a>
            )}
          </article>
        </div>
      </section>

      {/* 4. Lampahan Tresna */}
      <section id="story" className="story section-pad">
        <div className="story-layout">
          <div className="story-sticky" data-reveal="">
            <p className="eyebrow">{data.storyEyebrow}</p>
            <h2>{data.storyTitle}</h2>
            <p>{data.storySubtitle}</p>
            <div className="story-photo">
              <img src={data.storyFeaturedImageUrl} alt={data.storyFeaturedImageAlt} loading="lazy" decoding="async" />
            </div>
          </div>

          <div className="story-cards">
            {data.story.map((item, idx) => (
              <article
                key={`${item.year}-${item.title}`}
                className="story-card"
                data-reveal=""
                data-reveal-delay={String(Math.min(idx + 1, 5))}
              >
                <div className="story-card-head">
                  <span>{item.label ?? "Babak"}</span>
                  <span>{item.year}</span>
                </div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Pawiwahan & Pahargyan */}
      <section id="event" className="details section-pad">
        <div className="details-header" data-reveal="">
          <p className="eyebrow">{data.detailsEyebrow}</p>
          <h2>{data.detailsTitle}</h2>
          <p>{data.detailsSubtitle}</p>
        </div>

        <div className="events-grid">
          {data.events.map((eventItem, idx) => (
            <article
              key={eventItem.title}
              className="event-card"
              data-reveal=""
              data-reveal-delay={String(Math.min(idx + 1, 5))}
            >
              <span className="event-label">{eventItem.label}</span>
              <h3>{eventItem.title}</h3>
              <dl className="event-meta">
                <div>
                  <dt>Hari &amp; Tanggal</dt>
                  <dd>{eventItem.dateText}</dd>
                </div>
                <div>
                  <dt>Waktu</dt>
                  <dd>{eventItem.timeText}</dd>
                </div>
                <div>
                  <dt>Lokasi</dt>
                  <dd className="event-venue">{eventItem.venueName}</dd>
                  <dd className="event-address">{eventItem.address}</dd>
                </div>
              </dl>
              <a
                href={eventItem.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="pusaka-btn pusaka-btn--sogan"
              >
                <span>Petunjuk Arah Maps</span>
                <ArrowIcon />
              </a>
            </article>
          ))}
        </div>
      </section>

      {/* 6. Countdown */}
      {showCountdown && (
      <section className="countdown-section section-pad" aria-label="Hitung Mundur Hari Bahagia" data-reveal="">
        <p className="eyebrow">{data.countdownEyebrow}</p>
        <h2>{data.countdownTitle}</h2>

        <div className="countdown-grid">
          <div className="countdown-box">
            <strong>{String(countdown.days).padStart(2, "0")}</strong>
            <span>Hari</span>
          </div>
          <div className="countdown-box">
            <strong>{String(countdown.hours).padStart(2, "0")}</strong>
            <span>Jam</span>
          </div>
          <div className="countdown-box">
            <strong>{String(countdown.minutes).padStart(2, "0")}</strong>
            <span>Menit</span>
          </div>
          <div className="countdown-box">
            <strong>{String(countdown.seconds).padStart(2, "0")}</strong>
            <span>Detik</span>
          </div>
        </div>

        <p className="countdown-date-note">{data.countdownDateLabel}</p>
      </section>
      )}

      {/* 7. Galeri Kenangan */}
      <section id="gallery" className="gallery section-pad">
        <div className="gallery-header" data-reveal="">
          <p className="eyebrow">{data.galleryEyebrow}</p>
          <h2>{data.galleryTitle}</h2>
          <p>{data.gallerySubtitle}</p>
        </div>

        <div className="gallery-grid">
          {data.gallery.slice(0, 4).map((photo, index) => (
            <figure
              key={photo.alt}
              className={`gallery-item-${index + 1}`}
              data-reveal=""
              data-reveal-delay={String(Math.min(index + 1, 4))}
            >
              <img src={photo.src} alt={photo.alt} loading="lazy" decoding="async" />
              {photo.caption && <figcaption>{photo.caption}</figcaption>}
            </figure>
          ))}
        </div>

        <p className="gallery-quote" data-reveal="" data-reveal-delay="2">{data.galleryQuote}</p>
      </section>

      {/* 8. Tali Asih */}
      {showGift && (
      <section id="gift" className="gift section-pad" data-reveal="">
        <div className="gift-layout">
          <div>
            <p className="eyebrow">{data.giftEyebrow}</p>
            <h2>{data.giftTitle}</h2>
            <p>{data.giftDescription}</p>
          </div>

          <div style={{ display: "grid", gap: "1.25rem" }}>
            {Boolean(
              (data.gift.bankName?.trim() && data.gift.bankName.trim() !== "-") ||
                (data.gift.accountNumber?.trim() && data.gift.accountNumber.trim() !== "-"),
            ) && (() => {
              const paymentKind = detectGiftPaymentKind(data.gift.bankName);
              const isEwallet = paymentKind === "ewallet";
              return (
                <div className="bank-card">
                  <KawungCorner className="bank-card-kawung" />
                  <p
                    className="bank-name"
                    style={{ display: "inline-flex", alignItems: "center", gap: "0.45rem" }}
                  >
                    <GiftProviderLogo providerName={data.gift.bankName} />
                    <span>
                      {data.gift.bankName} · {isEwallet ? "E-Wallet" : "Transfer Bank"}
                    </span>
                  </p>
                  <p className="bank-account">{data.gift.accountNumber}</p>
                  <p className="bank-holder">
                    {data.gift.accountHolder.toLowerCase().startsWith("a.n.")
                      ? data.gift.accountHolder
                      : `a.n. ${data.gift.accountHolder}`}
                  </p>
                  <button
                    type="button"
                    className="pusaka-btn pusaka-btn--sogan"
                    onClick={handleCopyAccount}
                  >
                    <span>
                      {copiedAccount
                        ? isEwallet
                          ? "Nomor E-Wallet Tersalin"
                          : "Nomor Rekening Tersalin"
                        : isEwallet
                          ? "Salin Nomor E-Wallet"
                          : "Salin Nomor Rekening"}
                    </span>
                  </button>
                </div>
              );
            })()}

            {(data.gift.giftAddress?.trim() || data.gift.giftMapsUrl?.trim()) && (
              <div className="bank-card">
                <KawungCorner className="bank-card-kawung" />
                <p
                  className="bank-name"
                  style={{ display: "inline-flex", alignItems: "center", gap: "0.45rem" }}
                >
                  <GiftBoxIcon />
                  <span>Kirim Kado Fisik</span>
                </p>
                {data.gift.accountHolder?.trim() && data.gift.accountHolder.trim() !== "-" && (
                  <p className="bank-holder" style={{ marginTop: "0.35rem" }}>
                    Penerima: {data.gift.accountHolder}
                  </p>
                )}
                {data.gift.giftAddress?.trim() && (
                  <p className="bank-holder" style={{ marginTop: "0.35rem", lineHeight: 1.6 }}>
                    {data.gift.giftAddress}
                  </p>
                )}
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.65rem", marginTop: "0.85rem" }}>
                  {data.gift.giftAddress?.trim() && (
                    <button
                      type="button"
                      className="pusaka-btn pusaka-btn--sogan"
                      onClick={handleCopyAddress}
                    >
                      <span>{copiedAddress ? "Alamat Tersalin" : "Salin Alamat"}</span>
                    </button>
                  )}
                  {data.gift.giftMapsUrl?.trim() && (
                    <a
                      href={data.gift.giftMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="pusaka-btn pusaka-btn--sogan"
                      style={{ display: "inline-flex", textDecoration: "none" }}
                    >
                      <span>Buka Google Maps</span>
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
      )}

      {/* 9. RSVP & 10. Ucapan dan Doa */}
      {(showRsvp || showWishes) && (
      <section id="rsvp" className="rsvp-wishes section-pad">
        <div className="rsvp-wishes-grid">
          {/* 9. RSVP */}
          {showRsvp && (
          <div className="panel-card panel-card--dark">
            <p className="eyebrow">{data.rsvpEyebrow}</p>
            <h2>{data.rsvpTitle}</h2>
            {data.rsvpDeadline && (
              <p className="panel-note">Mohon konfirmasi sebelum {data.rsvpDeadline}.</p>
            )}

            {rsvpSubmitted ? (
              <div className="rsvp-success">
                <h3>Matur Nuwun, {rsvpSubmitted.name}</h3>
                <p>
                  Konfirmasi kehadiran Anda telah tercatat: <strong>{rsvpSubmitted.attendance}</strong>
                  {rsvpSubmitted.attendance === "Hadir" ? ` (${rsvpSubmitted.guests} tamu)` : ""}.
                </p>
                <button
                  type="button"
                  className="pusaka-btn pusaka-btn--gold"
                  onClick={() => setRsvpSubmitted(null)}
                >
                  Ubah jawaban
                </button>
              </div>
            ) : (
              <form className="pusaka-form" onSubmit={handleRsvpSubmit}>
                <div>
                  <label htmlFor="sekar-rsvp-name">Nama Lengkap</label>
                  <input
                    id="sekar-rsvp-name"
                    type="text"
                    required
                    placeholder="Masukkan nama Anda"
                    value={rsvpName}
                    onChange={(e) => setRsvpName(e.target.value)}
                  />
                </div>

                <div>
                  <label htmlFor="sekar-rsvp-status">Konfirmasi Kehadiran</label>
                  <select
                    id="sekar-rsvp-status"
                    value={rsvpAttendance}
                    onChange={(e) =>
                      setRsvpAttendance(e.target.value as "Hadir" | "Tidak Hadir")
                    }
                  >
                    <option value="Hadir">Insyaallah Hadir</option>
                    <option value="Tidak Hadir">Mohon Maaf Belum Dapat Hadir</option>
                  </select>
                </div>

                {rsvpAttendance === "Hadir" && (
                  <div>
                    <label htmlFor="sekar-rsvp-guests">Jumlah Tamu</label>
                    <select
                      id="sekar-rsvp-guests"
                      value={rsvpGuests}
                      onChange={(e) => setRsvpGuests(e.target.value)}
                    >
                      <option value="1">1 Orang</option>
                      <option value="2">2 Orang</option>
                      <option value="3">3 Orang</option>
                      <option value="4">4 Orang</option>
                    </select>
                  </div>
                )}

                {rsvpError && (
                  <p role="alert" style={{ color: "#6b2d24", fontSize: "0.85rem" }}>
                    {rsvpError}
                  </p>
                )}
                <button
                  type="submit"
                  className="pusaka-btn pusaka-btn--gold"
                  disabled={rsvpSubmitting}
                >
                  {rsvpSubmitting ? "Mengirim..." : "Kirim Konfirmasi"}
                </button>
              </form>
            )}
          </div>
          )}

          {/* 10. Ucapan & Doa */}
          {showWishes && (
          <div className="panel-card">
            <p className="eyebrow">{data.wishesEyebrow}</p>
            <h2>{data.wishesTitle}</h2>
            <p className="panel-note">
              {data.wishesSubtitle} ({wishes.length} ucapan)
            </p>

            <form className="pusaka-form" onSubmit={handleWishSubmit}>
              <div>
                <label htmlFor="sekar-wish-name">Nama Anda</label>
                <input
                  id="sekar-wish-name"
                  type="text"
                  required
                  placeholder="Tuliskan nama Anda"
                  value={wishName}
                  onChange={(e) => setWishName(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="sekar-wish-message">Doa &amp; Ucapan</label>
                <textarea
                  id="sekar-wish-message"
                  rows={3}
                  required
                  placeholder="Tuliskan doa restu untuk kedua mempelai..."
                  value={wishMessage}
                  onChange={(e) => setWishMessage(e.target.value)}
                />
              </div>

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
              <button
                type="submit"
                className="pusaka-btn pusaka-btn--solid"
                disabled={wishSubmitting}
              >
                {wishSubmitting ? "Mengirim..." : "Kirim Ucapan"}
              </button>
            </form>

            <div className="wish-list" aria-live="polite">
              {wishes.map((wish, idx) => (
                <article key={`${wish.name}-${idx}`} className="wish-item">
                  <div className="wish-item-head">
                    <strong>{wish.name}</strong>
                    {wish.time && <span>{wish.time}</span>}
                  </div>
                  <p>{wish.message}</p>
                </article>
              ))}
            </div>
          </div>
          )}
        </div>
      </section>
      )}

      {/* 11. Matur Nuwun & Footer */}
      <footer className="closing">
        <img className="closing-bg" src={data.closingImageUrl ?? data.heroImageUrl} alt="" aria-hidden="true" loading="lazy" decoding="async" />
        <div className="closing-overlay" aria-hidden="true" />

        <div className="closing-content" data-reveal="">
          <p className="eyebrow">{data.closingEyebrow}</p>
          <h2>{data.closingTitle}</h2>
          <p className="closing-names">
            {data.bride.shortName} &amp; {data.groom.shortName}
          </p>
          <p className="closing-message">{data.closingMessage}</p>
          <p className="closing-date">{data.closingDateDisplay}</p>
          <p className="closing-hashtag">{data.hashtag}</p>
          <button
            type="button"
            className="pusaka-btn pusaka-btn--gold"
            onClick={() => scrollToSection("home")}
          >
            <span>Kembali ke Atas</span>
            <ArrowIcon />
          </button>
        </div>

        <div className="closing-footer">
          <span>{data.catalogName} · Temu Janji Studio</span>
          <span>{data.city}</span>
        </div>
      </footer>
    </div>
  );
}
