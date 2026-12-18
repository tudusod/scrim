"use client";

import { CalendarDays, X } from "lucide-react";
import { useId, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";

const rowHeight = 44;
const pad = (value: number) => String(value).padStart(2, "0");
const range = (from: number, to: number) =>
    Array.from({ length: to - from + 1 }, (_, index) => from + index);

function Wheel({
    label,
    options,
    value,
    onChange,
    loop = true,
}: {
    label: string;
    options: number[];
    value: number;
    onChange: (value: number) => void;
    loop?: boolean;
}) {
    const id = useId();
    const track = useRef<HTMLDivElement>(null);
    const middle = loop ? options.length : 0;
    const rows = loop ? [...options, ...options, ...options] : options;
    const startIndex = middle + options.indexOf(value);
    const initialIndex = useRef(startIndex);
    const [activeIndex, setActiveIndex] = useState(startIndex);

    useLayoutEffect(() => {
        if (track.current)
            track.current.scrollTop = initialIndex.current * rowHeight;
    }, []);

    function select(index: number) {
        const next = Math.max(0, Math.min(rows.length - 1, index));
        if (track.current) track.current.scrollTop = next * rowHeight;
        setActiveIndex(next);
        onChange(rows[next]);
    }

    return (
        <div className="min-w-0 text-center">
            <div id={id} className="mb-1 text-xs font-medium text-mute">
                {label}
            </div>
            <div
                ref={track}
                role="listbox"
                aria-labelledby={id}
                aria-activedescendant={`${id}-${activeIndex}`}
                tabIndex={0}
                className="relative h-[220px] snap-y snap-mandatory overflow-y-auto overscroll-contain rounded-lg py-[88px] [scroll-behavior:auto] [scrollbar-width:none] focus-visible:outline-white/40"
                onScroll={(event) => {
                    const index = Math.round(
                        event.currentTarget.scrollTop / rowHeight
                    );
                    if (rows[index] === undefined) return;
                    setActiveIndex(index);
                    if (rows[index] !== value) onChange(rows[index]);
                }}
                onScrollEnd={(event) => {
                    if (!loop) return;
                    const index = Math.round(
                        event.currentTarget.scrollTop / rowHeight
                    );
                    const centered = middle + (index % options.length);
                    if (index !== centered) {
                        event.currentTarget.scrollTop = centered * rowHeight;
                        setActiveIndex(centered);
                    }
                }}
                onKeyDown={(event) => {
                    const next = {
                        ArrowUp: activeIndex - 1,
                        ArrowDown: activeIndex + 1,
                        Home: middle,
                        End: middle + options.length - 1,
                    }[event.key];
                    if (next === undefined) return;
                    event.preventDefault();
                    select(next);
                }}
            >
                {rows.map((option, index) => (
                    <button
                        key={index}
                        id={`${id}-${index}`}
                        type="button"
                        role="option"
                        aria-hidden={
                            index !== activeIndex &&
                            (index < middle || index >= middle + options.length)
                                ? true
                                : undefined
                        }
                        aria-selected={index === activeIndex}
                        tabIndex={-1}
                        onClick={() => select(index)}
                        className={`block h-11 w-full snap-center rounded-md tabular-nums ${index === activeIndex ? "text-base font-bold text-white sm:text-lg" : "text-sm text-mute hover:text-white"}`}
                    >
                        {label === "Он" ? option : pad(option)}
                    </button>
                ))}
            </div>
        </div>
    );
}

type Selection = {
    year: number;
    month: number;
    day: number;
    hour: number;
    minute: number;
};

function currentSelection(birth: boolean): Selection {
    const date = new Date(Date.now() + (birth ? 0 : 86_400_000));
    const local = new Intl.DateTimeFormat("en", {
        timeZone: "Asia/Ulaanbaatar",
        year: "numeric",
        month: "numeric",
        day: "numeric",
    }).formatToParts(date);
    const part = (type: "year" | "month" | "day") =>
        Number(local.find((entry) => entry.type === type)?.value);
    return {
        year: part("year"),
        month: birth ? 1 : part("month"),
        day: part("day"),
        hour: 16,
        minute: 0,
    };
}

export function DateWheelPicker({
    mode,
    initial,
    optional = false,
}: {
    mode: "birth" | "match";
    initial?: string;
    optional?: boolean;
}) {
    const birth = mode === "birth";
    const label = birth
        ? "Төрсөн он, сар"
        : optional
          ? "Өөр өдөр, цаг санал болгох"
          : "Тоглолтын өдөр, цаг";
    const titleId = useId();
    const dialog = useRef<HTMLDialogElement>(null);
    const trigger = useRef<HTMLButtonElement>(null);
    const [value, setValue] = useState<Selection | null>(() => {
        if (!initial) return null;
        const [year, month] = initial.split("-").map(Number);
        return year && month
            ? { year, month, day: 1, hour: 0, minute: 0 }
            : null;
    });
    const [draft, setDraft] = useState<Selection | null>(null);
    const [currentYear, setCurrentYear] = useState(0);

    function open() {
        const defaults = currentSelection(birth);
        setCurrentYear(currentSelection(true).year);
        setDraft(value ?? defaults);
        dialog.current?.showModal();
    }

    function commit(selection: Selection | null) {
        flushSync(() => setValue(selection));
        trigger.current?.dispatchEvent(new Event("input", { bubbles: true }));
        dialog.current?.close();
    }

    function update(field: keyof Selection, selected: number) {
        setDraft((previous) =>
            previous ? { ...previous, [field]: selected } : previous
        );
    }

    const summary = value
        ? birth
            ? `${value.year} он · ${value.month}-р сар`
            : `${value.year}.${pad(value.month)}.${pad(value.day)} · ${pad(value.hour)}:${pad(value.minute)}`
        : label;
    const lastDay = draft
        ? new Date(Date.UTC(draft.year, draft.month, 0)).getUTCDate()
        : 31;
    const yearOptions = draft
        ? birth
            ? range(
                  Math.min(1900, draft.year),
                  Math.max(currentYear, draft.year)
              ).reverse()
            : range(currentYear - 2, currentYear + 15)
        : [];

    return (
        <div className={`relative min-w-0 ${birth ? "" : "sm:col-span-2"}`}>
            {!optional && (
                <input
                    tabIndex={-1}
                    aria-hidden="true"
                    className="pointer-events-none absolute size-px opacity-0"
                    required
                    value={value ? "selected" : ""}
                    onChange={() => {}}
                    onInvalid={(event) => {
                        event.preventDefault();
                        open();
                    }}
                />
            )}
            {birth ? (
                <>
                    <input
                        type="hidden"
                        name="birthYear"
                        value={value?.year ?? ""}
                    />
                    <input
                        type="hidden"
                        name="birthMonthNumber"
                        value={value ? pad(value.month) : ""}
                    />
                </>
            ) : (
                <>
                    <input
                        type="hidden"
                        name="matchDate"
                        value={
                            value
                                ? `${value.year}-${pad(value.month)}-${pad(value.day)}`
                                : ""
                        }
                    />
                    <input
                        type="hidden"
                        name="matchHour"
                        value={value ? pad(value.hour) : ""}
                    />
                    <input
                        type="hidden"
                        name="matchMinute"
                        value={value ? pad(value.minute) : ""}
                    />
                </>
            )}
            <button
                ref={trigger}
                type="button"
                aria-haspopup="dialog"
                onClick={open}
                className="flex min-h-12 w-full items-center gap-3 rounded-xl border border-line bg-court px-3 py-2.5 text-left text-sm font-semibold hover:border-mute"
            >
                <CalendarDays
                    size={18}
                    className="shrink-0 text-mute"
                    aria-hidden="true"
                />
                {summary}
            </button>
            {optional && (
                <p className="mt-2 text-xs text-mute">
                    Сонгохгүй бол зарын цагийг ашиглана.
                </p>
            )}
            <dialog
                ref={dialog}
                aria-labelledby={titleId}
                onClose={() => setDraft(null)}
                className="date-wheel-dialog fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-3xl border border-line bg-ink text-white shadow-2xl backdrop:bg-black/75"
            >
                <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-6">
                    <h2
                        id={titleId}
                        className="font-display text-base font-bold"
                    >
                        {label}
                    </h2>
                    <button
                        type="button"
                        onClick={() => dialog.current?.close()}
                        aria-label="Хаах"
                        className="grid size-10 shrink-0 place-items-center rounded-xl text-mute hover:bg-white/5 hover:text-white"
                    >
                        <X size={19} aria-hidden="true" />
                    </button>
                </header>
                {draft && (
                    <div className="p-4 sm:p-6">
                        <div
                            className={`relative isolate grid gap-1 ${birth ? "grid-cols-2" : "grid-cols-[1.25fr_repeat(4,minmax(0,1fr))]"}`}
                        >
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-x-0 bottom-[88px] -z-10 h-11 rounded-lg border border-line bg-white/5"
                            />
                            <Wheel
                                label="Он"
                                options={yearOptions}
                                value={draft.year}
                                onChange={(year) => update("year", year)}
                                loop={false}
                            />
                            <Wheel
                                label="Сар"
                                options={range(1, 12)}
                                value={draft.month}
                                onChange={(month) => update("month", month)}
                            />
                            {!birth && (
                                <>
                                    <Wheel
                                        key={lastDay}
                                        label="Өдөр"
                                        options={range(1, lastDay)}
                                        value={Math.min(draft.day, lastDay)}
                                        onChange={(day) => update("day", day)}
                                    />
                                    <Wheel
                                        label="Цаг"
                                        options={range(0, 23)}
                                        value={draft.hour}
                                        onChange={(hour) =>
                                            update("hour", hour)
                                        }
                                    />
                                    <Wheel
                                        label="Минут"
                                        options={range(0, 59)}
                                        value={draft.minute}
                                        onChange={(minute) =>
                                            update("minute", minute)
                                        }
                                    />
                                </>
                            )}
                        </div>
                        {!birth && (
                            <p className="mt-2 text-center text-xs text-mute">
                                Улаанбаатарын цагаар · 24 цагийн формат
                            </p>
                        )}
                        <div className="mt-4 flex gap-2">
                            {optional && value && (
                                <button
                                    type="button"
                                    onClick={() => commit(null)}
                                    className="rounded-xl border border-line px-3 text-sm font-semibold hover:bg-white/5"
                                >
                                    Арилгах
                                </button>
                            )}
                            <button
                                type="button"
                                disabled={!birth && draft.year < currentYear}
                                onClick={() =>
                                    commit({
                                        ...draft,
                                        day: Math.min(draft.day, lastDay),
                                    })
                                }
                                className="min-h-11 flex-1 rounded-xl bg-white px-4 text-sm font-bold text-court enabled:hover:bg-white/80 disabled:opacity-40"
                            >
                                Сонгох
                            </button>
                        </div>
                    </div>
                )}
            </dialog>
        </div>
    );
}
