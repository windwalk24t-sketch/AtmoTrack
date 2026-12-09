import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  Eye,
  LogOut,
  RefreshCw,
  Search,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import {
  addGases,
  computeDaySummary,
  computePeriodSummary,
  computeUtilitySummary,
  emptyGases,
  evaluatePeriod,
  formatGasMass,
  hasDailyData,
  hasUtilityData,
} from '../data/emissions';
import { fetchAdminOverview, submitAdminReview } from '../services/storage';
import type {
  AdminOverviewPayload,
  AdminUserPayload,
  EmissionEvaluation,
  EvaluationLevel,
  PeriodSummary,
  UserAccount,
} from '../types/atmotrack';

interface AdminViewProps {
  adminUser: UserAccount;
  onLogout: () => void;
  onBackHome: () => void;
}

interface ComputedUserRow {
  item: AdminUserPayload;
  summary: PeriodSummary;
  evaluation: EmissionEvaluation;
  activeDaysCount: number;
  activeUtilityMonthsCount: number;
}

function summarizeUserRecords(item: AdminUserPayload): ComputedUserRow {
  const dailyList = Object.values(item.dailyRecords).filter((r) => hasDailyData(r));
  const utilList = Object.values(item.utilities).filter((u) => hasUtilityData(u));

  const base = computePeriodSummary(dailyList);
  let elec = emptyGases();
  let water = emptyGases();
  for (const u of utilList) {
    const us = computeUtilitySummary(u);
    elec = addGases(elec, us.electricity);
    water = addGases(water, us.water);
  }
  const total = addGases(addGases(base.food, base.transport), addGases(elec, water));
  const summary: PeriodSummary = {
    food: base.food,
    transport: base.transport,
    electricity: elec,
    water,
    total,
  };

  const evaluation = evaluatePeriod({
    period: 'month',
    summary,
    loggedDaysCount: dailyList.length,
    loggedUtilityMonthsCount: utilList.length,
    mode: item.user.preferredMode,
    ageGroup: item.user.ageGroup,
    familyMembers: item.user.familyMembers || [],
  });

  return {
    item,
    summary,
    evaluation,
    activeDaysCount: dailyList.length,
    activeUtilityMonthsCount: utilList.length,
  };
}

