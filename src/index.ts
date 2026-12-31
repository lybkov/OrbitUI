import "./styles/globals.css";

declare const __ORBITUI_VERSION__: string;
export const ORBITUI_VERSION = typeof __ORBITUI_VERSION__ === "string" ? __ORBITUI_VERSION__ : "unknown";

export {
  ActionMenu,
  type ActionMenuConfirm,
  type ActionMenuControl,
  type ActionMenuHeader,
  type ActionMenuIcon,
  type ActionMenuItem,
  type ActionMenuProps,
  type ActionMenuQuickAction,
} from "./components/ActionMenu";
export {
  SmartHeader,
  type SmartHeaderProps,
  type SmartHeaderSurface,
} from "./components/SmartHeader";
export { TimezoneSelect, type TimezoneSelectProps, type TimezoneOption } from "./components/TimezoneSelect";
export { OrbitProvider, type OrbitProviderProps } from "./components/OrbitProvider";
export {
  AppIcon,
  type AppIconAppearance,
  type AppIconProps,
  type AppIconShape,
  type AppIconSize,
  type AppIconVariant,
} from "./components/AppIdentity";
export {
  AppShell,
  normalizeAppNavigation,
  type AppNavItem,
  type AppShellProps,
  type AppShellServiceStatus,
  type AppShellUser,
  type NormalizedAppNavigation,
} from "./components/AppShell";
export { AuthScreen, type AuthScreenProps, type AuthScreenStatus } from "./components/AuthScreen";
export {
  MetricCard,
  MetricProgressCard,
  type MetricCardAction,
  type MetricCardLayout,
  type MetricCardProps,
  type MetricCardVariant,
  type MetricTrend,
} from "./components/MetricCard";

export {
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
  clampBentoSpan,
  createDefaultBentoLayout,
  getBentoBreakpointForWidth,
  resolveBentoLayout,
  type BentoActivityProps,
  type BentoBreakpoint,
  type BentoCalendarItem,
  type BentoCalendarProps,
  type BentoCardProps,
  type BentoCellProps,
  type BentoChartFact,
  type BentoChartProps,
  type BentoGridProps,
  type BentoLayout,
  type BentoMetricProps,
  type BentoPlacement,
  type BentoProgressProps,
  type BentoQuickActionsProps,
  type BentoStatusProps,
  type BentoWidgetDefinition,
} from "./components/Bento";

export { BentoTracker, type BentoTrackerPreset, type BentoTrackerProps } from "./components/BentoTracker";
export { DataTable, type DataTableColumn, type DataTableProps } from "./components/DataTable";
export { DonutChart, type DonutChartProps, type DonutSegment } from "./components/DonutChart";
export { EntityCard, type EntityCardProps, type EntityMetaItem } from "./components/EntityCard";
export { FileManager, type FileEntry, type FileManagerProps } from "./components/FileManager";
export { FileUpload, type FileUploadProps } from "./components/FileUpload";
export {
  AppBootstrap,
  AppLoader,
  FluidLoader,
  InlineLoader,
  PageLoader,
  type AppBootstrapProps,
  type AppLoaderProps,
  type FluidLoaderProps,
  type FluidLoaderSize,
  type InlineLoaderProps,
  type PageLoaderProps,
} from "./components/FluidLoader";
export {
  PageSkeleton,
  type PageSkeletonProps,
  type PageSkeletonVariant,
} from "./components/PageSkeleton";
export {
  InlineQuickEntry,
  type InlineQuickEntryMeta,
  type InlineQuickEntryProps,
} from "./components/InlineQuickEntry";
export { IntegrationCard, type IntegrationCardProps } from "./components/IntegrationCard";
export {
  KanbanBoard,
  type KanbanBoardProps,
  type KanbanCardItem,
  type KanbanColumn,
} from "./components/KanbanBoard";
export { LimitCard, type LimitCardProps } from "./components/LimitCard";
export { LogViewer, type LogEntry, type LogLevel, type LogViewerProps } from "./components/LogViewer";
export { MultiSelect, type MultiSelectProps } from "./components/MultiSelect";
export { NumberInput, type NumberInputProps } from "./components/NumberInput";
export { OTPInput, type OTPInputProps } from "./components/OTPInput";
export { ResourceCard, type ResourceCardProps, type ResourceMetric } from "./components/ResourceCard";
export { ScrollArea, type ScrollAreaOrientation, type ScrollAreaProps } from "./components/ScrollArea";
export { Sparkline, type SparklineProps, type SparklineTone } from "./components/Sparkline";
export {
  Timeline,
  type TimelineGroup,
  type TimelineItem,
  type TimelineProps,
  type TimelineTone,
  type TimelineVariant,
} from "./components/Timeline";
export { TimePicker, type TimePickerProps } from "./components/TimePicker";

