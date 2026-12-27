import {
  Activity,
  ArrowDown,
  ArrowUp,
  Bell,
  Calendar,
  Check,
  Clock,
  Copy,
  ExternalLink,
  History,
  Layers,
  LayoutGrid,
  ListMinus,
  ListPlus,
  Loader,
  MoreHorizontal,
  Palette,
  Pencil,
  Plus,
  RefreshCw,
  Server,
  Settings,
  ShieldCheck,
  Sliders,
  Sparkles,
  Star,
  Trash2,
} from "lucide-react";
import { useMemo, useState } from "react";
import { StandardsDemo } from "./StandardsDemo";
import {
  AccentColorPicker,
  ColorPicker,
  ActionMenu,
  ActiveFilterChip,
  AdaptiveDialog,
  AgendaList,
  Alert,
  AppLoader,
  AppNavItem,
  AppShell,
  AreaChart,
  AuthScreen,
  AuthScreenStatus,
  Avatar,
  Badge,
  BentoActivity,
  BentoCalendar,
  BentoCard,
  BentoCell,
  BentoChart,
  BentoGrid,
  BentoMetric,
  BentoProgress,
  BentoQuickActions,
  BentoStatus,
  BentoTracker,
  BottomSheet,
  Button,
  CalendarEvent,
  CalendarView,
  Card,
  CardHeader,
  ChartFrame,
  ChartSeriesPoint,
  Checkbox,
  Chip,
  ConfirmDialog,
  DataTable,
  DataTableColumn,
  DateOnly,
  DatePicker,
  DateRangePicker,
  DestructiveDialog,
  Divider,
  DonutChart,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  EmptyState,
  EntityCard,
  ErrorPage,
  ErrorPageCode,
  ErrorState,
  FileManager,
  FileUpload,
  FilterPanel,
  FluidLoader,
  FormDialog,
  HistoryCard,
  HistoryColumn,
  HistoryTable,
  IconButton,
  IconTile,
  InlineLoader,
  InlineQuickEntry,
  Input,
  IntegrationCard,
  KanbanBoard,
  KanbanColumn,
  LimitCard,
  LogViewer,
  MetricCard,
  MetricProgressCard,
  Modal,
  MultiSelect,
  NotificationCard,
  NumberInput,
  OfflineNotice,
  OrbitProvider,
  OTPInput,
  PageHeading,
  PageLoader,
  PageSkeleton,
  PageSkeletonVariant,
  PageToolbar,
  Pagination,
  PeriodValue,
  PermissionDenied,
  Popover,
  ProgressBar,
  ProgressCell,
  ResourceCard,
  ScrollArea,
  SearchEntry,
  SearchProvider,
  SegmentedControl,
  Select,
  ServiceStatus,
  SettingRow,
  SettingsCard,
  SettingsGroup,
  SkeletonBlock,
  SortableList,
  Sparkline,
  Spinner,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
  ThemeSelector,
  Timeline,
  TimePicker,
  useTheme,
  useToast,
} from "../src";

const CATALOG_ITEMS = [
  { id: "c-app-shell", title: "AppShell", category: "Оболочка", route: "/" },
  { id: "c-bento", title: "BentoGrid & MetricCard", category: "Bento", route: "/" },
  { id: "c-chart", title: "ChartFrame (ECharts)", category: "Графики", route: "/" },
  { id: "c-buttons", title: "Button & IconButton", category: "Базовые", route: "/components" },
  { id: "c-forms", title: "Input, Select, Switch, Checkbox", category: "Формы", route: "/components" },
  { id: "c-dates", title: "DatePicker & DateRangePicker", category: "Календарь", route: "/components" },
  { id: "c-dialogs", title: "Modal, BottomSheet, ConfirmDialog", category: "Диалоги", route: "/components" },
  { id: "c-history", title: "HistoryCard & HistoryTable", category: "Таблицы", route: "/components" },
  { id: "c-auth", title: "AuthScreen", category: "Авторизация", route: "/auth" },
  { id: "c-loading", title: "FluidLoader & PageLoader", category: "Загрузка", route: "/loading" },
  { id: "c-theme", title: "ThemeSelector & AccentColorPicker", category: "Оформление", route: "/appearance" },
];

const CHART_POINTS: ChartSeriesPoint[] = [
  { isoDate: "2026-12-01", value: 380, label: "1 дек" },
  { isoDate: "2026-12-02", value: 445, label: "2 дек" },
  { isoDate: "2026-12-03", value: 410, label: "3 дек" },
  { isoDate: "2026-12-04", value: 520, label: "4 дек" },
  { isoDate: "2026-12-05", value: 485, label: "5 дек" },
  { isoDate: "2026-12-06", value: 310, label: "6 дек" },
  { isoDate: "2026-12-07", value: 560, label: "7 дек" },
];

interface HistoryRow {
  id: string;
  date: string;
  service: string;
  duration: string;
  status: "ok" | "warn";
}

const HISTORY_ROWS: HistoryRow[] = [
  { id: "1", date: "11 дек, 12:40", service: "API Gateway", duration: "18 мс", status: "ok" },
  { id: "2", date: "11 дек, 11:15", service: "Auth OIDC", duration: "42 мс", status: "ok" },
  { id: "3", date: "11 дек, 09:30", service: "Proxmox Node 1", duration: "194 мс", status: "warn" },
  { id: "4", date: "10 дек, 22:05", service: "Caddy Proxy", duration: "12 мс", status: "ok" },
];

const HISTORY_COLUMNS: HistoryColumn<HistoryRow>[] = [
  { id: "date", label: "Время", render: (r) => <span className="tabular-nums">{r.date}</span> },
  { id: "service", label: "Сервис", render: (r) => <span className="orb:font-medium">{r.service}</span> },
  { id: "duration", label: "Задержка", align: "end", render: (r) => <span className="tabular-nums">{r.duration}</span> },
  {
    id: "status",
    label: "Статус",
    align: "end",
    render: (r) => (
      <Badge tone={r.status === "ok" ? "success" : "warning"}>
        {r.status === "ok" ? "Норма" : "Задержка"}
      </Badge>
    ),
  },
];

const SAMPLE_EVENTS: CalendarEvent[] = [
  {
    id: "ev-1",
    title: "Релиз OrbitUI M1",
    start: "2026-12-11",
    allDay: true,
    pinned: true,
    tone: "accent",
    description: "Финальная сборка и проверка пакета",
  },
  {
    id: "ev-2",
    title: "Обновление Proxmox",
    start: "2026-12-12",
    allDay: true,
    tone: "warning",
  },
  {
    id: "ev-3",
    title: "Синхронизация команды",
    start: "2026-12-15",
    allDay: true,
    tone: "success",
  },
];

