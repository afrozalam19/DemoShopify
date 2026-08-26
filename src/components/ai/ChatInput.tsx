"use client";

import { FormEvent, useState } from "react";

export function ChatInput({
  onSend,
  disabled,
}: {
  onSend: (text: string) => void;
  disabled?: boolean;
}) {
  const [value, setValue] = useState("");

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setValue("");
  }

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-2 border-t border-navy-border/10 p-3">
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Type your answer here..."
        disabled={disabled}
        aria-label="Message the AI assistant"
        className="flex-1 rounded-xl border border-navy-border/20 bg-white px-3.5 py-2.5 text-sm text-graphite outline-none placeholder:text-graphite-muted/70 focus:border-orange disabled:opacity-60"
      />
      <button
        type="submit"
        disabled={disabled || !value.trim()}
        aria-label="Send message"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange text-white transition-colors hover:bg-orange-dark disabled:cursor-not-allowed disabled:opacity-40"
      >
        <svg viewBox="0 0 20 20" className="h-4 w-4" fill="currentColor">
          <path d="M2.5 17.5 17.5 10 2.5 2.5 2.5 8.3 12.5 10 2.5 11.7Z" />
        </svg>
      </button>
    </form>
  );
}
