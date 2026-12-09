import {
  ArrowLeft,
  Calendar as CalendarIcon,
  ChartColumn,
  ChevronLeft,
  ChevronRight,
  Zap,
} from 'lucide-react';
import {
  computeDaySummary,
  computePeriodSummary,
  hasUtilityData,
} from '../data/emissions';
import type {
  AgeGroup,
  AppMode,
  DailyRecord,
  FamilyMember,
  MonthlyUtilityRecord,
  SummaryPeriod,
} from '../types/atmotrack';

interface CalendarViewProps {
  year: number;
  month: number;
  mode: AppMode;
  ageGroup: AgeGroup;
  familyName: string;
  familyMembers: FamilyMember[];
  dailyRecords: Record<string, DailyRecord>;
  utilities: Record<string, MonthlyUtilityRecord>;
  onChangeYearMonth: (year: number, month: number) => void;
  onSelectDate: (dateKey: string) => void;
  onOpenSummary: (period: SummaryPeriod) => void;
  onBackToProfileStep: () => void;
}

const MONTH_NAMES = [
  'Tháng 1',
  'Tháng 2',
  'Tháng 3',
  'Tháng 4',
  'Tháng 5',
  'Tháng 6',
  'Tháng 7',
  'Tháng 8',
  'Tháng 9',
  'Tháng 10',
  'Tháng 11',
  'Tháng 12',
];

const WEEKDAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

