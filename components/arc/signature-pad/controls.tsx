"use client";

import { motion } from "motion/react";
import type { KeyboardEvent as ReactKeyboardEvent, ReactNode } from "react";
import { useRef } from "react";
import { motionTokens } from "../lib/motion-tokens";
import styles from "./signature-pad.module.css";

const { spring } = motionTokens;

export function IconButton({
  label,
  onClick,
  disabled,
  pressed,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  pressed?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      aria-label={label}
      aria-pressed={pressed}
      className={styles.iconButton}
      disabled={disabled}
      onClick={onClick}
      title={label}
      type="button"
    >
      {children}
    </button>
  );
}

/** A compact radio group with a highlight that glides to the chosen option. Arrow keys move the choice. */
export function Choice<T extends string>({
  label,
  options,
  value,
  onChange,
  render,
  name,
  layoutId,
  reduced,
}: {
  label: string;
  options: T[];
  value: T;
  onChange: (value: T) => void;
  render: (option: T) => ReactNode;
  name: (option: T) => string;
  layoutId: string;
  reduced: boolean;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  function onKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    const step =
      event.key === "ArrowRight" || event.key === "ArrowDown"
        ? 1
        : event.key === "ArrowLeft" || event.key === "ArrowUp"
          ? -1
          : 0;
    if (!step) return;
    event.preventDefault();
    const index =
      (options.indexOf(value) + step + options.length) % options.length;
    onChange(options[index]!);
    refs.current[index]?.focus();
  }
  return (
    <div
      aria-label={label}
      className={styles.choice}
      onKeyDown={onKeyDown}
      role="radiogroup"
    >
      {options.map((option, index) => (
        <button
          aria-checked={option === value}
          aria-label={name(option)}
          className={styles.option}
          key={option}
          onClick={() => onChange(option)}
          ref={(node) => {
            refs.current[index] = node;
          }}
          role="radio"
          tabIndex={option === value ? 0 : -1}
          title={name(option)}
          type="button"
        >
          {option === value && (
            <motion.span
              className={styles.selected}
              layoutId={layoutId}
              transition={reduced ? { duration: 0 } : spring.morph}
            />
          )}
          {render(option)}
        </button>
      ))}
    </div>
  );
}
