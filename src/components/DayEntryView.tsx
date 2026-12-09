import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Car,
  CheckCircle2,
  Droplets,
  Info,
  Leaf,
  Plus,
  Save,
  ShieldAlert,
  Trash2,
  TrendingDown,
  TrendingUp,
  TriangleAlert,
  Users,
  Utensils,
  Zap,
} from 'lucide-react';
import {
  comparePeriods,
  computeDaySummary,
  computeMemberBreakdown,
  computeUtilitySummary,
  DEFAULT_MEAL_LABELS,
  evaluateDay,
  FOOD_CATEGORY_LABELS,
  FOOD_OPTIONS,
  formatGasMass,
  FRUIT_SUBGROUP_LABELS,
  getMealParticipants,
  getTransportParticipants,
  hasDailyData,
  hasUtilityData,
  resolveElectricityMode,
  resolveFoodOption,
  resolveWaterMode,
  TRANSPORT_ENERGY_LABELS,
  TRANSPORT_OPTIONS,
  TRANSPORT_OWNERSHIP_LABELS,
  VEG_SUBGROUP_LABELS,
} from '../data/emissions';
import type {
  AgeGroup,
  AppMode,
  DailyRecord,
  ElectricityMode,
  EvaluationLevel,
  FamilyMember,
  FoodCategory,
  FruitSubGroup,
  MealEntry,
  MealFoodItem,
  MonthlyUtilityRecord,
  TransportEnergy,
  TransportEntry,
  TransportOwnership,
  VegSubGroup,
  WaterMode,
} from '../types/atmotrack';

interface DayEntryViewProps {
  dateKey: string;
  previousDateKey: string;
  mode: AppMode;
  ageGroup: AgeGroup;
  familyMembers: FamilyMember[];
  existingRecord?: DailyRecord;
  previousDayRecord?: DailyRecord;
  existingUtility?: MonthlyUtilityRecord;
  onSaveDay: (record: DailyRecord) => void;
  onSaveUtility: (utility: MonthlyUtilityRecord) => void;
  onBackToCalendar: () => void;
}

function getEvaluationStyle(level: EvaluationLevel) {
  switch (level) {
    case 'low':
      return {
        containerClass: 'bg-emerald-50/70 border-emerald-200',
        textClass: 'text-emerald-900',
        barClass: 'bg-emerald-700',
      };
    case 'moderate':
      return {
        containerClass: 'bg-sky-50/70 border-sky-200',
        textClass: 'text-sky-900',
        barClass: 'bg-sky-700',
      };
    case 'high':
      return {
        containerClass: 'bg-amber-50/80 border-amber-200',
        textClass: 'text-amber-900',
        barClass: 'bg-amber-600',
      };
    case 'critical':
      return {
        containerClass: 'bg-rose-50/80 border-rose-200',
        textClass: 'text-rose-900',
        barClass: 'bg-rose-700',
      };
    default:
      return {
        containerClass: 'bg-slate-50 border-slate-200',
        textClass: 'text-slate-700',
        barClass: 'bg-slate-300',
      };
  }
}

function createDefaultMeals(count: number, memberIds: string[]): MealEntry[] {
  return Array.from({ length: count }).map((_, idx) => ({
    id: `meal_${Date.now().toString(36)}_${idx}`,
    label: DEFAULT_MEAL_LABELS[idx] || `Bữa phụ ${idx + 1}`,
    shareType: 'shared',
    participantIds: [...memberIds],
    items: [],
  }));
}

function defaultFoodForCategory(category: FoodCategory): {
  foodId: string;
  subGroup?: string;
  weightGrams: number;
} {
  const first = FOOD_OPTIONS.find((opt) => opt.category === category) || FOOD_OPTIONS[0];
  const unit = first.inputUnit || 'g';
  const gramsPerUnit = first.gramsPerUnit || (unit === 'quả' ? 55 : 1);
  const weightGrams =
    unit === 'quả' || unit === 'ml'
      ? Math.round((first.defaultAmount || (unit === 'quả' ? 2 : 250)) * gramsPerUnit)
      : first.defaultAmount || 150;
  return {
    foodId: first.id,
    subGroup: first.subGroup,
    weightGrams,
  };
}

