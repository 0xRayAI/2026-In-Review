import { Fragment } from "react";
import { publicAsset } from "@/lib/publicAsset";
import chronosData from "@/data/chronos.json";
import { recapBeats, recapOpen, recapToast, type RecapBeat } from "@/data/recapStory";
import { ChronosDeepDive } from "@/components/ReviewSections";
import { formatNumber } from "@/lib/report";

export const RECAP_VIDEO = publicAsset("/assets/recap/0xray-2026-recap.mp4");
export const RECAP_POSTER = publicAsset("/assets/recap/recap-poster.jpg");

function BeatArt({ beat }: { beat: RecapBeat }) {
  return (
    <figure className={beat.secondImage ? "beat-art beat-art-pair" : "beat-art"}>
      <img
        src={publicAsset(beat.image)}
        srcSet={
          beat.imageSmall
            ? publicAsset(beat.imageSmall) + " 960w, " + publicAsset(beat.image) + " 1920w"
            : undefined
        }
        sizes={beat.imageSmall ? "(max-width: 900px) 100vw, 58vw" : undefined}
        width={1920}
        height={1080}
        alt={beat.alt}
        loading="lazy"
        decoding="async"
      />
      {beat.secondImage && (
        <img
          src={publicAsset(beat.secondImage.src)}
          width={1920}
          height={1080}
          alt={beat.secondImage.alt}
          loading="lazy"
          decoding="async"
        />
      )}
    </figure>
  );
}

function ChronosFacts() {
  const lean = chronosData.merged_prs.find((p) => p.number === 36);
  const leanCi = chronosData.merged_prs.find((p) => p.number === 38);
  return (
    <div className="chronos-facts">
      <dl className="beat-stats">
        {[
          [chronosData.commits_2026, "Commits"],
          [chronosData.merged_prs_2026, "Merges"],
          [chronosData.releases_2026, "Releases"],
        ].map(([value, label]) => (
          <div key={String(label)}>
            <dd>{formatNumber(Number(value))}</dd>
            <dt>{label}</dt>
          </div>
        ))}
      </dl>
      <ul className="beat-receipts">
        {lean && (
          <li>
            <a href={lean.url} target="_blank" rel="noreferrer">
              Dec 1 · PR #{lean.number}: {lean.title}
            </a>
          </li>
        )}
        {leanCi && (
          <li>
            <a href={leanCi.url} target="_blank" rel="noreferrer">
              Dec 1 · PR #{leanCi.number}: {leanCi.title}
            </a>
          </li>
        )}
        <li>
          <a href={chronosData.url} target="_blank" rel="noreferrer">
            {chronosData.repository}
          </a>
        </li>
      </ul>
    </div>
  );
}

function BeatSection({ beat, flip }: { beat: RecapBeat; flip: boolean }) {
  return (
    <section
      id={beat.id}
      className={"beat" + (flip ? " beat-flip" : "") + (beat.bifrost ? " beat-bifrost" : "")}
      aria-labelledby={beat.id + "-title"}
    >
      <div className="beat-copy">
        <p className="beat-kicker">
          <span className="beat-index">{beat.beat}</span>
          {beat.kicker}
        </p>
        <h2 id={beat.id + "-title"} className="beat-title">
          {beat.title}
        </h2>
        {beat.sublines.map((s) => (
          <p className="beat-subline" key={s}>
            {s}
          </p>
        ))}
        {beat.vo.map((line) => (
          <p className="beat-vo" key={line}>
            {line}
          </p>
        ))}
        {beat.id === "chronos" && <ChronosFacts />}
        <p className="beat-source">Source: {beat.source}</p>
      </div>
      <BeatArt beat={beat} />
      {beat.bifrost && <span className="beat-rail" aria-hidden="true" />}
    </section>
  );
}

export function RecapHero() {
  return (
    <section id="overview" className="recap-hero" aria-labelledby="overview-title">
      <div className="recap-hero-copy">
        <p className="beat-kicker">
          <span className="beat-index">01</span>
          {recapOpen.kicker}
        </p>
        <h1 id="overview-title" className="recap-hero-title">
          <span className="recap-wordmark">0xRay</span>
          <span className="recap-hero-year">· 2026</span>
        </h1>
        {recapOpen.vo.map((line) => (
          <p className="beat-vo" key={line}>
            {line}
          </p>
        ))}
      </div>
      <figure className="recap-video">
        <video
          controls
          muted
          autoPlay
          loop
          playsInline
          preload="metadata"
          poster={RECAP_POSTER}
          aria-label="0xRay 2026 recap video, 95 seconds"
        >
          <source src={RECAP_VIDEO} type="video/mp4" />
        </video>
        <figcaption className="beat-source">
          The 0xRay 2026 recap · 1:35 · starts muted, use the player controls to unmute
        </figcaption>
      </figure>
    </section>
  );
}

export function RecapStory() {
  return (
    <>
      {recapBeats.map((beat, i) => (
        <Fragment key={beat.id}>
          <BeatSection beat={beat} flip={i % 2 === 1} />
          {beat.id === "chronos" && <ChronosDeepDive />}
        </Fragment>
      ))}
    </>
  );
}

export function RecapToast() {
  return (
    <section id="toast" className="recap-toast" aria-labelledby="toast-title">
      <img
        className="recap-toast-bg"
        src={publicAsset(recapToast.image)}
        width={1920}
        height={1080}
        alt=""
        loading="lazy"
        decoding="async"
      />
      <div className="recap-toast-copy">
        <p className="beat-kicker">
          <span className="beat-index">11</span>
          {recapToast.kicker}
        </p>
        {recapToast.vo.map((line) => (
          <p className="beat-vo" key={line}>
            {line}
          </p>
        ))}
        <h2 id="toast-title" className="beat-title recap-glory">
          {recapToast.glory}
        </h2>
        <div className="recap-close">
          <p className="beat-kicker">
            <span className="beat-index">12</span>
            {recapToast.closeKicker}
          </p>
          <span className="recap-wordmark recap-wordmark-close">0xRay</span>
          <p className="beat-subline">{recapToast.closeLine}</p>
          <p className="beat-vo">{recapToast.closeVo}</p>
        </div>
      </div>
    </section>
  );
}
