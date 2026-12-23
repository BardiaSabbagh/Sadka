"use client";

import { useEffect, useRef, useState, type FormEvent, type PointerEvent } from "react";
import { Account } from "@/components/Account/Account";
import { Title } from "@/components/Title/Title";
import { Tree } from "@/components/Tree/Tree";
import {
  briefIntro,
  briefLabels,
  briefMessages,
  briefQuestions,
  briefServices,
  briefTimings,
} from "@/content/brief";
import { submitBrief } from "@/lib/submitBrief";
import styles from "./Brief.module.css";

type Field = "name" | "contact" | "message";
type Errors = Partial<Record<Field, string>>;
type Status = "editing" | "sending" | "done" | "failed";

/** What must be filled before each step can be left; the first empty one receives focus. */
const REQUIRED: [Field, string][][] = [
  [
    ["name", briefMessages.nameRequired],
    ["contact", briefMessages.contactRequired],
  ],
  [],
  [["message", briefMessages.messageRequired]],
  [],
];
const LAST = REQUIRED.length - 1;

const persian = new Intl.NumberFormat("fa-IR");

/** The collaboration form, one question at a time. */
export function Brief() {
  const form = useRef<HTMLFormElement>(null);
  const done = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>("editing");

  useEffect(() => {
    if (status === "done") done.current?.focus();
  }, [status]);

  // After moving between steps, focus lands on the new question (not on first load).
  useEffect(() => {
    if (!moved.current) return;
    form.current!
      .querySelector<HTMLElement>("fieldset:not([hidden]) :is(input, textarea)")
      ?.focus({ preventScroll: true });
  }, [step]);

  const goTo = (next: number) => {
    moved.current = true;
    setStep(next);
  };

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;
    const data = new FormData(e.currentTarget);
    const read = (key: string) => String(data.get(key) ?? "").trim();

    const missing = REQUIRED[step].filter(([field]) => !read(field));
    setErrors(Object.fromEntries(missing));
    if (missing.length) {
      (form.current!.elements.namedItem(missing[0][0]) as HTMLElement).focus();
      return;
    }
    if (step < LAST) {
      goTo(step + 1);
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
    goTo(0);
  };

  const fieldProps = (field: Field) => ({
    id: `brief-${field}`,
    name: field,
    "aria-required": true,
    "aria-invalid": Boolean(errors[field]),
    "aria-describedby": errors[field] ? `brief-${field}-error` : undefined,
    onInput: () => errors[field] && setErrors((prev) => ({ ...prev, [field]: undefined })),
  });

  const errorText = (field: Field) =>
    errors[field] && (
      <p id={`brief-${field}-error`} className={styles.error}>
        {errors[field]}
      </p>
    );

  return (
    <section className={`${styles.section} cream`} data-tone="cream" id="process" aria-labelledby="process-title">
      <Tree to="title" />
      <Title id="process-title" drop={0.09} script="فرایند" heavy="همکاری" shift={0.8} />
      <div className={styles.body}>
        <i className={styles.lane} data-lane />
        <div className={styles.intro} data-branch>
          <h3 data-bud>{briefIntro.lead}</h3>
          <p>{briefIntro.body}</p>
          <div className={styles.account} data-branch>
            <Account />
          </div>
        </div>

        <div className={styles.card} data-branch data-bud="top">
          {status === "done" && (
            <div ref={done} className={styles.done} tabIndex={-1} role="status">
              <h3>{briefMessages.successTitle}</h3>
              <p>{briefMessages.successBody}</p>
              <div className={styles.actions}>
                <a className="button" href="#contact">
                  راه‌های ارتباطی
                </a>
                <button type="button" className={styles.back} onClick={edit}>
                  {briefMessages.again}
                </button>
              </div>
            </div>
          )}

          {/* Every step stays mounted, so going back or editing keeps the answers. */}
          <form
            ref={form}
            className={styles.form}
            onSubmit={onSubmit}
            hidden={status === "done"}
            noValidate
          >
            <div className={styles.progress}>
              <p aria-live="polite">
                پرسش {persian.format(step + 1)} از {persian.format(LAST + 1)}
              </p>
              <div className={styles.bar} aria-hidden="true">
                <span style={{ transform: `scaleX(${(step + 1) / (LAST + 1)})` }} />
              </div>
            </div>

            <fieldset className={styles.step} hidden={step !== 0}>
              <legend>{briefQuestions.who}</legend>
              <div className={styles.pair}>
                <div>
                  <label htmlFor="brief-name">{briefLabels.name}</label>
                  <input type="text" autoComplete="name" {...fieldProps("name")} />
                  {errorText("name")}
                </div>
                <div>
                  <label htmlFor="brief-contact">{briefLabels.contact}</label>
                  <input type="text" placeholder={briefLabels.contactHint} {...fieldProps("contact")} />
                  {errorText("contact")}
                </div>
              </div>
            </fieldset>

            <fieldset className={styles.step} hidden={step !== 1}>
              <legend>{briefQuestions.services}</legend>
              <p>{briefLabels.servicesHint}</p>
              <div className={styles.chips}>
                {briefServices.map((service) => (
                  <Chip key={service} type="checkbox" name="services" value={service} />
                ))}
              </div>
            </fieldset>

            <fieldset className={styles.step} hidden={step !== 2}>
              <legend>
                <label htmlFor="brief-message">{briefQuestions.message}</label>
              </legend>
              <textarea rows={5} placeholder={briefLabels.messageHint} {...fieldProps("message")} />
              {errorText("message")}
            </fieldset>

            <fieldset className={styles.step} hidden={step !== 3}>
              <legend>{briefQuestions.timing}</legend>
              <div className={styles.chips}>
                {briefTimings.map((timing, i) => (
                  <Chip key={timing} type="radio" name="timing" value={timing} defaultChecked={i === 0} />
                ))}
              </div>
            </fieldset>

            {status === "failed" && (
              <p className={styles.error} role="alert">
                {briefMessages.failed}
              </p>
            )}
            <div className={styles.actions}>
              <button type="submit" className="button">
                {status === "sending"
                  ? briefLabels.sending
                  : step < LAST
                    ? briefLabels.next
                    : briefLabels.submit}
              </button>
              {step > 0 && (
                <button type="button" className={styles.back} onClick={() => goTo(step - 1)}>
                  {briefLabels.back}
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}

type ChipProps = {
  type: "checkbox" | "radio";
  name: string;
  value: string;
  defaultChecked?: boolean;
};

/** A choice button: when picked, a mustard circle opens from the point that was clicked. */
function Chip({ value, ...input }: ChipProps) {
  const aim = (e: PointerEvent<HTMLLabelElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--x", `${e.clientX - box.left}px`);
    e.currentTarget.style.setProperty("--y", `${e.clientY - box.top}px`);
  };
  return (
    <label className={styles.chip} onPointerDown={aim}>
      <input value={value} {...input} />
      <span>{value}</span>
    </label>
  );
}
