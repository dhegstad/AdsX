"use client";
import { useEffect, useState } from "react";
import { CalendarDays, Save } from "lucide-react";
import Link from "@/components/article-aware-link";
import {
  isoDay,
  methods,
  readPlan,
  schedule,
  shift,
  validDate,
  type Method,
} from "@/lib/launch-schedule";
import { plannerSlug as slug, profitSlug } from "@/lib/launch-tools";
import { CopyButton, useResult } from "./actions";
import s from "./tools.module.css";

const key = "adsx.launch.v1";
const display = (d: string) =>
  new Date(d + "T12:00:00Z").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
export default function Planner() {
  const [today, setToday] = useState("");
  const [day, setDay] = useState("");
  const [method, setMethod] = useState<Method>("ship");
  const [done, setDone] = useState<string[]>([]);
  const [saved, setSaved] = useState("");
  const [message, setMessage] = useState("");
  const [touched, setTouched] = useState(false);
  const [filter, setFilter] = useState(false);
  useEffect(() => {
    const now = isoDay(new Date());
    setToday(now);
    setDay(shift(now, 14));
    try {
      const plan = readPlan(localStorage.getItem(key));
      if (plan) {
        setDay(plan.day);
        setMethod(plan.method);
        setDone(plan.done);
        setSaved(JSON.stringify(plan));
        setMessage("Loaded your saved plan.");
      }
    } catch {
      setMessage("Storage unavailable. Copy your plan to keep it.");
    }
    const refresh = () => setToday(isoDay(new Date()));
    window.addEventListener("focus", refresh);
    return () => window.removeEventListener("focus", refresh);
  }, []);
  const valid = validDate(day);
  const tasks = schedule(method, day);
  const open = tasks.filter((t) => !done.includes(t.id));
  const before = open.filter((t) => t.offset < 0);
  const overdue = open.filter((t) => t.due < today);
  const next = open[0];
  const snapshot = JSON.stringify({ method, day, done });
  const view = useResult(slug, valid && touched);
  const summary = valid
    ? [
        "Shopify launch · " + methods[method] + " · " + display(day),
        ...tasks.map(
          (t) =>
            (done.includes(t.id) ? "[x] " : "[ ] ") +
            display(t.due) +
            " — " +
            t.title +
            "\n" +
            t.detail,
        ),
        "https://www.adsx.com/tools/" + slug,
      ].join("\n\n")
    : "";
  function change() {
    setMessage("");
    setTouched(true);
  }
  function save() {
    try {
      localStorage.setItem(key, snapshot);
      setSaved(snapshot);
      setMessage("Saved in this browser.");
    } catch {
      setMessage("Couldn’t save here. Copy the plan instead.");
    }
  }
  function remove() {
    try {
      localStorage.removeItem(key);
      setSaved("");
      setMessage("Removed the saved copy. This tab stays open.");
    } catch {
      setMessage("Couldn’t remove the copy. Check browser storage settings.");
    }
  }
  function toggle(id: string) {
    change();
    setDone((prev) =>
      prev.includes(id) ? prev.filter((k) => k !== id) : [...prev, id],
    );
  }
  return (
    <div className={s.schedule}>
      <div>
        <div className={s.settings}>
          <h2>
            <CalendarDays size={22} aria-hidden /> Launch details
          </h2>
          <label className={s.field}>
            Target opening date
            <input
              type="date"
              value={day}
              min="2000-01-01"
              max="2099-12-31"
              disabled={!today}
              aria-invalid={!!today && !valid}
              onChange={(e) => {
                change();
                setDay(e.target.value);
              }}
            />
          </label>
          <label className={s.field}>
            How will you deliver?
            <select
              value={method}
              onChange={(e) => {
                change();
                const m = e.target.value as Method;
                setMethod(m);
                setDone((prev) =>
                  prev.filter(
                    (id) =>
                      !id.endsWith("-prep") &&
                      !id.endsWith("-test") &&
                      !["checkout", "open", "review"].includes(id),
                  ),
                );
                setMessage(
                  "Review checkout and launch again for this delivery method.",
                );
              }}
            >
              {Object.entries(methods).map(([v, label]) => (
                <option key={v} value={v}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <p className={s.note}>
            Move the date to shift every task. Switching delivery methods
            reopens the affected checks.
          </p>
        </div>
        {valid && (
          <div className={s.paper}>
            <div ref={view} aria-live="polite" aria-atomic="true">
              <p className={s.label}>Progress · {display(day)}</p>
              <h2 className={s.progress}>
                {done.length} of {tasks.length} complete
              </h2>
              <div className={s.meter} aria-hidden>
                {tasks.map((t) => (
                  <span key={t.id} data-done={done.includes(t.id)} />
                ))}
              </div>
              <p>
                <b>
                  {before.length
                    ? before.length + " pre-launch checks left"
                    : open.length
                      ? "Pre-launch checks marked complete"
                      : "All tasks marked complete"}
                </b>
              </p>
              {overdue.length > 0 && (
                <p className={s.warning}>
                  {overdue.length} past due. Review the open items or move your
                  date.
                </p>
              )}
              {next && (
                <p className={s.callout}>
                  Next up · {display(next.due)}
                  <br />
                  <b>{next.title}</b>
                </p>
              )}
            </div>
            <div className={s.buttons}>
              <button type="button" className={s.secondary} onClick={save}>
                <Save size={16} aria-hidden />
                Save on device
              </button>
              <CopyButton text={summary} slug={slug} />
            </div>
            <p className={s.note} role="status">
              {message ||
                (saved && saved !== snapshot
                  ? "Changes unsaved. Save again to replace the previous plan."
                  : "Save to return in this browser. No email or account required.")}
            </p>
            {saved && (
              <button className={s.erase} onClick={remove}>
                Delete saved copy
              </button>
            )}
          </div>
        )}
      </div>
      <div className={s.timeline}>
        <div className={s.row}>
          <h2>Your timeline</h2>
          <label className={s.filter}>
            <input
              type="checkbox"
              checked={filter}
              onChange={(e) => setFilter(e.target.checked)}
            />{" "}
            Open only
          </label>
        </div>
        {!valid ? (
          <p role="status">
            {today
              ? "Choose a real date from 2000 to 2099."
              : "Preparing your dates…"}
          </p>
        ) : filter && !next ? (
          <p>All tasks complete. Uncheck “Open only” to review them.</p>
        ) : (
          <ol>
            {(filter ? open : tasks).map((t) => {
              const checked = done.includes(t.id);
              return (
                <li
                  key={t.id}
                  className={s.task}
                  data-done={checked}
                  data-next={t.id === next?.id}
                >
                  <label>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggle(t.id)}
                      aria-label={t.title}
                    />
                    <span>
                      <span className={s.taskDate}>
                        <time dateTime={t.due}>{display(t.due)}</time>
                        {t.due < today && !checked
                          ? " · Past due"
                          : t.offset === 0
                            ? " · Launch day"
                            : t.offset > 0
                              ? " · Week one"
                              : ""}
                      </span>
                      <b>{t.title}</b>
                    </span>
                  </label>
                  <p>{t.detail}</p>
                  <Link
                    href={
                      t.id === "cost"
                        ? "/tools/" + profitSlug
                        : "/blog/" + t.guide
                    }
                  >
                    {t.id === "cost" ? "Calculate profit" : "Read the guide"} →
                  </Link>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </div>
  );
}