export { AccentColorPicker } from "./components/AccentColorPicker";
export {
  ColorPicker,
  DEFAULT_COLOR_SWATCHES,
  type ColorPickerProps,
} from "./components/ColorPicker";
export { Alert, type AlertProps, type AlertTone } from "./components/Alert";
export {
  Avatar,
  AvatarGroup,
  LEGACY_AVATAR_IDS,
  isLegacyAvatarId,
  resolveAvatarSrc,
  type AvatarGroupItem,
  type AvatarGroupProps,
  type AvatarNumericSize,
  type AvatarProps,
  type AvatarShape,
  type AvatarSize,
} from "./components/Avatar";
export {
  AvatarCollection,
  AvatarCropper,
  AvatarPicker,
  AvatarUpload,
  cropAvatarRectangle,
  type AvatarCollectionProps,
  type AvatarCrop,
  type AvatarCropperProps,
  type AvatarPickerProps,
  type AvatarUploadProps,
} from "./components/AvatarPicker";
export {
  Breadcrumbs,
  type BreadcrumbItem,
  type BreadcrumbsProps,
} from "./components/Breadcrumbs";
export {
  CodeBlock,
  type CodeBlockProps,
  type CodeLanguage,
} from "./components/CodeBlock";
export {
  KeyValueList,
  type KeyValueGroup,
  type KeyValueItem,
  type KeyValueListProps,
} from "./components/KeyValueList";
export {
  PasswordInput,
  type PasswordInputProps,
  type PasswordRequirement,
} from "./components/PasswordInput";
export { SearchInput, type SearchInputProps } from "./components/SearchInput";
export { Badge, type BadgeTone } from "./components/Badge";
export { Button, type ButtonProps, type ButtonVariant } from "./components/Button";
export { Card, type CardProps } from "./components/Card";
export { CardHeader, type CardHeaderProps } from "./components/CardHeader";
export { AreaChart, type AreaChartProps } from "./components/AreaChart";
export {
  MultiSeriesChart,
  type MultiChartSeries,
  type MultiChartTone,
  type MultiSeriesChartProps,
} from "./components/MultiSeriesChart";
export {
  ChartFrame,
  computeAreaGridLayout,
  computeAreaPointLabels,
  computeAreaScaleMax,
  withColorAlpha,
  type AreaGridLayout,
  type AreaPointLabelPlacement,
  type ChartFrameProps,
  type ChartSeriesPoint,
  type ChartTargetLine,
  type ChartVariant,
} from "./components/ChartFrame";
export { Checkbox, type CheckboxProps } from "./components/Checkbox";
export { Chip, type ChipProps } from "./components/Chip";
export {
  ConfirmDialog,
  DestructiveDialog,
  FormDialog,
  type ConfirmDialogProps,
  type ConfirmDialogTone,
  type FormDialogProps,
} from "./components/ConfirmDialog";
export {
  DatePicker,
  DateRangePicker,
  addCalendarDays,
  formatDateFull,
  formatDateNumeric,
  formatDateShort,
  formatPeriodLabel,
  getTodayInTimeZone,
  isValidDateOnly,
  resolvePeriodPreset,
  type DateOnly,
  type DatePickerProps,
  type DateRange,
  type DateRangePickerProps,
  type PeriodValue,
} from "./components/DatePicker";
export { Divider, type DividerProps } from "./components/Divider";
export {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
} from "./components/DropdownMenu";
export {
  ErrorPage,
  type ErrorPageAction,
  type ErrorPageCode,
  type ErrorPageProps,
} from "./components/ErrorPage";
export {
  ERROR_PAGE_VARIANTS,
  escapeHtml,
  renderErrorPageHtml,
  renderErrorPageTemplate,
  type ErrorPageHtmlOptions,
  type ErrorPageVariantSpec,
} from "./lib/errorPageHtml";
export {
  AgendaList,
  CalendarView,
  DateTile,
  EventGroup,
  EventListItem,
  RelativeDate,
  formatRelativeCalendarDate,
  getCalendarVisibleRange,
  type AgendaListProps,
  type CalendarEvent,
  type CalendarViewProps,
  type DateTileProps,
  type EventGroupProps,
  type EventListItemProps,
  type RelativeDateProps,
} from "./components/EventViews";
export { FilterPanel, type ActiveFilterChip, type FilterPanelProps } from "./components/FilterPanel";
export {
  GlobalSearchProvider,
  clearRecentSearchIds,
  readRecentSearchIds,
  useGlobalSearch,
  writeRecentSearchId,
  type GlobalSearchProviderProps,
  type SearchEntry,
  type SearchKind,
  type SearchProvider,
  type SearchProviderResult,
} from "./components/GlobalSearch";
export {
  HistoryCard,
  HistorySummary,
  HistoryTable,
  Pagination,
  type HistoryCardProps,
  type HistoryColumn,
  type HistorySummaryFact,
  type HistorySummaryProps,
  type HistoryTableProps,
  type PaginationProps,
} from "./components/HistoryCard";
export { IconButton, type IconButtonProps } from "./components/IconButton";
export { IconTile, type IconTileProps, type IconTileSize, type IconTileTone } from "./components/IconTile";
export { Input, type InputProps } from "./components/Input";
export {
  AdaptiveDialog,
  BottomSheet,
  Modal,
  useIsMobileViewport,
  type AdaptiveDialogProps,
  type ModalFooterLayout,
  type BottomSheetProps,
  type ModalProps,
  type ModalSize,
} from "./components/Modal";
export {
  NotificationCard,
  type NotificationCardProps,
  type NotificationLevel,
} from "./components/NotificationCard";
export { PageContainer, type PageContainerProps } from "./components/PageContainer";
export { PageHeading, type PageHeadingProps } from "./components/PageHeading";
export {
  PageToolbar,
  computeVisibleActionCount,
  partitionToolbarActions,
  resolveToolbarLayout,
  type GeometryActionBudgetInput,
  type PageToolbarProps,
  type ToolbarAction,
  type ToolbarRow,
} from "./components/PageToolbar";
export {
  ORBIT_GEOMETRY_AVATARS,
  ORBIT_GEOMETRY_CATEGORIES,
  OrbitGeometryAvatar,
  getOrbitGeometryAvatar,
  getOrbitGeometryDataUri,
  type OrbitGeometryAvatarItem,
  type OrbitGeometryAvatarProps,
  type OrbitGeometryAvatarSize,
  type OrbitGeometryCategory,
  type OrbitGeometryCategoryMeta,
} from "./components/OrbitGeometryAvatars";
export { Popover, PopoverArrow, type PopoverProps } from "./components/Popover";
export { ProfileMenu, getUserInitials, type ProfileMenuProps } from "./components/ProfileMenu";
export { UserProfile, type UserProfileProps } from "./components/UserProfile";
export {
  ProgressBar,
  ProgressCell,
  type ProgressBarProps,
  type ProgressCellProps,
  type ProgressTone,
  type ProgressValue,
} from "./components/ProgressCell";
export { SegmentedControl, type SegmentedControlProps, type SegmentedOption } from "./components/SegmentedControl";
export { Select, type SelectOption, type SelectProps, type SelectVariant } from "./components/Select";
export {
  ServiceStatus,
  resolveServiceStatusSummary,
  type AvatarStatusIndicatorTone,
  type ServiceState,
  type ServiceStatusProps,
  type ServiceStatusSummary,
} from "./components/ServiceStatus";
export {
  ServiceSwitcher,
  type ServiceSwitcherProps,
} from "./components/ServiceSwitcher";
export {
  clearCachedMenu,
  loadCachedMenu,
  normalizeServiceOrigin,
  parseMenuResponse,
  parseSafeSvg,
  saveCachedMenu,
  validatePublicMenuUrl,
  type PublicServiceMenuItem,
  type SafeSvgNode,
} from "./components/serviceMenuUtils";
export { SettingRow, SettingsCard, SettingsGroup, type SettingRowProps, type SettingsGroupProps } from "./components/SettingsGroup";
export { SortableList, type SortableItemData, type SortableListProps } from "./components/SortableList";
export { Spinner, type SpinnerProps, type SpinnerSize } from "./components/Spinner";
export { EmptyState, ErrorState, OfflineNotice, PermissionDenied, SkeletonBlock } from "./components/States";
export { Switch, type SwitchProps } from "./components/Switch";
export {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  type TabsListProps,
  type TabsTriggerProps,
} from "./components/Tabs";
export { Textarea, type TextareaProps } from "./components/Textarea";
export { ThemeSelector, type ThemeSelectorProps } from "./components/ThemeSelector";
export { ToastProvider, useToast, type ToastAction, type ToastInput, type ToastTone } from "./components/Toast";
export { Tooltip, TooltipProvider, type TooltipProps } from "./components/Tooltip";

