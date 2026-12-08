"use client";

/**
 * 학력 — 한 줄에 학위 · 학교명 · 전공명, 「+ 학력 추가」로 늘린다
 * (2026-12-08 사용자 「최종학력이 박사 자격이 여러 개인 사람들이 있대」 — 박사 학위가 여럿이면 모두 적는다).
 * 오피스 「교수 DB」 degrees 칸(lib/professors/shared.ts ProfessorDegree)과 같은 모양으로 보낸다.
 * 서버는 가장 높은 학위 줄을 education · school · major 에도 적어 목록 · 검색에 쓴다.
 */

import SchoolInput from "./SchoolInput";
import styles from "./career.module.css";
import formStyles from "./form.module.css";

export const DEGREES = ["전문학사", "학사", "석사", "박사 수료", "박사"] as const; // 전문학사 12-08 사용자 추가

export interface DegreeDraft {
  degree: string;
  school: string;
  major: string;
}

export const emptyDegree = (): DegreeDraft => ({ degree: "", school: "", major: "" });

const isEmpty = (d: DegreeDraft) => !d.degree && !d.school.trim() && !d.major.trim();

export function degreeProblem(d: DegreeDraft): string | null {
  if (isEmpty(d)) return null;
  if (!d.degree) return "학위를 골라주세요";
  if (!d.school.trim()) return "학교명을 입력해주세요";
  if (!d.major.trim()) return "전공명을 입력해주세요";
  return null;
}

export function degreesPayload(list: DegreeDraft[]) {
  return list.filter((d) => !isEmpty(d)).map((d) => ({ degree: d.degree, school: d.school.trim(), major: d.major.trim() }));
}

/** 다 찬 줄이 하나 이상 있고, 반쯤 적은 줄이 없으면 OK */
export const degreesValid = (list: DegreeDraft[]) => list.some((d) => !isEmpty(d)) && list.every((d) => degreeProblem(d) === null);

export default function DegreeList({ value, onChange }: { value: DegreeDraft[]; onChange: (v: DegreeDraft[]) => void }) {
  const set = (i: number, patch: Partial<DegreeDraft>) => onChange(value.map((d, j) => (j === i ? { ...d, ...patch } : d)));

  return (
    <div className={styles.list}>
      {value.map((d, i) => {
        const problem = degreeProblem(d);
        return (
          <div key={i} className={styles.item}>
            <div className={styles.itemHead}>
              <span className={styles.itemTitle}>학력 {i + 1}</span>
              {value.length > 1 && (
                <button type="button" className={styles.remove} onClick={() => onChange(value.filter((_, j) => j !== i))}>
                  삭제
                </button>
              )}
            </div>
            <div className={styles.degreeChoices} role="radiogroup" aria-label={`학력 ${i + 1} 학위`}>
              {DEGREES.map((v) => {
                const selected = d.degree === v;
                return (
                  <label key={v} className={`${formStyles.choiceBox} ${styles.degreeChoice} ${selected ? formStyles.choiceSelected : ""}`}>
                    <input
                      type="radio"
                      name={`recruit-degree-${i}`}
                      value={v}
                      checked={selected}
                      onChange={() => set(i, { degree: v })}
                      className={formStyles.choiceInput}
                    />
                    <span>{v}</span>
                  </label>
                );
              })}
            </div>
            <SchoolInput
              id={`recruit-school-${i}`}
              value={d.school}
              onChange={(school) => set(i, { school })}
              placeholder="학교명 (입력하면 목록이 나옵니다)"
              className={styles.input}
            />
            <input
              className={styles.input}
              placeholder="전공명 (예: 사회복지학)"
              value={d.major}
              maxLength={60}
              onChange={(e) => set(i, { major: e.target.value })}
              aria-label={`학력 ${i + 1} 전공명`}
            />
            {!isEmpty(d) && problem && <p className={styles.problem}>{problem}</p>}
          </div>
        );
      })}
      <button type="button" className={styles.add} onClick={() => onChange([...value, emptyDegree()])} disabled={value.length >= 10}>
        + 학력 추가
      </button>
    </div>
  );
}
