import { cn } from "../lib/cn";
import { SettingsSectionTitleContext } from "../lib/settingsSection";
import { ReactNode, useState } from "react";
import {
  Activity,
  ArrowLeft,
  Bell,
  Calendar,
  ChevronRight,
  Clock,
  Eye,
  EyeOff,
  Globe,
  Info,
  LayoutGrid,
  Lock,
  MapPin,
  Palette,
  PanelLeft,
  RotateCcw,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Wind,
  type LucideIcon,
} from "lucide-react";
import { SettingsCard, SettingsGroup, SettingRow } from "./SettingsGroup";
import { TimezoneSelect } from "./TimezoneSelect";
import { PageContainer } from "./PageContainer";
import { PageHeading } from "./PageHeading";
import { IconTile, type IconTileTone } from "./IconTile";
import { Input } from "./Input";
import { Button } from "./Button";
import { Alert } from "./Alert";
import { EmptyState } from "./States";
import { PageSkeleton } from "./PageSkeleton";
import { ThemeSelector } from "./ThemeSelector";
import { SegmentedControl } from "./SegmentedControl";
import { Select, type SelectOption } from "./Select";
import { Switch } from "./Switch";
import { Badge } from "./Badge";
import { useTheme, type Density } from "../theme/ThemeProvider";
import type { SearchEntry } from "./GlobalSearch";

export const SETTINGS_GROUPS = [
  { id: "application", title: "Приложение" },
  { id: "integrations", title: "Интеграции" },
  { id: "maintenance", title: "Обслуживание" },
] as const;
export type SettingsGroupId = string;
export interface SettingsCapabilities {
  authenticated?: boolean;
  auth?: boolean;
  notifications?: boolean;
  diagnostics?: boolean;
}
export interface SettingsSectionDefinition {
  id: string;
  title: string;
  description: string;
  group: SettingsGroupId;
  icon: LucideIcon;
  tone: IconTileTone;
  order: number;
  contentWidth?: "full" | "reading";
  heading?: "standard" | "content";
}
const STANDARD = [
  { id: "diagnostics", title: "Диагностика", description: "Проверки компонентов и история состояния", group: "maintenance", icon: Activity, tone: "neutral", order: 90 },
  {
    id: "appearance",
    title: "Оформление",
    description: "Тема, цвет, плотность и эффекты",
    group: "application",
    icon: Palette,
    tone: "accent",
    order: 10,
  },
  {
    id: "general",
    title: "Основные",
    description: "Часовой пояс и общие параметры",
    group: "application",
    icon: Settings,
    tone: "neutral",
    order: 20,
  },
  {
    id: "security",
    title: "Безопасность и сессии",
    description: "Текущая сессия и управление доступом",
    group: "application",
    icon: Lock,
    tone: "warning",
    order: 30,
  },
  {
    id: "auth",
    title: "Авторизация",
    description: "Подключение и диагностика Auth",
    group: "integrations",
    icon: ShieldCheck,
    tone: "success",
    order: 10,
  },
  {
    id: "notifications",
    title: "Уведомления",
    description: "Подключение и проверка уведомлений",
    group: "integrations",
    icon: Bell,
    tone: "warning",
    order: 20,
  },
  {
    id: "system",
    title: "Состояние системы",
    description: "Версии и состояние компонентов",
    group: "maintenance",
    icon: Activity,
    tone: "success",
    order: 100,
  },
  {
    id: "about",
    title: "О приложении",
    description: "Версия, сборка и сведения о системе",
    group: "maintenance",
    icon: Info,
    tone: "neutral",
    order: 110,
  },
] satisfies SettingsSectionDefinition[];
export const STANDARD_SETTINGS_SECTIONS: readonly Readonly<SettingsSectionDefinition>[] =
  Object.freeze(STANDARD.map((s) => Object.freeze(s)));
