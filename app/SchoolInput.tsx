"use client";

/**
 * 학교명 입력칸 + 자동완성 (2026-12-08). 두 글자쯤 치면 아래에 학교 목록이 뜨고 눌러서 고른다.
 * 목록에 없는 학교(해외 대학 · 대학원대학교 등)도 친 그대로 저장된다.
 * 키보드: ↑↓ 로 고르고 Enter, Esc 로 닫기.
 */

import { useId, useMemo, useState } from "react";
import formStyles from "./form.module.css";
import styles from "./school.module.css";
import { searchUniversities } from "../lib/universities";

type Props = {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  /** 입력칸 모양 — 없으면 폼 기본 밑줄 칸 */
  className?: string;
};

export default function SchoolInput({ id, value, onChange, placeholder, className }: Props) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  const matches = useMemo(() => searchUniversities(value), [value]);
  // 이미 목록 이름 그대로 골랐으면 목록을 다시 띄우지 않는다.
  const shown = open && matches.length > 0 && !(matches.length === 1 && matches[0] === value.trim());

  const pick = (name: string) => {
    onChange(name);
    setOpen(false);
    setActive(-1);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return; // 한글 조합 중 Enter 는 글자 확정용
    if (!shown) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => (i + 1) % matches.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (i <= 0 ? matches.length - 1 : i - 1));
    } else if (e.key === "Enter" && active >= 0) {
      e.preventDefault();
      pick(matches[active]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div className={styles.wrap}>
      <input
        id={id}
        type="text"
        role="combobox"
        aria-expanded={shown}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={shown && active >= 0 ? `${listId}-${active}` : undefined}
        autoComplete="off"
        placeholder={placeholder}
        className={className ?? formStyles.lineInput}
        value={value}
        maxLength={60}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
          setActive(-1);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
      />
      {shown && (
        <ul id={listId} role="listbox" className={styles.list}>
          {matches.map((name, i) => (
            <li
              key={name}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              className={`${styles.option} ${i === active ? styles.optionActive : ""}`}
              // blur 보다 먼저 고르도록 mousedown 에서 처리
              onMouseDown={(e) => {
                e.preventDefault();
                pick(name);
              }}
              onMouseEnter={() => setActive(i)}
            >
              {name}
            </li>
          ))}
          <li className={styles.note} aria-hidden="true">
            목록에 없으면 그대로 입력하시면 됩니다
          </li>
        </ul>
      )}
    </div>
  );
}
