import { useEffect, useRef, useState, type FormEvent } from "react";
import { MOODS, type Mood, type MoodRecord } from "../types";

interface MoodModalProps {
  existing?: MoodRecord;
  onClose: () => void;
  onSubmit: (mood: Mood, note: string) => void;
}

export function MoodModal({ existing, onClose, onSubmit }: MoodModalProps) {
  const [mood, setMood] = useState<Mood | null>(existing?.mood ?? null);
  const [note, setNote] = useState(existing?.note ?? "");
  const [error, setError] = useState("");
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;

      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          "button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])",
        ),
      ).filter((element) => element.getClientRects().length > 0);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.current)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    document.addEventListener("keydown", handleKey);
    document.body.classList.add("modal-open");
    dialogRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.classList.remove("modal-open");
      previousFocusRef.current?.focus();
    };
  }, [onClose]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!mood) {
      setError("先选一个最接近现在的心情吧");
      return;
    }
    onSubmit(mood, note.trim());
  };

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="mood-modal" ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="mood-title" aria-describedby="mood-description" tabIndex={-1}>
        <button className="icon-button modal-close" type="button" onClick={onClose} aria-label="关闭">×</button>
        <div className="modal-heading">
          <span className="modal-flower" aria-hidden="true">✿</span>
          <div>
            <p className="eyebrow">写给今天</p>
            <h2 id="mood-title">此刻，心里是什么天气？</h2>
            <p id="mood-description">不用解释，也不用把自己整理好。选最接近的一种就可以。</p>
          </div>
        </div>
        <form onSubmit={handleSubmit}>
          <fieldset className="mood-options">
            <legend className="sr-only">选择心情</legend>
            {MOODS.map((item) => (
              <label key={item.id} className={`mood-option mood-option--${item.id} ${mood === item.id ? "is-selected" : ""}`}>
                <input
                  type="radio"
                  name="mood"
                  value={item.id}
                  checked={mood === item.id}
                  onChange={() => {
                    setMood(item.id);
                    setError("");
                  }}
                />
                <span className="mood-option__emoji">{item.emoji}</span>
                <span>{item.label}</span>
                <i aria-hidden="true" />
              </label>
            ))}
          </fieldset>
          <p className="field-error mood-error" role="alert">{error}</p>
          <label className="note-field" htmlFor="mood-note">
            <span>想留给今天的话 <small>不写也没关系</small></span>
            <textarea
              id="mood-note"
              value={note}
              onChange={(event) => setNote(Array.from(event.target.value).slice(0, 100).join(""))}
              placeholder="一件小事、一个念头，或者一句没说出口的话…"
              rows={3}
            />
            <b>{Array.from(note).length}/100</b>
          </label>
          <div className="modal-actions">
            <button type="button" className="text-button" onClick={onClose}>晚一点再来</button>
            <button type="submit" className="primary-button">
              {existing ? "保存这一刻" : "让心芽收好"}<span aria-hidden="true">♡</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