export interface SettingsParameter {
  id: string;
  sectionId: string;
  title: string;
  description?: string;
  keywords?: string[];
}
export const STANDARD_SETTINGS_PARAMETERS: readonly SettingsParameter[] = [
  {
    id: "theme",
    sectionId: "appearance",
    title: "Тема",
    keywords: ["Светлая", "Тёмная", "Системная"],
  },
  { id: "density", sectionId: "appearance", title: "Плотность интерфейса" },
  { id: "glass", sectionId: "appearance", title: "Эффект матового стекла" },
  { id: "animations", sectionId: "appearance", title: "Плавные переходы" },
  { id: "sidebar-default", sectionId: "appearance", title: "Боковая панель по умолчанию" },
  { id: "collection-view", sectionId: "appearance", title: "Вид списков по умолчанию" },
  { id: "timezone", sectionId: "general", title: "Часовой пояс" },
  { id: "language", sectionId: "general", title: "Язык интерфейса" },
  { id: "date-format", sectionId: "general", title: "Формат даты" },
  { id: "time-format", sectionId: "general", title: "Формат времени" },
  { id: "first-day-of-week", sectionId: "general", title: "Первый день недели" },
  { id: "session", sectionId: "security", title: "Текущая сессия" },
  { id: "issuer", sectionId: "auth", title: "Issuer Auth" },
  {
    id: "notification-token",
    sectionId: "notifications",
    title: "Токен уведомлений",
  },
  { id: "versions", sectionId: "system", title: "Версии компонентов" },
  {
    id: "app-version",
    sectionId: "about",
    title: "Версия приложения",
    keywords: ["version", "about", "версия", "сборка"],
  },
];
export class SettingsRegistry {
  readonly groups: readonly { id: string; title: string }[];
  readonly sections: readonly Readonly<SettingsSectionDefinition>[];
  constructor(
    capabilities: SettingsCapabilities = {},
    additional: SettingsSectionDefinition[] = [],
    groups: { id: string; title: string }[] = [],
  ) {
    const groupIds = new Set(SETTINGS_GROUPS.map((g) => String(g.id)));
    for (const group of groups) {
      if (groupIds.has(group.id)) throw new Error("Duplicate settings group");
      groupIds.add(group.id);
    }
    this.groups = Object.freeze(
      [...SETTINGS_GROUPS.slice(0, 2), ...groups, SETTINGS_GROUPS[2]].map((g) =>
        Object.freeze({ ...g }),
      ),
    );
    const reserved = new Set(STANDARD.map((s) => s.id));
    const ids = new Set<string>();
    for (const section of additional) {
      if (
        !/^[a-z][a-z0-9-]*$/.test(section.id) ||
        reserved.has(section.id) ||
        ids.has(section.id)
      )
        throw new Error(
          "Duplicate or reserved settings section: " + section.id,
        );
      if (!this.groups.some((g) => g.id === section.group))
        throw new Error("Unknown settings group");
      ids.add(section.id);
    }
    this.sections = Object.freeze(
      [
        ...STANDARD.filter(s => s.id !== "diagnostics" || capabilities.diagnostics).filter(
          (s) => s.id !== "security" || capabilities.authenticated,
        )
          .filter((s) => s.id !== "auth" || capabilities.auth)
          .filter(
            (s) => s.id !== "notifications" || capabilities.notifications,
          ),
        ...additional,
      ]
        .sort(
          (a, b) =>
            this.groups.findIndex((g) => g.id === a.group) -
              this.groups.findIndex((g) => g.id === b.group) ||
            a.order - b.order ||
            a.id.localeCompare(b.id),
        )
        .map((s) => Object.freeze({ ...s })),
    );
  }
  get(id: string) {
    return this.sections.find((s) => s.id === id);
  }
  searchEntries(
    href: (id: string) => string,
    onNavigate: (id: string) => void,
    additionalParameters: readonly SettingsParameter[] = [],
  ): SearchEntry[] {
    return [
      ...this.sections.map((s): SearchEntry => ({
        id: "settings:" + s.id,
        title: s.title,
        subtitle: s.description,
        kind: "setting",
        keywords: ["Настройки", s.title, s.description],
        icon: <s.icon />,
        route: href(s.id),
        onSelect: () => onNavigate(s.id),
      })),
      ...[...STANDARD_SETTINGS_PARAMETERS, ...additionalParameters]
        .filter((p) => this.get(p.sectionId))
        .map((p): SearchEntry => {
          const section = this.get(p.sectionId)!;
          return {
            id: "settings-parameter:" + p.sectionId + ":" + p.id,
            title: p.title,
            subtitle: p.description || section.title,
            kind: "setting",
            keywords: [section.title, ...(p.keywords || [])],
            icon: <section.icon />,
            route: href(p.sectionId),
            onSelect: () => onNavigate(p.sectionId),
          };
        }),
    ];
  }
}
export function SettingsSectionLink({
  section,
  href,
  onNavigate,
  variant = "row",
}: {
  section: Readonly<SettingsSectionDefinition>;
  href: string;
  onNavigate?: () => void;
  variant?: "row" | "card";
}) {
  return (
    <a
      href={href}
      onClick={(e) => {
        if (
          onNavigate &&
          e.button === 0 &&
          !e.metaKey &&
          !e.ctrlKey &&
          !e.shiftKey &&
          !e.altKey
        ) {
          e.preventDefault();
          onNavigate();
        }
      }}
      className={cn("orb:flex orb:items-center orb:gap-3 orb:min-h-[64px] orb:px-4 orb:py-3 orb:text-[var(--text)] orb:no-underline orb:hover:bg-[var(--input)] orb:focus-visible:outline-2 orb:focus-visible:outline-[var(--accent-ink)]", variant === "card" && "orb:border orb:border-[var(--border)] orb:rounded-[var(--card-radius)] orb:bg-[var(--raised)]")}
    >
      <IconTile icon={section.icon} tone={section.tone} />
      <span className="orb:flex-1 orb:min-w-0">
        <span className="orb:block orb:text-[14px] orb:font-medium">
          {section.title}
        </span>
        <span className="orb:block orb:text-[12px] orb:text-[var(--muted)] orb:break-words">
          {section.description}
        </span>
      </span>
      <ChevronRight
        className="orb:w-4 orb:h-4 orb:shrink-0 orb:text-[var(--muted)]"
        aria-hidden="true"
      />
    </a>
  );
}
export function SettingsCategory({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="orb:space-y-2">
      <h2 className="orb:px-4 orb:text-[13px] orb:font-medium orb:text-[var(--muted)]">
        {title}
      </h2>
      <div className="orb-card orb:!p-0 orb:overflow-hidden orb:divide-y orb:divide-[var(--divider)]">
        {children}
      </div>
    </section>
  );
}
export function SettingsNavigation({
  registry,
  href,
  onNavigate,
}: {
  registry: SettingsRegistry;
  href: (id: string) => string;
  onNavigate: (id: string) => void;
}) {
  return (
    <PageContainer contentWidth="reading">
      <nav
        aria-label="Разделы настроек"
        className="orb:space-y-[var(--section-gap)]"
      >
        {registry.groups.map((g) => {
          const sections = registry.sections.filter((s) => s.group === g.id);
          return sections.length > 0 ? (
            <SettingsCategory key={g.id} title={g.title}>
              {sections.map((s) => (
                <SettingsSectionLink
                  key={s.id}
                  section={s}
                  href={href(s.id)}
                  onNavigate={() => onNavigate(s.id)}
                />
              ))}
            </SettingsCategory>
          ) : null;
        })}
      </nav>
    </PageContainer>
  );
}
export function SettingsSectionPage({
  section,
  onBack,
  children,
  loading,
  error,
  dirty,
}: {
  section: Readonly<SettingsSectionDefinition>;
  onBack: () => void;
  children: ReactNode;
  loading?: boolean;
  error?: string;
  dirty?: boolean;
}) {
  return (
    <PageContainer contentWidth={section.contentWidth ?? "reading"}>
      {section.heading !== "content" && <header className="orb:flex orb:items-start orb:gap-2 orb:min-w-0">
        <Button
          variant="ghost"
          onClick={onBack}
          aria-label="Назад к настройкам"
          title="Назад к настройкам"
        >
          <ArrowLeft aria-hidden="true" />
        </Button>
        <PageHeading title={section.title} description={section.description} />
      </header>}
      {dirty && (
        <Alert title="Есть несохранённые изменения">
          Сохраните параметры перед выходом из раздела. Черновик сохраняется при
          переходах внутри приложения.
        </Alert>
      )}
      {error && (
        <Alert title="Не удалось выполнить действие" tone="danger">
          {error}
        </Alert>
      )}
      {loading ? (
        <PageSkeleton variant="form" />
      ) : (
        <SettingsSectionTitleContext.Provider value={section.title}>
          {children}
        </SettingsSectionTitleContext.Provider>
      )}
    </PageContainer>
  );
}
export function SettingsPage({
  registry,
  activeId,
  onNavigate,
  href,
  renderSection,
  dirty = false,
  loading = false,
  error,
  sectionLayout,
  showHeading = true,
}: {
  sectionLayout?: (section: Readonly<SettingsSectionDefinition>) => { contentWidth?: "full" | "reading"; heading?: "standard" | "content" };
  registry: SettingsRegistry;
  activeId?: string | null;
  onNavigate: (id: string | null) => void;
  href: (id: string) => string;
  renderSection: (section: Readonly<SettingsSectionDefinition>) => ReactNode;
  dirty?: boolean;
  loading?: boolean;
  error?: string;
  showHeading?: boolean;
}) {
  const section = activeId ? registry.get(activeId) : undefined;
  if (activeId && !section)
    return (
      <PageContainer>
        <Button
          variant="ghost"
          aria-label="Назад к настройкам"
          onClick={() => onNavigate(null)}
        >
          <ArrowLeft aria-hidden="true" />
        </Button>
        <EmptyState
          title="Раздел настроек не найден"
          description="Вернитесь к списку доступных настроек."
        />
      </PageContainer>
    );
  return section ? (
    <SettingsSectionPage
      section={{ ...section, ...sectionLayout?.(section) }}
      onBack={() => onNavigate(null)}
      dirty={dirty}
      loading={loading}
      error={error}
    >
      {renderSection(section)}
    </SettingsSectionPage>
  ) : (
    <PageContainer>
      {showHeading ? <PageHeading title="Настройки" /> : null}
      <SettingsNavigation
        registry={registry}
        href={href}
        onNavigate={onNavigate}
      />
    </PageContainer>
  );
}
export interface AppearancePreferences {
  theme: "light" | "dark" | "system";
  accentColor?: string | null;
  density: Density;
  glassEffects: boolean;
  animations: boolean;
  sidebarCollapsed?: boolean;
  defaultCollectionView?: "grid" | "list";
}
export interface AppearanceSettingsProps {
  onChange?: (value: AppearancePreferences) => void;
  value?: Partial<AppearancePreferences>;
  disabled?: boolean;
  syncNote?: string | false;
  showSidebarDefault?: boolean;
  showCollectionViewDefault?: boolean;
  onReset?: () => void;
}