function ShowcaseContent({
  activePath,
  onNavigate,
}: {
  activePath: string;
  onNavigate: (path: string) => void;
}) {
  const { pushToast } = useToast();
  const { density, setDensity, glassEffects, setGlassEffects, animations, setAnimations } = useTheme();

  const [inputVal, setInputVal] = useState("OrbitUI Design System");
  const [demoColor, setDemoColor] = useState("#1677FF");
  const [textareaVal, setTextareaVal] = useState(
    "Самостоятельная библиотека компонентов с glassmorphism-материалами.",
  );
  const [checked, setChecked] = useState(true);
  const [switched, setSwitched] = useState(true);
  const [selectVal, setSelectVal] = useState("normal");
  const [areaPreset, setAreaPreset] = useState<"1" | "2" | "3" | "many" | "zero" | "exceeded" | "empty">("3");
  const [scrollDynamicOverflow, setScrollDynamicOverflow] = useState(false);
  const [nestedLevel2Open, setNestedLevel2Open] = useState(false);
  const [nestedLevel3Open, setNestedLevel3Open] = useState(false);
  const [errorPageCode, setErrorPageCode] = useState<ErrorPageCode>(404);
  const [segmentVal, setSegmentVal] = useState("cards");
  const [dateVal, setDateVal] = useState<DateOnly | null>("2026-12-11");
  const [periodVal, setPeriodVal] = useState<PeriodValue>({
    kind: "preset",
    id: "30d",
    range: { from: "2026-11-12", to: "2026-12-11" },
  });
  const [searchFilter, setSearchFilter] = useState("");
  const [selectedCalDate, setSelectedCalDate] = useState<DateOnly>("2026-12-11");
  const [calMonth, setCalMonth] = useState("2026-12");
  const [page, setPage] = useState(1);

  const [numVal, setNumVal] = useState(8);
  const [otpVal, setOtpVal] = useState("4281");
  const [multiVal, setMultiVal] = useState<string[]>(["react", "ts"]);
  const [timeVal, setTimeVal] = useState("14:30");
  const [filesVal, setFilesVal] = useState<File[]>([]);
  const [actionFav, setActionFav] = useState(true);
  const [actionInMenu, setActionInMenu] = useState(false);
  const [actionChecking, setActionChecking] = useState(false);
  const [trackerMinutes, setTrackerMinutes] = useState(390);
  const [tableSelected, setTableSelected] = useState<string[]>(["1"]);
  const [kanbanCols, setKanbanCols] = useState<KanbanColumn[]>([
    {
      id: "todo",
      title: "К выполнению",
      items: [
        { id: "k1", title: "Проверить токены", tag: "UI", assignee: "Andrey" },
        { id: "k2", title: "Добавить тесты", tag: "QA", tagTone: "warning" as const },
      ],
    },
    {
      id: "doing",
      title: "В работе",
      items: [{ id: "k3", title: "Сборка M1.1", tag: "Release", tagTone: "accent" as const }],
    },
    {
      id: "done",
      title: "Готово",
      items: [{ id: "k4", title: "AppShell & Bento", tag: "Done", tagTone: "success" as const }],
    },
  ]);

  const [modalOpen, setModalOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [adaptiveOpen, setAdaptiveOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [destructiveOpen, setDestructiveOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [authStatus, setAuthStatus] = useState<AuthScreenStatus>("idle");
  const [skeletonVariant, setSkeletonVariant] = useState<PageSkeletonVariant>("bento");
  const [btnLoading, setBtnLoading] = useState(false);
  const [simulateEntryError, setSimulateEntryError] = useState(false);
  const [demoState, setDemoState] = useState<"loading" | "success" | "empty" | "error">("loading");
  const [showAppLoader, setShowAppLoader] = useState(false);

  const [sortableItems, setSortableItems] = useState([
    { id: "s1", name: "My.", url: "https://my.lybkov.ru" },
    { id: "s2", name: "Auth", url: "https://auth.lybkov.ru" },
    { id: "s3", name: "OrbitUI", url: "https://ui.lybkov.ru" },
  ]);

  const activeFilters: ActiveFilterChip[] = searchFilter
    ? [{ id: "q", label: `Поиск: ${searchFilter}`, onRemove: () => setSearchFilter("") }]
    : [];

  if (activePath === "/standards") {
    return <StandardsDemo />;
  }

  if (activePath === "/loading") {
    return (
      <div className="orb:space-y-6">
        <PageHeading
          title="Загрузка и скелетоны"
          description="Единый стандарт Fluid Shape: FluidLoader, PageLoader, AppLoader, InlineLoader и PageSkeleton"
        />

        {showAppLoader && (
          <div className="orb:relative">
            <AppLoader appName="OrbitUI" label="Проверка сессии и загрузка профиля..." />
            <div className="orb:fixed orb:bottom-8 orb:inset-x-0 orb:z-[calc(var(--z-dialog)+1)] orb:flex orb:justify-center">
              <Button variant="secondary" onClick={() => setShowAppLoader(false)}>
                Завершить AppLoader
              </Button>
            </div>
          </div>
        )}

        <div className="orb:grid orb:grid-cols-1 orb:lg:grid-cols-2 orb:gap-6">
          <Card className="orb:space-y-4">
            <CardHeader title="FluidLoader — размеры" description="16, 24, 32, 44 (по умолчанию) и 64 px" />
            <div className="orb:flex orb:flex-wrap orb:items-center orb:gap-6 orb:py-2">
              {([16, 24, 32, 44, 64] as const).map((sz) => (
                <div key={sz} className="orb:flex orb:flex-col orb:items-center orb:gap-2">
                  <FluidLoader size={sz} />
                  <span className="orb:text-[12px] orb:text-[var(--muted)] tabular-nums">{sz} px</span>
                </div>
              ))}
            </div>
            <Divider />
            <div className="orb:flex orb:flex-wrap orb:items-center orb:gap-4">
              <span className="orb:text-[13px] orb:text-[var(--secondary)]">InlineLoader:</span>
              <InlineLoader size={16} />
              <InlineLoader size={24} />
              <Button
                variant="primary"
                loading={btnLoading}
                onClick={() => {
                  setBtnLoading(true);
                  setTimeout(() => {
                    setBtnLoading(false);
                    pushToast({ title: "Операция выполнена", tone: "success" });
                  }, 1200);
                }}
              >
                {btnLoading ? "Выполнение..." : "Запустить операцию"}
              </Button>
              <Button
                variant="secondary"
                onClick={() => {
                  setShowAppLoader(true);
                  setTimeout(() => setShowAppLoader(false), 2000);
                }}
              >
                Запустить AppLoader (2с)
              </Button>
            </div>
          </Card>

          <Card className="orb:space-y-4">
            <CardHeader title="PageLoader" description="Центрирование в рабочей области (44 px, отступ 20 px)" />
            <PageLoader label="Загрузка данных рабочего пространства..." className="orb:min-h-[200px] orb:py-4" />
          </Card>
        </div>

        <Card className="orb:space-y-4">
          <CardHeader title="InlineQuickEntry — успешная и ошибочная отправка" />
          <div className="orb:flex orb:items-center orb:gap-3">
            <Switch
              checked={simulateEntryError}
              onCheckedChange={setSimulateEntryError}
              label="Симулировать ошибку отправки"
            />
          </div>
          <InlineQuickEntry
            presets={["Быстрый статус", "Отчёт за день"]}
            onSubmit={async (val, meta) => {
              await new Promise((r) => setTimeout(r, 700));
              if (simulateEntryError) {
                throw new Error(`Ошибка отправки (${meta.operationId.slice(0, 8)})`);
              }
              pushToast({ title: `Отправлено (${meta.source}): ${val}`, tone: "success" });
            }}
          />
        </Card>

        <Card className="orb:space-y-4">
          <CardHeader
            title="Переход между состояниями"
            end={
              <SegmentedControl
                value={demoState}
                onChange={(v) => setDemoState(v as "loading" | "success" | "empty" | "error")}
                options={[
                  { id: "loading", label: "Loading" },
                  { id: "success", label: "Success" },
                  { id: "empty", label: "Empty" },
                  { id: "error", label: "Error" },
                ]}
              />
            }
          />
          {demoState === "loading" && <PageLoader label="Загрузка содержимого..." className="orb:min-h-[160px] orb:py-4" />}
          {demoState === "success" && (
            <Alert tone="success" title="Данные загружены">
              Все показатели успешно обновлены.
            </Alert>
          )}
          {demoState === "empty" && (
            <EmptyState title="Нет записей" description="Список пока пуст." />
          )}
          {demoState === "error" && (
            <ErrorState
              message="Не удалось загрузить данные"
              detail="Сервер вернул ошибку 503."
              onRetry={() => setDemoState("loading")}
            />
          )}
        </Card>

        <Card className="orb:space-y-4">
          <CardHeader
            title="PageSkeleton — варианты"
            end={
              <SegmentedControl
                value={skeletonVariant}
                onChange={(v) => setSkeletonVariant(v as PageSkeletonVariant)}
                options={[
                  { id: "bento", label: "Bento" },
                  { id: "cards", label: "Cards" },
                  { id: "table", label: "Table" },
                  { id: "list", label: "List" },
                  { id: "form", label: "Form" },
                ]}
              />
            }
          />
          <PageSkeleton variant={skeletonVariant} rows={3} />
        </Card>
      </div>
    );
  }

  if (activePath === "/auth") {
    return (
      <div className="orb:space-y-6">
        <PageHeading
          title="AuthScreen"
          description="Готовое окно авторизации с поддержкой состояний загрузки, ошибок, истечения сессии и отсутствия доступа"
        />
        <Card className="orb:p-4 orb:flex orb:flex-wrap orb:items-center orb:gap-2">
          <SegmentedControl
            value={authStatus}
            onChange={(v) => setAuthStatus(v as AuthScreenStatus)}
            options={[
              { id: "idle", label: "Ожидание" },
              { id: "loading", label: "Загрузка" },
              { id: "error", label: "Ошибка" },
              { id: "session_expired", label: "Сессия истекла" },
              { id: "access_denied", label: "Нет доступа" },
              { id: "offline", label: "Офлайн" },
            ]}
          />
        </Card>
        <div className="orb:rounded-[24px] orb:overflow-hidden orb:border orb:border-[var(--border)]">
          <AuthScreen
            appName="OrbitUI"
            subtitle="Вход в рабочее пространство"
            status={authStatus}
            onLogin={() => pushToast({ title: "Нажата кнопка входа", tone: "info" })}
            onRetry={() => setAuthStatus("idle")}
            className="orb:min-h-[460px]"
          />
        </div>
      </div>
    );
  }

  if (activePath === "/appearance") {
    return (
      <div className="orb:space-y-6">
        <PageHeading
          title="Оформление и темы"
          description="Светлая, тёмная и системная темы, акцентные цвета с WCAG-проверкой контраста, плотность и материалы"
        />

        <SettingsGroup
          title="Тема и акцент"
          description="Настройки применяются мгновенно и сохраняются в localStorage"
        >
          <SettingsCard title="Палитра">
            <SettingRow
              title="Тема оформления"
              subtitle="Переключение между светлой, тёмной и системной темой"
            >
              <ThemeSelector />
            </SettingRow>
            <SettingRow
              title="Акцентный цвет"
              subtitle="Автоматический расчёт токенов --accent-ink, --accent-solid и --accent-soft"
            >
              <AccentColorPicker />
            </SettingRow>
          </SettingsCard>
        </SettingsGroup>

        <SettingsGroup title="Материалы и плотность">
          <SettingsCard title="Параметры рендеринга">
            <SettingRow title="Плотность интерфейса" subtitle="Compact, Normal или Wide">
              <SegmentedControl
                value={density}
                onChange={(v) => setDensity(v as "compact" | "normal" | "wide")}
                options={[
                  { id: "compact", label: "Компактно" },
                  { id: "normal", label: "Обычно" },
                  { id: "wide", label: "Свободно" },
                ]}
              />
            </SettingRow>
            <SettingRow
              title="Эффекты стекла (Glassmorphism)"
              subtitle="Backdrop blur и полупрозрачные панели"
            >
              <Switch checked={glassEffects} onCheckedChange={setGlassEffects} />
            </SettingRow>
            <SettingRow
              title="Анимации интерфейса"
              subtitle="Плавные переходы и пульсация индикаторов"
            >
              <Switch checked={animations} onCheckedChange={setAnimations} />
            </SettingRow>
          </SettingsCard>
        </SettingsGroup>
      </div>
    );
  }

  if (activePath === "/components") {
    return (
      <div className="orb:space-y-6">
        <PageHeading
          title="Каталог компонентов"
          description="Все универсальные элементы OrbitUI в едином визуальном стиле"
          actions={
            <Button
              variant="primary"
              onClick={() =>
                pushToast({
                  title: "Уведомление OrbitUI",
                  description: "Toast работает корректно",
                  tone: "success",
                })
              }
            >
              <Bell className="orb:w-4 orb:h-4" />
              <span>Показать Toast</span>
            </Button>
          }
        />

        <Tabs defaultValue="basic">
          <TabsList>
            <TabsTrigger value="basic">Базовые</TabsTrigger>
            <TabsTrigger value="forms">Формы и выбор</TabsTrigger>
            <TabsTrigger value="data">Данные и списки</TabsTrigger>
            <TabsTrigger value="specialized">Специализированные</TabsTrigger>
            <TabsTrigger value="overlays">Диалоги и состояния</TabsTrigger>
          </TabsList>

          <TabsContent value="basic" className="orb:space-y-6">
            <Card className="orb:space-y-4">
              <CardHeader title="Кнопки и действия" description="Варианты primary, secondary, ghost, danger" />
              <div className="orb:flex orb:flex-wrap orb:items-center orb:gap-3">
                <Button variant="primary">Primary</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="danger">Danger</Button>
                <Button variant="primary" disabled>
                  Disabled
                </Button>
                <IconButton aria-label="Добавить">
                  <Plus className="orb:w-4 orb:h-4" />
                </IconButton>
                <IconButton aria-label="Удалить">
                  <Trash2 className="orb:w-4 orb:h-4" />
                </IconButton>
              </div>
            </Card>

            <Card className="orb:space-y-4">
              <CardHeader title="Бейджи, чипы, иконки и статусы" />
              <div className="orb:flex orb:flex-wrap orb:items-center orb:gap-3">
                <Badge tone="neutral">Neutral</Badge>
                <Badge tone="accent">Accent</Badge>
                <Badge tone="success">Success</Badge>
                <Badge tone="warning">Warning</Badge>
                <Badge tone="danger">Danger</Badge>
                <Chip onRemove={() => pushToast({ title: "Чип удалён" })}>Съёмный чип</Chip>
                <Chip>Обычный чип</Chip>
              </div>
              <Divider />
              <div className="orb:flex orb:flex-wrap orb:items-center orb:gap-4">
                <IconTile icon={Server} tone="accent" />
                <IconTile icon={ShieldCheck} tone="success" />
                <IconTile icon={Activity} tone="warning" />
                <IconTile icon={Trash2} tone="danger" />
                <Avatar name="Andrey Lybkov" size="md" />
                <Spinner size="sm" label="Загрузка..." />
                <ServiceStatus state="healthy" serviceName="API" />
                <ServiceStatus state="syncing" serviceName="Sync" pendingCount={2} />
                <ServiceStatus state="degraded" serviceName="Node" />
              </div>
            </Card>

            <div className="orb:grid orb:grid-cols-1 orb:md:grid-cols-2 orb:gap-4">
              <Alert tone="info" title="Информация">
                Стандартное информационное сообщение.
              </Alert>
              <Alert tone="success" title="Готово">
                Операция выполнена успешно.
              </Alert>
              <Alert tone="warning" title="Внимание">
                Проверьте параметры перед сохранением.
              </Alert>
              <Alert tone="danger" title="Ошибка">
                Не удалось подключиться к серверу.
              </Alert>
            </div>
          </TabsContent>

          <TabsContent value="forms" className="orb:space-y-6">
            <Card className="orb:space-y-4">
              <CardHeader title="Поля ввода и переключатели" />
              <div className="orb:grid orb:grid-cols-1 orb:md:grid-cols-2 orb:gap-4">
                <Input
                  label="Название"
                  value={inputVal}
                  onChange={(e) => setInputVal(e.target.value)}
                  placeholder="Введите текст..."
                />
                <Select
                  label="Выбор варианта"
                  value={selectVal}
                  onValueChange={setSelectVal}
                  options={[
                    { value: "compact", label: "Компактный" },
                    { value: "normal", label: "Обычный" },
                    { value: "wide", label: "Расширенный" },
                  ]}
                />
                <div className="orb:space-y-1.5">
                  <span className="orb:text-[13px] orb:font-medium orb:text-[var(--secondary)]">Дата</span>
                  <DatePicker value={dateVal} onChange={setDateVal} />
                </div>
                <div className="orb:space-y-1.5">
                  <span className="orb:text-[13px] orb:font-medium orb:text-[var(--secondary)]">Период</span>
                  <DateRangePicker value={periodVal} onChange={setPeriodVal} timeZone="UTC" />
                </div>
              </div>
              <Textarea
                label="Описание"
                value={textareaVal}
                onChange={(e) => setTextareaVal(e.target.value)}
                rows={3}
              />
              <div className="orb:flex orb:flex-wrap orb:items-center orb:gap-6 orb:pt-2">
                <Checkbox
                  checked={checked}
                  onCheckedChange={(v) => setChecked(Boolean(v))}
                  label="Чекбокс активен"
                />
                <Switch
                  checked={switched}
                  onCheckedChange={setSwitched}
                  label="Переключатель"
                />
                <SegmentedControl
                  value={segmentVal}
                  onChange={setSegmentVal}
                  options={[
                    { id: "cards", label: "Карточки" },
                    { id: "list", label: "Список" },
                  ]}
                />
              </div>
              <Divider />
              <div className="orb:grid orb:grid-cols-1 orb:md:grid-cols-2 orb:gap-4">
                <NumberInput
                  label="Количество воркеров"
                  value={numVal}
                  onChange={setNumVal}
                  min={1}
                  max={32}
                  unit="шт"
                />
                <TimePicker label="Время запуска" value={timeVal} onChange={setTimeVal} />
                <MultiSelect
                  label="Стек технологий"
                  value={multiVal}
                  onChange={setMultiVal}
                  options={[
                    { value: "react", label: "React 19" },
                    { value: "ts", label: "TypeScript" },
                    { value: "tw", label: "Tailwind v4" },
                    { value: "echarts", label: "ECharts" },
                  ]}
                />
                <OTPInput label="Код подтверждения (OTP)" value={otpVal} onChange={setOtpVal} length={6} />
              </div>
              <FileUpload
                label="Загрузка файлов"
                files={filesVal}
                onChange={setFilesVal}
                multiple
                accept=".json,.png,.svg"
              />
            </Card>
          </TabsContent>

          <TabsContent value="data" className="orb:space-y-6">
            <PageToolbar
              rows={[
                {
                  id: "main",
                  start: (
                    <Input
                      value={searchFilter}
                      onChange={(e) => setSearchFilter(e.target.value)}
                      placeholder="Фильтр записей..."
                      className="orb:w-full orb:sm:w-[260px]"
                    />
                  ),
                  actions: [
                    {
                      id: "refresh",
                      label: "Обновить",
                      icon: <RefreshCw className="orb:w-4 orb:h-4" />,
                      variant: "primary",
                      primary: true,
                      onClick: () => pushToast({ title: "Обновлено", tone: "info" }),
                    },
                  ],
                },
              ]}
            />

            <FilterPanel
              activeCount={activeFilters.length}
              chips={activeFilters}
              onReset={() => setSearchFilter("")}
            >
              <p className="orb:text-[13px] orb:text-[var(--secondary)]">Панель фильтров в Popover/BottomSheet</p>
            </FilterPanel>

            <HistoryCard
              title="Журнал проверок"
              summary={[
                { id: "total", label: "Всего", value: String(HISTORY_ROWS.length) },
                { id: "ok", label: "Успешно", value: "3" },
                { id: "avg", label: "Задержка", value: "66 мс" },
              ]}
              pagination={
                <Pagination
                  page={page}
                  pageSize={4}
                  total={12}
                  shownCount={4}
                  onPageChange={setPage}
                />
              }
            >
              <HistoryTable
                rows={HISTORY_ROWS}
                rowId={(r) => r.id}
                columns={HISTORY_COLUMNS}
                state="ready"
              />
            </HistoryCard>

            <div className="orb:grid orb:grid-cols-1 orb:lg:grid-cols-2 orb:gap-6">
              <Card className="orb:space-y-4">
                <CardHeader title="Прогресс и уведомления" />
                <ProgressCell
                  label="Рабочее время"
                  semantics="goal"
                  value={{ kind: "known", value: 420, total: 480 }}
                />
                <ProgressBar percent={88} tone="success" />
                <NotificationCard
                  title="Сервис Proxmox доступен"
                  message="Задержка ответа стабилизировалась на уровне 18 мс."
                  level="success"
                  source="Мониторинг"
                  timestamp="2 минуты назад"
                  unread
                />
              </Card>

              <Card className="orb:space-y-4">
                <CardHeader title="Сортируемый список (DnD)" />
                <SortableList
                  items={sortableItems}
                  onReorder={setSortableItems}
                  renderItem={(item) => (
                    <div className="orb:flex orb:items-center orb:justify-between orb:gap-2">
                      <span className="orb:font-medium orb:text-[14px]">{item.name}</span>
                      <span className="orb:text-[12px] orb:text-[var(--muted)]">{item.url}</span>
                    </div>
                  )}
                />
              </Card>
            </div>

            <div className="orb:grid orb:grid-cols-1 orb:lg:grid-cols-2 orb:gap-6">
              <CalendarView
                events={SAMPLE_EVENTS}
                month={calMonth}
                selectedDate={selectedCalDate}
                timeZone="UTC"
                todayDate="2026-12-11"
                onMonthChange={setCalMonth}
                onSelectDate={setSelectedCalDate}
              />
              <Card>
                <CardHeader title="Ближайшие события" />
                <div className="orb:mt-4">
                  <AgendaList events={SAMPLE_EVENTS} timeZone="UTC" todayDate="2026-12-11" />
                </div>
              </Card>
            </div>

            <Card className="orb:space-y-4">
              <CardHeader title="DataTable (сортировка и выбор)" />
              <DataTable
                rows={HISTORY_ROWS}
                rowId={(r) => r.id}
                selectable
                selectedIds={tableSelected}
                onSelectionChange={setTableSelected}
                columns={HISTORY_COLUMNS.map((c) => ({
                  ...c,
                  sortable: c.id === "service" || c.id === "duration",
                  sortValue:
                    c.id === "service"
                      ? (r: HistoryRow) => r.service
                      : c.id === "duration"
                        ? (r: HistoryRow) => r.duration
                        : undefined,
                })) as DataTableColumn<HistoryRow>[]}
              />
            </Card>

            <div className="orb:grid orb:grid-cols-1 orb:lg:grid-cols-2 orb:gap-6">
              <Card className="orb:space-y-4">
                <CardHeader title="DonutChart и Sparkline" />
                <DonutChart
                  centerValue="128"
                  centerLabel="всего"
                  segments={[
                    { id: "d1", label: "Успешно", value: 96 },
                    { id: "d2", label: "Предупреждения", value: 24 },
                    { id: "d3", label: "Ошибки", value: 8 },
                  ]}
                />
                <Divider />
                <div className="orb:flex orb:items-center orb:justify-between">
                  <span className="orb:text-[13px] orb:text-[var(--secondary)]">Задержка за 7 дней</span>
                  <Sparkline data={[22, 28, 19, 34, 25, 18, 21]} tone="success" />
                </div>
              </Card>

              <Card className="orb:space-y-4">
                <CardHeader title="Timeline" />
                <Timeline
                  items={[
                    { id: "t1", title: "Сборка завершена", description: "dist/styles.css (359 kB)", timestamp: "13:40", tone: "success" },
                    { id: "t2", title: "Запуск тестов Vitest", description: "Все тесты пройдены", timestamp: "13:41", tone: "accent" },
                    { id: "t3", title: "Проверка npm pack", timestamp: "13:42", tone: "neutral" },
                  ]}
                />
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="specialized" className="orb:space-y-6">
            <div className="orb:grid orb:grid-cols-1 orb:md:grid-cols-2 orb:gap-4">
              <EntityCard
                title="Сервис My."
                subtitle="my.lybkov.ru"
                description="Личное рабочее пространство с Bento-дашбордом и трекером."
                avatarName="My App"
                badges={<><Badge tone="success">Active</Badge><Badge tone="accent">v1.0</Badge></>}
                meta={[
                  { id: "m1", label: "Регион", value: "eu-central" },
                  { id: "m2", label: "Аптайм", value: "99.98%" },
                ]}
              />
              <ResourceCard
                name="proxmox-node-01"
                subtitle="LXC 104 · Ubuntu 24.04"
                state="healthy"
                stateLabel="Online"
                metrics={[
                  { id: "cpu", label: "CPU", percent: 34, detail: "2 / 6 vCPU" },
                  { id: "ram", label: "RAM", percent: 68, detail: "5.4 / 8.0 ГБ" },
                ]}
              />
              <LimitCard
                title="Хранилище бэкапов"
                current={82}
                limit={100}
                unit="ГБ"
                description="Ежедневные снапшоты"
                resetLabel="Сброс 1 числа"
              />
              <IntegrationCard
                title="OIDC Авторизация"
                description="Подключение централизованного входа"
                icon={ShieldCheck}
                statusLabel="Подключено"
                statusTone="success"
                collapsible
                defaultOpen={false}
              >
                <p className="orb:text-[13px] orb:text-[var(--secondary)]">Issuer: https://auth.lybkov.ru</p>
              </IntegrationCard>
            </div>

            <div className="orb:grid orb:grid-cols-1 orb:lg:grid-cols-2 orb:gap-6">
              <BentoTracker
                title="Трекер фокуса"
                current={trackerMinutes}
                target={480}
                unit="мин"
                subtitle="Сегодня"
                presets={[
                  { id: "p15", label: "+15м", amount: 15 },
                  { id: "p30", label: "+30м", amount: 30 },
                  { id: "p60", label: "+1ч", amount: 60 },
                ]}
                onAdd={(amt) => setTrackerMinutes((m) => m + amt)}
              />
              <Card className="orb:space-y-3">
                <CardHeader title="InlineQuickEntry" description="Быстрое добавление задач или записей" />
                <InlineQuickEntry
                  presets={["Проверить логи", "Обновить сервис", "Создать бэкап"]}
                  onSubmit={(val) => pushToast({ title: `Добавлено: ${val}`, tone: "success" })}
                />
              </Card>
            </div>

            <KanbanBoard
              columns={kanbanCols}
              onMoveCard={(cardId, fromId, toId) => {
                setKanbanCols((cols) => {
                  const fromCol = cols.find((c) => c.id === fromId);
                  const card = fromCol?.items.find((i) => i.id === cardId);
                  if (!card) return cols;
                  return cols.map((c) => {
                    if (c.id === fromId) return { ...c, items: c.items.filter((i) => i.id !== cardId) };
                    if (c.id === toId) return { ...c, items: [...c.items, card] };
                    return c;
                  });
                });
              }}
            />

            <FileManager
              path={["OrbitUI", "src", "components"]}
              entries={[
                { id: "f1", name: "tokens", kind: "folder", updatedAt: "11 дек" },
                { id: "f2", name: "AppShell.tsx", kind: "file", size: "15.2 КБ", updatedAt: "11 дек" },
                { id: "f3", name: "Bento.tsx", kind: "file", size: "22.8 КБ", updatedAt: "11 дек" },
              ]}
            />

            <LogViewer
              logs={[
                { id: "l1", timestamp: "13:40:01", level: "info", source: "vite", message: "dist/styles.css built in 258ms" },
                { id: "l2", timestamp: "13:40:05", level: "warn", source: "api", message: "Slow response from node-02 (194ms)" },
                { id: "l3", timestamp: "13:40:12", level: "error", source: "auth", message: "Token expired for session #481" },
              ]}
            />
          </TabsContent>

          <TabsContent value="overlays" className="orb:space-y-6">
            <Card className="orb:space-y-4">
              <CardHeader title="Диалоги, меню и всплывающие окна" />
              <div className="orb:flex orb:flex-wrap orb:gap-3">
                <Button variant="secondary" onClick={() => setModalOpen(true)}>
                  Modal
                </Button>
                <Button variant="secondary" onClick={() => setSheetOpen(true)}>
                  BottomSheet
                </Button>
                <Button variant="secondary" onClick={() => setAdaptiveOpen(true)}>
                  AdaptiveDialog
                </Button>
                <Button variant="secondary" onClick={() => setConfirmOpen(true)}>
                  ConfirmDialog
                </Button>
                <Button variant="danger" onClick={() => setDestructiveOpen(true)}>
                  DestructiveDialog
                </Button>
                <Button variant="primary" onClick={() => setFormOpen(true)}>
                  FormDialog
                </Button>

                <Popover trigger={<Button variant="ghost">Popover</Button>}>
                  <div className="orb:p-3 orb:text-[13px] orb:max-w-[240px]">
                    Elevated Glass Popover поверх карточек, графиков и таблиц.
                  </div>
                </Popover>

                <Popover showArrow trigger={<Button variant="secondary">Popover со стрелкой</Button>}>
                  <div className="orb:text-[13px] orb:max-w-[240px] orb:space-y-1">
                    <div className="orb:font-semibold">Контекстная панель</div>
                    <div className="orb:text-[var(--secondary)]">Стрелочка привязана к кнопке-триггеру и поддерживает Liquid Glass.</div>
                  </div>
                </Popover>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost">DropdownMenu</Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuLabel>Действия</DropdownMenuLabel>
                    <DropdownMenuItem onSelect={() => pushToast({ title: "Выбран пункт 1" })}>
                      Редактировать
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      className="orb:text-[var(--danger)]"
                      onSelect={() => pushToast({ title: "Удаление", tone: "danger" })}
                    >
                      Удалить
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </Card>

            <Card className="orb:space-y-4">
              <CardHeader title="Popover Arrow: направления и края экрана" />
              <p className="orb:text-[13px] orb:text-[var(--secondary)]">
                По умолчанию стрелочка отключена (`showArrow=false`). При включении (`showArrow=true`) поддерживаются все 4 стороны, компактные панели, автопереворот и прижатие к границам экрана.
              </p>
              <div className="orb:flex orb:flex-wrap orb:items-center orb:gap-3">
                <Popover showArrow side="top" align="center" trigger={<Button variant="secondary">Сверху (top)</Button>}>
                  <div className="orb:text-[13px] orb:space-y-1">
                    <div className="orb:font-semibold">side="top"</div>
                    <div className="orb:text-[var(--secondary)]">Стрелка направлена вниз к триггеру.</div>
                  </div>
                </Popover>
                <Popover showArrow side="bottom" align="center" trigger={<Button variant="secondary">Снизу (bottom)</Button>}>
                  <div className="orb:text-[13px] orb:space-y-1">
                    <div className="orb:font-semibold">side="bottom"</div>
                    <div className="orb:text-[var(--secondary)]">Стрелка направлена вверх к триггеру.</div>
                  </div>
                </Popover>
                <Popover showArrow side="left" align="center" trigger={<Button variant="secondary">Слева (left)</Button>}>
                  <div className="orb:text-[13px] orb:space-y-1">
                    <div className="orb:font-semibold">side="left"</div>
                    <div className="orb:text-[var(--secondary)]">Стрелка направлена вправо к триггеру.</div>
                  </div>
                </Popover>
                <Popover showArrow side="right" align="center" trigger={<Button variant="secondary">Справа (right)</Button>}>
                  <div className="orb:text-[13px] orb:space-y-1">
                    <div className="orb:font-semibold">side="right"</div>
                    <div className="orb:text-[var(--secondary)]">Стрелка направлена влево к триггеру.</div>
                  </div>
                </Popover>
                <Popover showArrow side="bottom" align="start" className="orb:w-[200px] orb:p-2.5" trigger={<Button variant="ghost">Компактная панель</Button>}>
                  <div className="orb:text-[12px] orb:text-[var(--secondary)]">
                    Компактный Popover (200px) со стрелкой.
                  </div>
                </Popover>
                <ColorPicker value={demoColor} onChange={setDemoColor} aria-label="Цвет акцента" />
              </div>
            </Card>

            <Card className="orb:space-y-4">
              <CardHeader
                title="ActionMenu (Compact Actions)"
              />
              <p className="orb:text-[13px] orb:text-[var(--secondary)]">
                Desktop/Tablet Elevated Glass 280px, Mobile BottomSheet, тема и акцент применяются автоматически.
              </p>
              <div className="orb:flex orb:flex-wrap orb:items-center orb:gap-3">
                <ActionMenu
                  trigger={
                    <Button variant="primary">
                      <MoreHorizontal className="orb:w-4 orb:h-4" />
                      Полная композиция
                    </Button>
                  }
                  header={{
                    icon: Server,
                    title: "Proxmox VE",
                    subtitle: "Контейнер 104",
                  }}
                  quickActions={[
                    {
                      id: "open",
                      label: "Открыть",
                      icon: ExternalLink,
                      href: "https://example.com",
                      target: "_blank",
                      rel: "noopener noreferrer",
                      active: true,
                    },
                    {
                      id: "copy",
                      label: "Адрес",
                      icon: Copy,
                      onSelect: () => pushToast({ title: "Адрес скопирован" }),
                    },
                    {
                      id: "check",
                      label: "Проверить",
                      icon: RefreshCw,
                      loading: actionChecking,
                      onSelect: () => {
                        setActionChecking(true);
                        window.setTimeout(() => setActionChecking(false), 1200);
                      },
                    },
                  ]}
                  actions={[
                    {
                      id: "history",
                      label: "История проверок",
                      icon: History,
                      onSelect: () => pushToast({ title: "Открыта история проверок" }),
                    },
                    {
                      id: "edit",
                      label: "Редактировать сервис",
                      icon: Pencil,
                      onSelect: () => pushToast({ title: "Редактирование сервиса" }),
                    },
                    {
                      id: "disabled-item",
                      label: "Недоступное действие",
                      icon: ShieldCheck,
                      disabled: true,
                    },
                  ]}
                  controls={[
                    {
                      id: "favorite",
                      tooltip: actionFav ? "Убрать из избранного" : "В избранное",
                      icon: Star,
                      active: actionFav,
                      onSelect: () => setActionFav((prev) => !prev),
                    },
                    {
                      id: "in-menu",
                      tooltip: actionInMenu ? "Убрать из меню" : "Добавить в меню",
                      icon: actionInMenu ? ListMinus : ListPlus,
                      active: actionInMenu,
                      onSelect: () => setActionInMenu((prev) => !prev),
                    },
                    {
                      id: "up",
                      tooltip: "Переместить выше",
                      icon: ArrowUp,
                      onSelect: () => pushToast({ title: "Перемещено выше" }),
                    },
                    {
                      id: "down",
                      tooltip: "Переместить ниже",
                      icon: ArrowDown,
                      disabled: true,
                    },
                  ]}
                  dangerActions={[
                    {
                      id: "delete",
                      label: "Удалить сервис",
                      icon: Trash2,
                      confirm: {
                        title: "Удалить сервис?",
                        description: "Сервис «Proxmox VE» будет удалён без возможности восстановления.",
                        confirmLabel: "Удалить",
                        cancelLabel: "Отмена",
                      },
                      onSelect: () => pushToast({ title: "Сервис удалён", tone: "danger" }),
                    },
                  ]}
                />

                <ActionMenu
                  trigger={<Button variant="secondary">Без заголовка</Button>}
                  quickActions={[
                    { id: "open", label: "Открыть", icon: ExternalLink, onSelect: () => {} },
                    { id: "copy", label: "Копировать", icon: Copy, onSelect: () => {} },
                  ]}
                  actions={[
                    { id: "edit", label: "Настроить", icon: Settings, onSelect: () => {} },
                  ]}
                />

                <ActionMenu
                  trigger={<Button variant="secondary">Без быстрых действий</Button>}
                  header={{ icon: Layers, title: "Сервис аналитики", subtitle: "Без быстрого блока" }}
                  actions={[
                    { id: "history", label: "История", icon: History, onSelect: () => {} },
                    { id: "edit", label: "Редактировать", icon: Pencil, onSelect: () => {} },
                  ]}
                  dangerActions={[
                    { id: "delete", label: "Удалить", icon: Trash2, onSelect: () => {} },
                  ]}
                />

                <ActionMenu
                  trigger={<Button variant="outline">Состояния и загрузка</Button>}
                  header={{ icon: RefreshCw, title: "Синхронизация" }}
                  quickActions={[
                    { id: "sync", label: "Синхронизация", icon: RefreshCw, loading: true },
                    { id: "active", label: "Активно", icon: Check, active: true, onSelect: () => {} },
                    { id: "disabled", label: "Отключено", icon: Copy, disabled: true },
                  ]}
                  controls={[
                    { id: "c-load", tooltip: "Загрузка", icon: RefreshCw, loading: true },
                    { id: "c-act", tooltip: "Активно", icon: Star, active: true, onSelect: () => {} },
                    { id: "c-dis", tooltip: "Отключено", icon: ArrowDown, disabled: true },
                  ]}
                />
              </div>
            </Card>

            <div className="orb:grid orb:grid-cols-1 orb:md:grid-cols-2 orb:gap-4">
              <EmptyState
                icon={Layers}
                title="Нет элементов"
                description="Добавьте первую запись для начала работы."
              />
              <ErrorState
                message="Ошибка загрузки"
                detail="Сервер не ответил вовремя."
                onRetry={() => {}}
              />
              <OfflineNotice />
              <PermissionDenied />
            </div>

            <Card className="orb:space-y-3">
              <CardHeader title="SkeletonBlock" />
              <SkeletonBlock className="orb:h-5 orb:w-1/3" />
              <SkeletonBlock className="orb:h-12 orb:w-full" />
            </Card>

            <Card className="orb:space-y-4">
              <div className="orb:flex orb:flex-wrap orb:items-start orb:justify-between orb:gap-3">
                <CardHeader
                  title="ScrollArea"
                  description="Унифицированный минималистичный скроллбар OrbitUI (5px внутри компонентов, стабильный gutter)"
                />
                <Button
                  variant="secondary"
                  data-testid="toggle-scroll-overflow"
                  onClick={() => setScrollDynamicOverflow((v) => !v)}
                >
                  {scrollDynamicOverflow ? "Скрыть переполнение" : "Добавить переполнение"}
                </Button>
              </div>
              <div className="orb:grid orb:grid-cols-1 orb:md:grid-cols-2 orb:gap-4">
                <div className="orb:space-y-2">
                  <div className="orb:text-[13px] orb:font-medium orb:text-[var(--secondary)]">Вертикальная прокрутка</div>
                  <ScrollArea
                    maxHeight={140}
                    className="orb:rounded-[var(--radius-md)] orb:border orb:border-[var(--border)] orb:p-3 orb:space-y-2"
                    data-testid="showcase-scroll-vertical"
                  >
                    {Array.from({ length: scrollDynamicOverflow ? 14 : 2 }, (_, idx) => (
                      <div
                        key={idx}
                        data-testid={idx === 0 ? "scroll-inner-item" : undefined}
                        className="orb:px-2.5 orb:py-1.5 orb:rounded-[var(--radius-sm)] orb:bg-[var(--surface-2)] orb:text-[13px]"
                      >
                        Элемент списка #{idx + 1}
                      </div>
                    ))}
                  </ScrollArea>
                </div>
                <div className="orb:space-y-2">
                  <div className="orb:text-[13px] orb:font-medium orb:text-[var(--secondary)]">Горизонтальная и вложенная</div>
                  <ScrollArea
                    orientation="horizontal"
                    className="orb:rounded-[var(--radius-md)] orb:border orb:border-[var(--border)] orb:p-3"
                    data-testid="showcase-scroll-horizontal"
                  >
                    <div className="orb:flex orb:gap-2 orb:w-[640px]">
                      {Array.from({ length: 8 }, (_, idx) => (
                        <div
                          key={idx}
                          className="orb:shrink-0 orb:w-[72px] orb:px-2 orb:py-3 orb:rounded-[var(--radius-sm)] orb:bg-[var(--surface-2)] orb:text-center orb:text-[12px]"
                        >
                          Col {idx + 1}
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </div>
              </div>
            </Card>

            <Card className="orb:space-y-4">
              <CardHeader
                title="ErrorPage"
                description="Полноэкранная страница ошибок OrbitUI (400–504, offline, unknown)"
              />
              <div className="orb:flex orb:flex-wrap orb:gap-2">
                {([400, 401, 403, 404, 429, 500, 502, 503, 504, "offline", "unknown"] as const).map((code) => (
                  <Button
                    key={String(code)}
                    variant={errorPageCode === code ? "primary" : "secondary"}
                    onClick={() => setErrorPageCode(code)}
                  >
                    {String(code)}
                  </Button>
                ))}
              </div>
              <div className="orb:rounded-[var(--radius-lg)] orb:overflow-hidden orb:border orb:border-[var(--border)]">
                <ErrorPage
                  code={errorPageCode}
                  appName="OrbitUI"
                  technicalCode={errorPageCode === 429 ? "rate_limited" : undefined}
                  retryAfter={errorPageCode === 429 ? 30 : undefined}
                  primaryAction={{ onClick: () => pushToast({ title: `Действие для ${errorPageCode}` }) }}
                  className="orb:!min-h-[360px]"
                />
              </div>
            </Card>

            <Card className="orb:space-y-4">
              <CardHeader
                title="Area Glass и Metric Progress"
                description="Интерактивные примеры AreaChart (1, 2, 3, много точек, 0, превышение, пусто) и MetricCard variant='metric-progress'"
              />
              <div className="orb:flex orb:flex-wrap orb:gap-2">
                {(["1", "2", "3", "many", "zero", "exceeded", "empty"] as const).map((preset) => (
                  <Button
                    key={preset}
                    variant={areaPreset === preset ? "primary" : "secondary"}
                    onClick={() => setAreaPreset(preset)}
                  >
                    {preset}
                  </Button>
                ))}
              </div>
              <AreaChart
                title="Area Glass"
                unit="мин"
                targetLine={{ value: 240, label: "Лимит 240 мин" }}
                series={
                  areaPreset === "empty"
                    ? []
                    : areaPreset === "1"
                      ? [{ label: "10 дек.", value: 180 }]
                      : areaPreset === "2"
                        ? [
                            { label: "09 дек.", value: 120 },
                            { label: "10 дек.", value: 210 },
                          ]
                        : areaPreset === "zero"
                          ? [
                              { label: "08 дек.", value: 0, isZero: true },
                              { label: "09 дек.", value: 90 },
                              { label: "10 дек.", value: 0, isZero: true },
                            ]
                          : areaPreset === "exceeded"
                            ? [
                                { label: "08 дек.", value: 190 },
                                { label: "09 дек.", value: 310, isExceeded: true },
                                { label: "10 дек.", value: 280, isExceeded: true },
                              ]
                            : areaPreset === "many"
                              ? Array.from({ length: 18 }, (_, i) => ({
                                  label: `${i + 1} дек.`,
                                  value: 80 + ((i * 37) % 190),
                                  isExceeded: 80 + ((i * 37) % 190) > 240,
                                }))
                              : [
                                  { label: "08 дек.", value: 140 },
                                  { label: "09 дек.", value: 210 },
                                  { label: "10 дек.", value: 175 },
                                ]
                }
              />
              <BentoGrid>
                <MetricProgressCard
                  span={4}
                  title="Action"
                  icon={Bell}
                  value={0}
                  subtitle="Непрочитанные"
                  action={{ label: "Открыть уведомления", onClick: () => pushToast({ title: "Открыть уведомления" }) }}
                />
                <MetricProgressCard
                  span={4}
                  title="Progress"
                  icon={Server}
                  value="4 / 15"
                  subtitle="Доступно"
                  progress={26.67}
                  progressLabel="Доступность"
                  progressValue="27%"
                />
                <MetricProgressCard
                  span={4}
                  title="Без нижней зоны"
                  icon={Layers}
                  value="128 450"
                  subtitle="Всего событий"
                />
              </BentoGrid>
            </Card>

            <Modal
              open={modalOpen}
              onOpenChange={setModalOpen}
              title="Модальное окно"
              description="Базовый Modal на Radix Dialog"
              footer={
                <>
                  <Popover trigger={<Button variant="ghost">Footer Popover</Button>}>
                    <div className="orb:text-[13px] orb:p-1">Popover из footer Modal</div>
                  </Popover>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="secondary">Footer Menu</Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem onSelect={() => pushToast({ title: "Пункт из footer" })}>
                        Действие в footer
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                  <Button variant="primary" onClick={() => setNestedLevel2Open(true)}>
                    Открыть уровень 2
                  </Button>
                </>
              }
            >
              <div className="orb:space-y-3">
                <p className="orb:text-[14px] orb:text-[var(--secondary)]">Содержимое модального окна OrbitUI.</p>
                <Select
                  label="Вложенный Select"
                  value={selectVal}
                  onValueChange={setSelectVal}
                >
                  <option value="normal">Обычный режим</option>
                  <option value="strict">Строгий режим</option>
                  <option value="custom">Пользовательский</option>
                </Select>
                <div className="orb:flex orb:flex-wrap orb:gap-2">
                  <Popover
                    trigger={<Button variant="secondary">Вложенный Popover</Button>}
                  >
                    <div className="orb:text-[13px] orb:p-1">Контент Popover внутри Modal</div>
                  </Popover>
                  <Button variant="secondary" onClick={() => setConfirmOpen(true)}>
                    Вложенный ConfirmDialog
                  </Button>
                </div>
              </div>
              <Card className="orb:space-y-4">
              <CardHeader
                title="Area Glass и Metric Progress"
                description="Интерактивные примеры AreaChart (1, 2, 3, много точек, 0, превышение, пусто) и MetricCard variant='metric-progress'"
              />
              <div className="orb:flex orb:flex-wrap orb:gap-2">
                {(["1", "2", "3", "many", "zero", "exceeded", "empty"] as const).map((preset) => (
                  <Button
                    key={preset}
                    variant={areaPreset === preset ? "primary" : "secondary"}
                    onClick={() => setAreaPreset(preset)}
                  >
                    {preset}
                  </Button>
                ))}
              </div>
              <AreaChart
                title="Area Glass"
                unit="мин"
                targetLine={{ value: 240, label: "Лимит 240 мин" }}
                series={
                  areaPreset === "empty"
                    ? []
                    : areaPreset === "1"
                      ? [{ label: "10 дек.", value: 180 }]
                      : areaPreset === "2"
                        ? [
                            { label: "09 дек.", value: 120 },
                            { label: "10 дек.", value: 210 },
                          ]
                        : areaPreset === "zero"
                          ? [
                              { label: "08 дек.", value: 0, isZero: true },
                              { label: "09 дек.", value: 90 },
                              { label: "10 дек.", value: 0, isZero: true },
                            ]
                          : areaPreset === "exceeded"
                            ? [
                                { label: "08 дек.", value: 190 },
                                { label: "09 дек.", value: 310, isExceeded: true },
                                { label: "10 дек.", value: 280, isExceeded: true },
                              ]
                            : areaPreset === "many"
                              ? Array.from({ length: 18 }, (_, i) => ({
                                  label: `${i + 1} дек.`,
                                  value: 80 + ((i * 37) % 190),
                                  isExceeded: 80 + ((i * 37) % 190) > 240,
                                }))
                              : [
                                  { label: "08 дек.", value: 140 },
                                  { label: "09 дек.", value: 210 },
                                  { label: "10 дек.", value: 175 },
                                ]
                }
              />
              <BentoGrid>
                <MetricProgressCard
                  span={4}
                  title="Action"
                  icon={Bell}
                  value={0}
                  subtitle="Непрочитанные"
                  action={{ label: "Открыть уведомления", onClick: () => pushToast({ title: "Открыть уведомления" }) }}
                />
                <MetricProgressCard
                  span={4}
                  title="Progress"
                  icon={Server}
                  value="4 / 15"
                  subtitle="Доступно"
                  progress={26.67}
                  progressLabel="Доступность"
                  progressValue="27%"
                />
                <MetricProgressCard
                  span={4}
                  title="Без нижней зоны"
                  icon={Layers}
                  value="128 450"
                  subtitle="Всего событий"
                />
              </BentoGrid>
            </Card>

            <Modal
                open={nestedLevel2Open}
                onOpenChange={setNestedLevel2Open}
                title="Модальное окно уровень 2"
                footer={
                  <Button variant="primary" onClick={() => setNestedLevel3Open(true)}>
                    Открыть уровень 3
                  </Button>
                }
              >
                <div className="orb:space-y-3">
                  <Select label="Select уровня 2" value={selectVal} onValueChange={setSelectVal}>
                    <option value="normal">Обычный</option>
                    <option value="strict">Строгий</option>
                  </Select>
                </div>
                <Card className="orb:space-y-4">
              <CardHeader
                title="Area Glass и Metric Progress"
                description="Интерактивные примеры AreaChart (1, 2, 3, много точек, 0, превышение, пусто) и MetricCard variant='metric-progress'"
              />
              <div className="orb:flex orb:flex-wrap orb:gap-2">
                {(["1", "2", "3", "many", "zero", "exceeded", "empty"] as const).map((preset) => (
                  <Button
                    key={preset}
                    variant={areaPreset === preset ? "primary" : "secondary"}
                    onClick={() => setAreaPreset(preset)}
                  >
                    {preset}
                  </Button>
                ))}
              </div>
              <AreaChart
                title="Area Glass"
                unit="мин"
                targetLine={{ value: 240, label: "Лимит 240 мин" }}
                series={
                  areaPreset === "empty"
                    ? []
                    : areaPreset === "1"
                      ? [{ label: "10 дек.", value: 180 }]
                      : areaPreset === "2"
                        ? [
                            { label: "09 дек.", value: 120 },
                            { label: "10 дек.", value: 210 },
                          ]
                        : areaPreset === "zero"
                          ? [
                              { label: "08 дек.", value: 0, isZero: true },
                              { label: "09 дек.", value: 90 },
                              { label: "10 дек.", value: 0, isZero: true },
                            ]
                          : areaPreset === "exceeded"
                            ? [
                                { label: "08 дек.", value: 190 },
                                { label: "09 дек.", value: 310, isExceeded: true },
                                { label: "10 дек.", value: 280, isExceeded: true },
                              ]
                            : areaPreset === "many"
                              ? Array.from({ length: 18 }, (_, i) => ({
                                  label: `${i + 1} дек.`,
                                  value: 80 + ((i * 37) % 190),
                                  isExceeded: 80 + ((i * 37) % 190) > 240,
                                }))
                              : [
                                  { label: "08 дек.", value: 140 },
                                  { label: "09 дек.", value: 210 },
                                  { label: "10 дек.", value: 175 },
                                ]
                }
              />
              <BentoGrid>
                <MetricProgressCard
                  span={4}
                  title="Action"
                  icon={Bell}
                  value={0}
                  subtitle="Непрочитанные"
                  action={{ label: "Открыть уведомления", onClick: () => pushToast({ title: "Открыть уведомления" }) }}
                />
                <MetricProgressCard
                  span={4}
                  title="Progress"
                  icon={Server}
                  value="4 / 15"
                  subtitle="Доступно"
                  progress={26.67}
                  progressLabel="Доступность"
                  progressValue="27%"
                />
                <MetricProgressCard
                  span={4}
                  title="Без нижней зоны"
                  icon={Layers}
                  value="128 450"
                  subtitle="Всего событий"
                />
              </BentoGrid>
            </Card>

            <Modal
                  open={nestedLevel3Open}
                  onOpenChange={setNestedLevel3Open}
                  title="Модальное окно уровень 3"
                >
                  <p className="orb:text-[14px] orb:text-[var(--secondary)]">Третий уровень вложенности Modal.</p>
                </Modal>
              </Modal>
            </Modal>

            <BottomSheet open={sheetOpen} onOpenChange={setSheetOpen} title="BottomSheet">
              <p className="orb:text-[14px] orb:text-[var(--secondary)]">
                Нижняя шторка для мобильных и быстрых действий.
              </p>
            </BottomSheet>

            <AdaptiveDialog open={adaptiveOpen} onOpenChange={setAdaptiveOpen} title="AdaptiveDialog">
              <p className="orb:text-[14px] orb:text-[var(--secondary)]">
                На десктопе — Modal, на мобильных — BottomSheet.
              </p>
            </AdaptiveDialog>

            <ConfirmDialog
              open={confirmOpen}
              onOpenChange={setConfirmOpen}
              nested={modalOpen}
              title="Подтвердить действие?"
              description="Изменения вступят в силу сразу."
              onConfirm={() => {
                setConfirmOpen(false);
                pushToast({ title: "Подтверждено", tone: "success" });
              }}
            />

            <DestructiveDialog
              open={destructiveOpen}
              onOpenChange={setDestructiveOpen}
              title="Удалить элемент?"
              description="Это действие нельзя отменить."
              confirmLabel="Удалить"
              onConfirm={() => {
                setDestructiveOpen(false);
                pushToast({ title: "Удалено", tone: "danger" });
              }}
            />

            <FormDialog
              open={formOpen}
              onClose={() => setFormOpen(false)}
              title="Создать запись"
              submitLabel="Сохранить"
              onSubmit={(e) => {
                e.preventDefault();
                setFormOpen(false);
                pushToast({ title: "Форма сохранена", tone: "success" });
              }}
            >
              <Input label="Название" placeholder="Например: Новый сервис" required />
            </FormDialog>
          </TabsContent>
        </Tabs>
      </div>
    );
  }

  return (
    <div className="orb:space-y-6">
      <PageHeading
        title="OrbitUI Showcase"
        description="Демонстрация Bento-композиций, карточек метрик, графиков ECharts и интерактивных виджетов"
        actions={
          <Button variant="primary" onClick={() => onNavigate("/components")}>
            <Sparkles className="orb:w-4 orb:h-4" />
            <span>Открыть каталог</span>
          </Button>
        }
      />

      <BentoGrid>
        <MetricCard
          span={3}
          title="Активные компоненты"
          value={46}
          delta="+12%"
          trend="up"
          subtitle="за неделю"
          icon={Layers}
          tone="accent"
        />
        <MetricCard
          span={3}
          title="Доступность API"
          value="99.98%"
          delta="+0.02%"
          trend="up"
          subtitle="SLA"
          icon={ShieldCheck}
          tone="success"
        />
        <MetricCard
          span={3}
          title="Средний отклик"
          value="24 мс"
          delta="-4 мс"
          trend="up"
          subtitle="p95"
          icon={Activity}
          tone="warning"
        />
        <MetricCard
          span={3}
          title="Время сборки"
          value="0.3 с"
          subtitle="Vite + TW4"
          icon={Clock}
          tone="accent"
        />

        <BentoCell span={8}>
          <BentoChart
            title="Динамика нагрузки"
            facts={[
              { id: "peak", label: "Пик", value: "560" },
              { id: "avg", label: "Среднее", value: "444" },
            ]}
          >
            <ChartFrame
              series={CHART_POINTS}
              type="area"
              targetLine={{ value: 450, label: "Цель" }}
              unit=" ед."
              height={220}
            />
          </BentoChart>
        </BentoCell>

        <BentoCell span={4}>
          <BentoProgress
            title="Прогресс недели"
            value="420"
            unit="/ 480"
            subtitle="87.5% от цели"
            percent={87.5}
            tone="accent"
            progressLabel="Выполнено 87.5%"
          />
        </BentoCell>

        <BentoCell span={4}>
          <BentoStatus title="Состояние узлов">
            <div className="orb:space-y-2.5 orb:text-[13px]">
              <div className="orb:flex orb:items-center orb:justify-between">
                <span>my.lybkov.ru</span>
                <Badge tone="success">Online</Badge>
              </div>
              <div className="orb:flex orb:items-center orb:justify-between">
                <span>auth.lybkov.ru</span>
                <Badge tone="success">Online</Badge>
              </div>
              <div className="orb:flex orb:items-center orb:justify-between">
                <span>proxmox-01</span>
                <Badge tone="warning">Load 74%</Badge>
              </div>
            </div>
          </BentoStatus>
        </BentoCell>

        <BentoCell span={4}>
          <BentoCalendar
            title="Ближайшие события"
            todayDate="2026-12-11"
            items={[
              { id: "e1", title: "Релиз OrbitUI M1", date: "2026-12-11", pinned: true },
              { id: "e2", title: "Обновление Proxmox", date: "2026-12-12" },
            ]}
          />
        </BentoCell>

        <BentoCell span={4}>
          <BentoCard title="Быстрые действия">
            <BentoQuickActions columns={2}>
              <Button variant="quick" onClick={() => onNavigate("/components")}>
                <Layers className="orb:w-4 orb:h-4" />
                <span>Каталог UI</span>
              </Button>
              <Button variant="quick" onClick={() => onNavigate("/appearance")}>
                <Palette className="orb:w-4 orb:h-4" />
                <span>Темы</span>
              </Button>
              <Button variant="quick" onClick={() => onNavigate("/auth")}>
                <ShieldCheck className="orb:w-4 orb:h-4" />
                <span>Окно входа</span>
              </Button>
            </BentoQuickActions>
          </BentoCard>
        </BentoCell>
      </BentoGrid>

      <BentoGrid>
        <BentoCell span={6}>
          <BentoMetric
            title="Трекер времени"
            value="7ч 15м"
            meta="Сегодня · Цель 8ч"
            icon={<IconTile icon={Clock} tone="success" />}
          />
        </BentoCell>
        <BentoCell span={6}>
          <BentoActivity title="Последняя активность">
            <div className="orb:space-y-2.5 orb:text-[13px]">
              <div className="orb:flex orb:items-center orb:justify-between">
                <span>Сборка @lybkov/orbitui</span>
                <span className="orb:inline-flex orb:items-center orb:gap-1 orb:text-[var(--success)]">
                  <Check className="orb:w-3.5 orb:h-3.5" />
                  Готово
                </span>
              </div>
              <div className="orb:flex orb:items-center orb:justify-between orb:text-[var(--secondary)]">
                <span>Проверка ServiceSwitcher API</span>
                <span>2 мин назад</span>
              </div>
            </div>
          </BentoActivity>
        </BentoCell>
      </BentoGrid>

      <BentoCard title="Быстрый старт" description="Минимальный пример подключения OrbitUI">
        <pre className="orb:text-[12px] orb:leading-[18px] orb:p-3.5 orb:rounded-[14px] orb:bg-[var(--input)] orb:border orb:border-[var(--border)] orb:overflow-x-auto orb:text-[var(--text)]">
{`import { StandardsDemo } from "./StandardsDemo";
import { OrbitProvider, AppShell, BentoGrid, MetricCard } from "@lybkov/orbitui";
import "@lybkov/orbitui/styles.css";`}
        </pre>
      </BentoCard>
    </div>
  );
}

export default function App() {
  const [activePath, setActivePath] = useState("/");

  const navigation: AppNavItem[] = useMemo(
    () => [
      { id: "overview", label: "Обзор", mobileLabel: "Обзор", to: "/", icon: LayoutGrid },
      { id: "standards", label: "Стандарт M9.4", mobileLabel: "M9.4", to: "/standards", icon: Sparkles },
      { id: "components", label: "Компоненты", mobileLabel: "UI", to: "/components", icon: Layers, badge: 64 },
      { id: "loading", label: "Загрузка", mobileLabel: "Загрузка", to: "/loading", icon: Loader },
      { id: "auth", label: "Авторизация", mobileLabel: "Вход", to: "/auth", icon: ShieldCheck },
      { id: "appearance", label: "Оформление", mobileLabel: "Темы", to: "/appearance", icon: Palette, pinned: "bottom" },
    ],
    [],
  );

  const searchProvider: SearchProvider = useMemo(
    () => ({
      id: "catalog",
      label: "Компоненты",
      search: async (query) => {
        const q = query.trim().toLowerCase();
        const entries: SearchEntry[] = CATALOG_ITEMS.filter(
          (item) => item.title.toLowerCase().includes(q) || item.category.toLowerCase().includes(q),
        ).map((item) => ({
          id: item.id,
          title: item.title,
          subtitle: item.category,
          kind: "data",
          route: item.route,
          keywords: [item.category],
          icon: <Sliders className="orb:w-4 orb:h-4" />,
        }));
        return { entries, hasMore: false };
      },
    }),
    [],
  );

  const searchEntries: SearchEntry[] = useMemo(
    () => [
      {
        id: "setting-accent",
        title: "Акцентный цвет",
        subtitle: "Оформление",
        kind: "setting",
        route: "/appearance",
        keywords: ["accent", "color", "цвет"],
        icon: <Settings className="orb:w-4 orb:h-4" />,
      },
      {
        id: "action-calendar",
        title: "Перейти к календарю",
        subtitle: "Быстрое действие",
        kind: "action",
        route: "/components",
        keywords: ["calendar", "events", "календарь"],
        icon: <Calendar className="orb:w-4 orb:h-4" />,
      },
    ],
    [],
  );

  return (
    <OrbitProvider>
      <AppShell
        appName="OrbitUI"
        appLogo={<Layers className="orb:w-5 orb:h-5 orb:text-[var(--accent)]" strokeWidth={2} aria-hidden="true" />}
        navigation={navigation}
        activePath={activePath}
        onNavigate={(to) => setActivePath(to)}
        searchProvider={searchProvider}
        searchEntries={searchEntries}
        serviceSwitcherItems={[
          {
            name: "My.",
            url: "https://my.lybkov.ru",
            icon: "home",
            icon_svg: '<svg viewBox="0 0 24 24"><path d="M3 10l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>',
          },
          {
            name: "Auth",
            url: "https://auth.lybkov.ru",
            icon: "shield",
            icon_svg: '<svg viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
          },
          {
            name: "Deploy",
            url: "https://deploy.lybkov.ru",
            icon: "server",
            icon_svg: '<svg viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="8" rx="2"/><rect x="2" y="13" width="20" height="8" rx="2"/></svg>',
          },
        ]}
        serviceStatus={{
          state: "healthy",
          serviceName: "OrbitUI",
          onDiagnostics: () => setActivePath("/settings"),
        }}
        user={{ name: "Andrey Lybkov", roleLabel: "Showcase" }}
      >
        <ShowcaseContent activePath={activePath} onNavigate={setActivePath} />
      </AppShell>
    </OrbitProvider>
  );
}
