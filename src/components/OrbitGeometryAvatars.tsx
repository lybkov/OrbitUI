import { cn } from "../lib/cn";

export type OrbitGeometryCategory =
  | "abstract"
  | "animals"
  | "nature"
  | "space"
  | "plants"
  | "tech";

export interface OrbitGeometryCategoryMeta {
  id: OrbitGeometryCategory;
  label: string;
}

export interface OrbitGeometryAvatarItem {
  id: string;
  category: OrbitGeometryCategory;
  label: string;
  svg: string;
}

export const ORBIT_GEOMETRY_CATEGORIES: readonly OrbitGeometryCategoryMeta[] = [
  { id: "abstract", label: "Абстрактная геометрия" },
  { id: "animals", label: "Животные" },
  { id: "nature", label: "Природа и пейзажи" },
  { id: "space", label: "Космос" },
  { id: "plants", label: "Растения" },
  { id: "tech", label: "Технологии и творчество" },
];

function wrapSvg(id: string, bg: string, body: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none"><defs><clipPath id="c-${id}"><circle cx="32" cy="32" r="32"/></clipPath></defs><g clip-path="url(#c-${id})"><circle cx="32" cy="32" r="32" fill="${bg}"/>${body}</g></svg>`;
}

export const ORBIT_GEOMETRY_AVATARS: readonly OrbitGeometryAvatarItem[] = [
  // 1. Абстрактная геометрия (8)
  {
    id: "geometry-abstract-01",
    category: "abstract",
    label: "Баухаус круг",
    svg: wrapSvg(
      "ga01",
      "#F4EFE6",
      `<path d="M0 0H32V64H0Z" fill="#2563EB"/><circle cx="32" cy="32" r="18" fill="#F59E0B"/><circle cx="44" cy="20" r="8" fill="#DC2626"/>`,
    ),
  },
  {
    id: "geometry-abstract-02",
    category: "abstract",
    label: "Диагональ",
    svg: wrapSvg(
      "ga02",
      "#1E293B",
      `<polygon points="0,64 64,0 64,64" fill="#E11D48"/><circle cx="22" cy="22" r="12" fill="#FBBF24"/><rect x="34" y="34" width="16" height="16" fill="#F8FAFC"/>`,
    ),
  },
  {
    id: "geometry-abstract-03",
    category: "abstract",
    label: "Арка и квадрат",
    svg: wrapSvg(
      "ga03",
      "#EAE4D7",
      `<rect x="12" y="14" width="40" height="20" rx="10" fill="#0D9488"/><rect x="14" y="36" width="18" height="18" fill="#EA580C"/><circle cx="44" cy="45" r="9" fill="#1D4ED8"/>`,
    ),
  },
  {
    id: "geometry-abstract-04",
    category: "abstract",
    label: "Три сферы",
    svg: wrapSvg(
      "ga04",
      "#0F172A",
      `<circle cx="22" cy="36" r="16" fill="#38BDF8"/><circle cx="42" cy="28" r="14" fill="#F43F5E"/><circle cx="32" cy="32" r="7" fill="#FDE047"/>`,
    ),
  },
  {
    id: "geometry-abstract-05",
    category: "abstract",
    label: "Секторы",
    svg: wrapSvg(
      "ga05",
      "#FEF3C7",
      `<path d="M32 32L32 4A28 28 0 0 1 60 32Z" fill="#DC2626"/><path d="M32 32L60 32A28 28 0 0 1 32 60Z" fill="#1E40AF"/><path d="M32 32L32 60A28 28 0 0 1 4 32Z" fill="#059669"/><circle cx="32" cy="32" r="9" fill="#111827"/>`,
    ),
  },
  {
    id: "geometry-abstract-06",
    category: "abstract",
    label: "Монолит",
    svg: wrapSvg(
      "ga06",
      "#E2E8F0",
      `<rect x="14" y="10" width="16" height="44" fill="#334155"/><rect x="34" y="18" width="16" height="36" fill="#F97316"/><circle cx="42" cy="14" r="6" fill="#2563EB"/>`,
    ),
  },
  {
    id: "geometry-abstract-07",
    category: "abstract",
    label: "Контраст",
    svg: wrapSvg(
      "ga07",
      "#7C3AED",
      `<polygon points="32,8 56,52 8,52" fill="#FDE047"/><circle cx="32" cy="38" r="10" fill="#111827"/><rect x="26" y="18" width="12" height="6" fill="#F43F5E"/>`,
    ),
  },
  {
    id: "geometry-abstract-08",
    category: "abstract",
    label: "Ритм полос",
    svg: wrapSvg(
      "ga08",
      "#F8FAFC",
      `<rect x="8" y="14" width="48" height="10" rx="5" fill="#0284C7"/><rect x="8" y="28" width="36" height="10" rx="5" fill="#10B981"/><rect x="20" y="42" width="36" height="10" rx="5" fill="#F59E0B"/>`,
    ),
  },

  // 2. Животные (8)
  {
    id: "geometry-animals-01",
    category: "animals",
    label: "Лиса",
    svg: wrapSvg(
      "gan01",
      "#E0F2FE",
      `<polygon points="14,14 26,28 14,34" fill="#EA580C"/><polygon points="50,14 38,28 50,34" fill="#EA580C"/><polygon points="14,28 50,28 32,54" fill="#F97316"/><polygon points="22,36 42,36 32,54" fill="#FFF7ED"/><circle cx="32" cy="50" r="3.5" fill="#1E293B"/>`,
    ),
  },
  {
    id: "geometry-animals-02",
    category: "animals",
    label: "Сова",
    svg: wrapSvg(
      "gan02",
      "#1E1B4B",
      `<rect x="16" y="16" width="32" height="38" rx="14" fill="#6366F1"/><circle cx="24" cy="29" r="7" fill="#F8FAFC"/><circle cx="40" cy="29" r="7" fill="#F8FAFC"/><circle cx="24" cy="29" r="3" fill="#0F172A"/><circle cx="40" cy="29" r="3" fill="#0F172A"/><polygon points="32,33 28,40 36,40" fill="#F59E0B"/>`,
    ),
  },
  {
    id: "geometry-animals-03",
    category: "animals",
    label: "Кот",
    svg: wrapSvg(
      "gan03",
      "#FEF3C7",
      `<polygon points="14,14 28,24 16,32" fill="#334155"/><polygon points="50,14 36,24 48,32" fill="#334155"/><circle cx="32" cy="36" r="18" fill="#1E293B"/><circle cx="25" cy="34" r="3" fill="#FDE047"/><circle cx="39" cy="34" r="3" fill="#FDE047"/><polygon points="32,39 29,43 35,43" fill="#FB7185"/>`,
    ),
  },
  {
    id: "geometry-animals-04",
    category: "animals",
    label: "Пингвин",
    svg: wrapSvg(
      "gan04",
      "#BAE6FD",
      `<circle cx="32" cy="36" r="20" fill="#0F172A"/><ellipse cx="32" cy="40" rx="12" ry="14" fill="#F8FAFC"/><circle cx="26" cy="28" r="2.5" fill="#F8FAFC"/><circle cx="38" cy="28" r="2.5" fill="#F8FAFC"/><polygon points="32,31 27,37 37,37" fill="#F97316"/>`,
    ),
  },
  {
    id: "geometry-animals-05",
    category: "animals",
    label: "Медведь",
    svg: wrapSvg(
      "gan05",
      "#DCFCE7",
      `<circle cx="18" cy="20" r="8" fill="#92400E"/><circle cx="46" cy="20" r="8" fill="#92400E"/><circle cx="32" cy="35" r="18" fill="#B45309"/><circle cx="32" cy="40" r="8" fill="#FDE68A"/><circle cx="25" cy="31" r="2.5" fill="#1C1917"/><circle cx="39" cy="31" r="2.5" fill="#1C1917"/><circle cx="32" cy="38" r="3.5" fill="#1C1917"/>`,
    ),
  },
  {
    id: "geometry-animals-06",
    category: "animals",
    label: "Кит",
    svg: wrapSvg(
      "gan06",
      "#E0E7FF",
      `<path d="M12 38C12 24 22 18 36 18C48 18 52 28 52 38H12Z" fill="#0284C7"/><rect x="12" y="38" width="40" height="10" rx="5" fill="#E0F2FE"/><polygon points="48,38 58,28 56,42" fill="#0369A1"/><circle cx="22" cy="30" r="2.5" fill="#0F172A"/>`,
    ),
  },
  {
    id: "geometry-animals-07",
    category: "animals",
    label: "Птица",
    svg: wrapSvg(
      "gan07",
      "#FCE7F3",
      `<circle cx="30" cy="34" r="16" fill="#E11D48"/><polygon points="44,30 56,34 44,38" fill="#F59E0B"/><path d="M16 34A14 14 0 0 1 30 20V34Z" fill="#FB7185"/><circle cx="37" cy="29" r="2.5" fill="#FFFFFF"/>`,
    ),
  },
  {
    id: "geometry-animals-08",
    category: "animals",
    label: "Кролик",
    svg: wrapSvg(
      "gan08",
      "#EDE9FE",
      `<rect x="20" y="8" width="8" height="24" rx="4" fill="#F8FAFC"/><rect x="36" y="8" width="8" height="24" rx="4" fill="#F8FAFC"/><circle cx="32" cy="40" r="16" fill="#F8FAFC"/><circle cx="26" cy="38" r="2.5" fill="#1E293B"/><circle cx="38" cy="38" r="2.5" fill="#1E293B"/><circle cx="32" cy="43" r="3" fill="#F43F5E"/>`,
    ),
  },

  // 3. Природа и пейзажи (8)
  {
    id: "geometry-nature-01",
    category: "nature",
    label: "Горы и солнце",
    svg: wrapSvg(
      "gn01",
      "#FEF3C7",
      `<circle cx="44" cy="20" r="8" fill="#EF4444"/><polygon points="0,56 24,22 44,56" fill="#334155"/><polygon points="24,56 44,28 64,56" fill="#1E293B"/>`,
    ),
  },
  {
    id: "geometry-nature-02",
    category: "nature",
    label: "Восход над морем",
    svg: wrapSvg(
      "gn02",
      "#FFEDD5",
      `<circle cx="32" cy="34" r="14" fill="#F97316"/><rect x="0" y="34" width="64" height="30" fill="#0284C7"/><rect x="12" y="42" width="40" height="4" rx="2" fill="#BAE6FD"/><rect x="20" y="50" width="24" height="4" rx="2" fill="#BAE6FD"/>`,
    ),
  },
  {
    id: "geometry-nature-03",
    category: "nature",
    label: "Северное сияние",
    svg: wrapSvg(
      "gn03",
      "#0F172A",
      `<path d="M0 24Q20 12 36 24T64 20V34Q40 38 24 28T0 34Z" fill="#10B981"/><polygon points="0,64 22,36 44,64" fill="#1E293B"/><polygon points="28,64 48,40 64,64" fill="#334155"/>`,
    ),
  },
  {
    id: "geometry-nature-04",
    category: "nature",
    label: "Дюны",
    svg: wrapSvg(
      "gn04",
      "#DBEAFE",
      `<circle cx="20" cy="18" r="7" fill="#F59E0B"/><path d="M0 40Q20 26 42 40T64 36V64H0Z" fill="#D97706"/><path d="M0 48Q28 38 64 52V64H0Z" fill="#B45309"/>`,
    ),
  },
  {
    id: "geometry-nature-05",
    category: "nature",
    label: "Водопад",
    svg: wrapSvg(
      "gn05",
      "#DCFCE7",
      `<rect x="0" y="36" width="24" height="28" fill="#15803D"/><rect x="40" y="36" width="24" height="28" fill="#166534"/><rect x="24" y="18" width="16" height="46" fill="#0EA5E9"/><circle cx="32" cy="54" r="10" fill="#BAE6FD"/>`,
    ),
  },
  {
    id: "geometry-nature-06",
    category: "nature",
    label: "Хвойный лес",
    svg: wrapSvg(
      "gn06",
      "#F1F5F9",
      `<polygon points="22,16 34,42 10,42" fill="#059669"/><polygon points="42,20 54,46 30,46" fill="#047857"/><rect x="0" y="46" width="64" height="18" fill="#064E3B"/>`,
    ),
  },
  {
    id: "geometry-nature-07",
    category: "nature",
    label: "Волна",
    svg: wrapSvg(
      "gn07",
      "#E0F2FE",
      `<circle cx="32" cy="36" r="20" fill="#0284C7"/><circle cx="40" cy="32" r="10" fill="#E0F2FE"/><rect x="0" y="44" width="64" height="20" fill="#0369A1"/>`,
    ),
  },
  {
    id: "geometry-nature-08",
    category: "nature",
    label: "Каньон",
    svg: wrapSvg(
      "gn08",
      "#FDE68A",
      `<polygon points="0,20 26,20 20,64 0,64" fill="#C2410C"/><polygon points="38,20 64,20 64,64 44,64" fill="#9A3412"/><circle cx="32" cy="18" r="6" fill="#EF4444"/>`,
    ),
  },

  // 4. Космос (8)
  {
    id: "geometry-space-01",
    category: "space",
    label: "Сатурн",
    svg: wrapSvg(
      "gs01",
      "#0F172A",
      `<circle cx="32" cy="32" r="14" fill="#F59E0B"/><ellipse cx="32" cy="32" rx="26" ry="7" transform="rotate(-20 32 32)" stroke="#38BDF8" stroke-width="4"/>`,
    ),
  },
  {
    id: "geometry-space-02",
    category: "space",
    label: "Полумесяц",
    svg: wrapSvg(
      "gs02",
      "#1E1B4B",
      `<circle cx="30" cy="32" r="16" fill="#FDE047"/><circle cx="38" cy="28" r="14" fill="#1E1B4B"/><circle cx="46" cy="44" r="3" fill="#F8FAFC"/><circle cx="18" cy="18" r="2.5" fill="#F8FAFC"/>`,
    ),
  },
  {
    id: "geometry-space-03",
    category: "space",
    label: "Ракета",
    svg: wrapSvg(
      "gs03",
      "#090D16",
      `<polygon points="32,10 42,36 22,36" fill="#F8FAFC"/><rect x="26" y="36" width="12" height="10" fill="#EF4444"/><polygon points="22,36 16,46 26,42" fill="#3B82F6"/><polygon points="42,36 48,46 38,42" fill="#3B82F6"/><circle cx="32" cy="26" r="4" fill="#38BDF8"/>`,
    ),
  },
  {
    id: "geometry-space-04",
    category: "space",
    label: "Орбиты",
    svg: wrapSvg(
      "gs04",
      "#111827",
      `<circle cx="32" cy="32" r="8" fill="#FB7185"/><circle cx="32" cy="32" r="18" stroke="#60A5FA" stroke-width="2.5"/><circle cx="50" cy="32" r="4" fill="#34D399"/><circle cx="18" cy="18" r="3" fill="#FBBF24"/>`,
    ),
  },
  {
    id: "geometry-space-05",
    category: "space",
    label: "Комета",
    svg: wrapSvg(
      "gs05",
      "#172554",
      `<polygon points="10,54 38,20 44,26" fill="#38BDF8"/><circle cx="42" cy="22" r="10" fill="#FDE047"/><circle cx="20" cy="20" r="2.5" fill="#FFFFFF"/>`,
    ),
  },
  {
    id: "geometry-space-06",
    category: "space",
    label: "Красная планета",
    svg: wrapSvg(
      "gs06",
      "#18181B",
      `<circle cx="32" cy="32" r="18" fill="#DC2626"/><circle cx="25" cy="26" r="4" fill="#991B1B"/><circle cx="39" cy="38" r="5" fill="#991B1B"/><circle cx="50" cy="16" r="4" fill="#E2E8F0"/>`,
    ),
  },
  {
    id: "geometry-space-07",
    category: "space",
    label: "Затмение",
    svg: wrapSvg(
      "gs07",
      "#020617",
      `<circle cx="32" cy="32" r="20" fill="#F97316"/><circle cx="32" cy="32" r="15" fill="#020617"/>`,
    ),
  },
  {
    id: "geometry-space-08",
    category: "space",
    label: "Созвездие",
    svg: wrapSvg(
      "gs08",
      "#0F172A",
      `<line x1="16" y1="42" x2="28" y2="24" stroke="#64748B" stroke-width="2.5"/><line x1="28" y1="24" x2="46" y2="34" stroke="#64748B" stroke-width="2.5"/><line x1="46" y1="34" x2="42" y2="16" stroke="#64748B" stroke-width="2.5"/><circle cx="16" cy="42" r="4" fill="#38BDF8"/><circle cx="28" cy="24" r="5" fill="#FDE047"/><circle cx="46" cy="34" r="4" fill="#F472B6"/><circle cx="42" cy="16" r="3.5" fill="#FFFFFF"/>`,
    ),
  },

  // 5. Растения (8)
  {
    id: "geometry-plants-01",
    category: "plants",
    label: "Лист",
    svg: wrapSvg(
      "gp01",
      "#ECFDF5",
      `<path d="M16 48C16 24 30 14 48 16C50 34 40 48 16 48Z" fill="#10B981"/><line x1="16" y1="48" x2="42" y2="22" stroke="#065F46" stroke-width="3" stroke-linecap="round"/>`,
    ),
  },
  {
    id: "geometry-plants-02",
    category: "plants",
    label: "Кактус",
    svg: wrapSvg(
      "gp02",
      "#FEF3C7",
      `<rect x="26" y="14" width="12" height="38" rx="6" fill="#059669"/><rect x="14" y="24" width="10" height="16" rx="5" fill="#10B981"/><rect x="40" y="20" width="10" height="16" rx="5" fill="#10B981"/><circle cx="32" cy="12" r="4" fill="#F43F5E"/>`,
    ),
  },
  {
    id: "geometry-plants-03",
    category: "plants",
    label: "Тюльпан",
    svg: wrapSvg(
      "gp03",
      "#FFF1F2",
      `<rect x="30" y="34" width="4" height="22" fill="#16A34A"/><path d="M20 18C20 30 25 36 32 36C39 36 44 30 44 18L37 24L32 16L27 24Z" fill="#E11D48"/>`,
    ),
  },
  {
    id: "geometry-plants-04",
    category: "plants",
    label: "Клевер",
    svg: wrapSvg(
      "gp04",
      "#F0FDF4",
      `<circle cx="24" cy="24" r="10" fill="#22C55E"/><circle cx="40" cy="24" r="10" fill="#16A34A"/><circle cx="24" cy="40" r="10" fill="#16A34A"/><circle cx="40" cy="40" r="10" fill="#15803D"/>`,
    ),
  },
  {
    id: "geometry-plants-05",
    category: "plants",
    label: "Подсолнух",
    svg: wrapSvg(
      "gp05",
      "#EFF6FF",
      `<circle cx="32" cy="32" r="20" fill="#FACC15"/><circle cx="32" cy="32" r="10" fill="#78350F"/>`,
    ),
  },
  {
    id: "geometry-plants-06",
    category: "plants",
    label: "Бамбук",
    svg: wrapSvg(
      "gp06",
      "#ECFCCB",
      `<rect x="20" y="10" width="8" height="20" rx="2" fill="#65A30D"/><rect x="20" y="34" width="8" height="20" rx="2" fill="#4D7C0F"/><rect x="36" y="16" width="8" height="18" rx="2" fill="#84CC16"/><rect x="36" y="38" width="8" height="16" rx="2" fill="#65A30D"/>`,
    ),
  },
  {
    id: "geometry-plants-07",
    category: "plants",
    label: "Лотус",
    svg: wrapSvg(
      "gp07",
      "#FCE7F3",
      `<ellipse cx="32" cy="30" rx="9" ry="18" fill="#EC4899"/><ellipse cx="22" cy="36" rx="8" ry="14" transform="rotate(-25 22 36)" fill="#F472B6"/><ellipse cx="42" cy="36" rx="8" ry="14" transform="rotate(25 42 36)" fill="#F472B6"/>`,
    ),
  },
  {
    id: "geometry-plants-08",
    category: "plants",
    label: "Росток",
    svg: wrapSvg(
      "gp08",
      "#F0FDFA",
      `<rect x="30" y="28" width="4" height="24" fill="#0F766E"/><path d="M32 32C20 32 14 24 14 16C24 16 32 22 32 32Z" fill="#14B8A6"/><path d="M32 28C44 28 50 20 50 12C40 12 32 18 32 28Z" fill="#0D9488"/>`,
    ),
  },

  // 6. Технологии и творчество (8)
  {
    id: "geometry-tech-01",
    category: "tech",
    label: "Модуль",
    svg: wrapSvg(
      "gt01",
      "#0F172A",
      `<rect x="14" y="14" width="16" height="16" rx="4" fill="#3B82F6"/><rect x="34" y="14" width="16" height="16" rx="4" fill="#10B981"/><rect x="14" y="34" width="16" height="16" rx="4" fill="#F59E0B"/><circle cx="42" cy="42" r="8" fill="#F43F5E"/>`,
    ),
  },
  {
    id: "geometry-tech-02",
    category: "tech",
    label: "Кристалл",
    svg: wrapSvg(
      "gt02",
      "#EEF2FF",
      `<polygon points="32,10 52,24 44,52 20,52 12,24" fill="#4F46E5"/><polygon points="32,10 52,24 32,32 12,24" fill="#818CF8"/>`,
    ),
  },
  {
    id: "geometry-tech-03",
    category: "tech",
    label: "Палитра",
    svg: wrapSvg(
      "gt03",
      "#FFFBEB",
      `<circle cx="32" cy="32" r="20" fill="#1E293B"/><circle cx="24" cy="24" r="4.5" fill="#EF4444"/><circle cx="38" cy="22" r="4.5" fill="#F59E0B"/><circle cx="42" cy="36" r="4.5" fill="#10B981"/><circle cx="24" cy="40" r="4.5" fill="#3B82F6"/>`,
    ),
  },
  {
    id: "geometry-tech-04",
    category: "tech",
    label: "Узлы сети",
    svg: wrapSvg(
      "gt04",
      "#18181B",
      `<line x1="20" y1="20" x2="44" y2="20" stroke="#94A3B8" stroke-width="3"/><line x1="20" y1="20" x2="32" y2="44" stroke="#94A3B8" stroke-width="3"/><line x1="44" y1="20" x2="32" y2="44" stroke="#94A3B8" stroke-width="3"/><circle cx="20" cy="20" r="6" fill="#06B6D4"/><circle cx="44" cy="20" r="6" fill="#8B5CF6"/><circle cx="32" cy="44" r="6" fill="#F97316"/>`,
    ),
  },
  {
    id: "geometry-tech-05",
    category: "tech",
    label: "Пиксели",
    svg: wrapSvg(
      "gt05",
      "#F8FAFC",
      `<rect x="14" y="14" width="11" height="11" fill="#0F172A"/><rect x="39" y="14" width="11" height="11" fill="#0F172A"/><rect x="26.5" y="26.5" width="11" height="11" fill="#2563EB"/><rect x="14" y="39" width="11" height="11" fill="#E11D48"/><rect x="39" y="39" width="11" height="11" fill="#E11D48"/>`,
    ),
  },
  {
    id: "geometry-tech-06",
    category: "tech",
    label: "Перо",
    svg: wrapSvg(
      "gt06",
      "#FDF2F8",
      `<polygon points="32,12 46,34 38,48 26,48 18,34" fill="#1E293B"/><circle cx="32" cy="32" r="4" fill="#F8FAFC"/><rect x="24" y="48" width="16" height="6" fill="#EC4899"/>`,
    ),
  },
  {
    id: "geometry-tech-07",
    category: "tech",
    label: "Терминал",
    svg: wrapSvg(
      "gt07",
      "#09090B",
      `<polyline points="18,22 28,32 18,42" stroke="#22C55E" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/><line x1="34" y1="42" x2="46" y2="42" stroke="#38BDF8" stroke-width="4.5" stroke-linecap="round"/>`,
    ),
  },
  {
    id: "geometry-tech-08",
    category: "tech",
    label: "Синтезатор",
    svg: wrapSvg(
      "gt08",
      "#1E293B",
      `<rect x="14" y="24" width="6" height="16" rx="3" fill="#38BDF8"/><rect x="24" y="16" width="6" height="32" rx="3" fill="#F43F5E"/><rect x="34" y="20" width="6" height="24" rx="3" fill="#FBBF24"/><rect x="44" y="26" width="6" height="12" rx="3" fill="#34D399"/>`,
    ),
  },
];

export function getOrbitGeometryAvatar(
  id: string | null | undefined,
): OrbitGeometryAvatarItem | undefined {
  if (!id) return undefined;
  return ORBIT_GEOMETRY_AVATARS.find((item) => item.id === id);
}

export function getOrbitGeometryDataUri(id: string): string | undefined {
  const item = getOrbitGeometryAvatar(id);
  if (!item) return undefined;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(item.svg)}`;
}

export type OrbitGeometryAvatarSize = "xs" | "sm" | "md" | "lg" | "xl";

const GEOMETRY_SIZE_CLASSES: Record<OrbitGeometryAvatarSize, string> = {
  xs: "orb:w-6 orb:h-6",
  sm: "orb:w-7 orb:h-7",
  md: "orb:w-9 orb:h-9",
  lg: "orb:w-12 orb:h-12",
  xl: "orb:w-20 orb:h-20",
};

export interface OrbitGeometryAvatarProps {
  id: string;
  size?: OrbitGeometryAvatarSize;
  alt?: string;
  className?: string;
}

export function OrbitGeometryAvatar({
  id,
  size = "md",
  alt,
  className,
}: OrbitGeometryAvatarProps) {
  const item = getOrbitGeometryAvatar(id);
  const src = item ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(item.svg)}` : undefined;

  if (!src || !item) {
    return null;
  }

  return (
    <img
      src={src}
      alt={alt ?? item.label}
      className={cn(
        "orb:rounded-full orb:object-cover orb:shrink-0 orb:select-none",
        GEOMETRY_SIZE_CLASSES[size],
        className,
      )}
    />
  );
}
