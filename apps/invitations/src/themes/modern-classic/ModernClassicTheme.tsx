import { FormEvent, MouseEvent, useEffect, useState } from "react";
import {
  ArrowIcon,
  copyToClipboard,
  getGuestNameFromUrl,
  useCountdown,
  useInvitationAudio,
} from "@temu-janji/shared";
import type { ModernClassicDemoData } from "../../data/demos/modern-classic";
import "./modern-classic.css";

type NavSectionId = "home" | "couple" | "event" | "gallery" | "rsvp";

interface MobileNavItem {
  id: NavSectionId;
  label: string;
  icon: React.ReactNode;
}

const MOBILE_NAV_ITEMS: MobileNavItem[] = [
  {
    id: "home",
    label: "Home",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M3 10.5 12 3l9 7.5" />
        <path d="M5 9.5V20h14V9.5" />
      </svg>
    ),
  },
  {
    id: "couple",
    label: "Couple",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="9.5" cy="12" r="5.5" />
        <circle cx="14.5" cy="12" r="5.5" />
      </svg>
    ),
  },
  {
    id: "event",
    label: "Event",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M8 3v4M16 3v4M3 10h18" />
      </svg>
    ),
  },
  {
    id: "gallery",
    label: "Gallery",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <circle cx="8.5" cy="9.5" r="1.5" />
        <path d="m21 16-5-5-6 6-2.5-2.5L3 19" />
      </svg>
    ),
  },
  {
    id: "rsvp",
    label: "RSVP",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 7 9 6 9-6" />
      </svg>
    ),
  },
];

function LeafMark() {
  return (
    <svg className="leaf-mark" viewBox="0 0 86 86" aria-hidden="true">
      <path d="M43 77V21M43 56C30 54 22 47 18 35c13 0 22 7 25 21ZM43 42c12-2 20-9 24-21-13 1-21 8-24 21Z" />
    </svg>
  );
}

