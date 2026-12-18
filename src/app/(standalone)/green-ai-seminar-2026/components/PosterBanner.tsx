import React from "react";
import { MapPin } from "lucide-react";
import { SeminarCopy } from "../translations";
import styles from "../greenAiSeminar.module.css";

export interface PosterBannerProps {
  copy: SeminarCopy;
}

export function PosterBanner({ copy }: PosterBannerProps) {
  return (
    <section aria-labelledby="seminar-title" className={styles.hero}>
      <p className={styles.eyebrow}>{copy.posterTitle} · 2026</p>
      <h1 id="seminar-title">Green AI</h1>
      <p className={styles.subtitle}>{copy.posterSubtitle}</p>
      <div className={styles.eventFacts}>
        <p className={styles.eventDate}>{copy.posterDate}</p>
        <p className={styles.eventVenue}>
          <MapPin size={15} strokeWidth={1.6} aria-hidden="true" />
          <span>{copy.posterVenue}</span>
        </p>
        <p>{copy.posterSpeakerName}<span className={styles.speakerOrg}> · {copy.posterSpeakerOrg}</span></p>
      </div>
      <p className={styles.freeNote}>{copy.freeRegistration}</p>
    </section>
  );
}
