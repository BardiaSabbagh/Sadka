"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { RollTitle } from "@/components/RollTitle/RollTitle";
import { Rise } from "@/components/Rise/Rise";
import { briefIntro, briefMessages, briefServices, briefTimings } from "@/content/brief";
import { submitBrief } from "@/lib/submitBrief";
import styles from "./Brief.module.css";

type Field = "name" | "contact" | "message";
type Errors = Partial<Record<Field, string>>;
type Status = "editing" | "sending" | "done" | "failed";

/** Order matters: the first invalid field in this list receives focus. */
const required: [Field, string][] = [
  ["name", briefMessages.nameRequired],
  ["contact", briefMessages.contactRequired],
  ["message", briefMessages.messageRequired],
];

export function Brief() {
  const form = useRef<HTMLFormElement>(null);
  const done = useRef<HTMLDivElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>("editing");

  useEffect(() => {
    if (status === "done") done.current?.focus();
  }, [status]);

  const focusField = (field: Field) =>
    (form.current!.elements.namedItem(field) as HTMLElement).focus();

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;
    const data = new FormData(e.currentTarget);
    const read = (key: string) => String(data.get(key) ?? "").trim();

    const found: Errors = {};
    for (const [field, message] of required) if (!read(field)) found[field] = message;
    setErrors(found);
    const first = required.find(([field]) => found[field]);
    if (first) {
      focusField(first[0]);
      return;
    }

    setStatus("sending");
    try {
      await submitBrief({
        name: read("name"),
        contact: read("contact"),
        services: data.getAll("services").map(String),
        timing: read("timing"),
        message: read("message"),
      });
      setStatus("done");
    } catch {
      setStatus("failed");
    }
  }

  const edit = () => {
    setStatus("editing");
    requestAnimationFrame(() => focusField("name"));
  };

  const fieldProps = (field: Field) => ({
    id: field,
    name: field,
    "aria-required": true,
    "aria-invalid": Boolean(errors[field]),
    "aria-describedby": errors[field] ? `${field}-error` : undefined,
    onInput: () => errors[field] && setErrors((prev) => ({ ...prev, [field]: undefined })),
  });

  const errorText = (field: Field) =>
    errors[field] && (
      <p id={`${field}-error`} className={styles.error}>
        {errors[field]}
      </p>
    );

  return (
    <section className={styles.section} aria-labelledby="process-title">
      <div className={styles.intro}>
        <RollTitle id="process-title" className={styles.title}>
          {briefIntro.title}
        </RollTitle>
        <Rise as="p" delay={150} className={styles.lead}>
          {briefIntro.lead}
        </Rise>
        <Rise as="p" delay={250}>
          {briefIntro.body}
        </Rise>
      </div>

      {status === "done" && (
        <div ref={done} className={styles.done} tabIndex={-1} role="status">
          <h3>{briefMessages.successTitle}</h3>
          <p>{briefMessages.successBody}</p>
          <div className={styles.actions}>
            <a className="button" href="#contact">
              راه‌های ارتباطی
            </a>
            <button type="button" className={styles.again} onClick={edit}>
              {briefMessages.again}
            </button>
          </div>
        </div>
      )}

      {/* Kept mounted after submitting so "edit" returns to the filled form. */}
      <form
        ref={form}
        className={styles.form}
        onSubmit={onSubmit}
        hidden={status === "done"}
        noValidate
      >
        <div className={styles.pair}>
          <Rise as="div">
            <label htmlFor="name">اسمت</label>
            <input type="text" autoComplete="name" {...fieldProps("name")} />
            {errorText("name")}
          </Rise>
          <Rise as="div">
            <label htmlFor="contact-way">کجا جوابت را بدهیم؟</label>
            <input
              type="text"
              placeholder="شماره، آیدی یا ایمیل"
              {...fieldProps("contact")}
              id="contact-way"
            />
            {errorText("contact")}
          </Rise>
        </div>

        <Rise as="div">
          <fieldset className={styles.services}>
            <legend>چه چیزی لازم داری؟</legend>
            {briefServices.map((service) => (
              <label key={service}>
                <input type="checkbox" name="services" value={service} />
                <span>{service}</span>
              </label>
            ))}
          </fieldset>
        </Rise>

        <Rise as="div">
          <label htmlFor="message">تعریفش کن</label>
          <textarea
            rows={5}
            placeholder="مثلاً: یک سایت برای کافه‌ام می‌خواهم که منو و رزرو داشته باشد."
            {...fieldProps("message")}
          />
          {errorText("message")}
        </Rise>

        <Rise as="div">
          <label htmlFor="timing">برای کی؟</label>
          <select id="timing" name="timing" defaultValue={briefTimings[0]}>
            {briefTimings.map((timing) => (
              <option key={timing}>{timing}</option>
            ))}
          </select>
        </Rise>

        {status === "failed" && (
          <p className={styles.error} role="alert">
            {briefMessages.failed}
          </p>
        )}
        <Rise as="div">
          <button type="submit" className={`button ${styles.submit}`}>
            {status === "sending" ? "در حال فرستادن…" : "بفرست"}
          </button>
        </Rise>
      </form>
    </section>
  );
}
