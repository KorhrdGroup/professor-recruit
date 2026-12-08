"use client";

/**
 * 교강사 상시 모집 지원폼 (2026-12-08) — barosocial /form 과 같은 모양, 적는 칸만 다르다.
 * 제출하면 /api/apply 가 오피스 「교수 DB」(professor_applicants)에 한 줄을 넣는다.
 *   필수: 이름 · 연락처 · 지원 분야(여러 개) · 최종학력 · 학교명 · 전공명 · 주요 경력 · 개인정보 수집 및 이용 동의
 *   선택: 강의가능과목 · 보유자격증
 * 지원 분야 · 최종학력 글자는 오피스 lib/professors/shared.ts 와 같아야 한다.
 */

import Image from "next/image";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import styles from "./ui.module.css";
import formStyles from "./form.module.css";
import recruitStyles from "./recruit.module.css";
import SchoolInput from "./SchoolInput";
import CareerList, { careersPayload, careersValid, emptyCareer, type CareerDraft } from "./CareerList";

const FIELDS = [
  "사회복지학",
  "아동학·보육학",
  "심리학·상담학",
  "경영학",
  "교육학·평생교육",
  "가족학",
  "건강·보건학",
  "컴퓨터·정보통신",
  "교양과목",
  "기타분야",
];
const EDUCATIONS = ["학사", "석사", "박사 수료", "박사"];

type Source = { utm: string; material: string };

function SourceHandler({ onSource }: { onSource: (s: Source) => void }) {
  const searchParams = useSearchParams();
  useEffect(() => {
    // 매체 주소(/daangn, /daangn/C001)가 붙여 준 값 — 한글 이름으로 바꾸는 건 서버(lib/sources.ts)가 한다
    const utm = (searchParams.get("utm_source") ?? searchParams.get("source") ?? "").trim().slice(0, 40);
    const material = (searchParams.get("material_id") ?? "").trim().slice(0, 30);
    onSource({ utm, material });
  }, [searchParams, onSource]);
  return null;
}

