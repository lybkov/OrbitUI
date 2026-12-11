import { FileText, Upload, X } from "lucide-react";
import { DragEvent, useId, useRef, useState } from "react";
import { cn } from "../lib/cn";

export interface FileUploadProps {
  files: File[];
  onChange: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
  maxSizeBytes?: number;
  label?: string;
  hint?: string;
  disabled?: boolean;
  className?: string;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} Б`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} КБ`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} МБ`;
}

export function FileUpload({
  files,
  onChange,
  accept,
  multiple = false,
  maxSizeBytes,
  label,
  hint = "Перетащите файлы сюда или нажмите для выбора",
  disabled = false,
  className,
}: FileUploadProps) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFiles = (incoming: FileList | null) => {
    if (!incoming || incoming.length === 0) return;
    setError(null);
    const list = Array.from(incoming);
    if (maxSizeBytes !== undefined) {
      const oversized = list.find((f) => f.size > maxSizeBytes);
      if (oversized) {
        setError(`Файл «${oversized.name}» превышает лимит ${formatBytes(maxSizeBytes)}`);
        return;
      }
    }
    onChange(multiple ? [...files, ...list] : list.slice(0, 1));
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    if (!disabled) handleFiles(e.dataTransfer.files);
  };

  return (
    <div className={cn("space-y-2", className)}>
      {label && (
        <label htmlFor={id} className="block text-[13px] leading-[18px] font-medium text-[var(--secondary)]">
          {label}
        </label>
      )}
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        onClick={() => !disabled && inputRef.current?.click()}
        onKeyDown={(e) => {
          if (!disabled && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={cn(
          "rounded-[16px] border border-dashed p-5 text-center transition-colors cursor-pointer flex flex-col items-center justify-center gap-2",
          dragging
            ? "border-[var(--accent-ink)] bg-[var(--accent-soft)]/45"
            : "border-[var(--border)] bg-[var(--input)]/60 hover:bg-[var(--input)]",
          disabled && "opacity-55 cursor-not-allowed",
        )}
      >
        <input
          id={id}
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = "";
          }}
          className="hidden"
        />
        <div className="w-10 h-10 rounded-[12px] bg-[var(--accent-soft)] text-[var(--accent-ink)] inline-grid place-items-center">
          <Upload className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
        </div>
        <p className="text-[13px] font-medium text-[var(--text)]">{hint}</p>
        {accept && <p className="text-[12px] text-[var(--muted)]">Форматы: {accept}</p>}
      </div>

      {error && <p className="text-[12px] text-[var(--danger)]">{error}</p>}

      {files.length > 0 && (
        <ul className="space-y-1.5">
          {files.map((file, idx) => (
            <li
              key={`${file.name}-${idx}`}
              className="flex items-center justify-between gap-2 px-3 py-2 rounded-[12px] bg-[var(--raised)] border border-[var(--border)]"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <FileText className="w-4 h-4 text-[var(--accent-ink)] shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span className="text-[13px] font-medium text-[var(--text)] truncate">{file.name}</span>
                <span className="text-[12px] text-[var(--muted)] tabular-nums shrink-0">
                  {formatBytes(file.size)}
                </span>
              </div>
              <button
                type="button"
                aria-label={`Удалить ${file.name}`}
                onClick={() => onChange(files.filter((_, i) => i !== idx))}
                className="p-1 rounded-md text-[var(--muted)] hover:text-[var(--danger)] hover:bg-[var(--input)] transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