function Countdown({ eventDateIso }: { eventDateIso: string }) {
  const { days, hours, minutes, seconds } = useCountdown(eventDateIso);
  const items: Array<[string, number]> = [
    ["hari", days],
    ["jam", hours],
    ["menit", minutes],
    ["detik", seconds],
  ];

  return (
    <div className="countdown-grid" aria-label="Hitung mundur menuju hari pernikahan">
      {items.map(([label, value]) => (
        <div key={label}>
          <strong>{String(value).padStart(2, "0")}</strong>
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
}

function formatParents(parents: string) {
  const parts = parents.split(" & ");
  if (parts.length !== 2) return <b>{parents}</b>;
  return (
    <>
      <b>{parts[0]}</b> &amp; <b>{parts[1]}</b>
    </>
  );
}

export interface ModernClassicThemeProps {
  data: ModernClassicDemoData;
  onSubmitRsvp?: (payload: {
    guestName: string;
    attendance: "attending" | "not_attending";
    guestCount: number;
  }) => Promise<void>;
  onSubmitWish?: (payload: {
    guestName: string;
    message: string;
  }) => Promise<{ message: string } | void>;
}

export default function ModernClassicTheme({
  data,
  onSubmitRsvp,
  onSubmitWish,
}: ModernClassicThemeProps) {
  const [opened, setOpened] = useState(false);
  const [activeSection, setActiveSection] = useState<NavSectionId>("home");
  const [musicUiOn, setMusicUiOn] = useState(false);
  const audio = useInvitationAudio(data.musicUrl);
  const musicOn = audio.hasAudio ? audio.isPlaying : musicUiOn;
  const showCountdown = data.features?.showCountdown ?? true;
  const showGift = data.features?.showGift ?? true;
  const showRsvp = data.features?.showRsvp ?? true;
  const showWishes = data.features?.showWishes ?? true;
  const guestName = getGuestNameFromUrl();
  const [copied, setCopied] = useState(false);
  const [rsvpSent, setRsvpSent] = useState(false);
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [rsvpError, setRsvpError] = useState<string | null>(null);
  const [wish, setWish] = useState("");
  const [wishes, setWishes] = useState(data.initialWishes);
  const [wishSubmitting, setWishSubmitting] = useState(false);
  const [wishError, setWishError] = useState<string | null>(null);
  const [wishNotice, setWishNotice] = useState<string | null>(null);

  useEffect(() => {
    document.body.style.overflow = opened ? "" : "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [opened]);

  useEffect(() => {
    if (!opened) return;

    let frameId = 0;

    const updateActiveSection = () => {
      frameId = 0;
      const reachedBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 48;

      if (reachedBottom) {
        setActiveSection("rsvp");
        return;
      }

      const probeY = window.scrollY + window.innerHeight * 0.35;
      let current: NavSectionId = "home";

      for (const item of MOBILE_NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top + window.scrollY;
        if (top <= probeY) {
          current = item.id;
        }
      }

      setActiveSection(current);
    };

    const onScrollOrResize = () => {
      if (frameId) return;
      frameId = window.requestAnimationFrame(updateActiveSection);
    };

    updateActiveSection();
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });

    return () => {
      if (frameId) window.cancelAnimationFrame(frameId);
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, [opened]);

  const handleMobileNavClick = (
    event: MouseEvent<HTMLAnchorElement>,
    sectionId: NavSectionId,
  ) => {
    event.preventDefault();
    setActiveSection(sectionId);
    document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const openInvitation = () => {
    setOpened(true);
    if (audio.hasAudio) audio.play();
    window.setTimeout(() => document.querySelector("#home")?.scrollIntoView(), 500);
  };

  const handleCopyAccount = async () => {
    const cleanAccount = data.gift.accountNumber.replace(/\s+/g, "");
    const ok = await copyToClipboard(cleanAccount);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleRsvpSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (rsvpSubmitting) return;

    const form = new FormData(event.currentTarget);
    const guestName = String(form.get("guestName") ?? "").trim();
    const rawAttendance = String(form.get("attendance") ?? "attending");
    const attendance =
      rawAttendance === "not_attending" ? "not_attending" : "attending";
    const guestCount = Number(form.get("guestCount") ?? 1);

    if (!guestName) return;

    if (!onSubmitRsvp) {
      setRsvpSent(true);
      return;
    }

    setRsvpError(null);
    setRsvpSubmitting(true);
    try {
      await onSubmitRsvp({
        guestName,
        attendance,
        guestCount: attendance === "not_attending" ? 0 : guestCount,
      });
      setRsvpSent(true);
    } catch (err) {
      setRsvpError(
        err instanceof Error
          ? err.message
          : "Gagal mengirim konfirmasi kehadiran.",
      );
    } finally {
      setRsvpSubmitting(false);
    }
  };

  const addWish = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (wishSubmitting) return;

    const formEl = event.currentTarget;
    const form = new FormData(formEl);
    const name = String(form.get("wishName") ?? "").trim() || "Seorang sahabat";
    const trimmedWish = wish.trim();
    if (!trimmedWish) return;

    if (!onSubmitWish) {
      setWishes([{ name, message: trimmedWish }, ...wishes]);
      setWish("");
      formEl.reset();
      return;
    }

    setWishError(null);
    setWishNotice(null);
    setWishSubmitting(true);
    try {
      const result = await onSubmitWish({
        guestName: name,
        message: trimmedWish,
      });
      setWishes([{ name, message: trimmedWish }, ...wishes]);
      setWish("");
      formEl.reset();
      setWishNotice(result?.message ?? "Terima kasih, ucapan Anda telah dikirim.");
    } catch (err) {
      setWishError(
        err instanceof Error ? err.message : "Gagal mengirim ucapan.",
      );
    } finally {
      setWishSubmitting(false);
    }
  };

  const brideInitial = data.bride.shortName.charAt(0).toUpperCase();
  const groomInitial = data.groom.shortName.charAt(0).toUpperCase();

  return (
    <div className="theme-modern-classic">
      <div className="site-shell">
        <div className={`opening ${opened ? "opening--hidden" : ""}`} aria-hidden={opened}>
          <img src={data.heroPhotoUrl} alt="" />
          <div className="opening-shade" />
          <div className="opening-top">{data.openingLabel}</div>
          <div className="opening-center">
            <p className="eyebrow light">{data.openingDateLabel}</p>
            <h1>
              {data.bride.shortName} <i>&amp;</i> {data.groom.shortName}
            </h1>
            <p className="opening-date">{data.openingDateNumeric}</p>
          </div>
          {guestName && (
            <div style={{ margin: "1.25rem 0 0.75rem", textAlign: "center" }}>
              <p style={{ fontSize: "0.7rem", letterSpacing: "0.18em", textTransform: "uppercase", opacity: 0.75 }}>
                Kepada Yth. Bapak/Ibu/Saudara/i
              </p>
              <p style={{ marginTop: "0.35rem", fontSize: "1.2rem", fontWeight: 500 }}>
                {guestName}
              </p>
            </div>
          )}
          <button className="open-button" type="button" onClick={openInvitation}>
            Buka undangan <ArrowIcon />
          </button>
        </div>

        <nav className="floating-nav" aria-label="Navigasi utama">
          <a href="#home" className="nav-monogram">
            {brideInitial} <i>&amp;</i> {groomInitial}
          </a>
          <div className="nav-links">
            <a href="#story">Kisah Kami</a>
            <a href="#event">Acara</a>
            <a href="#gallery">Galeri</a>
            <a href="#rsvp">Konfirmasi</a>
          </div>
          <button
            className={`music ${musicOn ? "is-playing" : ""}`}
            type="button"
            onClick={() => (audio.hasAudio ? audio.toggle() : setMusicUiOn(!musicUiOn))}
            aria-label={`${musicOn ? "Jeda" : "Putar"} musik`}
          >
            <span />
            <span />
            <span />
            <small>{musicOn ? "Aktif" : "Musik"}</small>
          </button>
        </nav>

        <main>
          <section className="hero" id="home">
            <img src={data.heroPhotoUrl} alt={data.heroPhotoAlt} />
            <div className="hero-wash" />
            <div className="hero-copy">
              <p className="eyebrow light">{data.heroEyebrow}</p>
              <h1>
                {data.bride.shortName} <span>&amp;</span>
                <br />
                {data.groom.shortName}
              </h1>
              <div className="hero-meta">
                <span>{data.heroDayName}</span>
                <b>{data.heroShortDate}</b>
                <span>{data.city}</span>
              </div>
              {guestName && (
                <div style={{ marginTop: "1.25rem", borderLeft: "2px solid rgba(255,255,255,0.65)", paddingLeft: "0.85rem" }}>
                  <p style={{ fontSize: "0.68rem", letterSpacing: "0.18em", textTransform: "uppercase", opacity: 0.85 }}>
                    Kepada Yth. Bapak/Ibu/Saudara/i
                  </p>
                  <p style={{ marginTop: "0.2rem", fontSize: "1.1rem", fontWeight: 500 }}>
                    {guestName}
                  </p>
                </div>
              )}
            </div>
            <a className="scroll-cue" href="#introduction">
              <span />
              Gulir untuk memulai
            </a>
          </section>

          <section className="introduction section-pad" id="introduction">
            <div className="section-number">{data.introNumber}</div>
            <div className="intro-copy">
              <p className="eyebrow">{data.introEyebrow}</p>
              <h2>
                {data.introTitleLead} <em>{data.introTitleEmphasis}</em>
              </h2>
              <p>{data.introMessage}</p>
            </div>
            <LeafMark />
          </section>

          <section className="couple section-pad" id="couple">
            {data.groom.photoUrl && data.groom.photoUrl !== data.bride.photoUrl ? (
              <div className="couple-portraits">
                <div className="couple-image">
                  <img
                    src={data.bride.photoUrl}
                    alt={`Potret ${data.bride.shortName}`}
                  />
                  <span>{data.bride.shortName}</span>
                </div>
                <div className="couple-image">
                  <img
                    src={data.groom.photoUrl}
                    alt={`Potret ${data.groom.shortName}`}
                  />
                  <span>{data.groom.shortName}</span>
                </div>
              </div>
            ) : (
              <div className="couple-image">
                <img
                  src={data.bride.photoUrl}
                  alt={`Potret ${data.bride.shortName} dan ${data.groom.shortName}`}
                />
                <span>{data.coupleSinceLabel}</span>
              </div>
            )}
            <div className="couple-details">
              <p className="eyebrow">Mempelai wanita &amp; pria</p>
              <article>
                <span className="person-no">I</span>
                <h2>
                  {data.bride.shortName}
                  <br />
                  <em>{data.bride.fullName}</em>
                </h2>
                <p>
                  {data.bride.childOrder}
                  <br />
                  {formatParents(data.bride.parents)}
                </p>
              </article>
              <div className="ampersand">&amp;</div>
              <article className="groom">
                <span className="person-no">II</span>
                <h2>
                  {data.groom.shortName}
                  <br />
                  <em>{data.groom.fullName}</em>
                </h2>
                <p>
                  {data.groom.childOrder}
                  <br />
                  {formatParents(data.groom.parents)}
                </p>
              </article>
            </div>
          </section>

          <section className="story section-pad" id="story">
            <div className="story-heading">
              <p className="eyebrow light">{data.storyEyebrow}</p>
              <h2>
                {data.storyTitleLead}
                <br />
                <em>{data.storyTitleEmphasis}</em>
              </h2>
            </div>
            <div className="story-image">
              <img src={data.storyImageUrl} alt={data.storyImageAlt} />
            </div>
            <div className="timeline">
              {data.story.map((item) => (
                <article key={item.year}>
                  <time>{item.year}</time>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="event section-pad" id="event">
            <div className="event-title">
              <p className="eyebrow">Save The Date</p>
              <h2>
                {data.heroDayName},
                <br />
                <em>{data.eventDayTitle}</em>
              </h2>
              <p className="event-year">{data.eventYearWords}</p>
            </div>
            <div className="event-details">
              {data.events.map((item) => (
                <article key={item.label}>
                  <span>{item.label}</span>
                  <h3>{item.title}</h3>
                  <p className="event-time">{item.timeText}</p>
                  <p>
                    {item.venueName}
                    <br />
                    {item.address}
                  </p>
                </article>
              ))}
              <a
                className="text-link"
                href={data.events[0]?.mapsUrl ?? "https://maps.google.com"}
                target="_blank"
                rel="noreferrer"
              >
                Lihat petunjuk arah <ArrowIcon />
              </a>
            </div>
          </section>

          {showCountdown && (
          <section className="countdown">
            <div>
              <p className="eyebrow light">Menuju hari bahagia</p>
              <h2>
                Mari menghitung
                <br />
                <em>hari bersama</em>
              </h2>
            </div>
            <Countdown eventDateIso={data.eventDateIso} />
          </section>
          )}

          <section className="gallery section-pad" id="gallery">
            <div className="gallery-title">
              <span className="section-number">{data.galleryNumber}</span>
              <div>
                <p className="eyebrow">{data.galleryEyebrow}</p>
                <h2>
                  {data.galleryTitleLead}
                  <br />
                  <em>{data.galleryTitleEmphasis}</em>
                </h2>
              </div>
            </div>
            <div className="gallery-grid">
              {data.gallery[0] && (
                <figure className="gallery-a">
                  <img src={data.gallery[0].src} alt={data.gallery[0].alt} />
                  {data.gallery[0].caption && (
                    <figcaption>{data.gallery[0].caption}</figcaption>
                  )}
                </figure>
              )}
              {data.gallery[1] && (
                <figure className="gallery-b">
                  <img src={data.gallery[1].src} alt={data.gallery[1].alt} />
                  {data.gallery[1].caption && (
                    <figcaption>{data.gallery[1].caption}</figcaption>
                  )}
                </figure>
              )}
              {data.gallery[2] && (
                <figure className="gallery-c">
                  <img src={data.gallery[2].src} alt={data.gallery[2].alt} />
                </figure>
              )}
              <blockquote>{data.galleryQuote}</blockquote>
            </div>
          </section>

          {showGift && (
          <section className="gift section-pad">
            <div className="gift-copy">
              <p className="eyebrow">Tanda kasih</p>
              <h2>
                Kehadiran Anda adalah
                <br />
                <em>hadiah terindah bagi kami.</em>
              </h2>
              <p>{data.giftDescription}</p>
            </div>
            <div className="bank-detail">
              <span>{data.gift.bankName}</span>
              <strong>{data.gift.accountNumber}</strong>
              <p>{data.gift.accountHolder}</p>
              <button type="button" onClick={handleCopyAccount}>
                {copied ? "Nomor rekening tersalin" : "Salin nomor rekening"} <ArrowIcon />
              </button>
              {(data.gift.giftAddress || data.gift.giftMapsUrl) && (
                <div style={{ marginTop: "1.25rem", paddingTop: "1rem", borderTop: "1px solid currentColor", opacity: 0.9 }}>
                  <span style={{ display: "block", fontSize: "0.75rem", letterSpacing: "0.14em", textTransform: "uppercase" }}>
                    Alamat Kirim Kado
                  </span>
                  {data.gift.giftAddress && (
                    <p style={{ marginTop: "0.35rem" }}>{data.gift.giftAddress}</p>
                  )}
                  {data.gift.giftMapsUrl && (
                    <a
                      href={data.gift.giftMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", marginTop: "0.5rem", textDecoration: "underline" }}
                    >
                      Buka Google Maps <ArrowIcon />
                    </a>
                  )}
                </div>
              )}
            </div>
          </section>
          )}

          {showRsvp && (
          <section className="rsvp section-pad" id="rsvp">
            <div className="rsvp-heading">
              <p className="eyebrow light">Konfirmasi kehadiran</p>
              <h2>
                {data.rsvpTitleLead}
                <br />
                <em>{data.rsvpTitleEmphasis}</em>
              </h2>
              {data.rsvpDeadline && (
                <p>Mohon berikan konfirmasi sebelum {data.rsvpDeadline}.</p>
              )}
            </div>
            {rsvpSent ? (
              <div className="thank-you">
                <LeafMark />
                <h3>Terima kasih.</h3>
                <p>Konfirmasi kehadiran Anda telah kami terima.</p>
              </div>
            ) : (
              <form
                className="rsvp-form"
                onSubmit={(e) => void handleRsvpSubmit(e)}
              >
                <label>
                  Nama Anda
                  <input
                    name="guestName"
                    required
                    maxLength={100}
                    disabled={rsvpSubmitting}
                    placeholder="Nama lengkap"
                  />
                </label>
                <fieldset>
                  <legend>Apakah Anda akan hadir?</legend>
                  <label>
                    <input
                      type="radio"
                      name="attendance"
                      value="attending"
                      defaultChecked
                      disabled={rsvpSubmitting}
                    />{" "}
                    Ya, dengan senang hati
                  </label>
                  <label>
                    <input
                      type="radio"
                      name="attendance"
                      value="not_attending"
                      disabled={rsvpSubmitting}
                    />{" "}
                    Maaf, belum dapat hadir
                  </label>
                </fieldset>
                <label>
                  Jumlah tamu
                  <select name="guestCount" defaultValue="1" disabled={rsvpSubmitting}>
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3</option>
                    <option value="4">4</option>
                  </select>
                </label>
                {rsvpError && (
                  <p role="alert" style={{ color: "#f7d6d0", fontSize: "0.85rem" }}>
                    {rsvpError}
                  </p>
                )}
                <button className="submit-button" type="submit" disabled={rsvpSubmitting}>
                  {rsvpSubmitting ? "Mengirim..." : "Kirim konfirmasi"} <ArrowIcon />
                </button>
              </form>
            )}
          </section>
          )}

          {showWishes && (
          <section className="wishes section-pad">
            <div className="wishes-form">
              <p className="eyebrow">Doa untuk perjalanan kami</p>
              <h2>
                Titipkan doa
                <br />
                <em>serta harapan</em>
              </h2>
              <form onSubmit={(e) => void addWish(e)}>
                <input
                  name="wishName"
                  required
                  maxLength={100}
                  disabled={wishSubmitting}
                  placeholder="Nama Anda"
                />
                <textarea
                  value={wish}
                  onChange={(e) => setWish(e.target.value)}
                  required
                  maxLength={2000}
                  disabled={wishSubmitting}
                  placeholder="Tuliskan doa dan ucapan Anda..."
                  rows={4}
                />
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
                <button className="text-link" type="submit" disabled={wishSubmitting}>
                  {wishSubmitting ? "Mengirim..." : "Kirim ucapan"} <ArrowIcon />
                </button>
              </form>
            </div>
            <div className="wish-list">
              {wishes.map((item, index) => (
                <article key={`${item.name}-${index}`}>
                  <p>“{item.message}”</p>
                  <span>— {item.name}</span>
                </article>
              ))}
            </div>
          </section>
          )}

          <section className="closing">
            <img src={data.closingPhotoUrl} alt={data.closingPhotoAlt} />
            <div className="closing-overlay" />
            <div className="closing-copy">
              <LeafMark />
              <p>{data.closingMessage}</p>
              <h2>
                With Love,
                <br />
                <em>
                  {data.bride.shortName} &amp; {data.groom.shortName}
                </em>
              </h2>
              <span>{data.openingDateNumeric}</span>
            </div>
            <footer>
              {data.footerText} <b>•</b> {data.hashtag}
            </footer>
          </section>
        </main>

        <nav
          className={`mobile-bottom-nav ${opened ? "is-visible" : ""}`}
          aria-label="Navigasi seluler"
          aria-hidden={!opened}
        >
          {MOBILE_NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                tabIndex={opened ? 0 : -1}
                aria-current={isActive ? "location" : undefined}
                className={isActive ? "is-active" : undefined}
                onClick={(event) => handleMobileNavClick(event, item.id)}
              >
                {item.icon}
                <span>{item.label}</span>
              </a>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
