import React, { useState, useRef, useEffect } from "react";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

const formatDisplayDate = (isoDate) => {
  if (!isoDate) return "";
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y || !m || !d) return isoDate;
  return `${String(d).padStart(2, "0")} ${MONTHS[m - 1].slice(0, 3)} ${y}`;
};

const toIsoDate = (year, month, day) =>
  `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

const DatePicker = ({
  label,
  id,
  name,
  value = "",
  onChange,
  placeholder = "Select date",
  required = false,
  minYear = 1990,
  maxYear = new Date().getFullYear(),
  maxDate,
  className = "",
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  const initialDate = value ? new Date(value + "T00:00:00") : new Date(maxYear - 18, 0, 1);
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());

  useEffect(() => {
    if (value) {
      const parsed = new Date(value + "T00:00:00");
      if (!Number.isNaN(parsed.getTime())) {
        setViewYear(parsed.getFullYear());
        setViewMonth(parsed.getMonth());
      }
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

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayOffset = new Date(viewYear, viewMonth, 1).getDay();

  const years = [];
  for (let y = maxYear; y >= minYear; y--) {
    years.push(y);
  }

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      if (viewYear > minYear) {
        setViewMonth(11);
        setViewYear((y) => y - 1);
      }
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      if (viewYear < maxYear) {
        setViewMonth(0);
        setViewYear((y) => y + 1);
      }
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleSelectDay = (day) => {
    const iso = toIsoDate(viewYear, viewMonth, day);
    if (maxDate && iso > maxDate) return;
    onChange?.({ target: { name, value: iso } });
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className="relative">
      {label && (
        <label htmlFor={id || name} className="block mb-1 font-semibold">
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
          className={`w-full flex items-center justify-between gap-2 px-4 py-2 rounded-md border text-left transition cursor-pointer ${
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
            {value ? formatDisplayDate(value) : placeholder}
          </span>
          <Calendar className="w-4 h-4 shrink-0 text-lime-600 dark:text-lime-400" />
        </button>

        {isOpen && (
          <div className="absolute left-0 z-50 mt-1.5 w-72 rounded-xl border border-lime-200 dark:border-gray-700 bg-white dark:bg-[#141414] shadow-xl p-3">
            <div className="flex items-center justify-between gap-1 mb-3">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="p-1.5 rounded-lg hover:bg-lime-50 dark:hover:bg-lime-900/30 text-gray-700 dark:text-gray-200 cursor-pointer"
                aria-label="Previous month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-1.5">
                <select
                  value={viewMonth}
                  onChange={(e) => setViewMonth(Number(e.target.value))}
                  className="px-2 py-1 rounded-md text-xs font-semibold bg-gray-100 dark:bg-[#1f1f1f] text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-lime-500 cursor-pointer"
                >
                  {MONTHS.map((m, idx) => (
                    <option key={m} value={idx}>
                      {m.slice(0, 3)}
                    </option>
                  ))}
                </select>

                <select
                  value={viewYear}
                  onChange={(e) => setViewYear(Number(e.target.value))}
                  className="px-2 py-1 rounded-md text-xs font-semibold bg-gray-100 dark:bg-[#1f1f1f] text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-lime-500 cursor-pointer"
                >
                  {years.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={handleNextMonth}
                className="p-1.5 rounded-lg hover:bg-lime-50 dark:hover:bg-lime-900/30 text-gray-700 dark:text-gray-200 cursor-pointer"
                aria-label="Next month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center mb-1">
              {WEEKDAYS.map((day) => (
                <div
                  key={day}
                  className="text-[11px] font-semibold text-gray-400 dark:text-gray-500 py-1"
                >
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1 text-center">
              {Array.from({ length: firstDayOffset }).map((_, idx) => (
                <div key={`empty-${idx}`} />
              ))}

              {Array.from({ length: daysInMonth }).map((_, idx) => {
                const day = idx + 1;
                const iso = toIsoDate(viewYear, viewMonth, day);
                const isSelected = value === iso;
                const isDisabled = Boolean(maxDate && iso > maxDate);

                return (
                  <button
                    key={day}
                    type="button"
                    disabled={isDisabled}
                    onClick={() => handleSelectDay(day)}
                    className={`py-1.5 rounded-lg text-xs font-medium transition ${
                      isSelected
                        ? "bg-lime-600 dark:bg-lime-400 text-white dark:text-gray-900 font-bold shadow"
                        : isDisabled
                        ? "text-gray-300 dark:text-gray-700 cursor-not-allowed"
                        : "text-gray-800 dark:text-gray-200 hover:bg-lime-50 dark:hover:bg-lime-900/30 hover:text-lime-700 dark:hover:text-lime-300 cursor-pointer"
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DatePicker;
