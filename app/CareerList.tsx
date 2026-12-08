"use client";

/**
 * 주요 경력 — 한 줄에 기관명 · 담당 업무 · 기간(년 · 월 ~ 년 · 월 / 재직 중), 「+ 경력 추가」로 늘린다 (2026-12-08 사용자 「년 월도 해서 추가추가추가」).
 * 오피스 「교수 DB」 careers 칸(lib/professors/shared.ts ProfessorCareer)과 같은 모양으로 보낸다.
 */

import styles from "./career.module.css";

export interface CareerDraft {
  org: string;
  role: string;
  startY: string;
  startM: string;
  endY: string;
  endM: string;
  current: boolean;
}

export const emptyCareer = (): CareerDraft => ({ org: "", role: "", startY: "", startM: "", endY: "", endM: "", current: false });

const THIS_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: THIS_YEAR - 1959 }, (_, i) => String(THIS_YEAR - i));
const MONTHS = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0"));

const isEmpty = (c: CareerDraft) => !c.org.trim() && !c.role.trim() && !c.startY && !c.startM && !c.endY && !c.endM && !c.current;

/** 한 줄이 다 찼는지 — 안 찼으면 무엇이 빠졌는지 */
export function careerProblem(c: CareerDraft): string | null {
  if (isEmpty(c)) return null;
  if (!c.org.trim()) return "기관명을 입력해주세요";
  if (!c.role.trim()) return "담당 업무를 입력해주세요";
  if (!c.startY || !c.startM) return "시작 년월을 골라주세요";
  if (!c.current && (!c.endY || !c.endM)) return "종료 년월을 고르거나 「재직 중」을 눌러주세요";
  if (!c.current && `${c.endY}-${c.endM}` < `${c.startY}-${c.startM}`) return "종료 년월이 시작보다 앞섭니다";
  return null;
}

/** 보낼 값 — 빈 줄은 뺀다 */
export function careersPayload(list: CareerDraft[]) {
  return list
    .filter((c) => !isEmpty(c))
    .map((c) => ({
      org: c.org.trim(),
      role: c.role.trim(),
      start: `${c.startY}-${c.startM}`,
      end: c.current ? null : `${c.endY}-${c.endM}`,
    }));
}

/** 다 찬 줄이 하나 이상 있고, 반쯤 적은 줄이 없으면 OK */
export const careersValid = (list: CareerDraft[]) =>
  list.some((c) => !isEmpty(c)) && list.every((c) => careerProblem(c) === null);

function YearMonth({
  label,
  y,
  m,
  onY,
  onM,
  disabled,
}: {
  label: string;
  y: string;
  m: string;
  onY: (v: string) => void;
  onM: (v: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className={styles.ym} role="group" aria-label={label}>
      <select className={styles.select} value={y} onChange={(e) => onY(e.target.value)} disabled={disabled} aria-label={`${label} 년`}>
        <option value="">년</option>
        {YEARS.map((v) => (
          <option key={v} value={v}>
            {v}년
          </option>
        ))}
      </select>
      <select className={styles.select} value={m} onChange={(e) => onM(e.target.value)} disabled={disabled} aria-label={`${label} 월`}>
        <option value="">월</option>
        {MONTHS.map((v) => (
          <option key={v} value={v}>
            {Number(v)}월
          </option>
        ))}
      </select>
    </div>
  );
}

export default function CareerList({ value, onChange }: { value: CareerDraft[]; onChange: (v: CareerDraft[]) => void }) {
  const set = (i: number, patch: Partial<CareerDraft>) => onChange(value.map((c, j) => (j === i ? { ...c, ...patch } : c)));

  return (
    <div className={styles.list}>
      {value.map((c, i) => {
        const problem = careerProblem(c);
        const touched = !isEmpty(c);
        return (
          <div key={i} className={styles.item}>
            <div className={styles.itemHead}>
              <span className={styles.itemTitle}>경력 {i + 1}</span>
              {value.length > 1 && (
                <button type="button" className={styles.remove} onClick={() => onChange(value.filter((_, j) => j !== i))}>
                  삭제
                </button>
              )}
            </div>
            <input
              className={styles.input}
              placeholder="기관명 (예: ○○대학교, ○○복지관)"
              value={c.org}
              maxLength={60}
              onChange={(e) => set(i, { org: e.target.value })}
              aria-label={`경력 ${i + 1} 기관명`}
            />
            <input
              className={styles.input}
              placeholder="담당 업무 · 직위 (예: 사회복지학과 시간강사)"
              value={c.role}
              maxLength={80}
              onChange={(e) => set(i, { role: e.target.value })}
              aria-label={`경력 ${i + 1} 담당 업무`}
            />
            <div className={styles.period}>
              <YearMonth label="시작" y={c.startY} m={c.startM} onY={(v) => set(i, { startY: v })} onM={(v) => set(i, { startM: v })} />
              <span className={styles.tilde}>~</span>
              <YearMonth
                label="종료"
                y={c.current ? "" : c.endY}
                m={c.current ? "" : c.endM}
                onY={(v) => set(i, { endY: v })}
                onM={(v) => set(i, { endM: v })}
                disabled={c.current}
              />
            </div>
            <label className={styles.current}>
              <input type="checkbox" checked={c.current} onChange={(e) => set(i, { current: e.target.checked })} />
              <span>현재 재직 중</span>
            </label>
            {touched && problem && <p className={styles.problem}>{problem}</p>}
          </div>
        );
      })}
      <button type="button" className={styles.add} onClick={() => onChange([...value, emptyCareer()])} disabled={value.length >= 20}>
        + 경력 추가
      </button>
    </div>
  );
}
