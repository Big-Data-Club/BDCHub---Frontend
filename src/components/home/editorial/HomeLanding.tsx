import Image from "next/image";
import Link from "@/lib/tenant/Link";
import { ArrowRight } from "lucide-react";
import { researchAreas } from "./content";
import { ClubAbout } from "./ClubAbout";
import { ClubActivities } from "./ClubActivities";
import { AmbientEffects } from "@/components/common/ambient/AmbientEffects";
import { AmbientStars } from "@/components/common/ambient/AmbientStars";
import { ProjectShowcase } from "./ProjectShowcase";
import { ResearchList } from "./ResearchList";
import styles from "./landing.module.css";

export function HomeLanding() {
  return (
    <AmbientEffects className={styles.landing}>
      <section id="hero" className={styles.hero} aria-labelledby="home-title">
        <AmbientStars />
        <div className={`${styles.heroGrid} ${styles.container}`}>
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}>Đại học Bách Khoa TP.HCM</p>
            <h1 id="home-title" className={styles.wordmark}>
              Big Data Club
            </h1>
            <p className={styles.lead}>
              Cùng học, nghiên cứu và làm việc với dữ liệu.
            </p>
            <p className={styles.body}>
              BDC là câu lạc bộ học thuật dành cho những người quan tâm đến dữ
              liệu, AI và tính toán. Chúng mình học qua các buổi chuyên đề, cùng
              làm dự án và chia sẻ những gì đã tìm hiểu.
            </p>
            <div className={styles.actions}>
              <Link
                className={styles.primaryButton}
                href="/lms"
                prefetch={false}
              >
                Vào không gian học tập{" "}
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <a className={styles.secondaryButton} href="#projects">
                Xem các dự án
              </a>
            </div>
            <p className={styles.heroAffiliation}>
              Hoạt động từ 2021, dưới sự hướng dẫn của{" "}
              <a
                href="https://hpcc.hcmut.edu.vn/"
                target="_blank"
                rel="noopener noreferrer"
              >
                HPC Lab
              </a>
              .
            </p>
          </div>
          <figure className={styles.heroVisual}>
            <Image
              src="/activities/kick-off-bdc-gen-5.webp"
              alt="Thành viên và giảng viên trong buổi gặp mặt BDC Gen 5"
              width={1600}
              height={898}
              priority
              sizes="(max-width: 760px) 100vw, 52vw"
            />
            <figcaption>
              <span>Gặp mặt thành viên BDC Gen 5</span>
              <span className={styles.heroMotto}>Think Big. Speak Data.</span>
            </figcaption>
          </figure>
        </div>
      </section>
      <div className={styles.areaBand}>
        <div
          className={`${styles.researchAreas} ${styles.container}`}
          aria-label="Các lĩnh vực hoạt động"
        >
          {researchAreas.map((area) => (
            <span key={area}>{area}</span>
          ))}
        </div>
      </div>
      <ClubAbout />
      <ClubActivities />
      <ProjectShowcase />
      <ResearchList />
      <section
        className={styles.connect}
        aria-labelledby="connect-title"
        data-reveal
      >
        <div className={`${styles.connectInner} ${styles.container}`}>
          <div>
            <p className={styles.eyebrow}>Liên hệ</p>
            <h2 id="connect-title">Tìm hiểu thêm về BDC</h2>
            <p className={styles.body}>
              Theo dõi lịch hoạt động trên Facebook của câu lạc bộ, hoặc gửi
              email nếu bạn muốn trao đổi về một dự án hay hướng nghiên cứu.
            </p>
          </div>
          <div className={styles.actions}>
            <a
              className={styles.primaryButton}
              href="https://facebook.com/BDCofHCMUT"
              target="_blank"
              rel="noopener noreferrer"
            >
              Facebook BDC <ArrowRight size={17} aria-hidden="true" />
            </a>
            <a
              className={styles.secondaryButton}
              href="mailto:bdc@hcmut.edu.vn"
            >
              Gửi email
            </a>
          </div>
        </div>
      </section>
    </AmbientEffects>
  );
}
