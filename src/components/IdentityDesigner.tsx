import { useId, useState } from "react";
import { APP_IDENTITY_ICON_NAMES, getAppIdentityIcon } from "./AppIdentity";
import { Input } from "./Input";
import { NumberInput } from "./NumberInput";
import { Select } from "./Select";
import { Stack, Inline, Grid } from "./Layout";
import { SettingsGroup } from "./SettingsGroup";

export interface IconComposition {
  source: "library" | "initials" | "svg" | "png";
  symbol: string;
  foreground: string;
  background: string;
  background_end: string;
  fill: "solid" | "transparent" | "linear" | "radial";
  angle: number;
  size: number;
  stroke_width: number;
  radius: number;
  padding: number;
  scale: number;
  position_x: number;
  position_y: number;
  upload_id: string | null;
}

export interface IdentityDesignerProps {
  value: IconComposition;
  onChange: (value: IconComposition) => void;
  onUpload: (file: File) => Promise<{ id: string; preview?: string }>;
  disabled?: boolean;
  previewUrl?: string;
}

export function IdentityIconPreview({ value, size = 96, src, maskable = false }: {
  value: IconComposition; size?: number; src?: string; maskable?: boolean;
}) {
  const id = useId().replace(/:/g, "");
  const Icon = getAppIdentityIcon(value.symbol);
  const extent = Math.min(value.size * value.scale, 100 - value.padding * 2, maskable ? 80 / Math.SQRT2 : 100);
  const half = extent / 2;
  let x = Math.max(half, Math.min(100 - half, value.position_x));
  let y = Math.max(half, Math.min(100 - half, value.position_y));
  if (maskable) {
    const offset = Math.max(0, 40 - extent / Math.SQRT2);
    const distance = Math.hypot(x - 50, y - 50);
    if (distance > offset) { x = 50 + (x - 50) * offset / distance; y = 50 + (y - 50) * offset / distance; }
  }
  return <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label="Предпросмотр иконки">
    <defs>{value.fill === "radial" ? <radialGradient id={id}>
      <stop stopColor={value.background} /><stop offset="1" stopColor={value.background_end} />
    </radialGradient> : <linearGradient id={id} gradientTransform={`rotate(${value.angle} .5 .5)`}>
      <stop stopColor={value.background} /><stop offset="1" stopColor={value.background_end} />
    </linearGradient>}</defs>
    <rect width="100" height="100" rx={maskable ? 0 : value.radius}
      fill={value.fill === "transparent" && !maskable ? "none" : value.fill === "linear" || value.fill === "radial" ? `url(#${id})` : value.background} />
    <svg x={x-half} y={y-half} width={extent} height={extent} viewBox="0 0 100 100">
      {value.source === "library" && Icon ? <Icon width="100" height="100" color={value.foreground} strokeWidth={value.stroke_width} /> : null}
      {value.source === "initials" ? <text x="50" y="50" textAnchor="middle" dominantBaseline="central" fill={value.foreground} fontSize={value.symbol.length > 2 ? 35 : 60}>{value.symbol}</text> : null}
      {(value.source === "png" || value.source === "svg") && src ? <image href={src} width="100" height="100" preserveAspectRatio="xMidYMid meet" /> : null}
    </svg>
  </svg>;
}