export function AppearanceSettings({
  onChange,
  value,
  disabled = false,
  syncNote = false,
  showSidebarDefault = false,
  showCollectionViewDefault = false,
  onReset,
}: AppearanceSettingsProps) {
  const t = useTheme();
  const effectiveDensity = value?.density ?? t.density;
  const effectiveGlass = value?.glassEffects ?? t.glassEffects;
  const effectiveAnimations = value?.animations ?? t.animations;
  const effectiveSidebarCollapsed = value?.sidebarCollapsed ?? t.sidebarCollapsed;
  const effectiveCollectionView = value?.defaultCollectionView ?? "grid";
  const changed = (patch: Partial<AppearancePreferences>) =>
    onChange?.({
      theme: value?.theme ?? t.theme,
      density: effectiveDensity,
      glassEffects: effectiveGlass,
      animations: effectiveAnimations,
      ...(value?.sidebarCollapsed !== undefined || showSidebarDefault
        ? { sidebarCollapsed: effectiveSidebarCollapsed }
        : {}),
      ...(value?.defaultCollectionView !== undefined || showCollectionViewDefault
        ? { defaultCollectionView: effectiveCollectionView }
        : {}),
      ...patch,
    });
  return (
    <SettingsCard
      title="Оформление"
      description="Тема, плотность и визуальные эффекты"
      icon={Palette}
      iconTone="accent"
      end={
        onReset && (
          <Button
            variant="ghost"
            disabled={disabled}
            onClick={() => {
              t.setThemeMode("system");
              t.setDensity("normal");
              t.setGlassEffects(true);
              t.setAnimations(true);
              t.setSidebarCollapsed(false);
              onReset();
            }}
          >
            <RotateCcw className="orb:w-4 orb:h-4" aria-hidden="true" />
            <span>Сбросить</span>
          </Button>
        )
      }
    >
      <div className="orb:px-4 orb:md:px-6 orb:py-4">
        <ThemeSelector
          variant="preview"
          disabled={disabled}
          syncNote={syncNote}
          onSelect={(theme) => changed({ theme })}
        />
      </div>
      <SettingRow
        icon={SlidersHorizontal}
        title="Плотность интерфейса"
        subtitle="Размер отступов и элементов управления на этом устройстве"
        control={
          <SegmentedControl
            aria-label="Плотность интерфейса"
            value={effectiveDensity}
            onChange={(v) => {
              if (disabled) return;
              t.setDensity(v as Density);
              changed({ density: v as Density });
            }}
            options={[
              { id: "compact", label: "Компактная", disabled },
              { id: "normal", label: "Обычная", disabled },
              { id: "wide", label: "Широкая", disabled },
            ]}
          />
        }
      />
      <SettingRow
        icon={Sparkles}
        title="Эффект матового стекла"
        subtitle="Полупрозрачность панелей навигации и модальных окон"
        control={
          <Switch
            aria-label="Эффект матового стекла"
            checked={effectiveGlass}
            disabled={disabled}
            onCheckedChange={(v) => {
              t.setGlassEffects(v);
              changed({ glassEffects: v });
            }}
          />
        }
      />
      <SettingRow
        icon={Wind}
        title="Плавные переходы"
        subtitle="Анимации элементов интерфейса"
        control={
          <Switch
            aria-label="Плавные переходы"
            checked={effectiveAnimations}
            disabled={disabled}
            onCheckedChange={(v) => {
              t.setAnimations(v);
              changed({ animations: v });
            }}
          />
        }
      />
      {(showSidebarDefault || value?.sidebarCollapsed !== undefined) && (
        <SettingRow
          icon={PanelLeft}
          title="Боковая панель по умолчанию"
          subtitle="Состояние бокового меню при открытии"
          control={
            <SegmentedControl
              aria-label="Боковая панель по умолчанию"
              value={effectiveSidebarCollapsed ? "collapsed" : "expanded"}
              onChange={(v) => {
                if (disabled) return;
                const collapsed = v === "collapsed";
                t.setSidebarCollapsed(collapsed);
                changed({ sidebarCollapsed: collapsed });
              }}
              options={[
                { id: "expanded", label: "Развёрнута", disabled },
                { id: "collapsed", label: "Свёрнута", disabled },
              ]}
            />
          }
        />
      )}
      {(showCollectionViewDefault || value?.defaultCollectionView !== undefined) && (
        <SettingRow
          icon={LayoutGrid}
          title="Вид списков по умолчанию"
          subtitle="Отображение карточек и таблиц"
          control={
            <SegmentedControl
              aria-label="Вид списков по умолчанию"
              value={effectiveCollectionView}
              onChange={(v) => {
                if (disabled) return;
                changed({ defaultCollectionView: v as "grid" | "list" });
              }}
              options={[
                { id: "grid", label: "Плитка", disabled },
                { id: "list", label: "Список", disabled },
              ]}
            />
          }
        />
      )}
    </SettingsCard>
  );
}