export function CalendarView({
  year,
  month,
  mode,
  ageGroup,
  familyName,
  familyMembers,
  dailyRecords,
  utilities,
  onChangeYearMonth,
  onSelectDate,
  onOpenSummary,
  onBackToProfileStep,
}: CalendarViewProps) {
  const daysInMonth = new Date(year, month, 0).getDate();
  const leadingBlanks = (new Date(year, month - 1, 1).getDay() + 6) % 7;
  const monthKey = `${year}-${String(month).padStart(2, '0')}`;
  const monthPrefix = `${monthKey}-`;

  const monthRecords = Object.values(dailyRecords).filter((r) =>
    r.dateKey.startsWith(monthPrefix)
  );
  const monthUtility = utilities[monthKey];
  const monthSummary = computePeriodSummary(monthRecords, monthUtility);

  const handlePrevMonth = () => {
    if (month === 1) onChangeYearMonth(year - 1, 12);
    else onChangeYearMonth(year, month - 1);
  };

  const handleNextMonth = () => {
    if (month === 12) onChangeYearMonth(year + 1, 1);
    else onChangeYearMonth(year, month + 1);
  };

  const now = new Date();
  const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <button
            type="button"
            onClick={onBackToProfileStep}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Điều chỉnh hồ sơ &amp; độ tuổi</span>
          </button>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Cuốn lịch theo dõi phát thải hằng ngày
          </h1>
          <p className="text-xs text-slate-600">
            {mode === 'personal'
              ? `Chế độ Cá nhân · ${ageGroup === 'adult' ? 'Người lớn (≥ 15 tuổi)' : 'Trẻ em (< 15 tuổi)'}`
              : `Chế độ Gia đình (${familyName}) · ${familyMembers.length} thành viên`}{' '}
            · Nhấp vào bất kỳ ngày nào để nhập bữa ăn và phương tiện; ngày cuối tháng có thêm mục Điện &amp; Nước.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onOpenSummary('week')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-teal-900 bg-teal-50 border border-teal-200 rounded-lg hover:bg-teal-100 transition-colors whitespace-nowrap"
          >
            <ChartColumn className="w-4 h-4" />
            <span>Tổng kết tuần</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenSummary('month')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100 transition-colors whitespace-nowrap"
          >
            <ChartColumn className="w-4 h-4" />
            <span>Tổng kết tháng {month}</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenSummary('year')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <ChartColumn className="w-4 h-4" />
            <span>Tổng kết năm {year}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Tổng CO₂e tháng {month}</div>
          <div className="font-mono text-xl font-bold text-emerald-800 tabular-nums mt-1">
            {monthSummary.total.co2eKg.toFixed(2)} kg
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">CO₂ phát thải</div>
          <div className="font-mono text-xl font-bold text-slate-900 tabular-nums mt-1">
            {(monthSummary.total.co2Grams / 1000).toFixed(2)} kg
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">CH₄ (Methane)</div>
          <div className="font-mono text-xl font-bold text-amber-800 tabular-nums mt-1">
            {monthSummary.total.ch4Grams.toFixed(1)} g
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">SO₂ (Sulfur dioxide)</div>
          <div className="font-mono text-xl font-bold text-slate-900 tabular-nums mt-1">
            {monthSummary.total.so2Grams.toFixed(1)} g
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 col-span-2 md:col-span-1">
          <div className="text-xs text-slate-500">Điện &amp; Nước cuối tháng</div>
          <div className="font-mono text-sm font-semibold text-slate-800 mt-1.5">
            {hasUtilityData(monthUtility) ? 'Đã nhập hóa đơn' : 'Chưa nhập'}
          </div>
        </div>
      </div>

      <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="p-4 sm:p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/70">
          <div className="flex items-center gap-3">
            <CalendarIcon className="w-5 h-5 text-emerald-800" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              {MONTH_NAMES[month - 1]} / {year}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label="Tháng trước"
              className="p-2 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 text-slate-700"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <select
              aria-label="Chọn tháng"
              value={month}
              onChange={(e) => onChangeYearMonth(year, Number(e.target.value))}
              className="px-3 py-2 text-xs font-semibold bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700"
            >
              {MONTH_NAMES.map((name, idx) => (
                <option key={idx + 1} value={idx + 1}>
                  {name}
                </option>
              ))}
            </select>
            <select
              aria-label="Chọn năm"
              value={year}
              onChange={(e) => onChangeYearMonth(Number(e.target.value), month)}
              className="px-3 py-2 text-xs font-semibold font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700"
            >
              {[2024, 2025, 2026, 2027, 2028].map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleNextMonth}
              aria-label="Tháng sau"
              className="p-2 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 text-slate-700"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50">
          {WEEKDAYS.map((wd) => (
            <div
              key={wd}
              className="py-2.5 text-center text-xs font-semibold text-slate-600 border-r last:border-r-0 border-slate-200"
            >
              {wd}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7">
          {Array.from({ length: leadingBlanks }).map((_, idx) => (
            <div
              key={`blank-${idx}`}
              className="min-h-[88px] sm:min-h-[108px] bg-slate-50/40 border-b border-r border-slate-200"
            />
          ))}

          {Array.from({ length: daysInMonth }).map((_, idx) => {
            const dayNum = idx + 1;
            const dateKey = `${monthKey}-${String(dayNum).padStart(2, '0')}`;
            const isLastDay = dayNum === daysInMonth;
            const isToday = dateKey === todayKey;
            const rec = dailyRecords[dateKey];
            const summary = computeDaySummary(rec);
            const hasEntries =
              rec &&
              (rec.meals.some((m) => m.items.length > 0) ||
                rec.transports.some((t) => t.selected !== false && t.amount > 0));

            return (
              <button
                key={dateKey}
                type="button"
                onClick={() => onSelectDate(dateKey)}
                className={`min-h-[88px] sm:min-h-[108px] p-2 sm:p-3 text-left border-b border-r border-slate-200 transition-colors flex flex-col justify-between group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-700 ${
                  isLastDay
                    ? 'bg-amber-50/50 hover:bg-amber-50'
                    : hasEntries
                      ? 'bg-emerald-50/40 hover:bg-emerald-50'
                      : 'bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-start justify-between gap-1 w-full">
                  <span
                    className={`font-mono text-xs sm:text-sm font-semibold tabular-nums inline-flex items-center justify-center w-6 h-6 rounded-md ${
                      isToday
                        ? 'bg-emerald-800 text-white'
                        : 'text-slate-900 group-hover:text-emerald-800'
                    }`}
                  >
                    {dayNum}
                  </span>
                  {isLastDay && (
                    <span
                      title="Ngày cuối tháng: Nhập hóa đơn Điện & Nước"
                      className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-amber-800"
                    >
                      <Zap className="w-3 h-3" />
                      <span className="hidden sm:inline">Điện/Nước</span>
                    </span>
                  )}
                </div>

                <div className="space-y-0.5 w-full">
                  {hasEntries && rec ? (
                    <>
                      <div className="font-mono text-xs font-bold text-emerald-900 tabular-nums truncate">
                        {summary.total.co2eKg.toFixed(2)} kg
                      </div>
                      <div className="hidden sm:block text-[11px] text-slate-600 truncate">
                        {rec.mealCount} bữa · CH₄ {summary.total.ch4Grams.toFixed(0)}g
                      </div>
                    </>
                  ) : (
                    <div className="text-[11px] text-slate-400 group-hover:text-emerald-700 truncate">
                      {isLastDay ? 'Nhập ngày & hóa đơn' : 'Nhấp để nhập'}
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </main>
  );
}
