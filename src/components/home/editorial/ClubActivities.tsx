import Image from "next/image";
import clubData from "@/data/clubData.json";
import styles from "./landing.module.css";

export function ClubActivities() {
  return (
    <section
      id="activities"
      className={`${styles.section} ${styles.activitySection}`}
      aria-labelledby="activities-title"
    >
      <div className={styles.container}>
        <div className={styles.sectionHeading} data-reveal>
          <p className={styles.eyebrow}>Hoạt động cộng đồng</p>
          <h2 id="activities-title">Hoạt động tại BDC</h2>
          <p className={styles.body}>
            Các buổi chuyên đề, hội thảo và những dịp gặp gỡ của thành viên, từ
            những ngày đầu thành lập đến nay.
          </p>
        </div>
        <div className={styles.activityGrid}>
          {clubData.activities.map((activity) => (
            <article
              key={activity.id}
              className={styles.activityCard}
              data-reveal
            >
              <div className={styles.activityImage}>
                <Image
                  src={activity.imageUrl}
                  alt={activity.title}
                  width={1600}
                  height={activity.id === "1" ? 800 : 898}
                  sizes="(max-width: 760px) 100vw, (max-width: 1000px) 50vw, 33vw"
                />
              </div>
              <div className={styles.activityCaption}>
                <span className={styles.eyebrow}>
                  {activity.type}
                  {activity.frequency
                    ? ` · ${activity.frequency.replace("Hàng học kỳ", "Mỗi học kỳ")}`
                    : ""}
                </span>
                <h3>{activity.title}</h3>
                <p>{activity.description}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