const DEFAULT_LANGUAGE_OPTIONS: readonly SelectOption[] = [
  { value: "ru", label: "Русский" },
  { value: "en", label: "English" },
];

const DEFAULT_DATE_FORMAT_OPTIONS: readonly SelectOption[] = [
  { value: "DD.MM.YYYY", label: "31.12.2026" },
  { value: "YYYY-MM-DD", label: "2026-12-31" },
  { value: "MM/DD/YYYY", label: "12/31/2026" },
];

const DEFAULT_REGION_OPTIONS: readonly SelectOption[] = [
  { value: "RU", label: "Россия (RU)" },
  { value: "US", label: "США (US)" },
  { value: "GB", label: "Великобритания (GB)" },
  { value: "DE", label: "Германия (DE)" },
];

export interface GeneralSettingsProps {
  timezone: string;
  onTimezoneChange: (value: string) => void;
  language?: string;
  onLanguageChange?: (value: string) => void;
  languageOptions?: readonly SelectOption[];
  region?: string;
  onRegionChange?: (value: string) => void;
  regionOptions?: readonly SelectOption[];
  dateFormat?: string;
  onDateFormatChange?: (value: string) => void;
  dateFormatOptions?: readonly SelectOption[];
  timeFormat?: "12h" | "24h";
  onTimeFormatChange?: (value: "12h" | "24h") => void;
  firstDayOfWeek?: "monday" | "sunday";
  onFirstDayOfWeekChange?: (value: "monday" | "sunday") => void;
  fieldErrors?: Readonly<Record<string, string>>;
  previewDate?: Date;
  onReset?: () => void;
  disabled?: boolean;
  children?: ReactNode;
}

