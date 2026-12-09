import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Info,
  Leaf,
  ShieldAlert,
  Trees,
  TrendingDown,
  TrendingUp,
  TriangleAlert,
  Users,
} from 'lucide-react';
import {
  comparePeriods,
  computeDaySummary,
  computeMemberBreakdown,
  computePeriodSummary,
  computeUtilitySummary,
  emptyGases,
  evaluatePeriod,
  formatGasMass,
  getWeekDays,
  hasDailyData,
  hasUtilityData,
  shiftDateKey,
} from '../data/emissions';
import type {
  AgeGroup,
  AppMode,
  DailyRecord,
  EvaluationLevel,
  FamilyMember,
  MonthlyUtilityRecord,
  SummaryPeriod,
} from '../types/atmotrack';

interface SummaryViewProps {
  initialPeriod: SummaryPeriod;
  initialDateKey: string;
  year: number;
  month: number;
  mode: AppMode;
  ageGroup: AgeGroup;
  familyName: string;
  familyMembers: FamilyMember[];
  dailyRecords: Record<string, DailyRecord>;
  utilities: Record<string, MonthlyUtilityRecord>;
  onChangeYearMonth: (year: number, month: number) => void;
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

export function SummaryView({
  initialPeriod,
  initialDateKey,
  year,
  month,
  mode,
  ageGroup,
  familyName,
  familyMembers,
  dailyRecords,
  utilities,
  onChangeYearMonth,
  onBackToCalendar,
}: SummaryViewProps) {
  const [period, setPeriod] = useState<SummaryPeriod>(initialPeriod);
  const [anchorDateKey, setAnchorDateKey] = useState<string>(initialDateKey);

  const monthKey = `${year}-${String(month).padStart(2, '0')}`;
  const prevMonthNum = month === 1 ? 12 : month - 1;
  const prevMonthYear = month === 1 ? year - 1 : year;
  const prevMonthKey = `${prevMonthYear}-${String(prevMonthNum).padStart(2, '0')}`;

  // Week data
  const weekDays = useMemo(() => getWeekDays(anchorDateKey), [anchorDateKey]);
  const prevWeekAnchor = useMemo(() => shiftDateKey(anchorDateKey, -7), [anchorDateKey]);
  const prevWeekDays = useMemo(() => getWeekDays(prevWeekAnchor), [prevWeekAnchor]);
  const weekRangeLabel = `${weekDays[0].shortDate} – ${weekDays[6].shortDate}`;
  const prevWeekRangeLabel = `Tuần trước (${prevWeekDays[0].shortDate} – ${prevWeekDays[6].shortDate})`;

  const weekData = useMemo(() => {
    const records: DailyRecord[] = [];
    const series = weekDays.map((wd) => {
      const rec = dailyRecords[wd.dateKey];
      if (rec) records.push(rec);
      return {
        ...wd,
        co2eKg: computeDaySummary(rec).total.co2eKg,
      };
    });
    const loggedDays = records.filter((r) => hasDailyData(r)).length;
    return {
      records,
      series,
      loggedDays,
      summary: computePeriodSummary(records),
    };
  }, [weekDays, dailyRecords]);

  const prevWeekData = useMemo(() => {
    const records: DailyRecord[] = [];
    const series = prevWeekDays.map((wd) => {
      const rec = dailyRecords[wd.dateKey];
      if (rec) records.push(rec);
      return {
        ...wd,
        co2eKg: computeDaySummary(rec).total.co2eKg,
      };
    });
    const loggedDays = records.filter((r) => hasDailyData(r)).length;
    return {
      records,
      series,
      loggedDays,
      summary: computePeriodSummary(records),
    };
  }, [prevWeekDays, dailyRecords]);

  // Month data
  const monthDaysCount = new Date(year, month, 0).getDate();
  const monthData = useMemo(() => {
    const prefix = `${monthKey}-`;
    const records = Object.values(dailyRecords).filter((r) => r.dateKey.startsWith(prefix));
    const util = utilities[monthKey];
    const loggedDays = records.filter((r) => hasDailyData(r)).length;
    const summary = computePeriodSummary(records, util);
    const series = Array.from({ length: monthDaysCount }).map((_, idx) => {
      const dayNum = idx + 1;
      const dk = `${prefix}${String(dayNum).padStart(2, '0')}`;
      return {
        dayNum,
        dateKey: dk,
        co2eKg: computeDaySummary(dailyRecords[dk]).total.co2eKg,
      };
    });
    return {
      records,
      util,
      loggedDays,
      hasUtil: hasUtilityData(util),
      summary,
      series,
    };
  }, [monthKey, monthDaysCount, dailyRecords, utilities]);

  const prevMonthData = useMemo(() => {
    const prefix = `${prevMonthKey}-`;
    const records = Object.values(dailyRecords).filter((r) => r.dateKey.startsWith(prefix));
    const util = utilities[prevMonthKey];
    const loggedDays = records.filter((r) => hasDailyData(r)).length;
    return {
      records,
      loggedDays,
      hasUtil: hasUtilityData(util),
      summary: computePeriodSummary(records, util),
    };
  }, [prevMonthKey, dailyRecords, utilities]);

  // Year data
  const yearData = useMemo(() => {
    const prefix = `${year}-`;
    const records = Object.values(dailyRecords).filter((r) => r.dateKey.startsWith(prefix));
    const yearUtils = Object.values(utilities).filter((u) => u.monthKey.startsWith(prefix));
    const loggedDays = records.filter((r) => hasDailyData(r)).length;
    const utilityMonthsCount = yearUtils.filter((u) => hasUtilityData(u)).length;

    const baseSummary = computePeriodSummary(records);
    let elec = emptyGases();
    let water = emptyGases();
    for (const u of yearUtils) {
      const us = computeUtilitySummary(u);
      elec = {
        co2Grams: elec.co2Grams + us.electricity.co2Grams,
        ch4Grams: elec.ch4Grams + us.electricity.ch4Grams,
        so2Grams: elec.so2Grams + us.electricity.so2Grams,
        n2oGrams: elec.n2oGrams + us.electricity.n2oGrams,
        noxGrams: elec.noxGrams + us.electricity.noxGrams,
        co2eKg: elec.co2eKg + us.electricity.co2eKg,
      };
      water = {
        co2Grams: water.co2Grams + us.water.co2Grams,
        ch4Grams: water.ch4Grams + us.water.ch4Grams,
        so2Grams: water.so2Grams + us.water.so2Grams,
        n2oGrams: water.n2oGrams + us.water.n2oGrams,
        noxGrams: water.noxGrams + us.water.noxGrams,
        co2eKg: water.co2eKg + us.water.co2eKg,
      };
    }

    const totalCo2Grams = baseSummary.food.co2Grams + baseSummary.transport.co2Grams + elec.co2Grams + water.co2Grams;
    const totalCh4Grams = baseSummary.food.ch4Grams + baseSummary.transport.ch4Grams + elec.ch4Grams + water.ch4Grams;
    const totalSo2Grams = baseSummary.food.so2Grams + baseSummary.transport.so2Grams + elec.so2Grams + water.so2Grams;
    const totalN2oGrams = baseSummary.food.n2oGrams + baseSummary.transport.n2oGrams + elec.n2oGrams + water.n2oGrams;
    const totalNoxGrams = baseSummary.food.noxGrams + baseSummary.transport.noxGrams + elec.noxGrams + water.noxGrams;
    const totalCo2eKg = baseSummary.food.co2eKg + baseSummary.transport.co2eKg + elec.co2eKg + water.co2eKg;

    const summary = {
      food: baseSummary.food,
      transport: baseSummary.transport,
      electricity: elec,
      water,
      total: {
        co2Grams: totalCo2Grams,
        ch4Grams: totalCh4Grams,
        so2Grams: totalSo2Grams,
        n2oGrams: totalN2oGrams,
        noxGrams: totalNoxGrams,
        co2eKg: totalCo2eKg,
      },
    };

    const series = Array.from({ length: 12 }).map((_, idx) => {
      const mKey = `${year}-${String(idx + 1).padStart(2, '0')}`;
      const mRecs = records.filter((r) => r.dateKey.startsWith(`${mKey}-`));
      const mSum = computePeriodSummary(mRecs, utilities[mKey]);
      return {
        monthNum: idx + 1,
        label: `T${idx + 1}`,
        co2eKg: mSum.total.co2eKg,
      };
    });

    return {
      records,
      loggedDays,
      utilityMonthsCount,
      summary,
      series,
    };
  }, [year, dailyRecords, utilities]);

  const prevYearData = useMemo(() => {
    const prevY = year - 1;
    const prefix = `${prevY}-`;
    const records = Object.values(dailyRecords).filter((r) => r.dateKey.startsWith(prefix));
    const yearUtils = Object.values(utilities).filter((u) => u.monthKey.startsWith(prefix));
    const loggedDays = records.filter((r) => hasDailyData(r)).length;
    const utilityMonthsCount = yearUtils.filter((u) => hasUtilityData(u)).length;
    const baseSummary = computePeriodSummary(records);
    let elecKg = 0;
    let waterKg = 0;
    let elecCo2 = 0;
    let elecCh4 = 0;
    let elecSo2 = 0;
    let elecN2o = 0;
    let elecNox = 0;
    let waterCo2 = 0;
    let waterCh4 = 0;
    let waterSo2 = 0;
    let waterN2o = 0;
    let waterNox = 0;
    for (const u of yearUtils) {
      const us = computeUtilitySummary(u);
      elecKg += us.electricity.co2eKg;
      waterKg += us.water.co2eKg;
      elecCo2 += us.electricity.co2Grams;
      elecCh4 += us.electricity.ch4Grams;
      elecSo2 += us.electricity.so2Grams;
      elecN2o += us.electricity.n2oGrams;
      elecNox += us.electricity.noxGrams;
      waterCo2 += us.water.co2Grams;
      waterCh4 += us.water.ch4Grams;
      waterSo2 += us.water.so2Grams;
      waterN2o += us.water.n2oGrams;
      waterNox += us.water.noxGrams;
    }
    return {
      loggedDays,
      utilityMonthsCount,
      summary: {
        food: baseSummary.food,
        transport: baseSummary.transport,
        electricity: {
          co2Grams: elecCo2,
          ch4Grams: elecCh4,
          so2Grams: elecSo2,
          n2oGrams: elecN2o,
          noxGrams: elecNox,
          co2eKg: elecKg,
        },
        water: {
          co2Grams: waterCo2,
          ch4Grams: waterCh4,
          so2Grams: waterSo2,
          n2oGrams: waterN2o,
          noxGrams: waterNox,
          co2eKg: waterKg,
        },
        total: {
          co2Grams: baseSummary.food.co2Grams + baseSummary.transport.co2Grams + elecCo2 + waterCo2,
          ch4Grams: baseSummary.food.ch4Grams + baseSummary.transport.ch4Grams + elecCh4 + waterCh4,
          so2Grams: baseSummary.food.so2Grams + baseSummary.transport.so2Grams + elecSo2 + waterSo2,
          n2oGrams: baseSummary.food.n2oGrams + baseSummary.transport.n2oGrams + elecN2o + waterN2o,
          noxGrams: baseSummary.food.noxGrams + baseSummary.transport.noxGrams + elecNox + waterNox,
          co2eKg: baseSummary.food.co2eKg + baseSummary.transport.co2eKg + elecKg + waterKg,
        },
      },
    };
  }, [year, dailyRecords, utilities]);

  const activeSummary =
    period === 'week' ? weekData.summary : period === 'month' ? monthData.summary : yearData.summary;

  const prevSummary =
    period === 'week'
      ? prevWeekData.summary
      : period === 'month'
        ? prevMonthData.summary
        : prevYearData.summary;

  const activeLoggedDays =
    period === 'week'
      ? weekData.loggedDays
      : period === 'month'
        ? monthData.loggedDays
        : yearData.loggedDays;

  const prevLoggedDays =
    period === 'week'
      ? prevWeekData.loggedDays
      : period === 'month'
        ? prevMonthData.loggedDays
        : prevYearData.loggedDays;

  const hasPrevData =
    period === 'week'
      ? prevWeekData.loggedDays > 0
      : period === 'month'
        ? prevMonthData.loggedDays > 0 || prevMonthData.hasUtil
        : prevYearData.loggedDays > 0 || prevYearData.utilityMonthsCount > 0;

  const evaluation = useMemo(
    () =>
      evaluatePeriod({
        period,
        summary: activeSummary,
        loggedDaysCount: activeLoggedDays,
        loggedUtilityMonthsCount:
          period === 'month'
            ? monthData.hasUtil
              ? 1
              : 0
            : period === 'year'
              ? yearData.utilityMonthsCount
              : 0,
        mode,
        ageGroup,
        familyMembers,
      }),
    [
      period,
      activeSummary,
      activeLoggedDays,
      monthData.hasUtil,
      yearData.utilityMonthsCount,
      mode,
      ageGroup,
      familyMembers,
    ]
  );

  const comparison = useMemo(
    () =>
      comparePeriods({
        currentCo2eKg: activeSummary.total.co2eKg,
        previousCo2eKg: prevSummary.total.co2eKg,
        hasPreviousData: hasPrevData,
        previousLabel:
          period === 'week'
            ? prevWeekRangeLabel
            : period === 'month'
              ? `Tháng ${prevMonthNum}/${prevMonthYear}`
              : `Năm ${year - 1}`,
      }),
    [
      activeSummary.total.co2eKg,
      prevSummary.total.co2eKg,
      hasPrevData,
      period,
      prevWeekRangeLabel,
      prevMonthNum,
      prevMonthYear,
      year,
    ]
  );

  const evalStyle = getEvaluationStyle(evaluation.level);
  const ratioBarPct = Math.min(100, Math.round(evaluation.ratioToTarget * 100));

  const dailyBaseline =
    mode === 'family' && familyMembers.length > 0
      ? familyMembers.reduce((sum, m) => sum + (m.ageGroup === 'adult' ? 4.5 : 3), 0)
      : ageGroup === 'adult'
        ? 4.5
        : 3;
  const familyScale = mode === 'family' ? 1 + (Math.max(1, familyMembers.length) - 1) * 0.45 : 1;
  const fullWeekTarget = dailyBaseline * 7;
  const fullMonthTarget = dailyBaseline * 30 + 65 * familyScale;
  const fullYearTarget = dailyBaseline * 365 + 780 * familyScale;

  const treesNeeded = Math.ceil(yearData.summary.total.co2eKg / 22);

  const weekMaxVal = Math.max(
    1,
    ...weekData.series.map((d) => d.co2eKg),
    ...prevWeekData.series.map((d) => d.co2eKg)
  );
  const monthMaxVal = Math.max(1, ...monthData.series.map((d) => d.co2eKg));
  const yearMaxVal = Math.max(1, ...yearData.series.map((d) => d.co2eKg));

  const memberSummaryRows = useMemo(() => {
    if (mode !== 'family' || familyMembers.length === 0) return [];
    const activeRecords =
      period === 'week'
        ? weekData.records
        : period === 'month'
          ? monthData.records
          : yearData.records;
    const totalUtilKg =
      period === 'week' ? 0 : activeSummary.electricity.co2eKg + activeSummary.water.co2eKg;
    const utilPerMember = familyMembers.length > 0 ? totalUtilKg / familyMembers.length : 0;

    const totals = new Map<
      string,
      {
        member: FamilyMember;
        mealCount: number;
        transportCount: number;
        foodKg: number;
        transportKg: number;
      }
    >();
    for (const m of familyMembers) {
      totals.set(m.id, {
        member: m,
        mealCount: 0,
        transportCount: 0,
        foodKg: 0,
        transportKg: 0,
      });
    }
    for (const rec of activeRecords) {
      const bd = computeMemberBreakdown(rec, familyMembers);
      for (const item of bd) {
        const entry = totals.get(item.member.id);
        if (entry) {
          entry.mealCount += item.mealCount;
          entry.transportCount += item.transportCount;
          entry.foodKg += item.food.co2eKg;
          entry.transportKg += item.transport.co2eKg;
        }
      }
    }
    return Array.from(totals.values()).map((row) => ({
      ...row,
      utilityKg: utilPerMember,
      totalKg: row.foodKg + row.transportKg + utilPerMember,
    }));
  }, [mode, familyMembers, period, weekData.records, monthData.records, yearData.records, activeSummary]);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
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
            Tổng kết phát thải {period === 'week' ? 'Theo tuần' : period === 'month' ? 'Cuối tháng' : 'Cuối năm'}
          </h1>
          <p className="text-xs text-slate-600">
            {mode === 'personal'
              ? `Chế độ Cá nhân · ${ageGroup === 'adult' ? 'Người lớn (≥ 15 tuổi)' : 'Trẻ em (< 15 tuổi)'}`
              : `Chế độ Gia đình (${familyName}) · ${familyMembers.length} thành viên`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex p-1 bg-slate-100 rounded-lg text-xs font-semibold">
            {(
              [
                { id: 'week', label: 'Theo tuần' },
                { id: 'month', label: 'Cuối tháng' },
                { id: 'year', label: 'Cuối năm' },
              ] as { id: SummaryPeriod; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setPeriod(tab.id)}
                className={`px-3 py-1.5 rounded-md transition-colors whitespace-nowrap ${
                  period === tab.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {period === 'week' && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setAnchorDateKey(shiftDateKey(anchorDateKey, -7))}
                aria-label="Tuần trước"
                className="p-2 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 text-slate-700"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-3 py-1.5 text-xs font-mono font-semibold bg-white border border-slate-300 rounded-lg tabular-nums">
                {weekRangeLabel}
              </span>
              <button
                type="button"
                onClick={() => setAnchorDateKey(shiftDateKey(anchorDateKey, 7))}
                aria-label="Tuần sau"
                className="p-2 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 text-slate-700"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {period === 'month' && (
            <select
              aria-label="Chọn tháng"
              value={month}
              onChange={(e) => onChangeYearMonth(year, Number(e.target.value))}
              className="px-3 py-2 text-xs font-semibold bg-white border border-slate-300 rounded-lg"
            >
              {Array.from({ length: 12 }).map((_, idx) => (
                <option key={idx + 1} value={idx + 1}>
                  Tháng {idx + 1}
                </option>
              ))}
            </select>
          )}

          {period !== 'week' && (
            <select
              aria-label="Chọn năm"
              value={year}
              onChange={(e) => onChangeYearMonth(Number(e.target.value), month)}
              className="px-3 py-2 text-xs font-semibold font-mono bg-white border border-slate-300 rounded-lg"
            >
              {[2024, 2025, 2026, 2027, 2028].map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* 6 KPI Cards */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-white border border-slate-200 rounded-xl p-4 col-span-2 sm:col-span-1">
          <div className="text-xs text-slate-500">Tổng CO₂e quy đổi</div>
          <div className="font-mono text-2xl font-bold text-emerald-800 tabular-nums mt-1">
            {activeSummary.total.co2eKg.toFixed(2)} kg
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">CO₂</div>
          <div className="font-mono text-xl font-bold text-slate-900 tabular-nums mt-1">
            {formatGasMass(activeSummary.total.co2Grams)}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">CH₄ (Methane)</div>
          <div className="font-mono text-xl font-bold text-amber-800 tabular-nums mt-1">
            {formatGasMass(activeSummary.total.ch4Grams)}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">SO₂</div>
          <div className="font-mono text-xl font-bold text-slate-900 tabular-nums mt-1">
            {formatGasMass(activeSummary.total.so2Grams)}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">N₂O</div>
          <div className="font-mono text-xl font-bold text-slate-900 tabular-nums mt-1">
            {formatGasMass(activeSummary.total.n2oGrams)}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">NOₓ</div>
          <div className="font-mono text-xl font-bold text-slate-900 tabular-nums mt-1">
            {formatGasMass(activeSummary.total.noxGrams)}
          </div>
        </div>
      </section>

      {/* Evaluation & Comparison */}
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
                {period === 'week'
                  ? 'Đánh giá lượng CO₂e & Lời khuyên theo tuần'
                  : period === 'month'
                    ? 'Đánh giá lượng CO₂e & Lời khuyên cuối tháng'
                    : 'Đánh giá lượng CO₂e & Lời khuyên cuối năm'}
              </h2>
              <p className="text-xs text-slate-500">
                {period === 'week'
                  ? `Đánh giá Tuần (${weekRangeLabel}) trên ${weekData.loggedDays}/7 ngày có dữ liệu (ăn uống & di chuyển).`
                  : period === 'month'
                    ? `Đánh giá tổng hợp Tháng ${month}/${year} dựa trên ${monthData.loggedDays} ngày đã ghi nhận${monthData.hasUtil ? ' và hóa đơn điện nước.' : '.'}`
                    : `Đánh giá tổng hợp Năm ${year} dựa trên ${yearData.loggedDays} ngày đã ghi nhận và ${yearData.utilityMonthsCount} tháng có hóa đơn điện nước.`}
              </p>
            </div>
          </div>

          <div className="text-xs text-slate-600 font-mono tabular-nums shrink-0 text-right">
            <div>
              Ngưỡng đánh giá:{' '}
              <span className="font-bold text-slate-900">
                {evaluation.targetCo2eKg.toFixed(1)} kg CO₂e
              </span>
            </div>
            {period === 'week' && (
              <div className="text-[11px] text-slate-500 mt-0.5">
                Chuẩn cả tuần (7 ngày): ~{fullWeekTarget.toFixed(1)} kg CO₂e
              </div>
            )}
            {period === 'year' && (
              <div className="text-[11px] text-slate-500 mt-0.5">
                Chuẩn cả năm (365 ngày): ~{fullYearTarget.toFixed(0)} kg CO₂e
              </div>
            )}
          </div>
        </div>

        <div className={`border rounded-xl p-4 sm:p-5 space-y-3 ${evalStyle.containerClass}`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span className={`font-display text-base font-bold ${evalStyle.textClass}`}>
              Xếp hạng: {evaluation.label}
            </span>
            <span className="font-mono text-sm font-semibold tabular-nums text-slate-800">
              {evaluation.actualCo2eKg.toFixed(2)} / {evaluation.targetCo2eKg.toFixed(1)} kg CO₂e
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

          {period === 'year' && yearData.summary.total.co2eKg > 0 && (
            <div className="pt-2 border-t border-slate-200/70 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-slate-700">
              <div>
                Số cây cần để bù đắp năm {year}:{' '}
                <span className="font-mono font-bold text-emerald-900">~{treesNeeded} cây</span>
              </div>
              <div>
                Trung bình mỗi ngày đã ghi:{' '}
                <span className="font-mono font-bold text-slate-900">
                  {yearData.loggedDays > 0
                    ? (
                        (yearData.summary.food.co2eKg + yearData.summary.transport.co2eKg) /
                        yearData.loggedDays
                      ).toFixed(2)
                    : '0.00'}{' '}
                  kg CO₂e
                </span>
              </div>
              <div>
                Ước phóng 365 ngày theo nhịp độ:{' '}
                <span className="font-mono font-bold text-slate-900">
                  {(
                    (yearData.loggedDays > 0
                      ? ((yearData.summary.food.co2eKg + yearData.summary.transport.co2eKg) /
                          yearData.loggedDays) *
                        365
                      : 0) +
                    (yearData.utilityMonthsCount > 0
                      ? ((yearData.summary.electricity.co2eKg + yearData.summary.water.co2eKg) /
                          yearData.utilityMonthsCount) *
                        12
                      : 0)
                  ).toFixed(0)}{' '}
                  kg/năm
                </span>
              </div>
            </div>
          )}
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
                {period === 'week'
                  ? `So sánh với ${prevWeekRangeLabel}`
                  : period === 'month'
                    ? `So sánh với Tháng ${prevMonthNum}/${prevMonthYear}`
                    : `So sánh với Năm ${year - 1}`}
              </h3>
            </div>
            <span className="font-mono text-xs font-semibold tabular-nums text-slate-700">
              {comparison.hasPreviousData
                ? `Kỳ này ${activeSummary.total.co2eKg.toFixed(2)} kg · Kỳ trước ${comparison.previousCo2eKg.toFixed(2)} kg`
                : 'Chưa có dữ liệu kỳ trước'}
            </span>
          </div>

          <p className="text-xs font-medium text-slate-800">{comparison.headline}</p>
          <p className="text-xs text-slate-600">{comparison.detail}</p>

          {hasPrevData && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 pt-2 border-t border-slate-200/80 text-xs">
              <div className="bg-white border border-slate-200 rounded-lg px-3 py-2 flex items-center justify-between gap-2">
                <span className="text-slate-600">Thực phẩm</span>
                <span className="font-mono font-semibold tabular-nums text-slate-900">
                  {activeSummary.food.co2eKg.toFixed(1)} vs {prevSummary.food.co2eKg.toFixed(1)} kg
                </span>
              </div>
              <div className="bg-white border border-slate-200 rounded-lg px-3 py-2 flex items-center justify-between gap-2">
                <span className="text-slate-600">Giao thông</span>
                <span className="font-mono font-semibold tabular-nums text-slate-900">
                  {activeSummary.transport.co2eKg.toFixed(1)} vs{' '}
                  {prevSummary.transport.co2eKg.toFixed(1)} kg
                </span>
              </div>
              {period === 'week' ? (
                <div className="bg-white border border-slate-200 rounded-lg px-3 py-2 flex items-center justify-between gap-2">
                  <span className="text-slate-600">Khí CH₄</span>
                  <span className="font-mono font-semibold tabular-nums text-slate-900">
                    {activeSummary.total.ch4Grams.toFixed(0)} vs{' '}
                    {prevSummary.total.ch4Grams.toFixed(0)} g
                  </span>
                </div>
              ) : (
                <div className="bg-white border border-slate-200 rounded-lg px-3 py-2 flex items-center justify-between gap-2">
                  <span className="text-slate-600">Điện &amp; Nước</span>
                  <span className="font-mono font-semibold tabular-nums text-slate-900">
                    {(activeSummary.electricity.co2eKg + activeSummary.water.co2eKg).toFixed(1)} vs{' '}
                    {(prevSummary.electricity.co2eKg + prevSummary.water.co2eKg).toFixed(1)} kg
                  </span>
                </div>
              )}
              <div className="bg-white border border-slate-200 rounded-lg px-3 py-2 flex items-center justify-between gap-2">
                <span className="text-slate-600">TB/ngày có DL</span>
                <span className="font-mono font-semibold tabular-nums text-slate-900">
                  {activeLoggedDays > 0
                    ? (
                        (activeSummary.food.co2eKg + activeSummary.transport.co2eKg) /
                        activeLoggedDays
                      ).toFixed(2)
                    : '0.00'}{' '}
                  vs{' '}
                  {prevLoggedDays > 0
                    ? (
                        (prevSummary.food.co2eKg + prevSummary.transport.co2eKg) /
                        prevLoggedDays
                      ).toFixed(2)
                    : '0.00'}{' '}
                  kg
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {evaluation.advices.map((adv, idx) => (
            <div
              key={`${adv.title}-${idx}`}
              className="border border-slate-200 rounded-xl p-4 bg-slate-50/50 space-y-2 flex flex-col justify-between"
            >
              <div className="space-y-1.5">
                <h3 className="font-display text-sm font-bold text-slate-900">{adv.title}</h3>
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
      </section>

      {/* Bar Charts */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              {period === 'week'
                ? `Biểu đồ 7 ngày Tuần (${weekRangeLabel}) so với Tuần trước`
                : period === 'month'
                  ? `Biểu đồ phát thải từng ngày trong Tháng ${month}/${year}`
                  : `Biểu đồ phát thải 12 tháng trong Năm ${year}`}
            </h2>
            <p className="text-xs text-slate-500">
              {period === 'week'
                ? 'Đơn vị: kg CO₂e · Cột xanh là tuần đang xem, cột xám bên cạnh là ngày tương ứng của tuần trước.'
                : 'Đơn vị: kg CO₂e · Bao gồm phát thải từ thực phẩm, giao thông và điện nước cuối tháng.'}
            </p>
          </div>

          {period === 'week' ? (
            <div className="text-xs text-slate-600 font-mono tabular-nums">
              Ngưỡng tham chiếu tuần: ~{fullWeekTarget.toFixed(1)} kg CO₂e
            </div>
          ) : period === 'month' ? (
            <div className="text-xs text-slate-600 font-mono tabular-nums">
              Ngưỡng tham chiếu tháng: ~{fullMonthTarget.toFixed(0)} kg CO₂e
            </div>
          ) : (
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
              <Trees className="w-4 h-4" />
              <span>Cần ~{treesNeeded} cây xanh trưởng thành để bù đắp/năm</span>
            </div>
          )}
        </div>

        {period === 'week' ? (
          <div className="space-y-3">
            <div className="flex items-center gap-5 text-xs text-slate-600">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-xs bg-emerald-700 inline-block" />
                <span>Tuần đang xem ({weekRangeLabel})</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-xs bg-slate-300 inline-block" />
                <span>{prevWeekRangeLabel}</span>
              </div>
            </div>
            <div className="w-full overflow-x-auto">
              <div className="min-w-[520px] h-56 flex items-end gap-4 pt-6 pb-2 border-b border-slate-200">
                {weekData.series.map((d, idx) => {
                  const prevD = prevWeekData.series[idx];
                  const pctCurr = Math.max(4, Math.round((d.co2eKg / weekMaxVal) * 100));
                  const pctPrev = Math.max(4, Math.round((prevD.co2eKg / weekMaxVal) * 100));
                  return (
                    <div
                      key={d.dateKey}
                      className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end"
                      title={`${d.dayLabel} (${d.shortDate}): ${d.co2eKg.toFixed(2)} kg vs Tuần trước (${prevD.shortDate}): ${prevD.co2eKg.toFixed(2)} kg`}
                    >
                      <span className="font-mono text-[10px] text-slate-700 tabular-nums">
                        {d.co2eKg > 0 ? d.co2eKg.toFixed(1) : '0'}
                      </span>
                      <div className="w-full max-w-[56px] h-full flex items-end justify-center gap-1">
                        <div
                          className={`flex-1 rounded-t transition-colors ${
                            d.co2eKg > 0 ? 'bg-emerald-700' : 'bg-slate-100'
                          }`}
                          style={{ height: `${d.co2eKg > 0 ? pctCurr : 4}%` }}
                        />
                        <div
                          className={`flex-1 rounded-t transition-colors ${
                            prevD.co2eKg > 0 ? 'bg-slate-300' : 'bg-slate-100'
                          }`}
                          style={{ height: `${prevD.co2eKg > 0 ? pctPrev : 4}%` }}
                        />
                      </div>
                      <div className="text-center leading-tight">
                        <div className="font-mono text-xs font-semibold text-slate-800">
                          {d.dayLabel}
                        </div>
                        <div className="font-mono text-[10px] text-slate-500 tabular-nums">
                          {d.shortDate}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : period === 'month' ? (
          <div className="w-full overflow-x-auto">
            <div className="min-w-[600px] h-52 flex items-end gap-1.5 pt-6 pb-2 border-b border-slate-200">
              {monthData.series.map((d) => {
                const pct = Math.max(3, Math.round((d.co2eKg / monthMaxVal) * 100));
                return (
                  <div
                    key={d.dateKey}
                    className="flex-1 flex flex-col items-center justify-end h-full gap-1"
                    title={`Ngày ${d.dayNum}/${month}: ${d.co2eKg.toFixed(2)} kg CO₂e`}
                  >
                    {d.co2eKg > 0 && (
                      <span className="font-mono text-[9px] text-slate-600 tabular-nums">
                        {d.co2eKg.toFixed(1)}
                      </span>
                    )}
                    <div
                      className={`w-full rounded-t transition-colors ${
                        d.co2eKg > 0 ? 'bg-emerald-700' : 'bg-slate-100'
                      }`}
                      style={{ height: `${d.co2eKg > 0 ? pct : 3}%` }}
                    />
                    <span className="font-mono text-[10px] text-slate-500 tabular-nums">
                      {d.dayNum}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="w-full overflow-x-auto">
            <div className="min-w-[520px] h-56 flex items-end gap-3 pt-6 pb-2 border-b border-slate-200">
              {yearData.series.map((m) => {
                const pct = Math.max(4, Math.round((m.co2eKg / yearMaxVal) * 100));
                return (
                  <div
                    key={m.monthNum}
                    className="flex-1 flex flex-col items-center justify-end h-full gap-1.5"
                    title={`Tháng ${m.monthNum}/${year}: ${m.co2eKg.toFixed(2)} kg CO₂e`}
                  >
                    <span className="font-mono text-[10px] text-slate-700 tabular-nums">
                      {m.co2eKg > 0 ? m.co2eKg.toFixed(0) : '0'}
                    </span>
                    <div
                      className={`w-full max-w-[44px] rounded-t transition-colors ${
                        m.co2eKg > 0 ? 'bg-teal-700' : 'bg-slate-100'
                      }`}
                      style={{ height: `${m.co2eKg > 0 ? pct : 4}%` }}
                    />
                    <span className="font-mono text-xs font-semibold text-slate-700">
                      {m.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Breakdown Table */}
      <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-slate-200">
          <h2 className="font-display text-lg font-bold text-slate-900">
            Phân tích nguồn phát thải chi tiết
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="py-3 px-4 font-semibold">Nguồn phát thải</th>
                <th className="py-3 px-4 font-semibold text-right">CO₂</th>
                <th className="py-3 px-4 font-semibold text-right">CH₄</th>
                <th className="py-3 px-4 font-semibold text-right">SO₂</th>
                <th className="py-3 px-4 font-semibold text-right">N₂O</th>
                <th className="py-3 px-4 font-semibold text-right">NOₓ</th>
                <th className="py-3 px-4 font-semibold text-right">Tổng CO₂e</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {[
                { name: 'Ăn uống & Thực phẩm', data: activeSummary.food },
                { name: 'Giao thông di chuyển', data: activeSummary.transport },
                ...(period === 'week'
                  ? []
                  : [
                      { name: 'Điện sinh hoạt (Cuối tháng)', data: activeSummary.electricity },
                      { name: 'Nước sinh hoạt (Cuối tháng)', data: activeSummary.water },
                    ]),
              ].map((row) => (
                <tr key={row.name} className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-4 font-medium text-slate-900">{row.name}</td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700">
                    {formatGasMass(row.data.co2Grams)}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700">
                    {formatGasMass(row.data.ch4Grams)}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700">
                    {formatGasMass(row.data.so2Grams)}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700">
                    {formatGasMass(row.data.n2oGrams)}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700">
                    {formatGasMass(row.data.noxGrams)}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono font-bold tabular-nums text-emerald-900">
                    {row.data.co2eKg.toFixed(2)} kg
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Family Members Table */}
      {mode === 'family' && memberSummaryRows.length > 0 && (
        <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="p-6 border-b border-slate-200 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Users className="w-5 h-5 text-teal-800 shrink-0" />
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Phát thải phân bổ theo từng thành viên
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Tính từ các bữa ăn và chuyến đi từng người đã tham gia
                  {period === 'week'
                    ? '.'
                    : ' (Điện & Nước cuối tháng chia đều theo số thành viên).'}
                </p>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="py-3 px-4 font-semibold">Thành viên</th>
                  <th className="py-3 px-4 font-semibold">Nhóm tuổi</th>
                  <th className="py-3 px-4 font-semibold text-right">Hoạt động</th>
                  <th className="py-3 px-4 font-semibold text-right">Ăn uống</th>
                  <th className="py-3 px-4 font-semibold text-right">Giao thông</th>
                  {period !== 'week' && (
                    <th className="py-3 px-4 font-semibold text-right">Điện &amp; Nước</th>
                  )}
                  <th className="py-3 px-4 font-semibold text-right">Tổng CO₂e</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {memberSummaryRows.map((row) => (
                  <tr key={row.member.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4 font-semibold text-slate-900">
                      {row.member.name}
                      {row.member.relation ? (
                        <span className="text-xs font-normal text-slate-500 ml-1.5">
                          ({row.member.relation})
                        </span>
                      ) : null}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">
                      {row.member.age} tuổi ({row.member.ageGroup === 'adult' ? '≥15t' : '<15t'})
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700">
                      {row.mealCount} bữa · {row.transportCount} xe
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700">
                      {row.foodKg.toFixed(2)} kg
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700">
                      {row.transportKg.toFixed(2)} kg
                    </td>
                    {period !== 'week' && (
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700">
                        {row.utilityKg.toFixed(2)} kg
                      </td>
                    )}
                    <td className="py-3.5 px-4 text-right font-mono font-bold tabular-nums text-emerald-900">
                      {row.totalKg.toFixed(2)} kg
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </main>
  );
}
