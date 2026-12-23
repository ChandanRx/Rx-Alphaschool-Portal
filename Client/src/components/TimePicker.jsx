import React, { useState, useRef, useEffect } from "react";
import { Clock } from "lucide-react";

const HOURS = ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12"];
const MINUTES = ["00", "15", "30", "45"];
const PERIODS = ["AM", "PM"];

const QUICK_SLOTS = [
  "07:00 AM",
  "08:30 AM",
  "09:30 AM",
  "11:00 AM",
  "03:30 PM",
  "04:30 PM",
  "05:30 PM",
];

const parseTime = (val) => {
  const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec((val || "").trim());
  if (!match) return { hour: "09", minute: "30", period: "AM" };
  return {
    hour: match[1].padStart(2, "0"),
    minute: match[2],
    period: match[3].toUpperCase(),
  };
};

const TimePicker = ({
  label,
  id,
  name,
  value = "",
  onChange,
  placeholder = "Pick Time",
  required = false,
  className = "",
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  const parsed = parseTime(value);
  const [hour, setHour] = useState(parsed.hour);
  const [minute, setMinute] = useState(parsed.minute);
  const [period, setPeriod] = useState(parsed.period);

  useEffect(() => {
    if (value) {
      const next = parseTime(value);
      setHour(next.hour);
      setMinute(next.minute);
      setPeriod(next.period);
    }
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const emitTime = (h, m, p, closeAfter = false) => {
    setHour(h);
    setMinute(m);
    setPeriod(p);
    onChange?.({ target: { name, value: `${h}:${m} ${p}` } });
    if (closeAfter) setIsOpen(false);
  };

  return (
    <div ref={containerRef} className="relative">
      {label && (
        <label htmlFor={id || name} className="block text-xs font-semibold mb-1">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}

      <div className="relative">
        <input
          tabIndex={-1}
          aria-hidden="true"
          required={required}
          value={value || ""}
          onChange={() => {}}
          className="absolute inset-0 w-full h-full opacity-0 pointer-events-none"
        />

        <button
          type="button"
          id={id || name}
          onClick={() => setIsOpen((prev) => !prev)}
          className={`w-full flex items-center justify-between gap-2 px-3.5 py-2 rounded-lg border text-sm text-left transition cursor-pointer ${
            isOpen
              ? "border-lime-500 dark:border-lime-400 ring-2 ring-lime-500 dark:ring-lime-400"
              : "border-gray-300 dark:border-gray-700"
          } bg-gray-50 dark:bg-[#101010] ${className}`.trim()}
        >
          <span
            className={
              value
                ? "text-gray-900 dark:text-gray-100 truncate"
                : "text-gray-400 dark:text-gray-500 truncate"
            }
          >
            {value || placeholder}
          </span>
          <Clock className="w-4 h-4 shrink-0 text-lime-600 dark:text-lime-400" />
        </button>

        {isOpen && (
          <div className="absolute right-0 sm:left-0 z-50 mt-1.5 w-64 rounded-xl border border-lime-200 dark:border-gray-700 bg-white dark:bg-[#141414] shadow-xl p-3 space-y-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-1.5">
                Quick Slots
              </p>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_SLOTS.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => {
                      const p = parseTime(slot);
                      emitTime(p.hour, p.minute, p.period, true);
                    }}
                    className={`px-2 py-1 rounded-md text-[11px] font-semibold transition cursor-pointer ${
                      value === slot
                        ? "bg-lime-600 dark:bg-lime-400 text-white dark:text-gray-900"
                        : "bg-gray-100 dark:bg-[#1f1f1f] text-gray-700 dark:text-gray-200 hover:bg-lime-50 dark:hover:bg-lime-900/30"
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-gray-200 dark:border-gray-800">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-1.5">
                Custom Time
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                <select
                  value={hour}
                  onChange={(e) => emitTime(e.target.value, minute, period)}
                  className="px-2 py-1.5 rounded-md text-xs font-semibold bg-gray-100 dark:bg-[#1f1f1f] text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-lime-500 cursor-pointer"
                >
                  {HOURS.map((h) => (
                    <option key={h} value={h}>
                      {h}
                    </option>
                  ))}
                </select>

                <select
                  value={minute}
                  onChange={(e) => emitTime(hour, e.target.value, period)}
                  className="px-2 py-1.5 rounded-md text-xs font-semibold bg-gray-100 dark:bg-[#1f1f1f] text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-lime-500 cursor-pointer"
                >
                  {MINUTES.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>

                <select
                  value={period}
                  onChange={(e) => emitTime(hour, minute, e.target.value)}
                  className="px-2 py-1.5 rounded-md text-xs font-semibold bg-gray-100 dark:bg-[#1f1f1f] text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-lime-500 cursor-pointer"
                >
                  {PERIODS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  emitTime(hour, minute, period, true);
                }}
                className="px-3 py-1 rounded-full bg-lime-600 dark:bg-lime-400 text-white dark:text-gray-900 text-xs font-semibold cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TimePicker;