function formatRegionalPreview(params: {
  date: Date;
  language: string;
  region: string;
  timezone: string;
  dateFormat: string;
  timeFormat: "12h" | "24h";
  firstDayOfWeek: "monday" | "sunday";
}): { dateText: string; timeText: string; weekStartLabel: string } {
  const locale = `${params.language || "ru"}-${params.region || "RU"}`;
  let resolvedTz = params.timezone || "UTC";
  try {
    new Intl.DateTimeFormat(locale, { timeZone: resolvedTz }).format(params.date);
  } catch {
    resolvedTz = "UTC";
  }

  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: resolvedTz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(params.date);
  const year = parts.find((p) => p.type === "year")?.value ?? "2026";
  const month = parts.find((p) => p.type === "month")?.value ?? "01";
  const day = parts.find((p) => p.type === "day")?.value ?? "01";

  let dateText: string;
  if (params.dateFormat === "YYYY-MM-DD") {
    dateText = `${year}-${month}-${day}`;
  } else if (params.dateFormat === "MM/DD/YYYY") {
    dateText = `${month}/${day}/${year}`;
  } else {
    dateText = `${day}.${month}.${year}`;
  }

  const weekday = new Intl.DateTimeFormat(locale, {
    timeZone: resolvedTz,
    weekday: "short",
  }).format(params.date);

  const timeText = new Intl.DateTimeFormat(locale, {
    timeZone: resolvedTz,
    hour: "2-digit",
    minute: "2-digit",
    hour12: params.timeFormat === "12h",
  }).format(params.date);

  const weekStartLabel =
    params.firstDayOfWeek === "sunday" ? "Неделя с воскресенья" : "Неделя с понедельника";

  return { dateText: `${weekday}, ${dateText}`, timeText, weekStartLabel };
}