export {
  ACCENT_PRESETS,
  DEFAULT_ACCENT_COLOR,
  applyAccentTokensToDom,
  contrastRatio,
  deriveAccentTokens,
  normalizeHexColor,
  pickContrastingText,
  type AccentPreset,
  type DerivedAccentTokens,
} from "./theme/accent";
export {
  ThemeProvider,
  setDocumentThemeColor,
  useOptionalTheme,
  useTheme,
  type Density,
  type ResolvedTheme,
  type SyncPhase,
  type ThemeContextValue,
  type ThemeMode,
  type ThemeProviderProps,
  type ThemeSyncStatus,
} from "./theme/ThemeProvider";
export { cn } from "./lib/cn";
export {
  acquireScrollLock,
  getScrollLockCount,
  releaseScrollLock,
  useScrollLock,
} from "./lib/scrollLock";

export * from "./components/SettingsPage";

export * from "./components/InfrastructureCard";
export * from "./lib/metrics";

export * from "./components/ResourceCollection";

export * from "./components/DiagnosticsPage";

export * from "./components/Wizard";
export * from "./components/ChoiceList";
export * from "./components/Layout";
export * from "./components/PageSection";
export * from "./components/PageTabs";
export * from "./components/SectionCard";
export * from "./components/ActionBar";
export * from "./components/Typography";
export * from "./components/AppIdentity";
export * from "./tokens/index";
export type { CardDensity, CardRadius, CardSurface } from "./components/Card";
export type { MetricSecondaryItem } from "./components/MetricCard";

export {
  IdentityDesigner,
  IdentityIconPreview,
  applyIconPreset,
  createDefaultEcosystemIcon,
  type AccentSyncMode,
  type IconComposition,
  type IdentityAccentConfig,
  type IdentityDesignerProps,
  type IdentityThemeIcons,
  type IdentityThemeMode,
} from "./components/IdentityDesigner";

export * from "./components/ContextMenu";
export * from "./components/UnsavedChangesBar";
export {
  ContextRail,
  type ContextRailMobileMode,
  type ContextRailProps,
  type ContextRailSurface,
} from "./components/ContextRail";
export {
  MediaLightbox,
  isSafeMediaUrl,
  type MediaLightboxItem,
  type MediaLightboxKind,
  type MediaLightboxProps,
} from "./components/MediaLightbox";
export {
  SafeMarkdown,
  sanitizeMarkdownUrl,
  type SafeMarkdownProps,
} from "./components/SafeMarkdown";

export type { OverlayPlacement, OverlaySide } from "./lib/overlayPlacement";
