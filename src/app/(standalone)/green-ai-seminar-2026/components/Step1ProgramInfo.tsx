import React from "react";
import { SeminarCopy } from "../translations";
import { FieldError } from "./FormPrimitives";
import styles from "../greenAiSeminar.module.css";

export interface Step1ProgramInfoProps {
  copy: SeminarCopy;
  agreed: boolean;
  error?: string;
  onToggleAgree: () => void;
}

export function Step1ProgramInfo({ copy, agreed, error, onToggleAgree }: Step1ProgramInfoProps) {
  return (
    <div className={styles.program}>
      <h2>{copy.programHeading}</h2>
      <ol className={styles.schedule}>
        {copy.schedule.map((item) => (
          <li key={item.date}>
            <div className={styles.scheduleDate}>
              <span>{item.date}</span>
              <span>{item.time}</span>
            </div>
            <div>
              <h3>{item.title}</h3>
              <p>{item.detail}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className={styles.workshopNote}>{copy.workshopPolicyDesc}</p>
      <details className={styles.details}>
        <summary>{copy.prepareHeading}</summary>
        <p>{copy.pairingNote}</p>
        <ul>{copy.prepareItems.map((item) => <li key={item}>{item}</li>)}</ul>
      </details>
      <details className={styles.details}>
        <summary>{copy.dataUsageHeading}</summary>
        <p>{copy.dataUsageDesc}</p>
      </details>
      <div className={styles.consent}>
        <label>
          <input
            type="checkbox"
            checked={agreed}
            onChange={onToggleAgree}
            aria-required="true"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "seminar-consent-error" : undefined}
          />
          <span>{copy.consentLabel}</span>
        </label>
        <div id="seminar-consent-error"><FieldError message={error} /></div>
      </div>
    </div>
  );
}
