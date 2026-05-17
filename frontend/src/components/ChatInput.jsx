import { useState } from "react";

const SUGGESTIONS = [
  "Convert to 9:16",
  "Move headline to top",
  "Make badge bigger",
  "Change headline color to red",
  "Center the product",
];

export default function ChatInput({ onSend, loading }) {
  const [value, setValue] = useState("");

  const handleSend = () => {
    const trimmed = value.trim();
    if (!trimmed || loading) return;
    onSend(trimmed);
    setValue("");
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="chat-input-area">
      <div className="suggestions-row">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            className="suggestion-chip"
            onClick={() => !loading && onSend(s)}
            disabled={loading}
          >
            {s}
          </button>
        ))}
      </div>
      <div className="input-row">
        <textarea
          className="chat-textarea"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Describe a layout change…"
          rows={2}
          disabled={loading}
        />
        <button
          className={`send-btn ${loading ? "send-btn--loading" : ""}`}
          onClick={handleSend}
          disabled={loading || !value.trim()}
        >
          {loading ? (
            <span className="spinner" />
          ) : (
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
}