export function IdentityDesigner({ value, onChange, onUpload, disabled, previewUrl }: IdentityDesignerProps) {
  const fieldId = useId();
  const [preview, setPreview] = useState<{ id: string; url?: string }>();
  const [error, setError] = useState<string>();
  const [uploading, setUploading] = useState(false);
  const change = <K extends keyof IconComposition>(key: K, next: IconComposition[K]) => onChange({ ...value, [key]: next });
  async function upload(file?: File) {
    if (!file) return;
    setError(undefined); setUploading(true);
    try {
      if (file.size > 512 * 1024 || !["image/png", "image/svg+xml"].includes(file.type)) throw new Error("Допустимы SVG и PNG до 512 КБ");
      const result = await onUpload(file);
      setPreview({ id: result.id, url: result.preview });
      onChange({ ...value, source: file.type === "image/png" ? "png" : "svg", upload_id: result.id });
    } catch (failure) { setError(failure instanceof Error ? failure.message : "Не удалось загрузить изображение"); }
    finally { setUploading(false); }
  }
  return <Stack gap="card">
    <SettingsGroup title="Источник иконки">
      <Select label="Источник" value={value.source} disabled={disabled || uploading} variant="inline"
        options={[{ value: "library", label: "Иконка OrbitUI" }, { value: "initials", label: "Буквы" }, { value: "svg", label: "SVG" }, { value: "png", label: "PNG" }]}
        onValueChange={(source) => onChange({ ...value, source: source as IconComposition["source"], symbol: source === "library" ? (APP_IDENTITY_ICON_NAMES[0] ?? "layers") : source === "initials" ? "F" : value.symbol })} />
      {value.source === "library" ? <Select label="Иконка" value={value.symbol} disabled={disabled} variant="inline"
        options={APP_IDENTITY_ICON_NAMES.map((name) => ({ value: name, label: name }))}
        onValueChange={(symbol) => change("symbol", symbol)} /> : null}
      {value.source === "initials" ? <Input id={`${fieldId}-initials`} label="Буквы или инициалы" value={value.symbol} maxLength={4} disabled={disabled} onChange={(e) => change("symbol", e.target.value)} /> : null}
      {value.source === "svg" || value.source === "png" ? <Input label="Заменить изображение" type="file" accept="image/png,image/svg+xml" disabled={disabled || uploading} onChange={(e) => { void upload(e.target.files?.[0]); }} /> : null}
      {error ? <p role="alert">{error}</p> : null}
    </SettingsGroup>
    <SettingsGroup title="Оформление">
      <Select label="Фон" value={value.fill} variant="inline" disabled={disabled}
        options={[{ value: "solid", label: "Однотонный" }, { value: "transparent", label: "Прозрачный" }, { value: "linear", label: "Линейный градиент" }, { value: "radial", label: "Радиальный градиент" }]}
        onValueChange={(fill) => change("fill", fill as IconComposition["fill"])} />
      <Inline gap="sm">{([['foreground','Цвет символа'],['background','Цвет фона'],['background_end','Второй цвет']] as const).map(([key,label]) => <Input key={key} type="color" label={label} value={value[key]} disabled={disabled} onChange={(e) => change(key,e.target.value)} />)}</Inline>
      <Grid mode="uniform">{([
        ['size','Размер символа',10,100,1], ['stroke_width','Толщина линий',0.5,5,0.5],
        ['angle','Направление градиента',0,360,1], ['radius','Скругление',0,50,1],
        ['padding','Внутренние отступы',0,40,1], ['scale','Масштаб',0.1,2,0.1],
        ['position_x','Положение X',0,100,1], ['position_y','Положение Y',0,100,1],
      ] as const).map(([key,label,min,max,step]) => <NumberInput key={key} label={label} value={value[key]} min={min} max={max} step={step} disabled={disabled} onChange={(number) => change(key,number)} />)}</Grid>
    </SettingsGroup>
    <SettingsGroup title="Предпросмотр">
      <Inline gap="md">{[[16,'Favicon'],[32,'Header'],[72,'Авторизация'],[96,'PWA']] .map(([size,label]) => <Stack key={label} gap="sm"><span>{label}</span><IdentityIconPreview value={value} size={Number(size)} src={preview?.id === value.upload_id ? preview.url : previewUrl} /></Stack>)}</Inline>
      <Inline gap="md"><Stack gap="sm" style={{ background: "#ffffff", padding: 12 }}><IdentityIconPreview value={value} src={preview?.id === value.upload_id ? preview.url : previewUrl} /></Stack><Stack gap="sm" style={{ background: "#0f172a", padding: 12 }}><IdentityIconPreview value={value} src={preview?.id === value.upload_id ? preview.url : previewUrl} /></Stack><IdentityIconPreview value={value} src={preview?.id === value.upload_id ? preview.url : previewUrl} maskable /><span>Безопасная область системной маски</span></Inline>
    </SettingsGroup>
  </Stack>;
}