export function GeneralSettings({
  timezone,
  onTimezoneChange,
  language,
  onLanguageChange,
  languageOptions = DEFAULT_LANGUAGE_OPTIONS,
  region,
  onRegionChange,
  regionOptions = DEFAULT_REGION_OPTIONS,
  dateFormat,
  onDateFormatChange,
  dateFormatOptions = DEFAULT_DATE_FORMAT_OPTIONS,
  timeFormat,
  onTimeFormatChange,
  firstDayOfWeek,
  onFirstDayOfWeekChange,
  fieldErrors,
  previewDate,
  onReset,
  disabled = false,
  children,
}: GeneralSettingsProps) {
  const effLang = language ?? "ru";
  const effRegion = region ?? "RU";
  const effDateFormat = dateFormat ?? "DD.MM.YYYY";
  const effTimeFormat = timeFormat ?? "24h";
  const effFirstDay = firstDayOfWeek ?? "monday";
  const preview = formatRegionalPreview({
    date: previewDate ?? new Date(),
    language: effLang,
    region: effRegion,
    timezone,
    dateFormat: effDateFormat,
    timeFormat: effTimeFormat,
    firstDayOfWeek: effFirstDay,
  });

  return (
    <div className="orb:space-y-4">
      <SettingsGroup
        title="Язык и регион"
        description="Язык интерфейса и региональные стандарты"
        icon={Globe}
        iconTone="neutral"
        dividers={false}
        end={
          onReset && (
            <Button variant="ghost" disabled={disabled} onClick={onReset}>
              <RotateCcw className="orb:w-4 orb:h-4" aria-hidden="true" />
              <span>Сбросить</span>
            </Button>
          )
        }
      >
        {(language !== undefined || onLanguageChange) && (
          <SettingRow
            icon={Globe}
            title="Язык интерфейса"
            className="orb:py-2.5"
            control={
              <Select
                aria-label="Язык интерфейса"
                variant="compact"
                value={effLang}
                disabled={disabled}
                error={fieldErrors?.language}
                options={languageOptions}
                onValueChange={(v) => onLanguageChange?.(v)}
              />
            }
          />
        )}
        {(region !== undefined || onRegionChange) && (
          <SettingRow
            icon={MapPin}
            title="Регион"
            className="orb:py-2.5"
            control={
              <Select
                aria-label="Регион"
                variant="compact"
                value={effRegion}
                disabled={disabled}
                error={fieldErrors?.region}
                options={regionOptions}
                onValueChange={(v) => onRegionChange?.(v)}
              />
            }
          />
        )}
      </SettingsGroup>

      <SettingsGroup
        title="Дата и время"
        description="Часовой пояс, форматы отображения и календарная неделя"
        icon={Clock}
        iconTone="neutral"
        dividers={false}
      >
        <SettingRow
          icon={Globe}
          title="Часовой пояс"
          className="orb:py-2.5"
          control={
            <TimezoneSelect
              id="settings-timezone"
              aria-label="Часовой пояс"
              value={timezone}
              disabled={disabled}
              error={fieldErrors?.timezone}
              onValueChange={onTimezoneChange}
              className="orb:w-full orb:sm:w-[280px]"
            />
          }
        />
        {(dateFormat !== undefined || onDateFormatChange) && (
          <SettingRow
            icon={Calendar}
            title="Формат даты"
            className="orb:py-2.5"
            control={
              <Select
                aria-label="Формат даты"
                variant="compact"
                value={effDateFormat}
                disabled={disabled}
                error={fieldErrors?.date_format}
                options={dateFormatOptions}
                onValueChange={(v) => onDateFormatChange?.(v)}
              />
            }
          />
        )}
        {(timeFormat !== undefined || onTimeFormatChange) && (
          <SettingRow
            icon={Clock}
            title="Формат времени"
            className="orb:py-2.5"
            control={
              <SegmentedControl
                aria-label="Формат времени"
                value={effTimeFormat}
                onChange={(v) => {
                  if (!disabled) onTimeFormatChange?.(v as "12h" | "24h");
                }}
                options={[
                  { id: "24h", label: "24 часа", disabled },
                  { id: "12h", label: "12 часов", disabled },
                ]}
              />
            }
          />
        )}
        {(firstDayOfWeek !== undefined || onFirstDayOfWeekChange) && (
          <SettingRow
            icon={Calendar}
            title="Первый день недели"
            className="orb:py-2.5"
            control={
              <SegmentedControl
                aria-label="Первый день недели"
                value={effFirstDay}
                onChange={(v) => {
                  if (!disabled) onFirstDayOfWeekChange?.(v as "monday" | "sunday");
                }}
                options={[
                  { id: "monday", label: "Понедельник", disabled },
                  { id: "sunday", label: "Воскресенье", disabled },
                ]}
              />
            }
          />
        )}
        <div
          data-testid="general-datetime-preview"
          className="orb:mx-4 orb:md:mx-6 orb:mb-3.5 orb:mt-1 orb:rounded-[12px] orb:bg-[var(--input)] orb:px-3.5 orb:py-2.5 orb:flex orb:flex-wrap orb:items-center orb:justify-between orb:gap-2"
        >
          <span className="orb:text-[12px] orb:text-[var(--muted)]">
            Предварительный просмотр
          </span>
          <div className="orb:flex orb:flex-wrap orb:items-center orb:gap-x-3 orb:gap-y-1 orb:text-[13px] orb:font-medium orb:text-[var(--text)] tabular-nums">
            <span>{preview.dateText}</span>
            <span>{preview.timeText}</span>
            <span className="orb:text-[12px] orb:font-normal orb:text-[var(--secondary)]">
              {preview.weekStartLabel}
            </span>
          </div>
        </div>
        {children}
      </SettingsGroup>
    </div>
  );
}
export function IntegrationSettingsCard({
  title,
  status,
  children,
  actions,
  error,
}: {
  title: string;
  status?: string;
  children?: ReactNode;
  actions?: ReactNode;
  error?: string;
}) {
  return (
    <SettingsCard title={title} description={status} end={actions}>
      {error && (
        <Alert title="Ошибка интеграции" tone="danger">
          {error}
        </Alert>
      )}
      {children}
    </SettingsCard>
  );
}
export function AuthSettings(
  props: Omit<Parameters<typeof IntegrationSettingsCard>[0], "title">,
) {
  return <IntegrationSettingsCard title="Авторизация" {...props} />;
}
export function NotificationSettings(
  props: Omit<Parameters<typeof IntegrationSettingsCard>[0], "title">,
) {
  return <IntegrationSettingsCard title="Уведомления" {...props} />;
}
export function SessionSettings({
  subject,
  expiresAt,
  onLogout,
  children,
}: {
  subject: string;
  expiresAt?: string;
  onLogout?: () => void;
  children?: ReactNode;
}) {
  return (
    <SettingsCard title="Безопасность и сессии">
      <SettingRow title="Текущая сессия" subtitle={subject} />
      {expiresAt && <SettingRow title="Действует до" subtitle={expiresAt} />}
      <SettingRow
        title="Выход"
        control={
          onLogout && (
            <Button variant="secondary" onClick={onLogout}>
              Выйти из аккаунта
            </Button>
          )
        }
      />
      {children}
    </SettingsCard>
  );
}
export function formatAppVersion(version: string, build?: string): string {
  const normalized = version.startsWith("v") ? version : `v${version}`;
  return build ? `${normalized} (${build})` : normalized;
}

