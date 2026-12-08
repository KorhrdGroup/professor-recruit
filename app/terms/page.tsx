import type { Metadata } from "next";
import Link from "next/link";
import styles from "./terms.module.css";
import { termsData } from "./termsData";

export const metadata: Metadata = { title: "이용약관 | 한평생원격교육원 학점은행제 지도교수 모집" };

/** 이용약관 (2026-12-08) — barosocial /terms 를 바탕으로 교강사 지원 접수에 맞게 고침 */
export default function TermsPage() {
  return (
    <div className={styles.termsContainer}>
      <div className={styles.termsHeader}>
        <Link href="/" className={styles.backLink}>
          ← 지원서로
        </Link>
        <h1>이용약관</h1>
      </div>

      <div className={styles.termsContent}>
        {termsData.map((item) => (
          <section key={item.id} className={styles.termsSection}>
            <h2>{item.title}</h2>
            <p className={styles.preLine}>{item.content}</p>
          </section>
        ))}

        <section className={styles.termsSection}>
          <p className={styles.effectiveDate}>시행일자: 2026년 12월 8일</p>
        </section>
      </div>
    </div>
  );
}
