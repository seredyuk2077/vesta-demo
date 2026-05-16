"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function AnswerInput({
  onSubmit,
  disabled,
  phoneMode = false,
  submitLabel,
}: {
  onSubmit: (answer: string) => void;
  disabled?: boolean;
  phoneMode?: boolean;
  submitLabel?: string;
}) {
  const [value, setValue] = useState("");
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    ref.current?.focus();
  }, []);

  function submit() {
    if (!value.trim() || disabled) return;
    onSubmit(value.trim());
    setValue("");
  }

  function formatPhone(next: string) {
    if (!phoneMode) return next;
    const digits = next.replace(/\D/g, "").slice(0, 10);
    if (digits.length <= 3) return digits;
    if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
  }

  return (
    <div className="mt-10">
      <textarea
        ref={ref}
        value={value}
        rows={phoneMode ? 1 : 4}
        inputMode={phoneMode ? "tel" : "text"}
        aria-label={phoneMode ? "Phone number" : "Your answer"}
        disabled={disabled}
        placeholder={phoneMode ? "(312) 555-0189" : "Use your own words."}
        onFocus={(event) => event.currentTarget.scrollIntoView({ block: "center" })}
        onChange={(event) => setValue(formatPhone(event.target.value))}
        onKeyDown={(event) => {
          if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
            event.preventDefault();
            submit();
          }
        }}
        className="field-sizing-content w-full resize-none border-x-0 border-t-0 border-b border-[var(--line-dark)] bg-transparent px-0 py-3 text-xl leading-8 text-[var(--ink-dark)] outline-none transition focus:border-b-2 focus:border-[var(--bronze-dark)] disabled:opacity-60"
      />
      <div className="mt-4 flex items-center justify-between gap-4">
        <p className="text-xs text-[var(--muted-dark)]">
          {phoneMode
            ? "Confidential intake. Daniel will review this before calling."
            : "Cmd/Ctrl + Enter to continue"}
        </p>
        <Button
          onClick={submit}
          disabled={disabled || !value.trim()}
          className="h-10 rounded-sm bg-[var(--bronze-dark)] px-4 text-[var(--bg-dark)] hover:bg-[#E0B868]"
        >
          {submitLabel ?? "Continue"}
          <ArrowRight className="ml-2 size-4" />
        </Button>
      </div>
    </div>
  );
}
