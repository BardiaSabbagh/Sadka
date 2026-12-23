"use client";

import { useRef, useState, type FormEvent } from "react";
import { account } from "@/content/account";
import { signIn, signUp } from "@/lib/auth";
import styles from "./Account.module.css";

type Mode = "signIn" | "signUp";
type Field = keyof typeof account.fields;
type Errors = Partial<Record<Field, string>>;

const FIELDS: Record<Mode, Field[]> = {
  signIn: ["identifier", "password"],
  signUp: ["name", "identifier", "password", "confirm"],
};

/** Persian and Arabic digits to Latin, so a number typed on a Persian keyboard is accepted. */
const latinDigits = (text: string) =>
  text
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));

const isIdentifier = (text: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text) || /^(\+98|0)?9\d{9}$/.test(text);

/** The sign-in button and its small popup, which switches between sign-in and sign-up. */
export function Account() {
  const dialog = useRef<HTMLDialogElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const [mode, setMode] = useState<Mode>("signIn");
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const copy = account[mode];

  const focus = (field: Field) =>
    (form.current!.elements.namedItem(field) as HTMLElement | null)?.focus();

  const reset = () => {
    setErrors({});
    setNotice("");
  };

  const open = () => {
    reset();
    setMode("signIn");
    dialog.current!.showModal();
  };

  const switchMode = () => {
    const next: Mode = mode === "signIn" ? "signUp" : "signIn";
    reset();
    setMode(next);
    requestAnimationFrame(() => focus(FIELDS[next][0]));
  };

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const identifier = latinDigits(String(data.get("identifier") ?? "").trim());
    const password = String(data.get("password") ?? "");

    const found: Errors = {};
    if (!isIdentifier(identifier)) found.identifier = account.errors.identifier;
    if (!password) found.password = account.errors.password;
    if (mode === "signUp") {
      if (!name) found.name = account.errors.name;
      if (password && password.length < 8) found.password = account.errors.passwordShort;
      if (data.get("confirm") !== password) found.confirm = account.errors.confirm;
    }
    setErrors(found);
    setNotice("");
    const first = FIELDS[mode].find((field) => found[field]);
    if (first) return focus(first);

    setBusy(true);
    try {
      const result =
        mode === "signIn"
          ? await signIn({ identifier, password })
          : await signUp({ name, identifier, password });
      setNotice(result === "ok" ? account.done : account.notConnected);
    } catch {
      setNotice(account.failed);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={styles.account}>
      <p>{account.prompt}</p>
      <button type="button" className={styles.open} onClick={open}>
        {account.open}
      </button>

      <dialog
        ref={dialog}
        className={`${styles.dialog} cream`}
        aria-labelledby="account-title"
        onClose={() => form.current?.reset()}
        onPointerDown={(e) => e.target === e.currentTarget && dialog.current!.close()}
      >
        <div className={styles.inner}>
          <div className={styles.top}>
            <h3 id="account-title">{copy.title}</h3>
            <button
              type="button"
              className={styles.close}
              aria-label={account.close}
              onClick={() => dialog.current!.close()}
            >
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>

          <form ref={form} className={styles.form} onSubmit={onSubmit} noValidate>
            {FIELDS[mode].map((field) => {
              const secret = field === "password" || field === "confirm";
              return (
                <div key={field}>
                  <label htmlFor={`account-${field}`}>{account.fields[field]}</label>
                  <input
                    id={`account-${field}`}
                    name={field}
                    type={secret ? "password" : "text"}
                    dir={field === "name" ? "auto" : "ltr"}
                    autoComplete={
                      field === "name"
                        ? "name"
                        : field === "identifier"
                          ? "username"
                          : mode === "signIn"
                            ? "current-password"
                            : "new-password"
                    }
                    aria-required
                    aria-invalid={Boolean(errors[field])}
                    aria-describedby={errors[field] ? `account-${field}-error` : undefined}
                    onInput={() =>
                      errors[field] && setErrors((prev) => ({ ...prev, [field]: undefined }))
                    }
                  />
                  {errors[field] && (
                    <p id={`account-${field}-error`} className={styles.error}>
                      {errors[field]}
                    </p>
                  )}
                </div>
              );
            })}
            <button type="submit" className={`button ${styles.submit}`}>
              {busy ? account.sending : copy.submit}
            </button>
            <p role="status" className={styles.notice}>
              {notice}
            </p>
          </form>

          <p className={styles.switch}>
            {copy.switchText}{" "}
            <button type="button" onClick={switchMode}>
              {copy.switchAction}
            </button>
          </p>
        </div>
      </dialog>
    </div>
  );
}