export function AppVersionBadge({
  version,
  build,
  environment,
}: {
  version: string;
  build?: string;
  environment?: string;
}) {
  return (
    <span className="orb:inline-flex orb:items-center orb:gap-1.5">
      <Badge tone="neutral" className="tabular-nums">
        {formatAppVersion(version, build)}
      </Badge>
      {environment && <Badge tone="accent">{environment}</Badge>}
    </span>
  );
}

export interface AboutSettingsProps {
  appName: string;
  version: string;
  build?: string;
  environment?: string;
  commit?: string;
  description?: string;
  extraRows?: readonly { label: string; value: string }[];
  links?: readonly { label: string; href: string }[];
  children?: ReactNode;
}

export function AboutSettings({
  appName,
  version,
  build,
  environment,
  commit,
  description,
  extraRows = [],
  links = [],
  children,
}: AboutSettingsProps) {
  return (
    <SettingsCard
      title="О приложении"
      description={description ?? "Версия, сборка и сведения о системе"}
      icon={Info}
      iconTone="neutral"
      end={<AppVersionBadge version={version} build={build} environment={environment} />}
    >
      <SettingRow title="Приложение" subtitle={appName} />
      <SettingRow title="Версия" subtitle={formatAppVersion(version, build)} />
      {commit && <SettingRow title="Коммит" subtitle={commit} />}
      {environment && <SettingRow title="Окружение" subtitle={environment} />}
      {extraRows.map((row) => (
        <SettingRow key={row.label} title={row.label} subtitle={row.value} />
      ))}
      {links.length > 0 && (
        <SettingRow
          title="Ссылки"
          control={
            <div className="orb:flex orb:flex-wrap orb:items-center orb:gap-2">
              {links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="orb:text-[13px] orb:font-medium orb:text-[var(--accent-ink)] orb:hover:underline"
                >
                  {link.label}
                </a>
              ))}
            </div>
          }
        />
      )}
      {children}
    </SettingsCard>
  );
}

export function SystemStatusSettings({
  versions,
  statuses,
}: {
  versions: { label: string; value: string }[];
  statuses: { label: string; value: string }[];
}) {
  return (
    <SettingsCard title="Состояние системы">
      {[...versions, ...statuses].map((row) => (
        <SettingRow key={row.label} title={row.label} subtitle={row.value} />
      ))}
    </SettingsCard>
  );
}
export function SecretInput({
  label,
  value,
  onChange,
  configured = false,
  disabled = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  configured?: boolean;
  disabled?: boolean;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <Input
      label={label}
      aria-label={label}
      type={visible ? "text" : "password"}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      autoComplete="new-password"
      hint={
        configured
          ? "Секрет сохранён. Оставьте поле пустым, чтобы сохранить его."
          : "Секрет не настроен"
      }
      suffix={
        <Button
          variant="ghost"
          aria-label={visible ? "Скрыть секрет" : "Показать секрет"}
          onClick={() => setVisible(!visible)}
        >
          {visible ? <EyeOff /> : <Eye />}
        </Button>
      }
    />
  );
}