function RecruitForm({ source }: { source: Source }) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    name: "",
    contact: "",
    education: "",
    school: "",
    major: "",
    subjects: "",
    certificates: "",
  });
  const [fields, setFields] = useState<string[]>([]);
  const [fieldOther, setFieldOther] = useState(""); // 「기타분야」를 고르면 적는 한 줄
  const [careers, setCareers] = useState<CareerDraft[]>([emptyCareer()]);
  const [contactError, setContactError] = useState("");
  const [privacyAgreed, setPrivacyAgreed] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [website, setWebsite] = useState(""); // 자동 입력 막기(사람은 안 보이는 칸)

  const formatContact = (value: string) => {
    const cleaned = value.replace(/[^0-9]/g, "");
    if (cleaned.length <= 3) return cleaned;
    if (cleaned.length <= 7) return `${cleaned.slice(0, 3)}-${cleaned.slice(3)}`;
    return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 7)}-${cleaned.slice(7, 11)}`;
  };
  const validateContact = (contact: string) => {
    const cleaned = contact.replace(/[-\s]/g, "");
    if (cleaned.length === 0) return setContactError("");
    if (!cleaned.startsWith("010") && !cleaned.startsWith("011")) return setContactError("010 또는 011로 시작하는 번호를 입력해주세요");
    setContactError("");
  };

  const isFormValid =
    form.name.trim().length > 0 &&
    form.contact.replace(/[-\s]/g, "").length >= 10 &&
    !contactError &&
    fields.length > 0 &&
    (!fields.includes("기타분야") || fieldOther.trim().length > 0) &&
    form.education.length > 0 &&
    form.school.trim().length > 0 &&
    form.major.trim().length > 0 &&
    careersValid(careers) &&
    privacyAgreed;

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, fields, careers: careersPayload(careers), fieldOther: fields.includes("기타분야") ? fieldOther : "", privacyAgreed, source: source.utm, material: source.material, website }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "지원서를 보내지 못했습니다.");
      setStep(2);
    } catch (error) {
      alert(error instanceof Error ? error.message : "지원서를 보내지 못했습니다. 다시 시도해주세요.");
    } finally {
      setLoading(false);
    }
  };

  const text = (key: keyof typeof form, label: string, placeholder: string, required = true) => (
    <div className={formStyles.field}>
      <label htmlFor={`recruit-${key}`} className={formStyles.label}>
        {label} {required ? <span className={formStyles.required}>*</span> : <span className={recruitStyles.optionalTag}>(선택)</span>}
      </label>
      <input
        id={`recruit-${key}`}
        type="text"
        placeholder={placeholder}
        className={formStyles.lineInput}
        value={form[key]}
        maxLength={key === "subjects" || key === "certificates" ? 300 : 60}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
      />
    </div>
  );

  return (
    <div className={formStyles.page}>
      <div className={formStyles.shell}>
        <header className={formStyles.header}>
          <Image src="/hanpyeong-education-logo.png" alt="한평생원격교육원" width={690} height={153} className={formStyles.logo} priority />
        </header>
        <main className={formStyles.content}>
          {step === 1 && (
              <div className={`${formStyles.form} ${styles.enter}`}>
                <div>
                  <h1 className={formStyles.title}>교강사 상시 모집 지원</h1>
                  <p className={recruitStyles.intro}>한평생원격교육원과 함께할 교수님을 기다립니다. 적어주신 내용을 확인한 뒤 연락드리겠습니다.</p>
                </div>

                <div className={recruitStyles.honeypot} aria-hidden="true">
                  <label>
                    홈페이지
                    <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
                  </label>
                </div>

                <div className={formStyles.field}>
                  <label htmlFor="recruit-name" className={formStyles.label}>
                    이름 <span className={formStyles.required}>*</span>
                  </label>
                  <input
                    id="recruit-name"
                    type="text"
                    placeholder="이름을 입력해주세요"
                    className={formStyles.lineInput}
                    value={form.name}
                    maxLength={40}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    autoFocus
                  />
                </div>

                <div className={formStyles.field}>
                  <label htmlFor="recruit-contact" className={formStyles.label}>
                    연락처 <span className={formStyles.required}>*</span>
                  </label>
                  <input
                    id="recruit-contact"
                    type="tel"
                    placeholder="010-0000-0000"
                    className={formStyles.lineInput}
                    value={form.contact}
                    onChange={(e) => {
                      const formatted = formatContact(e.target.value);
                      setForm({ ...form, contact: formatted });
                      validateContact(formatted);
                    }}
                  />
                  {contactError && <p className={styles.errorMessage}>{contactError}</p>}
                </div>

                <div className={formStyles.field}>
                  <p id="recruit-fields-label" className={formStyles.label}>
                    지원 분야 <span className={formStyles.required}>*</span>
                  </p>
                  <p className={formStyles.hint}>복수선택 가능</p>
                  <div className={`${formStyles.choiceGrid} ${recruitStyles.fieldChoices}`} role="group" aria-labelledby="recruit-fields-label">
                    {FIELDS.map((opt) => {
                      const selected = fields.includes(opt);
                      return (
                        <label key={opt} className={`${formStyles.choiceBox} ${selected ? formStyles.choiceSelected : ""}`}>
                          <input
                            type="checkbox"
                            checked={selected}
                            onChange={() => setFields((prev) => (selected ? prev.filter((f) => f !== opt) : [...prev, opt]))}
                            className={formStyles.choiceInput}
                          />
                          <span>{opt}</span>
                        </label>
                      );
                    })}
                  </div>
                  {fields.includes("기타분야") && (
                    <input
                      type="text"
                      className={formStyles.lineInput}
                      placeholder="기타 분야를 입력해주세요"
                      aria-label="기타 분야"
                      value={fieldOther}
                      maxLength={60}
                      onChange={(e) => setFieldOther(e.target.value)}
                    />
                  )}
                </div>

                <div className={formStyles.field}>
                  <p id="recruit-education-label" className={formStyles.label}>
                    최종학력 <span className={formStyles.required}>*</span>
                  </p>
                  <div className={`${formStyles.choiceGrid} ${recruitStyles.educationChoices}`} role="radiogroup" aria-labelledby="recruit-education-label">
                    {EDUCATIONS.map((opt) => (
                      <label key={opt} className={`${formStyles.choiceBox} ${form.education === opt ? formStyles.choiceSelected : ""}`}>
                        <input type="radio" name="education" value={opt} checked={form.education === opt} onChange={() => setForm({ ...form, education: opt })} className={formStyles.choiceInput} />
                        <span>{opt}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className={formStyles.field}>
                  <label htmlFor="recruit-school" className={formStyles.label}>
                    학교명 <span className={formStyles.required}>*</span>
                  </label>
                  <SchoolInput
                    id="recruit-school"
                    value={form.school}
                    onChange={(school) => setForm((f) => ({ ...f, school }))}
                    placeholder="학교 이름을 입력하면 목록이 나옵니다"
                  />
                </div>
                {text("major", "전공명", "전공명을 입력해주세요")}

                <div className={formStyles.field}>
                  <p className={formStyles.label}>
                    주요 경력 <span className={formStyles.required}>*</span>
                  </p>
                  <p className={formStyles.hint}>강의 · 실무 경력을 하나씩 적고 「+ 경력 추가」로 늘려주세요.</p>
                  <CareerList value={careers} onChange={setCareers} />
                </div>

                {text("subjects", "강의가능과목", "예) 사회복지개론, 사회복지실천론", false)}
                {text("certificates", "보유자격증", "예) 사회복지사 1급, 청소년상담사 2급", false)}

                <div className={formStyles.consentSection}>
                  <div className={formStyles.consentRows}>
                    <label className={formStyles.privacyRow}>
                      <span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            setShowPrivacyModal(true);
                          }}
                          className={formStyles.privacyLink}
                        >
                          개인정보 수집 및 이용
                        </button>{" "}
                        동의 <span className={formStyles.optional}>(필수)</span>
                      </span>
                      <input type="checkbox" checked={privacyAgreed} onChange={(e) => setPrivacyAgreed(e.target.checked)} />
                    </label>
                  </div>

                  <button className={formStyles.submit} type="button" disabled={!isFormValid || loading} onClick={handleSubmit}>
                    {loading ? "처리 중..." : "지원하기"}
                  </button>
                </div>
              </div>
          )}

          {step === 2 && (
              <div className={styles.done}>
                <Image src="/complete-check.png" alt="" width={300} height={300} priority className={styles.doneImage} />
                <h1 className={styles.doneTitle}>
                  지원이 완료되었습니다.{"\n"}검토 후 연락드리겠습니다.
                </h1>
              </div>
          )}
        </main>
        <footer className={formStyles.footer}>
          <Image src="/hanpyeong-education-footer-logo.png" alt="한평생원격교육원" width={790} height={171} className={formStyles.footerLogo} />
          <p>대표 양병웅 | 사업자등록번호 227-88-03196</p>
          <nav>
            <Link href="/terms">이용약관</Link>
            <span>|</span>
            <Link href="/privacy">개인정보처리방침</Link>
          </nav>
          <p className={formStyles.copyright}>2026 © KorhrdGroupCo., Ltd. All rights reserved.</p>
        </footer>
      </div>

      {showPrivacyModal && (
        <div className={styles.modalOverlay} onClick={() => setShowPrivacyModal(false)}>
          <div className={styles.modalPrivacy} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalPrivacyHeader}>
              <h3 className={styles.modalPrivacyTitle}>개인정보 수집 및 이용 동의</h3>
              <button className={styles.modalCloseButton} onClick={() => setShowPrivacyModal(false)} aria-label="닫기">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
            <div className={styles.modalPrivacyScroll}>
                <p className={styles.modalPrivacyItem}>
                  <strong>1. 개인정보 수집 및 이용 목적</strong>
                  <br />
                  교강사 채용 지원서 접수, 자격 요건 검토 및 채용 절차 안내
                </p>
                <p className={styles.modalPrivacyItem}>
                  <strong>2. 수집하는 개인정보 항목</strong>
                  <br />
                  필수 - 이름, 연락처(휴대전화번호), 지원 분야(기타 분야 포함), 최종학력, 학교명, 전공명, 주요 경력
                  <br />
                  선택 - 강의가능과목, 보유자격증
                </p>
                <p className={styles.modalPrivacyItem}>
                  <strong>3. 보유 및 이용 기간</strong>
                  <br />
                  지원일로부터 5년. 지원자가 삭제를 요청하면 지체 없이 파기합니다.
                </p>
                <p className={styles.modalPrivacyItem}>
                  <strong>4. 동의 거부 권리</strong>
                  <br />
                  지원자는 동의를 거부할 권리가 있습니다. 단, 동의를 거부하는 경우 지원서 접수가 제한됩니다.
                </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function RecruitPage() {
  const [source, setSource] = useState<Source>({ utm: "", material: "" });
  return (
    <Suspense fallback={null}>
      <SourceHandler onSource={setSource} />
      <RecruitForm source={source} />
    </Suspense>
  );
}
