"use client";

import { useRef } from "react";

export default function OTPInput({ value, onChange, disabled }) {
  const inputs = useRef([]);

  const handleChange = (index, e) => {
    const digit = e.target.value.replace(/\D/g, "");

    const otp = value.split("");

    otp[index] = digit;

    const newValue = otp.join("");

    onChange(newValue);

    if (digit && index < 5) {
      inputs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace") {
      if (!value[index] && index > 0) {
        inputs.current[index - 1]?.focus();
      }
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();

    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);

    onChange(pasted);

    const lastIndex = Math.min(pasted.length - 1, 5);

    inputs.current[lastIndex]?.focus();
  };

  return (
    <div onPaste={handlePaste} className="flex justify-between gap-2">
      {Array.from({ length: 6 }).map((_, index) => (
        <input
          key={index}
          ref={(el) => (inputs.current[index] = el)}
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={1}
          disabled={disabled}
          value={value[index] || ""}
          onChange={(e) => handleChange(index, e)}
          onKeyDown={(e) => handleKeyDown(index, e)}
          className="
            h-14
            w-14
            rounded-2xl
            border
            border-white/10
            bg-white/[0.05]
            text-center
            text-2xl
            font-bold
            text-white
            outline-none
            transition-all
            duration-300
            focus:border-[#7C3BFF]
            focus:bg-[#7C3BFF]/10
            focus:scale-105
          "
        />
      ))}
    </div>
  );
}
