import { FormEvent, Fragment, useState } from "react";
import { ArrowIcon, copyToClipboard, getGuestNameFromUrl, useCountdown } from "@temu-janji/shared";
import type { RoselleDemoData } from "../../data/demos/roselle";
import {
  useInvitationSubmissions,
  type InvitationSubmitCallbacks,
} from "../../lib/useInvitationSubmissions";
import "./roselle.css";

function MapIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <p className="section-label">{children}</p>;
}

function Countdown({ eventDateIso }: { eventDateIso: string }) {
  const { days, hours, minutes, seconds } = useCountdown(eventDateIso);
  const items: Array<[number, string]> = [
    [days, "Hari"],
    [hours, "Jam"],
    [minutes, "Menit"],
    [seconds, "Detik"],
  ];

  return (
    <div className="countdown-grid" aria-live="polite">
      {items.map(([value, label]) => (
        <div className="countdown-item" key={label}>
          <strong>{String(value).padStart(2, "0")}</strong>
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
}

function renderMultiline(text: string) {
  const lines = text.split("\n");
  return lines.map((line, index) => (
    <Fragment key={`${line}-${index}`}>
      {line}
      {index < lines.length - 1 && <br />}
    </Fragment>
  ));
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

export default function RoselleTheme({
  data,
  onSubmitRsvp,
  onSubmitWish,
}: { data: RoselleDemoData } & InvitationSubmitCallbacks) {
  const [copied, setCopied] = useState(false);
  const [rsvpSent, setRsvpSent] = useState(false);
  const [wishes, setWishes] = useState(data.initialWishes);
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

  const openInvitation = () => {
    document.querySelector("#introduction")?.scrollIntoView({
      behavior: "smooth",
    });
  };

  const handleCopyAccount = async () => {
    const cleanAccount = data.gift.accountNumber.replace(/\s+/g, "");
    const ok = await copyToClipboard(cleanAccount);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const submitRsvp = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const guestName = String(form.get("name") ?? "").trim();
    const attendance =
      String(form.get("attendance") ?? "") === "no" ? "not_attending" : "attending";
    const guestCount =
      attendance === "not_attending" ? 0 : Number(form.get("guests") ?? 1);
    if (!guestName) return;

    void runRsvp({ guestName, attendance, guestCount }, () => {
      setRsvpSent(true);
    });
  };

  const submitWish = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formEl = event.currentTarget;
    const form = new FormData(formEl);
    const name = String(form.get("wishName") || "").trim();
    const message = String(form.get("wishMessage") || "").trim();
    if (!name || !message) return;

    void runWish({ guestName: name, message }, () => {
      setWishes((items) => [{ name, message }, ...items]);
      formEl.reset();
    });
  };

  const chapterOne = data.story[0];
  const chapterTwo = data.story[1];

  return (
    <div className="theme-roselle">
      <main>
        <section className="hero" id="home">
          <img src={data.heroImageUrl} alt={data.heroImageAlt} />
          <div className="hero-shade" />
          <div className="hero-mark">{data.heroMark}</div>
          <div className="hero-copy">
            <SectionLabel>{data.heroEyebrow}</SectionLabel>
            <h1>
              {data.groom.shortName} <i>&amp;</i> {data.bride.shortName}
            </h1>
            <p className="hero-date">{data.heroDateText}</p>
            {guestName && (
              <div style={{ margin: "0.85rem 0" }}>
                <p style={{ fontSize: "0.7rem", letterSpacing: "0.18em", textTransform: "uppercase", opacity: 0.82 }}>
                  Kepada Yth. Bapak/Ibu/Saudara/i
                </p>
                <p style={{ marginTop: "0.25rem", fontSize: "1.15rem", fontWeight: 500 }}>
                  {guestName}
                </p>
              </div>
            )}
            <button className="outline-button light" type="button" onClick={openInvitation}>
              <span>Open Invitation</span>
              <ArrowIcon />
            </button>
          </div>
          <button
            className="scroll-cue"
            type="button"
            onClick={openInvitation}
            aria-label="Gulir ke undangan"
          >
            <span />
            Scroll to begin
          </button>
        </section>

        <section className="intro section" id="introduction">
          <div className="intro-date" aria-hidden="true">
            <span>{data.introDayNumber}</span>
            <small>{data.introMonthYear}</small>
          </div>
          <div className="intro-copy">
            <SectionLabel>{data.introEyebrow}</SectionLabel>
            <h2>{data.introTitle}</h2>
            <p>{data.introMessage}</p>
            <blockquote>{data.quote}</blockquote>
          </div>
        </section>

        <section className="couple section">
          <header className="editorial-heading">
            <SectionLabel>{data.coupleEyebrow}</SectionLabel>
            <h2>
              {data.coupleHeadingLine1}
              <br />
              {data.coupleHeadingLine2}
            </h2>
          </header>
          <div className="couple-layout">
            <article className="person bride">
              <div className="portrait-wrap">
                <img src={data.bride.photoUrl} alt={`Potret ${data.bride.shortName}`} />
                <span className="image-index">01 — Bride</span>
              </div>
              <div className="person-copy">
                <p className="script">the bride</p>
                <h3>
                  {data.bride.shortName}
                  <br />
                  {data.bride.fullName}
                </h3>
                <p>{data.bride.childOrder}</p>
                <strong>{formatParentsLines(data.bride.parents)}</strong>
              </div>
            </article>
            <div className="ampersand" aria-hidden="true">
              &amp;
            </div>
            <article className="person groom">
              <div className="portrait-wrap">
                <img src={data.groom.photoUrl} alt={`Potret ${data.groom.shortName}`} />
                <span className="image-index">02 — Groom</span>
              </div>
              <div className="person-copy">
                <p className="script">the groom</p>
                <h3>
                  {data.groom.shortName}
                  <br />
                  {data.groom.fullName}
                </h3>
                <p>{data.groom.childOrder}</p>
                <strong>{formatParentsLines(data.groom.parents)}</strong>
              </div>
            </article>
          </div>
        </section>

        <section className="story section">
          <header className="story-heading">
            <SectionLabel>{data.storyEyebrow}</SectionLabel>
            <h2>
              {data.storyTitleLine1}
              <br />
              of <i>{data.storyTitleEmphasis}</i>
            </h2>
            <p>{data.storySubtitle}</p>
          </header>
          {chapterOne && (
            <div className="story-chapter chapter-one">
              {chapterOne.photoUrl && (
                <img
                  src={chapterOne.photoUrl}
                  alt={`Kisah pertemuan ${data.groom.shortName} dan ${data.bride.shortName}`}
                />
              )}
              <div>
                <span className="story-number">{chapterOne.label ?? "I"}</span>
                <time>{chapterOne.year}</time>
                <h3>{chapterOne.title}</h3>
                <p>{chapterOne.description}</p>
              </div>
            </div>
          )}
          {chapterTwo && (
            <div className="story-chapter chapter-two">
              <div>
                <span className="story-number">{chapterTwo.label ?? "II"}</span>
                <time>{chapterTwo.year}</time>
                <h3>{chapterTwo.title}</h3>
                <p>{chapterTwo.description}</p>
              </div>
              {chapterTwo.photoUrl && (
                <img
                  src={chapterTwo.photoUrl}
                  alt={`Perjalanan cinta ${data.groom.shortName} dan ${data.bride.shortName}`}
                />
              )}
            </div>
          )}
          <div className="story-finale">
            <span>III</span>
            <p>{data.storyFinaleLocationDate}</p>
            <h3>{data.storyFinaleQuote}</h3>
          </div>
        </section>

        <section className="details section" id="details">
          <header>
            <SectionLabel>{data.detailsEyebrow}</SectionLabel>
            <h2>
              {data.detailsTitleLine1}
              <br />
              {data.detailsTitleLine2}
            </h2>
          </header>
          <div className="events">
            {data.events.map((eventItem, index) => (
              <article
                className={index === 1 ? "reception" : undefined}
                key={`${eventItem.label}-${index}`}
              >
                <span className="event-number">0{index + 1}</span>
                <p className="script">{eventItem.label}</p>
                <h3>{renderMultiline(eventItem.title)}</h3>
                <time>{eventItem.timeText}</time>
                <div className="line" />
                <strong>{eventItem.venueName}</strong>
                <address>{renderMultiline(eventItem.address)}</address>
                <a href={eventItem.mapsUrl} target="_blank" rel="noreferrer">
                  <MapIcon /> Buka Google Maps
                </a>
              </article>
            ))}
          </div>
        </section>

        {showCountdown && (
        <section className="countdown section">
          <SectionLabel>{data.countdownEyebrow}</SectionLabel>
          <h2>
            {data.countdownTitleLead} <i>{data.countdownTitleEmphasis}</i>
          </h2>
          <Countdown eventDateIso={data.eventDateIso} />
          <p className="countdown-note">{data.countdownNote}</p>
        </section>
        )}

        <section className="gallery section">
          <header>
            <SectionLabel>{data.galleryEyebrow}</SectionLabel>
            <h2>
              {data.galleryTitleLine1}
              <br />
              {data.galleryTitleLine2}
            </h2>
          </header>
          <div className="gallery-grid">
            {data.gallery[0] && (
              <figure className="gallery-main">
                <img src={data.gallery[0].src} alt={data.gallery[0].alt} />
                {data.gallery[0].caption && (
                  <figcaption>{data.gallery[0].caption}</figcaption>
                )}
              </figure>
            )}
            {data.gallery[1] && (
              <figure className="gallery-tall">
                <img src={data.gallery[1].src} alt={data.gallery[1].alt} />
              </figure>
            )}
            <p className="gallery-quote">
              {data.galleryQuoteLine1}
              <br />
              {data.galleryQuoteLine2}
            </p>
            {data.gallery[2] && (
              <figure className="gallery-small">
                <img src={data.gallery[2].src} alt={data.gallery[2].alt} />
              </figure>
            )}
            {data.gallery[3] && (
              <figure className="gallery-wide">
                <img src={data.gallery[3].src} alt={data.gallery[3].alt} />
                {data.gallery[3].caption && (
                  <figcaption>{data.gallery[3].caption}</figcaption>
                )}
              </figure>
            )}
          </div>
        </section>

        {showGift && (
        <section className="gift section">
          <div className="gift-intro">
            <SectionLabel>{data.giftEyebrow}</SectionLabel>
            <h2>
              {data.giftTitleLine1}
              <br />
              {data.giftTitleLine2}
            </h2>
            <p>{data.giftDescription}</p>
          </div>
          <div className="bank-detail">
            <span className="bank-name">{data.gift.bankName}</span>
            <p>Nomor Rekening</p>
            <strong>{data.gift.accountNumber}</strong>
            <p>{data.gift.accountHolder}</p>
            <button type="button" onClick={handleCopyAccount}>
              {copied ? "Nomor berhasil disalin" : "Salin nomor rekening"}
            </button>
            {(data.gift.giftAddress || data.gift.giftMapsUrl) && (
              <div style={{ marginTop: "1.25rem", paddingTop: "1rem", borderTop: "1px solid rgba(64, 54, 47, 0.16)" }}>
                <p>Alamat Kirim Kado</p>
                {data.gift.giftAddress && <p>{data.gift.giftAddress}</p>}
                {data.gift.giftMapsUrl && (
                  <a
                    href={data.gift.giftMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ display: "inline-block", marginTop: "0.5rem", textDecoration: "underline", color: "inherit" }}
                  >
                    Buka Google Maps
                  </a>
                )}
              </div>
            )}
          </div>
        </section>
        )}

        {showRsvp && (
        <section className="rsvp section">
          <div className="rsvp-heading">
            <SectionLabel>{data.rsvpEyebrow}</SectionLabel>
            <h2>
              {data.rsvpTitleLine1}
              <br />
              {data.rsvpTitleLine2}
            </h2>
            {data.rsvpDeadline && (
              <p>Mohon berikan konfirmasi sebelum {data.rsvpDeadline}.</p>
            )}
          </div>
          {rsvpSent ? (
            <div className="success-message" role="status">
              <span>Terima kasih</span>
              <h3>Konfirmasi Anda telah kami terima.</h3>
              <p>Kami tidak sabar merayakan hari bahagia ini bersama Anda.</p>
            </div>
          ) : (
            <form
              className="editorial-form"
              onSubmit={submitRsvp}
            >
              <label>
                Nama lengkap
                <input name="name" required placeholder="Tuliskan nama Anda" />
              </label>
              <fieldset>
                <legend>Konfirmasi kehadiran</legend>
                <label className="radio">
                  <input type="radio" name="attendance" value="yes" required /> Ya, saya akan hadir
                </label>
                <label className="radio">
                  <input type="radio" name="attendance" value="no" /> Maaf, belum dapat hadir
                </label>
              </fieldset>
              <label>
                Jumlah tamu
                <select name="guests" defaultValue="1">
                  <option value="1">1</option>
                  <option value="2">2</option>
                  <option value="3">3</option>
                  <option value="4">4</option>
                </select>
              </label>
              <label>
                Pesan untuk kami <small>opsional</small>
                <textarea placeholder="Tuliskan pesan hangat Anda" rows={3} />
              </label>
              {rsvpError && (
                <p role="alert" style={{ color: "#6b2d24", fontSize: "0.85rem" }}>
                  {rsvpError}
                </p>
              )}
              <button className="solid-button" type="submit" disabled={rsvpSubmitting}>
                {rsvpSubmitting ? "Mengirim..." : "Kirim konfirmasi"} <ArrowIcon />
              </button>
            </form>
          )}
        </section>
        )}

        {showWishes && (
        <section className="wishes section">
          <div className="wishes-head">
            <div>
              <SectionLabel>{data.wishesEyebrow}</SectionLabel>
              <h2>{data.wishesTitle}</h2>
            </div>
            <p>{data.wishesSubtitle}</p>
          </div>
          <form className="wish-form" onSubmit={submitWish}>
            <input name="wishName" required placeholder="Nama Anda" aria-label="Nama Anda" />
            <textarea
              name="wishMessage"
              required
              placeholder="Tulis ucapan dan doa..."
              aria-label="Ucapan dan doa"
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
            <button className="outline-button" type="submit" disabled={wishSubmitting}>
              {wishSubmitting ? "Mengirim..." : "Kirim ucapan"} <ArrowIcon />
            </button>
          </form>
          <div className="wish-list" aria-live="polite">
            {wishes.map((wish, index) => (
              <article key={`${wish.name}-${index}`}>
                <p>“{wish.message}”</p>
                <span>{wish.name}</span>
              </article>
            ))}
          </div>
        </section>
        )}

        <section className="closing">
          <img src={data.closingImageUrl ?? data.heroImageUrl} alt="" />
          <div className="closing-overlay" />
          <div className="closing-copy">
            <SectionLabel>{data.closingEyebrow}</SectionLabel>
            <p>{data.closingMessage}</p>
            <h2>
              {data.groom.shortName} <i>&amp;</i> {data.bride.shortName}
            </h2>
            <span>{data.closingDateDisplay}</span>
          </div>
          <footer>
            <span>{data.footerLabel}</span>
            <a href="#home">Back to top ↑</a>
          </footer>
        </section>
      </main>
    </div>
  );
}