export function DayEntryView({
  dateKey,
  previousDateKey,
  mode,
  ageGroup,
  familyMembers,
  existingRecord,
  previousDayRecord,
  existingUtility,
  onSaveDay,
  onSaveUtility,
  onBackToCalendar,
}: DayEntryViewProps) {
  const [yearNum, monthNum, dayNum] = dateKey.split('-').map(Number);
  const monthKey = dateKey.slice(0, 7);
  const daysInMonth = new Date(yearNum, monthNum, 0).getDate();
  const isLastDay = dayNum === daysInMonth;

  const allMemberIds = useMemo(() => familyMembers.map((m) => m.id), [familyMembers]);

  const [selectedMemberFilter, setSelectedMemberFilter] = useState<string>('all');
  const [mealCount, setMealCount] = useState<number>(() => existingRecord?.mealCount || 3);
  const [meals, setMeals] = useState<MealEntry[]>(() => {
    if (existingRecord?.meals && existingRecord.meals.length > 0) {
      return existingRecord.meals;
    }
    return createDefaultMeals(existingRecord?.mealCount || 3, allMemberIds);
  });
  const [transports, setTransports] = useState<TransportEntry[]>(
    () => existingRecord?.transports || []
  );

  const [utilityOpen, setUtilityOpen] = useState<boolean>(
    () => isLastDay || hasUtilityData(existingUtility)
  );
  const [electricityMode, setElectricityMode] = useState<ElectricityMode>(() =>
    resolveElectricityMode(existingUtility)
  );
  const [electricityAmountVnd, setElectricityAmountVnd] = useState<number>(
    () => existingUtility?.electricityAmountVnd || 0
  );
  const [electricityPricePerKwh, setElectricityPricePerKwh] = useState<number>(
    () => existingUtility?.electricityPricePerKwh || 3000
  );
  const [electricityDirectKwh, setElectricityDirectKwh] = useState<number>(
    () => existingUtility?.electricityDirectKwh || 0
  );
  const [electricityVatPercent, setElectricityVatPercent] = useState<number>(
    () => existingUtility?.electricityVatPercent ?? 8
  );

  const [waterMode, setWaterMode] = useState<WaterMode>(() => resolveWaterMode(existingUtility));
  const [waterAmountVnd, setWaterAmountVnd] = useState<number>(
    () => existingUtility?.waterAmountVnd || 0
  );
  const [waterPricePerM3, setWaterPricePerM3] = useState<number>(
    () => existingUtility?.waterPricePerM3 || 10000
  );
  const [waterDirectM3, setWaterDirectM3] = useState<number>(
    () => existingUtility?.waterDirectM3 || 0
  );
  const [waterHouseholdCount, setWaterHouseholdCount] = useState<number>(
    () => existingUtility?.waterHouseholdCount || Math.max(1, familyMembers.length || 4)
  );

  const [saveToast, setSaveToast] = useState<string | null>(null);

  useEffect(() => {
    const nextMealCount = existingRecord?.mealCount || 3;
    setMealCount(nextMealCount);
    setMeals(
      existingRecord?.meals && existingRecord.meals.length > 0
        ? existingRecord.meals
        : createDefaultMeals(nextMealCount, allMemberIds)
    );
    setTransports(existingRecord?.transports || []);
    setUtilityOpen(isLastDay || hasUtilityData(existingUtility));
    setElectricityMode(resolveElectricityMode(existingUtility));
    setElectricityAmountVnd(existingUtility?.electricityAmountVnd || 0);
    setElectricityPricePerKwh(existingUtility?.electricityPricePerKwh || 3000);
    setElectricityDirectKwh(existingUtility?.electricityDirectKwh || 0);
    setElectricityVatPercent(existingUtility?.electricityVatPercent ?? 8);
    setWaterMode(resolveWaterMode(existingUtility));
    setWaterAmountVnd(existingUtility?.waterAmountVnd || 0);
    setWaterPricePerM3(existingUtility?.waterPricePerM3 || 10000);
    setWaterDirectM3(existingUtility?.waterDirectM3 || 0);
    setWaterHouseholdCount(
      existingUtility?.waterHouseholdCount || Math.max(1, familyMembers.length || 4)
    );
    setSaveToast(null);
  }, [dateKey, existingRecord, existingUtility, isLastDay, allMemberIds, familyMembers.length]);

  const activeMember =
    mode === 'family' && selectedMemberFilter !== 'all'
      ? familyMembers.find((m) => m.id === selectedMemberFilter)
      : undefined;

  const defaultParticipantIds = useMemo(() => {
    if (mode !== 'family') return [];
    if (activeMember) return [activeMember.id];
    return allMemberIds;
  }, [mode, activeMember, allMemberIds]);

  const draftRecord: DailyRecord = useMemo(
    () => ({
      dateKey,
      mode,
      memberId: activeMember?.id || 'self',
      ageGroup,
      mealCount,
      meals,
      transports,
      updatedAt: new Date().toISOString(),
    }),
    [dateKey, mode, activeMember, ageGroup, mealCount, meals, transports]
  );

  const draftUtility: MonthlyUtilityRecord = useMemo(
    () => ({
      monthKey,
      electricityAmountVnd,
      electricityPricePerKwh,
      electricityMode,
      electricityDirectKwh,
      electricityVatPercent,
      waterAmountVnd,
      waterPricePerM3,
      waterMode,
      waterDirectM3,
      waterHouseholdCount,
      updatedAt: new Date().toISOString(),
    }),
    [
      monthKey,
      electricityAmountVnd,
      electricityPricePerKwh,
      electricityMode,
      electricityDirectKwh,
      electricityVatPercent,
      waterAmountVnd,
      waterPricePerM3,
      waterMode,
      waterDirectM3,
      waterHouseholdCount,
    ]
  );

  const daySummary = useMemo(
    () => computeDaySummary(draftRecord, familyMembers.length || 1),
    [draftRecord, familyMembers.length]
  );
  const prevSummary = useMemo(
    () => computeDaySummary(previousDayRecord, familyMembers.length || 1),
    [previousDayRecord, familyMembers.length]
  );
  const utilSummary = useMemo(() => computeUtilitySummary(draftUtility), [draftUtility]);
  const memberBreakdown = useMemo(
    () => (mode === 'family' ? computeMemberBreakdown(draftRecord, familyMembers) : []),
    [mode, draftRecord, familyMembers]
  );

  const evaluation = useMemo(
    () =>
      evaluateDay(
        draftRecord,
        mode,
        ageGroup,
        familyMembers,
        utilityOpen && hasUtilityData(draftUtility) ? draftUtility : undefined
      ),
    [draftRecord, mode, ageGroup, familyMembers, utilityOpen, draftUtility]
  );

  const [, prevM, prevD] = previousDateKey.split('-').map(Number);
  const prevLabel = `hôm qua (${prevD}/${prevM})`;
  const comparison = useMemo(
    () =>
      comparePeriods({
        currentCo2eKg: daySummary.total.co2eKg,
        previousCo2eKg: prevSummary.total.co2eKg,
        hasPreviousData: hasDailyData(previousDayRecord),
        previousLabel: prevLabel,
      }),
    [daySummary.total.co2eKg, prevSummary.total.co2eKg, previousDayRecord, prevLabel]
  );

  const evalStyle = getEvaluationStyle(evaluation.level);
  const ratioBarPct = Math.min(100, Math.round(evaluation.ratioToTarget * 100));

  const formatParticipants = (ids: string[]) => {
    if (ids.length === 0) return 'Chưa chọn người';
    if (ids.length >= familyMembers.length) return 'Cả gia đình';
    if (ids.length === 1) {
      return familyMembers.find((m) => m.id === ids[0])?.name || '1 người';
    }
    const names = ids
      .map((id) => familyMembers.find((m) => m.id === id)?.name)
      .filter(Boolean)
      .join(', ');
    return `Nhóm ${ids.length} người (${names})`;
  };

  const handleChangeMealCount = (nextCount: number) => {
    const clamped = Math.max(1, Math.min(8, nextCount));
    setMealCount(clamped);
    setMeals((prev) => {
      if (clamped === prev.length) return prev;
      if (clamped < prev.length) return prev.slice(0, clamped);
      const extra = Array.from({ length: clamped - prev.length }).map((_, i) => {
        const idx = prev.length + i;
        return {
          id: `meal_${Date.now().toString(36)}_${idx}`,
          label: DEFAULT_MEAL_LABELS[idx] || `Bữa phụ ${idx + 1}`,
          shareType: (defaultParticipantIds.length === 1 ? 'individual' : 'shared') as
            | 'individual'
            | 'shared',
          participantIds: [...defaultParticipantIds],
          items: [],
        };
      });
      return [...prev, ...extra];
    });
  };

  const handleAddSnackMeal = () => {
    if (meals.length >= 8) return;
    handleChangeMealCount(meals.length + 1);
  };

  const handleAddFoodItem = (mealId: string, category: FoodCategory) => {
    const def = defaultFoodForCategory(category);
    const newItem: MealFoodItem = {
      id: `item_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      category,
      subGroup: def.subGroup,
      foodId: def.foodId,
      weightGrams: def.weightGrams,
    };
    setMeals((prev) =>
      prev.map((m) => (m.id === mealId ? { ...m, items: [...m.items, newItem] } : m))
    );
  };

  const handleUpdateFoodItem = (
    mealId: string,
    itemId: string,
    patch: Partial<MealFoodItem>
  ) => {
    setMeals((prev) =>
      prev.map((m) =>
        m.id === mealId
          ? {
              ...m,
              items: m.items.map((it) => (it.id === itemId ? { ...it, ...patch } : it)),
            }
          : m
      )
    );
  };

  const handleRemoveFoodItem = (mealId: string, itemId: string) => {
    setMeals((prev) =>
      prev.map((m) =>
        m.id === mealId ? { ...m, items: m.items.filter((it) => it.id !== itemId) } : m
      )
    );
  };

  const toggleMealParticipant = (mealId: string, memberId: string) => {
    setMeals((prev) =>
      prev.map((m) => {
        if (m.id !== mealId) return m;
        const curr = getMealParticipants(m, familyMembers);
        const exists = curr.includes(memberId);
        const nextIds = exists ? curr.filter((id) => id !== memberId) : [...curr, memberId];
        return {
          ...m,
          shareType: nextIds.length === 1 ? 'individual' : 'shared',
          participantIds: nextIds,
        };
      })
    );
  };

  const setAllMealParticipants = (mealId: string, selectAll: boolean) => {
    setMeals((prev) =>
      prev.map((m) =>
        m.id === mealId
          ? {
              ...m,
              shareType: 'shared',
              participantIds: selectAll ? [...allMemberIds] : [],
            }
          : m
      )
    );
  };

  const handleAddTransport = () => {
    const newTr: TransportEntry = {
      id: `tr_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
      ownership: 'personal',
      energy: 'fuel',
      optionId: 'fuel_motorbike_km',
      amount: 10,
      selected: true,
      participantIds: [...defaultParticipantIds],
    };
    setTransports((prev) => [...prev, newTr]);
  };

  const handleUpdateTransport = (trId: string, patch: Partial<TransportEntry>) => {
    setTransports((prev) =>
      prev.map((tr) => {
        if (tr.id !== trId) return tr;
        const next = { ...tr, ...patch };
        if (next.ownership === 'public' && next.energy === 'human') {
          next.energy = 'electric';
        }
        if (patch.ownership !== undefined || patch.energy !== undefined) {
          const matching = TRANSPORT_OPTIONS.filter(
            (o) => o.ownership === next.ownership && o.energy === next.energy
          );
          if (matching.length > 0 && !matching.some((o) => o.id === next.optionId)) {
            next.optionId = matching[0].id;
          }
        }
        return next;
      })
    );
  };

  const handleRemoveTransport = (trId: string) => {
    setTransports((prev) => prev.filter((tr) => tr.id !== trId));
  };

  const toggleTransportParticipant = (trId: string, memberId: string) => {
    setTransports((prev) =>
      prev.map((tr) => {
        if (tr.id !== trId) return tr;
        const curr = getTransportParticipants(tr, familyMembers);
        const nextIds = curr.includes(memberId)
          ? curr.filter((id) => id !== memberId)
          : [...curr, memberId];
        return { ...tr, participantIds: nextIds };
      })
    );
  };

  const visibleMeals = useMemo(() => {
    if (mode !== 'family' || !activeMember) return meals;
    return meals.filter((m) => getMealParticipants(m, familyMembers).includes(activeMember.id));
  }, [mode, activeMember, meals, familyMembers]);

  const visibleTransports = useMemo(() => {
    if (mode !== 'family' || !activeMember) return transports;
    return transports.filter((tr) =>
      getTransportParticipants(tr, familyMembers).includes(activeMember.id)
    );
  }, [mode, activeMember, transports, familyMembers]);

  const handleSaveAll = () => {
    onSaveDay(draftRecord);
    if (utilityOpen || hasUtilityData(draftUtility)) {
      onSaveUtility(draftUtility);
    }
    setSaveToast(`Đã lưu dữ liệu sinh hoạt ngày ${dayNum}/${monthNum}/${yearNum}`);
    setTimeout(() => setSaveToast(null), 3500);
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <button
            type="button"
            onClick={onBackToCalendar}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Quay lại cuốn lịch</span>
          </button>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Nhập sinh hoạt ngày {dayNum}/{monthNum}/{yearNum}
          </h1>
          <p className="text-xs text-slate-600">
            {mode === 'personal'
              ? `Cá nhân · ${ageGroup === 'adult' ? 'Người lớn (≥ 15 tuổi)' : 'Trẻ em (< 15 tuổi)'}`
              : `Gia đình · ${familyMembers.length} thành viên`}
            {isLastDay && ' · Hôm nay là ngày cuối tháng (có mục Điện & Nước)'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleSaveAll}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-emerald-800 rounded-xl hover:bg-emerald-900 transition-colors shrink-0"
        >
          <Save className="w-4 h-4" />
          <span>Lưu dữ liệu ngày này</span>
        </button>
      </div>

      {saveToast && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-semibold text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-700" />
          <span>{saveToast}</span>
        </div>
      )}

      {mode === 'family' && familyMembers.length > 0 && (
        <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-800 shrink-0">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-900">
                Chọn người xem &amp; nhập hoạt động trong gia đình
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {activeMember
                  ? `Đang lọc hoạt động của ${activeMember.name} · Bữa ăn/chuyến đi thêm mới sẽ tự gắn cho ${activeMember.name}.`
                  : 'Mỗi bữa ăn và phương tiện đều có mục chọn người tham gia (1 người, nhóm nhiều người hoặc cả nhà).'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setSelectedMemberFilter('all')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                selectedMemberFilter === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Cả gia đình ({familyMembers.length})
            </button>
            {familyMembers.map((member) => (
              <button
                key={member.id}
                type="button"
                onClick={() => setSelectedMemberFilter(member.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  selectedMemberFilter === member.id
                    ? 'bg-teal-800 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {member.name}
              </button>
            ))}
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-8">
          {/* 1. Bữa ăn & Thực phẩm */}
          <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-800">
                  <Utensils className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    1. Số bữa ăn &amp; Bảng thông tin thực phẩm
                  </h2>
                  <p className="text-xs text-slate-500">
                    Đầy đủ 8 nhóm (gồm Tinh bột, Ăn vặt &amp; Đồ uống ngoài), tự nhận đơn vị g, ml (sữa &amp; đồ uống) hoặc quả (trứng).
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <label className="text-xs font-semibold text-slate-700">Số bữa ăn:</label>
                <select
                  aria-label="Số bữa ăn trong ngày"
                  value={mealCount}
                  onChange={(e) => handleChangeMealCount(Number(e.target.value))}
                  className="px-3 py-1.5 text-sm font-mono font-semibold bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                    <option key={n} value={n}>
                      {n} bữa
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-6">
              {visibleMeals.length === 0 && meals.length > 0 && activeMember ? (
                <div className="text-xs text-slate-600 py-6 px-4 text-center border border-dashed border-slate-300 rounded-xl bg-slate-50/60 space-y-3">
                  <p>
                    Chưa có bữa ăn nào có <strong className="text-slate-900">{activeMember.name}</strong> tham gia.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    {meals.length < 8 && (
                      <button
                        type="button"
                        onClick={() => handleChangeMealCount(meals.length + 1)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-teal-800 rounded-lg hover:bg-teal-900"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Thêm bữa cho {activeMember.name}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setSelectedMemberFilter('all')}
                      className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
                    >
                      Xem tất cả bữa của gia đình
                    </button>
                  </div>
                </div>
              ) : (
                visibleMeals.map((meal, idx) => {
                  const participants = getMealParticipants(meal, familyMembers);
                  const allSelected =
                    familyMembers.length > 0 && participants.length >= familyMembers.length;

                  return (
                    <div
                      key={meal.id}
                      className="border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4 bg-slate-50/40"
                    >
                      <div className="flex flex-col gap-3">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <span className="font-mono text-xs font-semibold text-slate-500">
                              0{idx + 1}
                            </span>
                            <input
                              type="text"
                              value={meal.label}
                              onChange={(e) =>
                                setMeals((prev) =>
                                  prev.map((m) =>
                                    m.id === meal.id ? { ...m, label: e.target.value } : m
                                  )
                                )
                              }
                              className="font-display text-sm font-bold text-slate-900 bg-transparent border-b border-transparent hover:border-slate-300 focus:border-emerald-700 focus:outline-none px-1 py-0.5"
                            />
                          </div>
                          {mode === 'family' && familyMembers.length > 0 && (
                            <span className="text-xs text-slate-600 font-medium">
                              {formatParticipants(participants)}
                            </span>
                          )}
                        </div>

                        {mode === 'family' && familyMembers.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-200/80">
                            <span className="text-[11px] font-semibold text-slate-600 mr-1">
                              Ai tham gia:
                            </span>
                            {familyMembers.map((member) => {
                              const checked = participants.includes(member.id);
                              return (
                                <button
                                  key={member.id}
                                  type="button"
                                  onClick={() => toggleMealParticipant(meal.id, member.id)}
                                  className={`px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors ${
                                    checked
                                      ? 'bg-teal-800 border-teal-800 text-white'
                                      : 'bg-white border-slate-300 text-slate-600 hover:bg-slate-100'
                                  }`}
                                >
                                  {member.name}
                                </button>
                              );
                            })}
                            <button
                              type="button"
                              onClick={() => setAllMealParticipants(meal.id, !allSelected)}
                              className="ml-auto px-2.5 py-1 text-[11px] font-semibold text-teal-800 hover:underline"
                            >
                              {allSelected ? 'Bỏ chọn hết' : 'Tích cả nhà'}
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {(Object.keys(FOOD_CATEGORY_LABELS) as FoodCategory[]).map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => handleAddFoodItem(meal.id, cat)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-900 bg-white border border-slate-300 rounded-lg hover:bg-emerald-50 hover:border-emerald-300 transition-colors"
                          >
                            <Plus className="w-3 h-3" />
                            <span>{FOOD_CATEGORY_LABELS[cat]}</span>
                          </button>
                        ))}
                      </div>

                      {meal.items.length === 0 ? (
                        <div className="text-xs text-slate-400 py-4 text-center border border-dashed border-slate-200 rounded-lg bg-white">
                          Chưa có món ăn trong bữa này. Hãy bấm nút nhóm thực phẩm ở trên để thêm món.
                        </div>
                      ) : (
                        <div className="overflow-x-auto border border-slate-200 rounded-lg bg-white">
                          <table className="w-full text-left text-xs">
                            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                              <tr>
                                <th className="py-2.5 px-3 font-semibold">Nhóm</th>
                                <th className="py-2.5 px-3 font-semibold">Phân loại &amp; Tên thực phẩm</th>
                                <th className="py-2.5 px-3 font-semibold w-40">Khối lượng / Số lượng</th>
                                <th className="py-2.5 px-3 w-10" />
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {meal.items.map((item) => {
                                const catOptions = FOOD_OPTIONS.filter(
                                  (f) => f.category === item.category
                                );
                                const subFiltered =
                                  (item.category === 'vegetable' || item.category === 'fruit') &&
                                  item.subGroup
                                    ? catOptions.filter((f) => f.subGroup === item.subGroup)
                                    : catOptions;
                                const currentFood = resolveFoodOption(item.foodId) || catOptions[0];
                                const unit = currentFood?.inputUnit || 'g';
                                const isEgg = unit === 'quả';
                                const isLiquid = unit === 'ml';
                                const gramsPerUnit = currentFood?.gramsPerUnit || (isEgg ? 55 : 1);
                                const displayVal =
                                  isEgg || isLiquid
                                    ? Math.max(0, Math.round(item.weightGrams / gramsPerUnit))
                                    : item.weightGrams;

                                return (
                                  <tr key={item.id} className="hover:bg-slate-50/70">
                                    <td className="py-2.5 px-3 font-medium text-slate-700 whitespace-nowrap">
                                      {FOOD_CATEGORY_LABELS[item.category]}
                                    </td>
                                    <td className="py-2.5 px-3">
                                      <div className="flex flex-col sm:flex-row gap-2">
                                        {item.category === 'vegetable' && (
                                          <select
                                            aria-label="Phân nhóm rau"
                                            value={item.subGroup || 'leafy'}
                                            onChange={(e) => {
                                              const nextSub = e.target.value as VegSubGroup;
                                              const firstMatch = FOOD_OPTIONS.find(
                                                (f) =>
                                                  f.category === 'vegetable' && f.subGroup === nextSub
                                              );
                                              handleUpdateFoodItem(meal.id, item.id, {
                                                subGroup: nextSub,
                                                foodId: firstMatch?.id || item.foodId,
                                                weightGrams:
                                                  firstMatch?.defaultAmount || item.weightGrams,
                                              });
                                            }}
                                            className="px-2 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-700"
                                          >
                                            {(
                                              [
                                                'leafy',
                                                'fruiting_flower',
                                                'legume',
                                                'root',
                                                'herb_spice',
                                              ] as VegSubGroup[]
                                            ).map((sg) => (
                                              <option key={sg} value={sg}>
                                                {VEG_SUBGROUP_LABELS[sg]}
                                              </option>
                                            ))}
                                          </select>
                                        )}

                                        {item.category === 'fruit' && (
                                          <select
                                            aria-label="Phân nhóm trái cây"
                                            value={item.subGroup || 'everyday'}
                                            onChange={(e) => {
                                              const nextSub = e.target.value as FruitSubGroup;
                                              const firstMatch = FOOD_OPTIONS.find(
                                                (f) => f.category === 'fruit' && f.subGroup === nextSub
                                              );
                                              handleUpdateFoodItem(meal.id, item.id, {
                                                subGroup: nextSub,
                                                foodId: firstMatch?.id || item.foodId,
                                              });
                                            }}
                                            className="px-2 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-700"
                                          >
                                            {(
                                              [
                                                'everyday',
                                                'citrus',
                                                'seasonal',
                                                'imported_processed',
                                              ] as FruitSubGroup[]
                                            ).map((sg) => (
                                              <option key={sg} value={sg}>
                                                {FRUIT_SUBGROUP_LABELS[sg]}
                                              </option>
                                            ))}
                                          </select>
                                        )}

                                        <select
                                          aria-label="Chọn loại thực phẩm"
                                          value={currentFood?.id || item.foodId}
                                          onChange={(e) => {
                                            const nextFood = FOOD_OPTIONS.find(
                                              (f) => f.id === e.target.value
                                            );
                                            const nextUnit = nextFood?.inputUnit || 'g';
                                            const nextGramsPerUnit =
                                              nextFood?.gramsPerUnit || (nextUnit === 'quả' ? 55 : 1);
                                            const nextWeight =
                                              nextUnit === 'quả' || nextUnit === 'ml'
                                                ? Math.round(
                                                    (nextFood?.defaultAmount ||
                                                      (nextUnit === 'quả' ? 2 : 250)) *
                                                      nextGramsPerUnit
                                                  )
                                                : nextFood?.defaultAmount
                                                  ? nextFood.defaultAmount
                                                  : currentFood?.inputUnit === 'quả' ||
                                                      currentFood?.inputUnit === 'ml'
                                                    ? 150
                                                    : item.weightGrams;
                                            handleUpdateFoodItem(meal.id, item.id, {
                                              foodId: e.target.value,
                                              weightGrams: nextWeight,
                                            });
                                          }}
                                          className="flex-1 px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-700"
                                        >
                                          {(subFiltered.length > 0 ? subFiltered : catOptions).map(
                                            (opt) => (
                                              <option key={opt.id} value={opt.id}>
                                                {opt.name}
                                              </option>
                                            )
                                          )}
                                        </select>
                                      </div>
                                    </td>
                                    <td className="py-2.5 px-3">
                                      <div className="space-y-1.5">
                                        <div className="flex items-center gap-1.5">
                                          <input
                                            type="number"
                                            min={0}
                                            step={isEgg ? 1 : 10}
                                            value={displayVal}
                                            onChange={(e) => {
                                              const val = Math.max(0, Number(e.target.value) || 0);
                                              handleUpdateFoodItem(meal.id, item.id, {
                                                weightGrams:
                                                  isEgg || isLiquid
                                                    ? Math.round(val * gramsPerUnit)
                                                    : val,
                                              });
                                            }}
                                            className="w-20 px-2 py-1.5 text-xs font-mono tabular-nums border border-slate-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-700"
                                          />
                                          <span className="text-slate-700 font-semibold whitespace-nowrap">
                                            {unit}
                                          </span>
                                          {isEgg && (
                                            <span className="text-[11px] text-slate-400 font-mono tabular-nums whitespace-nowrap">
                                              (~{item.weightGrams}g)
                                            </span>
                                          )}
                                        </div>
                                        {isLiquid && (
                                          <div className="flex flex-wrap gap-1">
                                            {[180, 250, 330, 500].map((ml) => (
                                              <button
                                                key={ml}
                                                type="button"
                                                onClick={() =>
                                                  handleUpdateFoodItem(meal.id, item.id, {
                                                    weightGrams: Math.round(ml * gramsPerUnit),
                                                  })
                                                }
                                                className={`px-1.5 py-0.5 text-[10px] font-mono tabular-nums rounded border transition-colors ${
                                                  displayVal === ml
                                                    ? 'bg-emerald-50 border-emerald-300 text-emerald-900 font-semibold'
                                                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                                                }`}
                                              >
                                                {ml}ml
                                              </button>
                                            ))}
                                          </div>
                                        )}
                                      </div>
                                    </td>
                                    <td className="py-2.5 px-2 text-right">
                                      <button
                                        type="button"
                                        onClick={() => handleRemoveFoodItem(meal.id, item.id)}
                                        aria-label="Xóa món"
                                        className="p-1 text-slate-400 hover:text-rose-700 rounded"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  );
                })
              )}

              {meals.length < 8 && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleAddSnackMeal}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Thêm bữa phụ / Ăn uống linh tinh ngoài bữa</span>
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* 2. Giao thông trong ngày */}
          <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-800">
                  <Car className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    2. Giao thông trong ngày (Phương tiện 1, 2, 3...)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Phân loại Công cộng / Cá nhân, nguồn năng lượng Điện / Xăng dầu / Đi bộ – Xe đạp.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleAddTransport}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-teal-800 rounded-lg hover:bg-teal-900 transition-colors shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Thêm phương tiện {transports.length + 1}</span>
              </button>
            </div>

            <div className="space-y-4">
              {visibleTransports.length === 0 ? (
                <div className="text-xs text-slate-500 py-6 text-center border border-dashed border-slate-200 rounded-xl bg-slate-50/50 space-y-2">
                  <p>
                    {activeMember
                      ? `Chưa có phương tiện nào cho ${activeMember.name} trong ngày này.`
                      : 'Chưa có phương tiện di chuyển nào được thêm cho ngày này.'}
                  </p>
                  <button
                    type="button"
                    onClick={handleAddTransport}
                    className="inline-flex items-center gap-1 text-teal-800 font-semibold hover:underline"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Thêm phương tiện di chuyển</span>
                  </button>
                </div>
              ) : (
                visibleTransports.map((tr, idx) => {
                  const participants = getTransportParticipants(tr, familyMembers);
                  const allowedEnergies: TransportEnergy[] =
                    tr.ownership === 'public' ? ['electric', 'fuel'] : ['electric', 'fuel', 'human'];
                  const filteredOpts = TRANSPORT_OPTIONS.filter(
                    (o) => o.ownership === tr.ownership && o.energy === tr.energy
                  );
                  const currentOpt =
                    TRANSPORT_OPTIONS.find((o) => o.id === tr.optionId) ||
                    filteredOpts[0] ||
                    TRANSPORT_OPTIONS[0];

                  return (
                    <div
                      key={tr.id}
                      className="border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4 bg-slate-50/40"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <span className="font-mono text-xs font-semibold text-slate-500">
                            0{idx + 1}
                          </span>
                          <span className="font-display text-sm font-bold text-slate-900">
                            Phương tiện {idx + 1}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveTransport(tr.id)}
                          aria-label="Xóa phương tiện"
                          className="inline-flex items-center gap-1 text-xs text-rose-700 hover:text-rose-900"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Xóa</span>
                        </button>
                      </div>

                      {mode === 'family' && familyMembers.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-200/80">
                          <span className="text-[11px] font-semibold text-slate-600 mr-1">
                            Ai di chuyển:
                          </span>
                          {familyMembers.map((member) => {
                            const checked = participants.includes(member.id);
                            return (
                              <button
                                key={member.id}
                                type="button"
                                onClick={() => toggleTransportParticipant(tr.id, member.id)}
                                className={`px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors ${
                                  checked
                                    ? 'bg-teal-800 border-teal-800 text-white'
                                    : 'bg-white border-slate-300 text-slate-600 hover:bg-slate-100'
                                }`}
                              >
                                {member.name}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="block text-xs text-slate-600">Loại hình phương tiện</label>
                          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg text-xs">
                            {(['public', 'personal'] as TransportOwnership[]).map((own) => (
                              <button
                                key={own}
                                type="button"
                                onClick={() => handleUpdateTransport(tr.id, { ownership: own })}
                                className={`py-1.5 rounded-md font-semibold transition-colors ${
                                  tr.ownership === own
                                    ? 'bg-white text-slate-900 shadow-xs'
                                    : 'text-slate-600 hover:text-slate-900'
                                }`}
                              >
                                {TRANSPORT_OWNERSHIP_LABELS[own]}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label className="block text-xs text-slate-600">Nguồn năng lượng</label>
                          <div className="flex flex-wrap gap-1 p-1 bg-slate-100 rounded-lg text-xs">
                            {allowedEnergies.map((eng) => (
                              <button
                                key={eng}
                                type="button"
                                onClick={() => handleUpdateTransport(tr.id, { energy: eng })}
                                className={`flex-1 py-1.5 px-2 rounded-md font-semibold transition-colors whitespace-nowrap ${
                                  tr.energy === eng
                                    ? 'bg-white text-slate-900 shadow-xs'
                                    : 'text-slate-600 hover:text-slate-900'
                                }`}
                              >
                                {eng === 'human' ? 'Đi bộ / Xe đạp' : TRANSPORT_ENERGY_LABELS[eng]}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                        <div className="sm:col-span-8 space-y-1">
                          <label className="block text-xs text-slate-600">Chọn phương tiện cụ thể</label>
                          <select
                            aria-label="Phương tiện cụ thể"
                            value={currentOpt.id}
                            onChange={(e) =>
                              handleUpdateTransport(tr.id, { optionId: e.target.value })
                            }
                            className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-700"
                          >
                            {filteredOpts.map((opt) => (
                              <option key={opt.id} value={opt.id}>
                                {opt.name}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="sm:col-span-4 space-y-1">
                          <label className="block text-xs text-slate-600">
                            {currentOpt.unitLabel === 'lít'
                              ? 'Lượng nhiên liệu'
                              : 'Quãng đường đi'}
                          </label>
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              min={0}
                              step={0.5}
                              value={tr.amount}
                              onChange={(e) =>
                                handleUpdateTransport(tr.id, {
                                  amount: Math.max(0, Number(e.target.value) || 0),
                                })
                              }
                              placeholder="0"
                              className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-700"
                            />
                            <span className="text-xs font-semibold text-slate-700 whitespace-nowrap">
                              {currentOpt.unitLabel}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>

          {/* 3. Điện & Nước cuối tháng */}
          <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-800">
                  <Zap className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    3. Điện &amp; Nước cuối tháng ({monthNum}/{yearNum})
                  </h2>
                  <p className="text-xs text-slate-500">
                    {isLastDay
                      ? 'Hôm nay là ngày cuối tháng — hãy điền số tiền điện và nước để tính phát thải năng lượng tháng này.'
                      : 'Thường điền vào ngày cuối tháng. Bạn vẫn có thể mở để nhập hoặc cập nhật hóa đơn tháng này.'}
                  </p>
                </div>
              </div>

              {!isLastDay && (
                <button
                  type="button"
                  onClick={() => setUtilityOpen((prev) => !prev)}
                  className="px-3 py-1.5 text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-200 rounded-lg hover:bg-amber-100 whitespace-nowrap"
                >
                  {utilityOpen ? 'Thu gọn Điện & Nước' : 'Mở nhập Điện & Nước'}
                </button>
              )}
            </div>

            {utilityOpen && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Điện */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-semibold text-sm text-slate-900">
                      <Zap className="w-4 h-4 text-amber-700" />
                      <span>Hóa đơn Điện tháng {monthNum}</span>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <div>
                      <label className="block text-xs text-slate-600 mb-1">
                        Cách tính giá điện Việt Nam
                      </label>
                      <select
                        aria-label="Cách tính giá điện"
                        value={electricityMode}
                        onChange={(e) => setElectricityMode(e.target.value as ElectricityMode)}
                        className="w-full px-3 py-2 text-xs font-medium bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-700"
                      >
                        <option value="vn_tiered_5">
                          Bậc thang EVN 5 bậc (QĐ mới, tự tách bậc từ tiền)
                        </option>
                        <option value="vn_tiered_6">
                          Bậc thang EVN 6 bậc (Biểu giá 6 bậc cũ + VAT)
                        </option>
                        <option value="flat_rate">
                          Đơn giá cố định (Nhà trọ / tự nhập đ/kWh)
                        </option>
                        <option value="direct_kwh">
                          Nhập trực tiếp số kWh ghi trên hóa đơn
                        </option>
                      </select>
                    </div>

                    {electricityMode === 'direct_kwh' ? (
                      <div>
                        <label className="block text-xs text-slate-600 mb-1">
                          Sản lượng điện tiêu thụ trên hóa đơn (kWh)
                        </label>
                        <input
                          type="number"
                          min={0}
                          step={1}
                          value={electricityDirectKwh}
                          onChange={(e) =>
                            setElectricityDirectKwh(Math.max(0, Number(e.target.value) || 0))
                          }
                          className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg"
                        />
                      </div>
                    ) : (
                      <>
                        <div>
                          <label className="block text-xs text-slate-600 mb-1">
                            Tổng số tiền điện phải trả trên hóa đơn (VNĐ)
                          </label>
                          <input
                            type="number"
                            min={0}
                            step={10000}
                            value={electricityAmountVnd}
                            onChange={(e) =>
                              setElectricityAmountVnd(Math.max(0, Number(e.target.value) || 0))
                            }
                            className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg"
                          />
                        </div>

                        {electricityMode === 'flat_rate' ? (
                          <div>
                            <label className="block text-xs text-slate-600 mb-1">
                              Đơn giá cố định (VNĐ / kWh)
                            </label>
                            <input
                              type="number"
                              min={1}
                              step={100}
                              value={electricityPricePerKwh}
                              onChange={(e) =>
                                setElectricityPricePerKwh(Math.max(1, Number(e.target.value) || 1))
                              }
                              className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg"
                            />
                          </div>
                        ) : (
                          <div>
                            <label className="block text-xs text-slate-600 mb-1">
                              Thuế VAT trong hóa đơn EVN
                            </label>
                            <select
                              aria-label="Thuế VAT điện"
                              value={electricityVatPercent}
                              onChange={(e) => setElectricityVatPercent(Number(e.target.value))}
                              className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                            >
                              <option value={8}>8% VAT (Áp dụng hiện hành)</option>
                              <option value={10}>10% VAT</option>
                              <option value={0}>0% (Chưa gồm VAT)</option>
                            </select>
                          </div>
                        )}
                      </>
                    )}
                  </div>

                  {utilSummary.electricityBreakdown.length > 0 && (
                    <div className="bg-white border border-slate-200 rounded-lg p-2.5 space-y-1 text-[11px]">
                      <div className="font-semibold text-slate-700">
                        Quy đổi chi tiết theo từng bậc thang:
                      </div>
                      {utilSummary.electricityBreakdown.map((tier) => (
                        <div
                          key={tier.label}
                          className="flex items-center justify-between text-slate-600 font-mono tabular-nums"
                        >
                          <span className="font-sans">{tier.label}</span>
                          <span>
                            {tier.units.toFixed(1)} kWh × {tier.unitPrice.toLocaleString('vi-VN')}đ
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="pt-2 border-t border-slate-200 text-xs text-slate-700 flex items-center justify-between">
                    <span>Sản lượng điện quy đổi:</span>
                    <span className="font-mono font-bold text-slate-900 tabular-nums">
                      {utilSummary.kwh.toFixed(1)} kWh
                    </span>
                  </div>
                </div>

                {/* Nước */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                  <div className="flex items-center gap-2 font-semibold text-sm text-slate-900">
                    <Droplets className="w-4 h-4 text-sky-700" />
                    <span>Hóa đơn Nước tháng {monthNum}</span>
                  </div>

                  <div className="space-y-2.5">
                    <div>
                      <label className="block text-xs text-slate-600 mb-1">
                        Cách tính giá nước sinh hoạt Việt Nam
                      </label>
                      <select
                        aria-label="Cách tính giá nước"
                        value={waterMode}
                        onChange={(e) => setWaterMode(e.target.value as WaterMode)}
                        className="w-full px-3 py-2 text-xs font-medium bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-sky-700"
                      >
                        <option value="vn_hanoi_tiered">
                          Bậc thang Hà Nội (4 bậc + 5% VAT + 10% phí BVMT)
                        </option>
                        <option value="vn_hcm_tiered">
                          Bậc thang TP.HCM (3 bậc theo nhân khẩu + thoát nước)
                        </option>
                        <option value="flat_rate">Đơn giá cố định (Nhà trọ / tự nhập đ/m³)</option>
                        <option value="direct_m3">Nhập trực tiếp số m³ trên hóa đơn</option>
                      </select>
                    </div>

                    {waterMode === 'direct_m3' ? (
                      <div>
                        <label className="block text-xs text-slate-600 mb-1">
                          Lượng nước tiêu thụ trên hóa đơn (m³)
                        </label>
                        <input
                          type="number"
                          min={0}
                          step={0.5}
                          value={waterDirectM3}
                          onChange={(e) =>
                            setWaterDirectM3(Math.max(0, Number(e.target.value) || 0))
                          }
                          className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg"
                        />
                      </div>
                    ) : (
                      <>
                        <div>
                          <label className="block text-xs text-slate-600 mb-1">
                            Tổng số tiền nước trên hóa đơn (VNĐ)
                          </label>
                          <input
                            type="number"
                            min={0}
                            step={5000}
                            value={waterAmountVnd}
                            onChange={(e) =>
                              setWaterAmountVnd(Math.max(0, Number(e.target.value) || 0))
                            }
                            className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg"
                          />
                        </div>

                        {waterMode === 'flat_rate' && (
                          <div>
                            <label className="block text-xs text-slate-600 mb-1">
                              Đơn giá nước cố định (VNĐ / m³)
                            </label>
                            <input
                              type="number"
                              min={1}
                              step={500}
                              value={waterPricePerM3}
                              onChange={(e) =>
                                setWaterPricePerM3(Math.max(1, Number(e.target.value) || 1))
                              }
                              className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg"
                            />
                          </div>
                        )}

                        {waterMode === 'vn_hcm_tiered' && (
                          <div>
                            <label className="block text-xs text-slate-600 mb-1">
                              Số nhân khẩu đăng ký định mức nước (4 m³/người/bậc 1)
                            </label>
                            <input
                              type="number"
                              min={1}
                              max={20}
                              value={waterHouseholdCount}
                              onChange={(e) =>
                                setWaterHouseholdCount(Math.max(1, Number(e.target.value) || 1))
                              }
                              className="w-28 px-3 py-1.5 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg"
                            />
                          </div>
                        )}
                      </>
                    )}
                  </div>

                  {utilSummary.waterBreakdown.length > 0 && (
                    <div className="bg-white border border-slate-200 rounded-lg p-2.5 space-y-1 text-[11px]">
                      <div className="font-semibold text-slate-700">
                        Quy đổi chi tiết theo từng bậc thang:
                      </div>
                      {utilSummary.waterBreakdown.map((tier) => (
                        <div
                          key={tier.label}
                          className="flex items-center justify-between text-slate-600 font-mono tabular-nums"
                        >
                          <span className="font-sans">{tier.label}</span>
                          <span>
                            {tier.units.toFixed(1)} m³ × {tier.unitPrice.toLocaleString('vi-VN')}đ
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="pt-2 border-t border-slate-200 text-xs text-slate-700 flex items-center justify-between">
                    <span>Lượng nước tiêu thụ quy đổi:</span>
                    <span className="font-mono font-bold text-slate-900 tabular-nums">
                      {utilSummary.m3.toFixed(1)} m³
                    </span>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* 4. Tổng kết ngày, Đánh giá CO2e & So sánh hôm qua */}
          <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-xl border flex items-center justify-center ${evalStyle.containerClass} ${evalStyle.textClass}`}
                >
                  {evaluation.level === 'low' && <Leaf className="w-5 h-5" />}
                  {evaluation.level === 'moderate' && <CheckCircle2 className="w-5 h-5" />}
                  {evaluation.level === 'high' && <TriangleAlert className="w-5 h-5" />}
                  {evaluation.level === 'critical' && <ShieldAlert className="w-5 h-5" />}
                  {evaluation.level === 'none' && <Info className="w-5 h-5" />}
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    4. Tổng kết ngày, Đánh giá CO₂e &amp; So sánh hôm qua
                  </h2>
                  <p className="text-xs text-slate-500">
                    Đánh giá mức phát thải trong ngày so với ngưỡng chuẩn, đối chiếu với {prevLabel}{' '}
                    và đề xuất giải pháp cải thiện.
                  </p>
                </div>
              </div>
            </div>

            <div className={`border rounded-xl p-4 sm:p-5 space-y-3 ${evalStyle.containerClass}`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className={`font-display text-sm sm:text-base font-bold ${evalStyle.textClass}`}>
                  Đánh giá: {evaluation.label}
                </span>
                <span className="font-mono text-xs sm:text-sm font-semibold tabular-nums text-slate-800">
                  {evaluation.actualCo2eKg.toFixed(2)} / {evaluation.targetCo2eKg.toFixed(1)} kg CO₂e/ngày
                </span>
              </div>

              <div className="space-y-1.5">
                <div className="h-2.5 w-full bg-white/90 border border-slate-200 rounded-md overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${evalStyle.barClass}`}
                    style={{
                      width: `${evaluation.actualCo2eKg > 0 ? Math.max(4, ratioBarPct) : 0}%`,
                    }}
                  />
                </div>
                <div className="flex items-center justify-between text-xs text-slate-700">
                  <span>{evaluation.summaryText}</span>
                  {evaluation.actualCo2eKg > 0 && (
                    <span className="font-mono font-semibold tabular-nums shrink-0 ml-2">
                      {Math.round(evaluation.ratioToTarget * 100)}% ngưỡng
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div
              className={`border rounded-xl p-4 sm:p-5 space-y-3 ${
                comparison.direction === 'down'
                  ? 'bg-emerald-50/50 border-emerald-200'
                  : comparison.direction === 'up'
                    ? 'bg-amber-50/60 border-amber-200'
                    : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {comparison.direction === 'down' && (
                    <TrendingDown className="w-4 h-4 text-emerald-800 shrink-0" />
                  )}
                  {comparison.direction === 'up' && (
                    <TrendingUp className="w-4 h-4 text-amber-800 shrink-0" />
                  )}
                  {(comparison.direction === 'same' || comparison.direction === 'no-prev') && (
                    <Info className="w-4 h-4 text-slate-600 shrink-0" />
                  )}
                  <h3 className="font-display text-sm font-bold text-slate-900">
                    So sánh với {prevLabel}
                  </h3>
                </div>
                <span className="font-mono text-xs font-semibold tabular-nums text-slate-700">
                  {comparison.hasPreviousData
                    ? `Hôm nay ${daySummary.total.co2eKg.toFixed(2)} kg · Hôm qua ${prevSummary.total.co2eKg.toFixed(2)} kg`
                    : 'Chưa có dữ liệu hôm qua'}
                </span>
              </div>

              <p className="text-xs font-medium text-slate-800">{comparison.headline}</p>
              <p className="text-xs text-slate-600">{comparison.detail}</p>

              {comparison.hasPreviousData && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-slate-200/80 text-xs">
                  <div className="bg-white border border-slate-200 rounded-lg px-3 py-2 flex items-center justify-between">
                    <span className="text-slate-600">Thực phẩm</span>
                    <span className="font-mono font-semibold tabular-nums text-slate-900">
                      {daySummary.food.co2eKg.toFixed(2)} vs {prevSummary.food.co2eKg.toFixed(2)} kg
                    </span>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-lg px-3 py-2 flex items-center justify-between">
                    <span className="text-slate-600">Giao thông</span>
                    <span className="font-mono font-semibold tabular-nums text-slate-900">
                      {daySummary.transport.co2eKg.toFixed(2)} vs{' '}
                      {prevSummary.transport.co2eKg.toFixed(2)} kg
                    </span>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-lg px-3 py-2 flex items-center justify-between">
                    <span className="text-slate-600">Khí CH₄</span>
                    <span className="font-mono font-semibold tabular-nums text-slate-900">
                      {daySummary.total.ch4Grams.toFixed(0)} vs{' '}
                      {prevSummary.total.ch4Grams.toFixed(0)} g
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-3">
              <div className="text-xs font-semibold text-slate-700">
                Gợi ý điều chỉnh dành riêng cho dữ liệu ngày {dayNum}/{monthNum}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {evaluation.advices.map((adv, idx) => (
                  <div
                    key={`${adv.title}-${idx}`}
                    className="border border-slate-200 rounded-xl p-4 bg-slate-50/50 space-y-2 flex flex-col justify-between"
                  >
                    <div className="space-y-1.5">
                      <h3 className="font-display text-sm font-bold text-slate-900">
                        {adv.title}
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed">{adv.detail}</p>
                    </div>
                    {adv.potentialSavingText && (
                      <div className="pt-2 border-t border-slate-200 text-xs font-semibold text-emerald-800 font-mono tabular-nums">
                        {adv.potentialSavingText}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* Sticky Sidebar Summary */}
        <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div className="border-b border-slate-200 pb-4 space-y-3">
              <div>
                <div className="text-xs text-slate-500">Kết quả phát thải trong ngày</div>
                <div className="font-mono text-3xl font-bold text-emerald-800 tabular-nums mt-1">
                  {daySummary.total.co2eKg.toFixed(3)}{' '}
                  <span className="text-sm font-normal text-slate-500">kg CO₂e</span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Chỉ tính thực phẩm &amp; giao thông ngày {dayNum}/{monthNum}
                </p>
              </div>

              <div className={`border rounded-xl p-3 space-y-1.5 ${evalStyle.containerClass}`}>
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-xs font-bold ${evalStyle.textClass}`}>
                    {evaluation.label}
                  </span>
                  <span className="font-mono text-[11px] font-semibold tabular-nums text-slate-700">
                    Ngưỡng: {evaluation.targetCo2eKg.toFixed(1)} kg
                  </span>
                </div>
                <div className="h-1.5 w-full bg-white/90 rounded-sm overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${evalStyle.barClass}`}
                    style={{
                      width: `${evaluation.actualCo2eKg > 0 ? Math.max(4, ratioBarPct) : 0}%`,
                    }}
                  />
                </div>
                <div className="pt-1 text-[11px] text-slate-700 font-medium">
                  {comparison.hasPreviousData ? (
                    <span className="font-mono tabular-nums">
                      So với hôm qua: {comparison.deltaKg <= 0 ? '↓ ' : '↑ +'}
                      {Math.abs(comparison.deltaKg).toFixed(2)} kg (
                      {comparison.deltaPercent === null
                        ? '0%'
                        : `${comparison.deltaPercent > 0 ? '+' : ''}${comparison.deltaPercent}%`}
                      )
                    </span>
                  ) : (
                    <span>Chưa có dữ liệu hôm qua để so sánh</span>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-slate-700">
                Chi tiết từng loại khí gây ô nhiễm
              </div>
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl text-xs">
                {[
                  { label: 'CO₂ (Carbon dioxide)', val: daySummary.total.co2Grams },
                  { label: 'CH₄ (Methane)', val: daySummary.total.ch4Grams },
                  { label: 'SO₂ (Sulfur dioxide)', val: daySummary.total.so2Grams },
                  { label: 'N₂O (Nitrous oxide)', val: daySummary.total.n2oGrams },
                  { label: 'NOₓ (Nitrogen oxides)', val: daySummary.total.noxGrams },
                ].map((gas) => (
                  <div key={gas.label} className="px-3.5 py-2.5 flex items-center justify-between">
                    <span className="text-slate-600">{gas.label}</span>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {formatGasMass(gas.val)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between text-slate-700">
                <span>Từ Bữa ăn &amp; Thực phẩm</span>
                <span className="font-mono font-semibold tabular-nums">
                  {daySummary.food.co2eKg.toFixed(3)} kg CO₂e
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-700">
                <span>Từ Giao thông</span>
                <span className="font-mono font-semibold tabular-nums">
                  {daySummary.transport.co2eKg.toFixed(3)} kg CO₂e
                </span>
              </div>

              {mode === 'family' && memberBreakdown.length > 0 && (
                <div className="pt-3 border-t border-slate-200 space-y-2">
                  <div className="text-xs font-semibold text-slate-700">
                    Phát thải quy về từng thành viên
                  </div>
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl text-xs">
                    {memberBreakdown.map((item) => {
                      const isActive = selectedMemberFilter === item.member.id;
                      return (
                        <button
                          key={item.member.id}
                          type="button"
                          onClick={() =>
                            setSelectedMemberFilter((prev) =>
                              prev === item.member.id ? 'all' : item.member.id
                            )
                          }
                          className={`w-full px-3 py-2 flex items-center justify-between gap-2 text-left transition-colors ${
                            isActive
                              ? 'bg-teal-50 text-teal-900'
                              : 'hover:bg-slate-50 text-slate-700'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="font-semibold text-slate-900 truncate">
                              {item.member.name}
                            </div>
                            <div className="text-[11px] text-slate-500">
                              {item.mealCount} bữa · {item.transportCount} chuyến đi
                            </div>
                          </div>
                          <span className="font-mono font-semibold text-emerald-900 tabular-nums shrink-0">
                            {item.total.co2eKg.toFixed(2)} kg
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {utilityOpen && hasUtilityData(draftUtility) && (
                <div className="pt-2 border-t border-slate-200 space-y-1.5">
                  <div className="text-slate-500 font-medium">
                    Phát thải Điện &amp; Nước tháng {monthNum}:
                  </div>
                  <div className="flex items-center justify-between text-amber-900">
                    <span>Điện ({utilSummary.kwh.toFixed(1)} kWh)</span>
                    <span className="font-mono font-semibold tabular-nums">
                      {utilSummary.electricity.co2eKg.toFixed(2)} kg CO₂e
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sky-900">
                    <span>Nước ({utilSummary.m3.toFixed(1)} m³)</span>
                    <span className="font-mono font-semibold tabular-nums">
                      {utilSummary.water.co2eKg.toFixed(2)} kg CO₂e
                    </span>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleSaveAll}
              className="w-full py-3 text-sm font-semibold text-white bg-emerald-800 rounded-xl hover:bg-emerald-900 transition-colors"
            >
              Lưu &amp; Cập nhật lịch
            </button>
          </div>
        </aside>
      </div>
    </main>
  );
}
