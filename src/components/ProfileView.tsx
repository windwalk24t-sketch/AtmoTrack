import { useState } from 'react';
import { LogOut, Plus, Trash2, UserCheck, Users } from 'lucide-react';
import {
  addGases,
  computeDaySummary,
  computeUtilitySummary,
  emptyGases,
  formatGasMass,
} from '../data/emissions';
import { classifyAgeGroup } from '../services/storage';
import type {
  AppMode,
  DailyRecord,
  FamilyMember,
  MonthlyUtilityRecord,
  UserAccount,
} from '../types/atmotrack';

interface ProfileViewProps {
  user: UserAccount;
  dailyRecords: Record<string, DailyRecord>;
  utilities: Record<string, MonthlyUtilityRecord>;
  onUpdateUser: (updated: UserAccount) => void;
  onLogout: () => void;
  onGoToMode: (mode: AppMode) => void;
  onGoToCalendar: () => void;
}

export function ProfileView({
  user,
  dailyRecords,
  utilities,
  onUpdateUser,
  onLogout,
  onGoToMode,
  onGoToCalendar,
}: ProfileViewProps) {
  const [newName, setNewName] = useState('');
  const [newAge, setNewAge] = useState(12);
  const [newRelation, setNewRelation] = useState('Thành viên');
  const [familyName, setFamilyName] = useState(user.familyName);

  const dayList = Object.values(dailyRecords);
  const utilityList = Object.values(utilities);
  let cumulative = emptyGases();
  for (const d of dayList) {
    cumulative = addGases(cumulative, computeDaySummary(d).total);
  }
  for (const u of utilityList) {
    const util = computeUtilitySummary(u);
    cumulative = addGases(cumulative, util.electricity);
    cumulative = addGases(cumulative, util.water);
  }

  const handleAddMember = () => {
    if (!newName.trim()) return;
    const member: FamilyMember = {
      id: `m_${Date.now().toString(36)}`,
      name: newName.trim(),
      age: newAge,
      ageGroup: classifyAgeGroup(newAge),
      relation: newRelation.trim() || 'Thành viên',
    };
    onUpdateUser({
      ...user,
      familyName: familyName.trim() || user.familyName,
      familyMembers: [...user.familyMembers, member],
    });
    setNewName('');
    setNewAge(12);
  };

  const handleRemoveMember = (id: string) => {
    if (user.familyMembers.length <= 1) return;
    onUpdateUser({
      ...user,
      familyMembers: user.familyMembers.filter((m) => m.id !== id),
    });
  };

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-800 shrink-0">
            <UserCheck className="w-7 h-7" />
          </div>
          <div>
            <div className="text-xs text-slate-500">
              {user.email} · {user.age} tuổi ({user.ageGroup === 'adult' ? 'Người lớn ≥ 15' : 'Trẻ em < 15'})
            </div>
            <h1 className="font-display text-2xl font-bold text-slate-900">{user.fullName}</h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onGoToCalendar}
            className="px-4 py-2 text-xs font-semibold text-white bg-emerald-800 rounded-lg hover:bg-emerald-900 transition-colors"
          >
            Mở lịch theo dõi
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Đăng xuất</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs text-slate-500">Số ngày đã ghi nhận</div>
          <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums mt-1">
            {dayList.length} ngày
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs text-slate-500">Tổng quy đổi CO₂e</div>
          <div className="font-mono text-2xl font-bold text-emerald-800 tabular-nums mt-1">
            {cumulative.co2eKg.toFixed(2)} kg
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs text-slate-500">Tổng CH₄ tích lũy</div>
          <div className="font-mono text-2xl font-bold text-amber-800 tabular-nums mt-1">
            {formatGasMass(cumulative.ch4Grams)}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs text-slate-500">Tổng SO₂ tích lũy</div>
          <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums mt-1">
            {formatGasMass(cumulative.so2Grams)}
          </div>
        </div>
      </div>

      {(user.adminRating || user.adminNote) && (
        <section className="bg-emerald-50/50 border border-emerald-200 rounded-2xl p-6 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-slate-900">
              Nhận xét từ Quản trị viên / Giáo viên
            </h2>
            {user.adminRating && (
              <span className="text-sm font-semibold text-emerald-800">
                Xếp loại: {user.adminRating}
              </span>
            )}
          </div>
          {user.adminNote && (
            <p className="text-sm text-slate-700 leading-relaxed">{user.adminNote}</p>
          )}
        </section>
      )}

      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div className="flex items-center gap-3">
            <Users className="w-5 h-5 text-teal-800" />
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Hồ sơ thành viên gia đình
              </h2>
              <p className="text-xs text-slate-500">
                Dùng khi bạn chuyển sang Chế độ Gia đình để phân bổ bữa ăn chung, bữa riêng và độ tuổi.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onGoToMode('personal')}
              className="px-3 py-1.5 text-xs font-semibold border border-slate-300 rounded-lg hover:bg-slate-50"
            >
              Chế độ Cá nhân
            </button>
            <button
              type="button"
              onClick={() => onGoToMode('family')}
              className="px-3 py-1.5 text-xs font-semibold text-white bg-teal-800 rounded-lg hover:bg-teal-900"
            >
              Chế độ Gia đình
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <label className="text-xs font-semibold text-slate-700 shrink-0">Tên hộ gia đình:</label>
          <input
            type="text"
            value={familyName}
            onChange={(e) => setFamilyName(e.target.value)}
            onBlur={() =>
              onUpdateUser({
                ...user,
                familyName: familyName.trim() || user.familyName,
              })
            }
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg max-w-xs focus:outline-none focus:ring-2 focus:ring-emerald-700"
          />
        </div>

        <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl">
          {user.familyMembers.map((member) => (
            <div
              key={member.id}
              className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <div className="font-semibold text-sm text-slate-900">{member.name}</div>
                <div className="text-xs text-slate-500">
                  {member.relation || 'Thành viên'} · {member.age} tuổi ·{' '}
                  {member.ageGroup === 'adult' ? 'Người lớn (≥ 15 tuổi)' : 'Trẻ em (< 15 tuổi)'}
                </div>
              </div>
              {user.familyMembers.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleRemoveMember(member.id)}
                  className="inline-flex items-center gap-1 text-xs text-rose-700 hover:text-rose-900 self-start sm:self-center"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Xóa</span>
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
          <div className="text-xs font-semibold text-slate-700">
            Thêm thành viên mới vào hồ sơ gia đình
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Tên thành viên"
              className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
            />
            <input
              type="text"
              value={newRelation}
              onChange={(e) => setNewRelation(e.target.value)}
              placeholder="Vai trò (Con, Bố, Mẹ...)"
              className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
            />
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={1}
                max={110}
                value={newAge}
                onChange={(e) => setNewAge(Math.max(1, Number(e.target.value) || 1))}
                className="w-24 px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg"
              />
              <span className="text-xs text-slate-600 whitespace-nowrap">
                {newAge >= 15 ? '≥ 15 tuổi' : '< 15 tuổi'}
              </span>
            </div>
            <button
              type="button"
              onClick={handleAddMember}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-800 rounded-lg hover:bg-emerald-900"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm hồ sơ</span>
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
