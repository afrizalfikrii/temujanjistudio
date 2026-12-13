import { FormEvent, Fragment, useState } from "react";
import {
  copyToClipboard,
  getGuestNameFromUrl,
  useCountdown,
  useInvitationAudio,
} from "@temu-janji/shared";
import type { VelouraDemoData } from "../../data/demos/veloura";
import {
  useInvitationSubmissions,
  type InvitationSubmitCallbacks,
} from "../../lib/useInvitationSubmissions";
import "./veloura.css";

function Arrow({ down = false }: { down?: boolean }) {
  return (
    <svg aria-hidden="true" className={down ? "arrow-down" : "arrow"} viewBox="0 0 48 16">
      <path d="M0 8h45M38 1l7 7-7 7" />
    </svg>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <p className="section-label">{children}</p>;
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

export default function VelouraTheme({
  data,
  onSubmitRsvp,
  onSubmitWish,
}: { data: VelouraDemoData } & InvitationSubmitCallbacks) {
  const countdown = useCountdown(data.eventDateIso);
  const [copied, setCopied] = useState(false);
  const [musicUiOn, setMusicUiOn] = useState(false);
  const audio = useInvitationAudio(data.musicUrl);
  const musicOn = audio.hasAudio ? audio.isPlaying : musicUiOn;
  const [rsvpSent, setRsvpSent] = useState(false);
  const [wishes, setWishes] = useState(data.initialWishes);
  const [wishName, setWishName] = useState("");
  const [wishText, setWishText] = useState("");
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

  const units: Record<string, number> = {
    hari: countdown.days,
    jam: countdown.hours,
    menit: countdown.minutes,
    detik: countdown.seconds,
  };

  function submitRsvp(event: FormEvent<HTMLFormElement>) {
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
  }

  function submitWish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = wishName.trim();
    const trimmedText = wishText.trim();
    if (!trimmedName || !trimmedText) return;

    void runWish({ guestName: trimmedName, message: trimmedText }, () => {
      setWishes((current) => [
        { name: trimmedName, message: trimmedText },
        ...current,
      ]);
      setWishName("");
      setWishText("");
    });
  }

  async function handleCopyAccount() {
    const cleanAccount = data.gift.accountNumber.replace(/\s+/g, "");
    const ok = await copyToClipboard(cleanAccount);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  }

  return (
    <div className="theme-veloura">
      <main>
        <button
          className="music-toggle"
          type="button"
          aria-pressed={musicOn}
          onClick={() => (audio.hasAudio ? audio.toggle() : setMusicUiOn((value) => !value))}
        >
          <span className={musicOn ? "sound-bars playing" : "sound-bars"}>
            <i />
            <i />
            <i />
          </span>
          {musicOn ? "PAUSE" : "PLAY"}
        </button>

        <section className="hero" id="top">
          <div className="hero-meta">
            <span>{data.heroIssueLabel}</span>
            <span>{data.heroVolumeLabel}</span>
          </div>
          <div className="hero-image-wrap">
            <img src={data.heroImageUrl} alt={data.heroImageAlt} />
            <span className="image-credit">{data.heroImageCredit}</span>
          </div>
          <div className="hero-title">
            <p>{data.heroEyebrow}</p>
            <h1>
              {data.groom.shortName} <em>&amp;</em>
              <span>{data.bride.shortName}</span>
            </h1>
          </div>
          <div className="hero-footer">
            <div>
              <span className="tiny">{data.heroDayName}</span>
              <strong>{data.heroDateDisplay}</strong>
            </div>
            {guestName && (
              <div style={{ margin: "0.75rem 0" }}>
                <p style={{ fontSize: "0.7rem", letterSpacing: "0.18em", textTransform: "uppercase", opacity: 0.78 }}>
                  Kepada Yth. Bapak/Ibu/Saudara/i
                </p>
                <p style={{ marginTop: "0.25rem", fontSize: "1.1rem", fontWeight: 500 }}>
                  {guestName}
                </p>
              </div>
            )}
            <button
              className="text-button"
              type="button"
              onClick={() =>
                document
                  .getElementById("introduction")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
            >
              OPEN INVITATION <Arrow />
            </button>
          </div>
        </section>

        <section className="intro section-pad" id="introduction">
          <div className="intro-index">{data.introIndex}</div>
          <div className="intro-main">
            <SectionLabel>{data.introEyebrow}</SectionLabel>
            <h2>
              {data.introTitleLine1}
              <br />
              {data.introTitleLead} <i>{data.introTitleEmphasis}</i>
            </h2>
            <blockquote>{data.quote}</blockquote>
          </div>
          <div className="intro-copy">
            <p>{data.introMessage}</p>
            <span>{data.introSignoff}</span>
          </div>
        </section>

        <section className="couple section-pad">
          <div className="couple-heading">
            <SectionLabel>{data.coupleEyebrow}</SectionLabel>
            <h2>{data.coupleTitle}</h2>
          </div>
          <article className="person person-bride">
            <div className="portrait-wrap">
              <img src={data.bride.photoUrl} alt={`Potret ${data.bride.shortName}`} />
              <span>THE BRIDE / 01</span>
            </div>
            <div className="person-copy">
              <p className="eyebrow">{data.bride.childOrder}</p>
              <h3>
                {data.bride.shortName}
                <br />
                {data.bride.fullName}
              </h3>
              <p>{formatParentsLines(data.bride.parents)}</p>
              {data.bride.instagram && (
                <a href="https://instagram.com" target="_blank" rel="noreferrer">
                  {data.bride.instagram}
                </a>
              )}
            </div>
          </article>
          <article className="person person-groom">
            <div className="person-copy">
              <p className="eyebrow">{data.groom.childOrder}</p>
              <h3>
                {data.groom.shortName}
                <br />
                {data.groom.fullName}
              </h3>
              <p>{formatParentsLines(data.groom.parents)}</p>
              {data.groom.instagram && (
                <a href="https://instagram.com" target="_blank" rel="noreferrer">
                  {data.groom.instagram}
                </a>
              )}
            </div>
            <div className="portrait-wrap">
              <img src={data.groom.photoUrl} alt={`Potret ${data.groom.shortName}`} />
              <span>THE GROOM / 02</span>
            </div>
          </article>
        </section>

        <section className="story">
          <div className="story-top section-pad">
            <SectionLabel>{data.storyEyebrow}</SectionLabel>
            <h2>
              {data.storyTitleLine1}
              <br />
              of <i>{data.storyTitleEmphasis}</i>
            </h2>
            <img src={data.storyImageUrl} alt={data.storyImageAlt} />
          </div>
          <div className="story-list section-pad">
            {data.story.map((item, index) => (
              <article className="story-row" key={item.year}>
                <span>0{index + 1}</span>
                <strong>{item.year}</strong>
                <div>
                  <p>{item.title}</p>
                  <h3>{item.description}</h3>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="details section-pad" id="details">
          <div className="details-title">
            <SectionLabel>{data.detailsEyebrow}</SectionLabel>
            <h2>
              {data.detailsTitleLine1}
              <br />
              {data.detailsTitleLine2}
            </h2>
            <p>{renderMultiline(data.detailsDateLabel)}</p>
          </div>
          <div className="events">
            {data.events.map((eventItem) => (
              <article className="event" key={eventItem.title}>
                <span>{eventItem.label}</span>
                <div>
                  <p className="eyebrow">{eventItem.dateText}</p>
                  <h3>{eventItem.title}</h3>
                  <strong>{eventItem.timeText}</strong>
                </div>
                <div>
                  <h4>{eventItem.venueName}</h4>
                  <p>{eventItem.address}</p>
                  <a
                    className="outline-button"
                    href={eventItem.mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    VIEW ON MAPS <Arrow />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        {showCountdown && (
        <section className="countdown section-pad">
          <SectionLabel>{data.countdownEyebrow}</SectionLabel>
          <div className="count-grid">
            {Object.entries(units).map(([label, value]) => (
              <div key={label}>
                <strong>{String(value).padStart(2, "0")}</strong>
                <span>{label}</span>
              </div>
            ))}
          </div>
        </section>
        )}

        <section className="gallery section-pad">
          <div className="gallery-title">
            <SectionLabel>{data.galleryEyebrow}</SectionLabel>
            <h2>
              {data.galleryTitleLine1}
              <br />
              of <i>{data.galleryTitleEmphasis}</i>
            </h2>
          </div>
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
          <p className="gallery-quote">{data.galleryQuote}</p>
          {data.gallery[2] && (
            <figure className="gallery-c">
              <img src={data.gallery[2].src} alt={data.gallery[2].alt} />
              {data.gallery[2].caption && (
                <figcaption>{data.gallery[2].caption}</figcaption>
              )}
            </figure>
          )}
          {data.gallery[3] && (
            <figure className="gallery-d">
              <img src={data.gallery[3].src} alt={data.gallery[3].alt} />
              {data.gallery[3].caption && (
                <figcaption>{data.gallery[3].caption}</figcaption>
              )}
            </figure>
          )}
        </section>

        {showGift && (
        <section className="gift section-pad">
          <div>
            <SectionLabel>{data.giftEyebrow}</SectionLabel>
            <h2>
              {data.giftTitleLine1}
              <br />
              of <i>{data.giftTitleEmphasis}</i>
            </h2>
          </div>
          <div className="gift-copy">
            <p>{data.giftDescription}</p>
            <div className="bank">
              <span>{data.gift.bankName}</span>
              <strong>{data.gift.accountNumber}</strong>
              <p>{data.gift.accountHolder}</p>
              <button className="outline-button" type="button" onClick={handleCopyAccount}>
                {copied ? "BERHASIL DISALIN" : "SALIN NOMOR REKENING"}
              </button>
              {(data.gift.giftAddress || data.gift.giftMapsUrl) && (
                <div style={{ marginTop: "1.25rem", paddingTop: "1rem", borderTop: "1px solid rgba(64, 54, 47, 0.16)" }}>
                  <span>Alamat Kirim Kado</span>
                  {data.gift.giftAddress && <p>{data.gift.giftAddress}</p>}
                  {data.gift.giftMapsUrl && (
                    <a
                      href={data.gift.giftMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="outline-button"
                      style={{ display: "inline-block", marginTop: "0.5rem", textDecoration: "none" }}
                    >
                      BUKA GOOGLE MAPS
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>
        )}

        {showRsvp && (
        <section className="rsvp section-pad" id="rsvp">
          <div className="rsvp-heading">
            <SectionLabel>{data.rsvpEyebrow}</SectionLabel>
            <h2>
              {data.rsvpTitleLine1}
              <br />
              {data.rsvpTitleLead} <i>{data.rsvpTitleEmphasis}</i>
            </h2>
            {data.rsvpDeadline && (
              <p>Mohon konfirmasi kehadiran sebelum {data.rsvpDeadline}.</p>
            )}
          </div>
          {rsvpSent ? (
            <div className="success-message" role="status">
              <span>TERIMA KASIH</span>
              <h3>Konfirmasi Anda telah kami terima.</h3>
              <button className="text-button" type="button" onClick={() => setRsvpSent(false)}>
                UBAH JAWABAN <Arrow />
              </button>
            </div>
          ) : (
            <form className="editorial-form" onSubmit={submitRsvp}>
              <label>
                <span>NAMA LENGKAP</span>
                <input required name="name" placeholder="Tuliskan nama Anda" />
              </label>
              <label>
                <span>KONFIRMASI KEHADIRAN</span>
                <select required name="attendance" defaultValue="">
                  <option value="" disabled>
                    Pilih jawaban
                  </option>
                  <option value="yes">Ya, saya akan hadir</option>
                  <option value="no">Maaf, saya tidak dapat hadir</option>
                </select>
              </label>
              <label>
                <span>JUMLAH TAMU</span>
                <select required name="guests" defaultValue="1">
                  <option value="1">1 tamu</option>
                  <option value="2">2 tamu</option>
                </select>
              </label>
              <label>
                <span>PESAN (OPSIONAL)</span>
                <textarea name="message" rows={3} placeholder="Tulis pesan singkat" />
              </label>
              {rsvpError && (
                <p role="alert" style={{ color: "#6b2d24", fontSize: "0.85rem" }}>
                  {rsvpError}
                </p>
              )}
              <button className="dark-button" type="submit" disabled={rsvpSubmitting}>
                {rsvpSubmitting ? "MENGIRIM..." : "KIRIM KONFIRMASI"} <Arrow />
              </button>
            </form>
          )}
        </section>
        )}

        {showWishes && (
        <section className="wishes section-pad">
          <div className="wishes-form">
            <SectionLabel>{data.wishesEyebrow}</SectionLabel>
            <h2>
              {data.wishesTitleLine1}
              <br />
              for <i>{data.wishesTitleEmphasis}</i>
            </h2>
            <form className="editorial-form" onSubmit={submitWish}>
              <label>
                <span>NAMA</span>
                <input
                  required
                  value={wishName}
                  onChange={(event) => setWishName(event.target.value)}
                  placeholder="Nama Anda"
                />
              </label>
              <label>
                <span>UCAPAN &amp; DOA</span>
                <textarea
                  required
                  rows={3}
                  value={wishText}
                  onChange={(event) => setWishText(event.target.value)}
                  placeholder="Tulis pesan untuk kedua mempelai"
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
              <button className="dark-button" type="submit" disabled={wishSubmitting}>
                {wishSubmitting ? "MENGIRIM..." : "KIRIM UCAPAN"} <Arrow />
              </button>
            </form>
          </div>
          <div className="wish-list" aria-live="polite">
            <p className="eyebrow">{wishes.length} MESSAGES / WITH LOVE</p>
            {wishes.map((wish, index) => (
              <article key={`${wish.name}-${index}`}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <h3>{wish.name}</h3>
                  <p>{wish.message}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
        )}

        <footer className="closing">
          <img src={data.closingImageUrl} alt={data.closingImageAlt} />
          <div className="closing-overlay" />
          <div className="closing-top">
            <span>{data.closingTopQuote}</span>
            <span>{data.closingDateDisplay}</span>
          </div>
          <div className="closing-copy">
            <p>{data.closingMessage}</p>
            <h2>
              {data.groom.shortName} <i>&amp;</i>
              <br />
              {data.bride.shortName}
            </h2>
          </div>
          <a className="back-top" href="#top">
            BACK TO TOP ↑
          </a>
        </footer>
      </main>
    </div>
  );
}
