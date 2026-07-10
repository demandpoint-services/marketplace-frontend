"use client";

import { useRef } from "react";

export default function OTPInput({
  value = "",
  onChange,
  disabled = false,
  length = 6,
}) {
  const inputsRef = useRef([]);

  const digits = Array.from({ length }, (_, index) => value[index] || "");

  const updateDigit = (index, digit) => {
    const next = digits.map((item, itemIndex) =>
      itemIndex === index ? digit : item,
    );

    onChange(next.join(""));

    if (digit && index < length - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleChange = (index, event) => {
    const digit = event.target.value.replace(/\D/g, "").slice(-1);
    updateDigit(index, digit);
  };

  const handleKeyDown = (index, event) => {
    if (event.key === "Backspace" && !digits[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }

    if (event.key === "ArrowLeft" && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }

    if (event.key === "ArrowRight" && index < length - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handlePaste = (event) => {
    event.preventDefault();

    const pastedCode = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, length);

    if (!pastedCode) return;

    onChange(pastedCode);

    const focusIndex = Math.min(pastedCode.length, length - 1);
    inputsRef.current[focusIndex]?.focus();
  };

  return (
    <div
      className="grid w-full grid-cols-6 gap-2 sm:gap-3"
      onPaste={handlePaste}
    >
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(element) => {
            inputsRef.current[index] = element;
          }}
          type="text"
          inputMode="numeric"
          autoComplete={index === 0 ? "one-time-code" : "off"}
          maxLength={1}
          value={digit}
          disabled={disabled}
          onChange={(event) => handleChange(index, event)}
          onKeyDown={(event) => handleKeyDown(index, event)}
          aria-label={`Verification code digit ${index + 1}`}
          className="aspect-square min-w-0 w-full rounded-xl border border-white/10 bg-white/[0.05] text-center text-lg font-semibold text-white outline-none transition focus:border-[#7C3BFF] focus:bg-[#7C3BFF]/10 focus:ring-4 focus:ring-[#7C3BFF]/10 disabled:cursor-not-allowed disabled:opacity-50 sm:rounded-2xl sm:text-xl"
        />
      ))}
    </div>
  );
}
