import type { Metadata } from "next";
import Link from "next/link";
import styles from "./privacy.module.css";
import { privacyData } from "./privacyData";

export const metadata: Metadata = { title: "개인정보처리방침 | 한평생원격교육원 학점은행제 지도교수 모집" };

/** 개인정보처리방침 (2026-12-08) — barosocial /privacy 를 바탕으로 교강사 지원서에 맞게 고침 */
export default function PrivacyPage() {
  return (
    <div className={styles.privacyContainer}>
      <div className={styles.privacyHeader}>
        <Link href="/" className={styles.backLink}>
          ← 지원서로
        </Link>
        <h1>개인정보처리방침</h1>
      </div>

      <div className={styles.privacyContent}>
        {privacyData.map((item) => (
          <section key={item.id} className={styles.privacySection}>
            <h2>{item.title}</h2>
            <p className={styles.preLine}>{item.content}</p>
          </section>
        ))}

        <section className={styles.privacySection}>
          <p className={styles.effectiveDate}>
            <strong>공고일자:</strong> 2026년 12월 8일
            <br />
            <strong>시행일자:</strong> 2026년 12월 8일
          </p>
        </section>
      </div>
    </div>
  );
}
