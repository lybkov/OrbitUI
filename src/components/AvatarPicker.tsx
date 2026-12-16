import { Upload } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "../lib/cn";
import { Alert } from "./Alert";
import { Button } from "./Button";
import { AdaptiveDialog } from "./Modal";
import {
  ORBIT_GEOMETRY_AVATARS,
  ORBIT_GEOMETRY_CATEGORIES,
  OrbitGeometryAvatar,
  type OrbitGeometryAvatarItem,
  type OrbitGeometryCategoryMeta,
} from "./OrbitGeometryAvatars";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./Tabs";

export interface AvatarCrop {
  x: number;
  y: number;
  size: number;
}

export function cropAvatarRectangle(
  width: number,
  height: number,
  zoom: number,
  horizontal: number,
  vertical: number,
): AvatarCrop {
  const size = Math.max(1, Math.floor(Math.min(width, height) / zoom));
  return {
    size,
    x: Math.round((width - size) * horizontal),
    y: Math.round((height - size) * vertical),
  };
}

export interface AvatarCollectionProps {
  value?: string | null;
  onSelect: (id: string) => void;
  categories?: readonly OrbitGeometryCategoryMeta[];
  items?: readonly OrbitGeometryAvatarItem[];
  className?: string;
}

export function AvatarCollection({
  value,
  onSelect,
  categories = ORBIT_GEOMETRY_CATEGORIES,
  items = ORBIT_GEOMETRY_AVATARS,
  className,
}: AvatarCollectionProps) {
  const [category, setCategory] = useState<string>(categories[0]?.id ?? "abstract");

  return (
    <div className={cn("orb:flex orb:flex-col orb:gap-2", className)}>
      <div className="orb:text-sm orb:font-medium orb:text-[var(--text)]">
        Коллекция Orbit Geometry
      </div>
      <Tabs value={category} onValueChange={setCategory}>
        <TabsList className="orb:flex-wrap">
          {categories.map((cat) => (
            <TabsTrigger key={cat.id} value={cat.id}>
              {cat.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {categories.map((cat) => (
          <TabsContent key={cat.id} value={cat.id} className="orb:pt-3">
            <div className="orb:grid orb:grid-cols-4 orb:gap-2.5">
              {items
                .filter((item) => item.category === cat.id)
                .map((item) => {
                  const selected = value === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-label={`Аватар ${item.id}`}
                      aria-pressed={selected}
                      title={item.label}
                      className={cn(
                        "orb:flex orb:flex-col orb:items-center orb:justify-center orb:p-2 orb:rounded-[var(--radius-md)] orb:border orb:transition-colors orb:cursor-pointer",
                        selected
                          ? "orb:border-[var(--accent)] orb:bg-[var(--accent-soft)]"
                          : "orb:border-[var(--border)] orb:bg-[var(--surface)] hover:orb:bg-[var(--input)]",
                      )}
                      onClick={() => onSelect(item.id)}
                    >
                      <OrbitGeometryAvatar id={item.id} size="lg" alt={item.label} />
                    </button>
                  );
                })}
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}

export interface AvatarUploadProps {
  onFileSelect: (file: File) => void;
  onValidationError?: (message: string) => void;
  accept?: string;
  acceptedTypes?: readonly string[];
  maxSizeBytes?: number;
  disabled?: boolean;
  label?: string;
  className?: string;
}

export function AvatarUpload({
  onFileSelect,
  onValidationError,
  accept = "image/jpeg,image/png,image/webp",
  acceptedTypes = ["image/jpeg", "image/png", "image/webp"],
  maxSizeBytes = 10 * 1024 * 1024,
  disabled = false,
  label = "Загрузить изображение",
  className,
}: AvatarUploadProps) {
  const handleFile = (next: File | undefined) => {
    if (!next) return;
    if (!acceptedTypes.includes(next.type)) {
      onValidationError?.("Выберите JPEG, PNG или WebP");
      return;
    }
    if (next.size > maxSizeBytes) {
      onValidationError?.("Размер файла превышает допустимый лимит");
      return;
    }
    onFileSelect(next);
  };

  return (
    <label
      className={cn(
        "orb:flex orb:items-center orb:gap-3 orb:p-3 orb:rounded-[12px] orb:border orb:border-dashed orb:border-[var(--border)] orb:bg-[var(--input)] orb:cursor-pointer hover:orb:border-[var(--accent-ink)] orb:transition-colors",
        disabled && "orb:opacity-55 orb:cursor-not-allowed",
        className,
      )}
    >
      <Upload className="orb:w-4 orb:h-4 orb:text-[var(--muted)] orb:shrink-0" aria-hidden="true" />
      <div className="orb:flex orb:flex-col orb:min-w-0 orb:flex-1">
        <span className="orb:text-sm orb:font-medium orb:text-[var(--text)]">{label}</span>
        <input
          type="file"
          accept={accept}
          disabled={disabled}
          aria-label={label}
          className="orb:text-xs orb:text-[var(--muted)] orb:mt-1"
          onChange={(event) => handleFile(event.target.files?.[0])}
        />
      </div>
    </label>
  );
}

export interface AvatarCropperProps {
  image: HTMLImageElement;
  zoom: number;
  horizontal: number;
  vertical: number;
  onZoomChange: (next: number) => void;
  onHorizontalChange: (next: number) => void;
  onVerticalChange: (next: number) => void;
  className?: string;
}

export function AvatarCropper({
  image,
  zoom,
  horizontal,
  vertical,
  onZoomChange,
  onHorizontalChange,
  onVerticalChange,
  className,
}: AvatarCropperProps) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const context = canvas.current?.getContext("2d");
    if (!context) return;
    const { x, y, size } = cropAvatarRectangle(
      image.naturalWidth,
      image.naturalHeight,
      zoom,
      horizontal,
      vertical,
    );
    context.clearRect(0, 0, 512, 512);
    context.drawImage(image, x, y, size, size, 0, 0, 512, 512);
  }, [image, zoom, horizontal, vertical]);

  return (
    <div className={cn("orb:flex orb:flex-col orb:gap-3", className)}>
      <canvas
        ref={canvas}
        width={512}
        height={512}
        aria-label="Предпросмотр кадрирования"
        className="orb:w-44 orb:h-44 orb:rounded-full orb:border orb:border-[var(--border)] orb:mx-auto"
      />
      <label className="orb:flex orb:flex-col orb:gap-1 orb:text-xs orb:text-[var(--secondary)]">
        Масштаб
        <input
          type="range"
          min={1}
          max={4}
          step={0.1}
          value={zoom}
          onChange={(event) => onZoomChange(Number(event.target.value))}
        />
      </label>
      <label className="orb:flex orb:flex-col orb:gap-1 orb:text-xs orb:text-[var(--secondary)]">
        По горизонтали
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={horizontal}
          onChange={(event) => onHorizontalChange(Number(event.target.value))}
        />
      </label>
      <label className="orb:flex orb:flex-col orb:gap-1 orb:text-xs orb:text-[var(--secondary)]">
        По вертикали
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={vertical}
          onChange={(event) => onVerticalChange(Number(event.target.value))}
        />
      </label>
    </div>
  );
}

export interface AvatarPickerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  busy?: boolean;
  error?: string | null;
  allowUpload?: boolean;
  allowReset?: boolean;
  onSelectCollection?: (id: string) => Promise<void> | void;
  onUpload?: (file: File, crop: AvatarCrop) => Promise<void> | void;
  onReset?: () => Promise<void> | void;
}

export function AvatarPicker({
  open,
  onOpenChange,
  title = "Аватар профиля",
  busy = false,
  error: externalError = null,
  allowUpload = true,
  allowReset = true,
  onSelectCollection,
  onUpload,
  onReset,
}: AvatarPickerProps) {
  const [choice, setChoice] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [horizontal, setHorizontal] = useState(0.5);
  const [vertical, setVertical] = useState(0.5);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (!file) return;
    let active = true;
    const url = URL.createObjectURL(file);
    const candidate = new Image();
    candidate.onload = () => {
      if (active) setImage(candidate);
    };
    candidate.onerror = () => {
      if (active) {
        setLocalError("Изображение повреждено");
        setImage(null);
      }
    };
    candidate.src = url;
    return () => {
      active = false;
      URL.revokeObjectURL(url);
    };
  }, [file]);

  const activeError = localError ?? externalError;

  const handleSave = async () => {
    if (busy) return;
    setLocalError(null);
    if (file && image && onUpload) {
      const crop = cropAvatarRectangle(
        image.naturalWidth,
        image.naturalHeight,
        zoom,
        horizontal,
        vertical,
      );
      await onUpload(file, crop);
    } else if (choice === "default" && onReset) {
      await onReset();
    } else if (choice && onSelectCollection) {
      await onSelectCollection(choice);
    }
  };

  return (
    <AdaptiveDialog
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={busy}>
            Отмена
          </Button>
          <Button
            variant="primary"
            loading={busy}
            disabled={!((file && image) || choice)}
            onClick={() => void handleSave()}
          >
            Сохранить
          </Button>
        </>
      }
    >
      <div className="orb:flex orb:flex-col orb:gap-4">
        {allowUpload && (
          <AvatarUpload
            disabled={busy}
            onValidationError={(msg) => setLocalError(msg)}
            onFileSelect={(next) => {
              setLocalError(null);
              setImage(null);
              setFile(next);
              setChoice(null);
              setZoom(1);
              setHorizontal(0.5);
              setVertical(0.5);
            }}
          />
        )}

        {image && (
          <AvatarCropper
            image={image}
            zoom={zoom}
            horizontal={horizontal}
            vertical={vertical}
            onZoomChange={setZoom}
            onHorizontalChange={setHorizontal}
            onVerticalChange={setVertical}
          />
        )}

        <AvatarCollection
          value={choice}
          onSelect={(id) => {
            setChoice(id);
            setFile(null);
            setImage(null);
            setLocalError(null);
          }}
        />

        {allowReset && (
          <div>
            <Button
              variant="outline"
              onClick={() => {
                setChoice("default");
                setFile(null);
                setImage(null);
                setLocalError(null);
              }}
            >
              Сбросить аватар
            </Button>
          </div>
        )}

        {activeError && <Alert tone="danger">{activeError}</Alert>}
      </div>
    </AdaptiveDialog>
  );
}
