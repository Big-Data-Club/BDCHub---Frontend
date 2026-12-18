import React from "react";
import Link from "@/lib/tenant/Link";
import { SeminarCopy } from "../translations";
import styles from "../greenAiSeminar.module.css";

export interface SeminarFooterProps {
  copy: SeminarCopy;
}

export function SeminarFooter({ copy }: SeminarFooterProps) {
  return (
    <footer className={styles.footer}>
      <div>
        <p>HPCC × Big Data Club · HCMUT</p>
        <div className={styles.contacts} aria-label={copy.footerContactHeading}>
          <a href="mailto:hpcc@hcmut.edu.vn">hpcc@hcmut.edu.vn</a>
          <a href="mailto:bdc@hcmut.edu.vn">bdc@hcmut.edu.vn</a>
        </div>
      </div>
      <Link href="/">{copy.btnReturnHome}</Link>
    </footer>
  );
}
