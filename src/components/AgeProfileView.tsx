import { useState } from 'react';
import { ArrowLeft, ArrowRight, Plus, Trash2, User, Users } from 'lucide-react';
import { classifyAgeGroup } from '../services/storage';
import type { AgeGroup, AppMode, FamilyMember } from '../types/atmotrack';

interface AgeProfileViewProps {
  mode: AppMode;
  age: number;
  ageGroup: AgeGroup;
  familyName: string;
  familyMembers: FamilyMember[];
  onChangePersonalAge: (age: number, ageGroup: AgeGroup) => void;
  onChangeFamily: (familyName: string, members: FamilyMember[]) => void;
  onBack: () => void;
  onContinue: () => void;
}

export function AgeProfileView({
  mode,
  age,
  ageGroup,
  familyName,
  familyMembers,
  onChangePersonalAge,
  onChangeFamily,
  onBack,
  onContinue,
}: AgeProfileViewProps) {
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberAge, setNewMemberAge] = useState(10);
  const [newMemberRelation, setNewMemberRelation] = useState('Con');

  const handleAddMember = () => {
    if (!newMemberName.trim()) return;
    const member: FamilyMember = {
      id: `m_${Date.now().toString(36)}`,
      name: newMemberName.trim(),
      age: newMemberAge,
      ageGroup: classifyAgeGroup(newMemberAge),
      relation: newMemberRelation.trim() || 'Thành viên',
    };
    onChangeFamily(familyName, [...familyMembers, member]);
    setNewMemberName('');
    setNewMemberAge(10);
  };

  const handleRemoveMember = (id: string) => {
    if (familyMembers.length <= 1) return;
    onChangeFamily(
      familyName,
      familyMembers.filter((m) => m.id !== id)
    );
  };

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Đổi chế độ</span>
        </button>
        <div className="text-xs text-slate-500">Bước 2 / 3 · Phân loại độ tuổi (mốc 15 tuổi)</div>
      </div>

      {mode === 'personal' ? (
        <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-8">
          <div className="space-y-2">
            <div className="text-xs font-mono text-emerald-800">Chế độ Cá nhân</div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Chọn nhóm độ tuổi của bạn (mốc 15 tuổi)
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Mốc 15 tuổi giúp hệ thống đối chiếu khẩu phần dinh dưỡng chuẩn, thói quen di chuyển và ngưỡng khuyến nghị phát thải hằng ngày phù hợp với thể trạng.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <button
              type="button"
              onClick={() => onChangePersonalAge(age >= 15 ? age : 25, 'adult')}
              className={`text-left p-6 rounded-xl border transition-colors space-y-3 ${
                ageGroup === 'adult'
                  ? 'bg-emerald-50/70 border-emerald-700 ring-1 ring-emerald-700'
                  : 'bg-white border-slate-200 hover:border-slate-400'
              }`}
            >
              <div className="flex items-center justify-between">
                <User className="w-6 h-6 text-emerald-800" />
                <span className="font-mono text-xs font-semibold text-emerald-900">≥ 15 tuổi</span>
              </div>
              <div className="font-display text-lg font-bold text-slate-900">Người lớn</div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Từ 15 tuổi trở lên. Ngưỡng khuyến nghị phát thải sinh hoạt bền vững: ~5,5 kg CO₂e/ngày.
              </p>
            </button>

            <button
              type="button"
              onClick={() => onChangePersonalAge(age < 15 ? age : 11, 'child')}
              className={`text-left p-6 rounded-xl border transition-colors space-y-3 ${
                ageGroup === 'child'
                  ? 'bg-teal-50/70 border-teal-700 ring-1 ring-teal-700'
                  : 'bg-white border-slate-200 hover:border-slate-400'
              }`}
            >
              <div className="flex items-center justify-between">
                <User className="w-5 h-5 text-teal-800" />
                <span className="font-mono text-xs font-semibold text-teal-900">&lt; 15 tuổi</span>
              </div>
              <div className="font-display text-lg font-bold text-slate-900">Trẻ em</div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Dưới 15 tuổi. Ngưỡng khuyến nghị phát thải sinh hoạt bền vững: ~3,6 kg CO₂e/ngày.
              </p>
            </button>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-0.5">
              <label htmlFor="personal-age-input" className="text-xs font-semibold text-slate-800">
                Tuổi cụ thể của bạn (tùy chọn điều chỉnh):
              </label>
              <p className="text-xs text-slate-500">
                Hệ thống tự động cập nhật nhóm Người lớn / Trẻ em theo mốc 15 tuổi.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <input
                id="personal-age-input"
                type="number"
                min={1}
                max={110}
                value={age}
                onChange={(e) => {
                  const nextAge = Math.max(1, Math.min(110, Number(e.target.value) || 1));
                  onChangePersonalAge(nextAge, classifyAgeGroup(nextAge));
                }}
                className="w-24 px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
              <span className="text-xs font-medium text-slate-700">tuổi</span>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={onContinue}
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-emerald-800 rounded-xl hover:bg-emerald-900 transition-colors"
            >
              <span>Tiếp tục chọn ngày trên lịch</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      ) : (
        <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-8">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-mono text-teal-800">
              <Users className="w-4 h-4" />
              <span>Chế độ Gia đình · Quản lý nhiều hồ sơ</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Thiết lập hồ sơ thành viên gia đình
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Tạo hồ sơ cho từng thành viên trong gia đình theo mốc 15 tuổi để khi nhập từng bữa ăn hay phương tiện có thể chọn chính xác những thành viên tham gia (1 người, nhóm nhiều người hoặc cả nhà).
            </p>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700">Tên hộ gia đình</label>
            <input
              type="text"
              value={familyName}
              onChange={(e) => onChangeFamily(e.target.value, familyMembers)}
              placeholder="Ví dụ: Gia đình anh Minh"
              className="w-full max-w-md px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
            />
          </div>

          <div className="space-y-3">
            <div className="text-xs font-semibold text-slate-700">
              Danh sách thành viên ({familyMembers.length} người)
            </div>
            <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl">
              {familyMembers.map((member) => (
                <div
                  key={member.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-0.5">
                    <div className="font-semibold text-sm text-slate-900">{member.name}</div>
                    <div className="text-xs text-slate-500">
                      {member.relation || 'Thành viên'} · {member.age} tuổi ·{' '}
                      {member.ageGroup === 'adult' ? 'Người lớn (≥ 15 tuổi)' : 'Trẻ em (< 15 tuổi)'}
                    </div>
                  </div>
                  {familyMembers.length > 1 && (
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
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="text-xs font-semibold text-slate-700">Thêm thành viên mới</div>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <input
                type="text"
                value={newMemberName}
                onChange={(e) => setNewMemberName(e.target.value)}
                placeholder="Tên (VD: Bé An)"
                className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
              <input
                type="text"
                value={newMemberRelation}
                onChange={(e) => setNewMemberRelation(e.target.value)}
                placeholder="Vai trò (Bố, Mẹ, Con...)"
                className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  max={110}
                  value={newMemberAge}
                  onChange={(e) => setNewMemberAge(Math.max(1, Number(e.target.value) || 1))}
                  className="w-24 px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
                />
                <span className="text-xs text-slate-600 whitespace-nowrap">
                  {newMemberAge >= 15 ? '≥ 15 tuổi' : '< 15 tuổi'}
                </span>
              </div>
              <button
                type="button"
                onClick={handleAddMember}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-teal-800 rounded-lg hover:bg-teal-900 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Thêm thành viên</span>
              </button>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={onContinue}
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-emerald-800 rounded-xl hover:bg-emerald-900 transition-colors"
            >
              <span>Tiếp tục vào cuốn lịch theo dõi</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}
    </main>
  );
}
