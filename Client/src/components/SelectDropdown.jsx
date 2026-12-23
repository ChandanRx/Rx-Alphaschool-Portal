import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, Check } from "lucide-react";

const SelectDropdown = ({
  label,
  id,
  name,
  value,
  onChange,
  options = [],
  placeholder = "Select an option",
  required = false,
  disabled = false,
  className = "",
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  const normalizedOptions = options.map((opt) =>
    typeof opt === "object" ? opt : { value: opt, label: opt }
  );

  const selectedOption = normalizedOptions.find((opt) => opt.value === value);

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

  const handleSelect = (optValue) => {
    if (disabled) return;
    onChange?.({ target: { name, value: optValue } });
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
        {/* Hidden input so native form reportValidity() works for required dropdowns */}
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
          disabled={disabled}
          onClick={() => !disabled && setIsOpen((prev) => !prev)}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          className={`w-full flex items-center justify-between gap-2 px-4 py-2 rounded-md border text-left transition ${
            isOpen
              ? "border-lime-500 dark:border-lime-400 ring-2 ring-lime-500 dark:ring-lime-400"
              : "border-gray-300 dark:border-gray-700"
          } bg-gray-50 dark:bg-[#101010] ${
            disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer"
          } ${className}`.trim()}
        >
          <span
            className={
              selectedOption
                ? "text-gray-900 dark:text-gray-100 truncate"
                : "text-gray-400 dark:text-gray-500 truncate"
            }
          >
            {selectedOption ? selectedOption.label : placeholder}
          </span>
          <ChevronDown
            className={`w-4 h-4 shrink-0 text-gray-500 dark:text-gray-400 transition-transform duration-200 ${
              isOpen ? "rotate-180 text-lime-600 dark:text-lime-400" : ""
            }`}
          />
        </button>

        {isOpen && (
          <ul
            role="listbox"
            className="absolute left-0 right-0 z-50 mt-1.5 max-h-60 overflow-y-auto rounded-xl border border-lime-200 dark:border-gray-700 bg-white dark:bg-[#141414] shadow-xl py-1.5"
          >
            {placeholder && (
              <li className="px-4 py-1.5 text-xs font-medium uppercase tracking-wider text-gray-400 dark:text-gray-500 select-none">
                {placeholder}
              </li>
            )}
            {normalizedOptions.map((opt) => {
              const isSelected = opt.value === value;
              return (
                <li
                  key={opt.value}
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => handleSelect(opt.value)}
                  className={`flex items-center justify-between px-4 py-2 text-sm cursor-pointer transition-colors ${
                    isSelected
                      ? "bg-lime-600 dark:bg-lime-400 text-white dark:text-gray-900 font-semibold"
                      : "text-gray-800 dark:text-gray-200 hover:bg-lime-50 dark:hover:bg-lime-900/30 hover:text-lime-700 dark:hover:text-lime-300"
                  }`}
                >
                  <span className="truncate">{opt.label}</span>
                  {isSelected && <Check className="w-4 h-4 shrink-0" />}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
};

export default SelectDropdown;