function formatShortDateTime(iso?: string): string {
  if (!iso) return 'Chưa rõ';
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return 'Chưa rõ';
  return dt.toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

function ratingColorClass(level: EvaluationLevel): string {
  switch (level) {
    case 'low':
      return 'text-emerald-800';
    case 'moderate':
      return 'text-sky-800';
    case 'high':
      return 'text-amber-700';
    case 'critical':
      return 'text-rose-700';
    default:
      return 'text-slate-500';
  }
}

export function AdminView({ adminUser, onLogout, onBackHome }: AdminViewProps) {
  const [overview, setOverview] = useState<AdminOverviewPayload | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [ageFilter, setAgeFilter] = useState<'all' | 'adult' | 'child'>('all');
  const [modeFilter, setModeFilter] = useState<'all' | 'personal' | 'family'>('all');

  const [selectedRow, setSelectedRow] = useState<ComputedUserRow | null>(null);
  const [ratingPreset, setRatingPreset] = useState('');
  const [ratingText, setRatingText] = useState('');
  const [noteText, setNoteText] = useState('');
  const [savingReview, setSavingReview] = useState(false);
  const [reviewToast, setReviewToast] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const payload = await fetchAdminOverview();
      setOverview(payload);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải dữ liệu quản trị.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const computedRows = useMemo(
    () => (overview?.users || []).map(summarizeUserRecords),
    [overview]
  );

  const systemStats = useMemo(() => {
    let total = emptyGases();
    let food = emptyGases();
    let transport = emptyGases();
    let electricity = emptyGases();
    let water = emptyGases();
    let adultCount = 0;
    let childCount = 0;
    let personalCount = 0;
    let familyCount = 0;
    const ratingCounts: Record<EvaluationLevel, number> = {
      low: 0,
      moderate: 0,
      high: 0,
      critical: 0,
      none: 0,
    };

    for (const row of computedRows) {
      total = addGases(total, row.summary.total);
      food = addGases(food, row.summary.food);
      transport = addGases(transport, row.summary.transport);
      electricity = addGases(electricity, row.summary.electricity);
      water = addGases(water, row.summary.water);

      if (row.item.user.ageGroup === 'adult') adultCount += 1;
      else childCount += 1;

      if (row.item.user.preferredMode === 'family') familyCount += 1;
      else personalCount += 1;

      ratingCounts[row.evaluation.level] += 1;
    }

    return {
      total,
      food,
      transport,
      electricity,
      water,
      adultCount,
      childCount,
      personalCount,
      familyCount,
      ratingCounts,
    };
  }, [computedRows]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return computedRows.filter((row) => {
      const u = row.item.user;
      if (ageFilter !== 'all' && u.ageGroup !== ageFilter) return false;
      if (modeFilter !== 'all' && u.preferredMode !== modeFilter) return false;
      if (q) {
        const match =
          u.fullName.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [computedRows, search, ageFilter, modeFilter]);

  const handleOpenReview = (row: ComputedUserRow) => {
    setSelectedRow(row);
    const existingRating = row.item.user.adminRating || '';
    const presets = ['Xuất sắc (A+)', 'Tốt (A)', 'Đạt yêu cầu (B)', 'Cần cải thiện (C)'];
    setRatingPreset(presets.includes(existingRating) ? existingRating : existingRating ? '__custom' : '');
    setRatingText(existingRating);
    setNoteText(row.item.user.adminNote || '');
    setReviewToast(null);
  };

  const handleSaveReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRow) return;
    setSavingReview(true);
    setReviewToast(null);
    try {
      const updatedUser = await submitAdminReview(selectedRow.item.user.id, {
        adminRating: ratingText,
        adminNote: noteText,
      });
      setOverview((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          users: prev.users.map((u) =>
            u.user.id === updatedUser.id ? { ...u, user: updatedUser } : u
          ),
        };
      });
      setSelectedRow((prev) =>
        prev ? { ...prev, item: { ...prev.item, user: updatedUser } } : null
      );
      setReviewToast('Đã lưu đánh giá & nhận xét thành công.');
    } catch (err) {
      setReviewToast(err instanceof Error ? err.message : 'Lưu thất bại.');
    } finally {
      setSavingReview(false);
    }
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-800 shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs text-slate-500">
              Bảng điều khiển Quản trị viên / Giáo viên · {adminUser.email}
            </div>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              {adminUser.fullName}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={loadData}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Làm mới</span>
          </button>
          <button
            type="button"
            onClick={onBackHome}
            className="px-3.5 py-2 text-xs font-semibold text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100"
          >
            Trang chủ
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Đăng xuất</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-rose-800">
          <span>{error}</span>
          <button
            type="button"
            onClick={loadData}
            className="px-3.5 py-1.5 text-xs font-semibold text-white bg-rose-700 rounded-lg hover:bg-rose-800 self-start sm:self-center"
          >
            Thử lại
          </button>
        </div>
      )}

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs text-slate-500">Tổng tài khoản đã đăng ký</div>
          <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums mt-1">
            {loading ? '—' : `${overview?.totalUsers ?? 0} tài khoản`}
          </div>
          <div className="text-xs text-slate-600 mt-1 tabular-nums">
            Đã từng đăng nhập: {overview?.loggedInUsersCount ?? 0} người
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs text-slate-500">Tổng lượt đăng nhập hệ thống</div>
          <div className="font-mono text-2xl font-bold text-emerald-800 tabular-nums mt-1">
            {loading ? '—' : `${overview?.totalLoginEvents ?? 0} lượt`}
          </div>
          <div className="text-xs text-slate-600 mt-1">
            Tính cộng dồn đăng ký &amp; đăng nhập lại
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs text-slate-500">Bản ghi sinh hoạt đã nhập</div>
          <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums mt-1">
            {loading ? '—' : `${overview?.totalLoggedDays ?? 0} ngày`}
          </div>
          <div className="text-xs text-slate-600 mt-1 tabular-nums">
            Hóa đơn điện nước: {overview?.totalUtilityMonths ?? 0} tháng
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs text-slate-500">Tổng phát thải toàn hệ thống</div>
          <div className="font-mono text-2xl font-bold text-emerald-900 tabular-nums mt-1">
            {loading ? '—' : `${systemStats.total.co2eKg.toFixed(2)} kg CO₂e`}
          </div>
          <div className="text-xs text-slate-600 mt-1 font-mono tabular-nums">
            CH₄: {formatGasMass(systemStats.total.ch4Grams)} · SO₂:{' '}
            {formatGasMass(systemStats.total.so2Grams)}
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h2 className="font-display text-base font-bold text-slate-900">
              Cơ cấu người dùng &amp; phân loại phát thải
            </h2>
            <span className="text-xs text-slate-500 tabular-nums">
              {computedRows.length} hồ sơ
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
              <div className="text-xs text-slate-500">Theo nhóm tuổi</div>
              <div className="mt-2 space-y-1 font-mono text-xs tabular-nums text-slate-800">
                <div className="flex justify-between">
                  <span>Người lớn (≥ 15 tuổi)</span>
                  <span className="font-semibold">{systemStats.adultCount}</span>
                </div>
                <div className="flex justify-between">
                  <span>Trẻ em (&lt; 15 tuổi)</span>
                  <span className="font-semibold">{systemStats.childCount}</span>
                </div>
              </div>
            </div>

            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
              <div className="text-xs text-slate-500">Theo chế độ sử dụng</div>
              <div className="mt-2 space-y-1 font-mono text-xs tabular-nums text-slate-800">
                <div className="flex justify-between">
                  <span>Cá nhân</span>
                  <span className="font-semibold">{systemStats.personalCount}</span>
                </div>
                <div className="flex justify-between">
                  <span>Gia đình</span>
                  <span className="font-semibold">{systemStats.familyCount}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100">
            <div className="text-xs font-semibold text-slate-700 mb-2">
              Phân bố kết quả đánh giá CO₂e của người dùng
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs font-mono tabular-nums">
              <div className="p-2.5 border border-slate-200 rounded-lg">
                <div className="text-emerald-800 font-semibold">Tốt</div>
                <div className="text-base font-bold text-slate-900 mt-0.5">
                  {systemStats.ratingCounts.low}
                </div>
              </div>
              <div className="p-2.5 border border-slate-200 rounded-lg">
                <div className="text-sky-800 font-semibold">Trung bình</div>
                <div className="text-base font-bold text-slate-900 mt-0.5">
                  {systemStats.ratingCounts.moderate}
                </div>
              </div>
              <div className="p-2.5 border border-slate-200 rounded-lg">
                <div className="text-amber-700 font-semibold">Cao</div>
                <div className="text-base font-bold text-slate-900 mt-0.5">
                  {systemStats.ratingCounts.high}
                </div>
              </div>
              <div className="p-2.5 border border-slate-200 rounded-lg">
                <div className="text-rose-700 font-semibold">Rất cao</div>
                <div className="text-base font-bold text-slate-900 mt-0.5">
                  {systemStats.ratingCounts.critical}
                </div>
              </div>
              <div className="p-2.5 border border-slate-200 rounded-lg">
                <div className="text-slate-500 font-semibold">Chưa nhập</div>
                <div className="text-base font-bold text-slate-900 mt-0.5">
                  {systemStats.ratingCounts.none}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h2 className="font-display text-base font-bold text-slate-900">
              Tổng hợp 4 nguồn phát thải &amp; 5 loại khí
            </h2>
            <span className="text-xs text-slate-500">Toàn hệ thống</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 text-left font-semibold">Nguồn phát thải</th>
                  <th className="py-2 text-right font-semibold">CO₂</th>
                  <th className="py-2 text-right font-semibold">CH₄</th>
                  <th className="py-2 text-right font-semibold">SO₂</th>
                  <th className="py-2 text-right font-semibold">Tổng CO₂e</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {[
                  { label: 'Thực phẩm', data: systemStats.food },
                  { label: 'Giao thông', data: systemStats.transport },
                  { label: 'Điện sinh hoạt', data: systemStats.electricity },
                  { label: 'Nước sinh hoạt', data: systemStats.water },
                ].map((row) => (
                  <tr key={row.label}>
                    <td className="py-2.5 font-medium text-slate-900">{row.label}</td>
                    <td className="py-2.5 text-right font-mono tabular-nums text-slate-700">
                      {formatGasMass(row.data.co2Grams)}
                    </td>
                    <td className="py-2.5 text-right font-mono tabular-nums text-slate-700">
                      {formatGasMass(row.data.ch4Grams)}
                    </td>
                    <td className="py-2.5 text-right font-mono tabular-nums text-slate-700">
                      {formatGasMass(row.data.so2Grams)}
                    </td>
                    <td className="py-2.5 text-right font-mono font-bold tabular-nums text-emerald-900">
                      {row.data.co2eKg.toFixed(2)} kg
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Users Table */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Danh sách người dùng &amp; Báo cáo chi tiết
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Chọn một tài khoản để xem đầy đủ các ngày đã nhập, kết quả tính khí thải và viết nhận xét chấm bài.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm tên, email..."
                className="pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700 w-52"
              />
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg text-xs">
              {(
                [
                  { id: 'all', label: 'Mọi tuổi' },
                  { id: 'adult', label: '≥ 15 tuổi' },
                  { id: 'child', label: '< 15 tuổi' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setAgeFilter(opt.id)}
                  className={`px-2.5 py-1.5 rounded-md font-medium whitespace-nowrap shrink-0 transition-colors ${
                    ageFilter === opt.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg text-xs">
              {(
                [
                  { id: 'all', label: 'Mọi chế độ' },
                  { id: 'personal', label: 'Cá nhân' },
                  { id: 'family', label: 'Gia đình' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setModeFilter(opt.id)}
                  className={`px-2.5 py-1.5 rounded-md font-medium whitespace-nowrap shrink-0 transition-colors ${
                    modeFilter === opt.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {loading ? (
          <div className="space-y-3 py-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-12 bg-slate-100 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : filteredRows.length === 0 ? (
          <div className="py-12 text-center space-y-2">
            <Users className="w-8 h-8 text-slate-400 mx-auto" />
            <div className="text-sm font-semibold text-slate-800">
              {computedRows.length === 0
                ? 'Chưa có người dùng nào đăng ký tài khoản'
                : 'Không tìm thấy tài khoản phù hợp với bộ lọc'}
            </div>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              {computedRows.length === 0
                ? 'Khi học sinh hoặc người dùng đăng ký và đăng nhập vào hệ thống, thông tin hồ sơ, số lượt đăng nhập và dữ liệu phát thải sẽ hiển thị tại đây.'
                : 'Thử xóa từ khóa tìm kiếm hoặc chuyển bộ lọc về Tất cả.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-3 px-2 text-left font-semibold whitespace-nowrap">Người dùng</th>
                  <th className="py-3 px-2 text-left font-semibold whitespace-nowrap">
                    Độ tuổi / Chế độ
                  </th>
                  <th className="py-3 px-2 text-right font-semibold whitespace-nowrap">Đăng nhập</th>
                  <th className="py-3 px-2 text-right font-semibold whitespace-nowrap">
                    Dữ liệu ghi
                  </th>
                  <th className="py-3 px-2 text-right font-semibold whitespace-nowrap">Tổng CO₂e</th>
                  <th className="py-3 px-2 text-left font-semibold whitespace-nowrap">
                    Đánh giá hệ thống
                  </th>
                  <th className="py-3 px-2 text-left font-semibold whitespace-nowrap">
                    Chấm bài GV
                  </th>
                  <th className="py-3 px-2 text-right font-semibold whitespace-nowrap">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRows.map((row) => {
                  const u = row.item.user;
                  return (
                    <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-2">
                        <div className="font-semibold text-slate-900">{u.fullName}</div>
                        <div className="text-slate-500">{u.email}</div>
                      </td>
                      <td className="py-3 px-2 text-slate-700 whitespace-nowrap">
                        <div>
                          <span className="font-mono tabular-nums">{u.age}</span> tuổi ·{' '}
                          {u.ageGroup === 'adult' ? '≥ 15' : '< 15'}
                        </div>
                        <div className="text-slate-500">
                          {u.preferredMode === 'family'
                            ? `Gia đình (${u.familyMembers?.length || 1} tv)`
                            : 'Cá nhân'}
                        </div>
                      </td>
                      <td className="py-3 px-2 text-right whitespace-nowrap">
                        <div className="font-mono font-semibold text-slate-900 tabular-nums">
                          {u.loginCount ?? 0} lượt
                        </div>
                        <div className="text-slate-500 tabular-nums">
                          {formatShortDateTime(u.lastLoginAt)}
                        </div>
                      </td>
                      <td className="py-3 px-2 text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                        <div>{row.activeDaysCount} ngày</div>
                        <div className="text-slate-500">{row.activeUtilityMonthsCount} tháng Đ/N</div>
                      </td>
                      <td className="py-3 px-2 text-right font-mono tabular-nums whitespace-nowrap">
                        <div className="font-bold text-slate-900">
                          {row.summary.total.co2eKg.toFixed(2)} kg
                        </div>
                        <div className="text-slate-500">
                          CH₄ {formatGasMass(row.summary.total.ch4Grams)}
                        </div>
                      </td>
                      <td className="py-3 px-2 whitespace-nowrap">
                        <span className={`font-semibold ${ratingColorClass(row.evaluation.level)}`}>
                          {row.evaluation.label}
                        </span>
                      </td>
                      <td className="py-3 px-2 whitespace-nowrap">
                        {u.adminRating ? (
                          <span className="font-semibold text-emerald-800">{u.adminRating}</span>
                        ) : (
                          <span className="text-slate-400">Chưa chấm</span>
                        )}
                      </td>
                      <td className="py-3 px-2 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleOpenReview(row)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100 transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Xem &amp; Chấm bài</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Review Modal */}
      {selectedRow && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedRow(null)}
        >
          <div
            className="bg-white border border-slate-200 rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <div className="text-xs text-slate-500">
                  {selectedRow.item.user.email} · {selectedRow.item.user.age} tuổi (
                  {selectedRow.item.user.ageGroup === 'adult' ? 'Người lớn ≥ 15' : 'Trẻ em < 15'})
                </div>
                <h3 className="font-display text-xl font-bold text-slate-900 mt-1">
                  Hồ sơ &amp; Kết quả: {selectedRow.item.user.fullName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRow(null)}
                aria-label="Đóng"
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                <div className="text-slate-500">Tổng CO₂e</div>
                <div className="font-mono text-base font-bold text-emerald-900 mt-1">
                  {selectedRow.summary.total.co2eKg.toFixed(2)} kg
                </div>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                <div className="text-slate-500">Số ngày ghi nhận</div>
                <div className="font-mono text-base font-bold text-slate-900 mt-1">
                  {selectedRow.activeDaysCount} ngày
                </div>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                <div className="text-slate-500">Thực phẩm / Giao thông</div>
                <div className="font-mono text-sm font-bold text-slate-900 mt-1">
                  {selectedRow.summary.food.co2eKg.toFixed(1)} /{' '}
                  {selectedRow.summary.transport.co2eKg.toFixed(1)} kg
                </div>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                <div className="text-slate-500">Điện &amp; Nước</div>
                <div className="font-mono text-sm font-bold text-slate-900 mt-1">
                  {(
                    selectedRow.summary.electricity.co2eKg + selectedRow.summary.water.co2eKg
                  ).toFixed(1)}{' '}
                  kg
                </div>
              </div>
            </div>

            {selectedRow.item.user.familyMembers &&
              selectedRow.item.user.familyMembers.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-700">
                    Thành viên gia đình ({selectedRow.item.user.familyName})
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {selectedRow.item.user.familyMembers.map((m) => (
                      <div
                        key={m.id}
                        className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg"
                      >
                        <span className="font-semibold text-slate-900">{m.name}</span> · {m.age} tuổi
                      </div>
                    ))}
                  </div>
                </div>
              )}

            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-700">
                Đánh giá tự động: {selectedRow.evaluation.label}
              </div>
              <p className="text-xs text-slate-600">{selectedRow.evaluation.summaryText}</p>
            </div>

            {Object.values(selectedRow.item.dailyRecords).filter((r) => hasDailyData(r)).length >
              0 && (
              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-700">Nhật ký các ngày đã nhập</div>
                <div className="max-h-40 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-xl text-xs">
                  {Object.values(selectedRow.item.dailyRecords)
                    .filter((r) => hasDailyData(r))
                    .sort((a, b) => b.dateKey.localeCompare(a.dateKey))
                    .map((rec) => {
                      const ds = computeDaySummary(rec);
                      return (
                        <div
                          key={rec.dateKey}
                          className="px-3.5 py-2 flex items-center justify-between"
                        >
                          <span className="font-mono font-semibold text-slate-800">
                            {rec.dateKey}
                          </span>
                          <span className="text-slate-600">
                            {rec.mealCount} bữa · {rec.transports.length} chuyến đi
                          </span>
                          <span className="font-mono font-bold text-emerald-900">
                            {ds.total.co2eKg.toFixed(2)} kg CO₂e
                          </span>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}

            <form
              onSubmit={handleSaveReview}
              className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4"
            >
              <div className="flex items-center gap-2 font-display text-sm font-bold text-slate-900">
                <ClipboardCheck className="w-4 h-4 text-emerald-800" />
                <span>Chấm bài &amp; Viết nhận xét gửi tới hồ sơ người dùng</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700">
                    Xếp loại nhanh
                  </label>
                  <select
                    aria-label="Xếp loại nhanh"
                    value={ratingPreset}
                    onChange={(e) => {
                      const v = e.target.value;
                      setRatingPreset(v);
                      if (v !== '__custom') setRatingText(v);
                    }}
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700"
                  >
                    <option value="">-- Chọn xếp loại --</option>
                    <option value="Xuất sắc (A+)">Xuất sắc (A+)</option>
                    <option value="Tốt (A)">Tốt (A)</option>
                    <option value="Đạt yêu cầu (B)">Đạt yêu cầu (B)</option>
                    <option value="Cần cải thiện (C)">Cần cải thiện (C)</option>
                    <option value="__custom">Nhập điểm / xếp loại tùy chỉnh...</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700">
                    Hoặc nhập điểm / nhãn trực tiếp
                  </label>
                  <input
                    type="text"
                    value={ratingText}
                    onChange={(e) => setRatingText(e.target.value)}
                    placeholder="Ví dụ: 9.5/10 — Rất tốt"
                    maxLength={80}
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Nhận xét chi tiết
                </label>
                <textarea
                  rows={3}
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  maxLength={500}
                  placeholder="Ghi nhận xét về mức phát thải, thói quen ăn uống, đi lại và hướng dẫn cải thiện..."
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-xs text-emerald-800 flex items-center gap-1.5">
                  {reviewToast && (
                    <>
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>{reviewToast}</span>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-2 self-end">
                  <button
                    type="button"
                    onClick={() => setSelectedRow(null)}
                    className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
                  >
                    Đóng
                  </button>
                  <button
                    type="submit"
                    disabled={savingReview}
                    className="px-4 py-2 text-xs font-semibold text-white bg-emerald-800 rounded-lg hover:bg-emerald-900 transition-colors disabled:opacity-60"
                  >
                    {savingReview ? 'Đang lưu...' : 'Lưu nhận xét'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
