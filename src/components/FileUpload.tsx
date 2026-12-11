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
    <div className={cn("orb:space-y-2", className)}>
      {label && (
        <label htmlFor={id} className="orb:block orb:text-[13px] orb:leading-[18px] orb:font-medium orb:text-[var(--secondary)]">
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
          "orb:rounded-[16px] orb:border orb:border-dashed orb:p-5 orb:text-center orb:transition-colors orb:cursor-pointer orb:flex orb:flex-col orb:items-center orb:justify-center orb:gap-2",
          dragging
            ? "orb:border-[var(--accent-ink)] orb:bg-[var(--accent-soft)]/45"
            : "orb:border-[var(--border)] orb:bg-[var(--input)]/60 orb:hover:bg-[var(--input)]",
          disabled && "orb:opacity-55 orb:cursor-not-allowed",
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
          className="orb:hidden"
        />
        <div className="orb:w-10 orb:h-10 orb:rounded-[12px] orb:bg-[var(--accent-soft)] orb:text-[var(--accent-ink)] orb:inline-grid orb:place-items-center">
          <Upload className="orb:w-5 orb:h-5" strokeWidth={1.75} aria-hidden="true" />
        </div>
        <p className="orb:text-[13px] orb:font-medium orb:text-[var(--text)]">{hint}</p>
        {accept && <p className="orb:text-[12px] orb:text-[var(--muted)]">Форматы: {accept}</p>}
      </div>

      {error && <p className="orb:text-[12px] orb:text-[var(--danger)]">{error}</p>}

      {files.length > 0 && (
        <ul className="orb:space-y-1.5">
          {files.map((file, idx) => (
            <li
              key={`${file.name}-${idx}`}
              className="orb:flex orb:items-center orb:justify-between orb:gap-2 orb:px-3 orb:py-2 orb:rounded-[12px] orb:bg-[var(--raised)] orb:border orb:border-[var(--border)]"
            >
              <div className="orb:flex orb:items-center orb:gap-2.5 orb:min-w-0">
                <FileText className="orb:w-4 orb:h-4 orb:text-[var(--accent-ink)] orb:shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span className="orb:text-[13px] orb:font-medium orb:text-[var(--text)] orb:truncate">{file.name}</span>
                <span className="orb:text-[12px] orb:text-[var(--muted)] tabular-nums orb:shrink-0">
                  {formatBytes(file.size)}
                </span>
              </div>
              <button
                type="button"
                aria-label={`Удалить ${file.name}`}
                onClick={() => onChange(files.filter((_, i) => i !== idx))}
                className="orb:p-1 orb:rounded-md orb:text-[var(--muted)] orb:hover:text-[var(--danger)] orb:hover:bg-[var(--input)] orb:transition-colors orb:cursor-pointer orb:shrink-0"
              >
                <X className="orb:w-4 orb:h-4" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
