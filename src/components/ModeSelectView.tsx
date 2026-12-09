import { ArrowLeft, ArrowRight, User, Users } from 'lucide-react';
import type { AppMode } from '../types/atmotrack';

interface ModeSelectViewProps {
  selectedMode: AppMode;
  onSelectMode: (mode: AppMode) => void;
  onBack: () => void;
}

export function ModeSelectView({ selectedMode, onSelectMode, onBack }: ModeSelectViewProps) {
  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại trang chủ</span>
        </button>
        <div className="text-xs text-slate-500">Bước 1 / 3 · Chọn chế độ sử dụng</div>
      </div>

      <div className="space-y-2 max-w-2xl">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
          Bạn muốn tính phát thải cho Cá nhân hay Gia đình?
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          Chọn chế độ phù hợp để hệ thống thiết lập phân loại độ tuổi (mốc 15 tuổi), quản lý bữa ăn và tổng kết điện nước chính xác.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <button
          type="button"
          onClick={() => onSelectMode('personal')}
          className={`text-left bg-white rounded-2xl p-7 border transition-colors flex flex-col justify-between space-y-6 ${
            selectedMode === 'personal'
              ? 'border-emerald-700 ring-1 ring-emerald-700'
              : 'border-slate-200 hover:border-emerald-600'
          }`}
        >
          <div className="space-y-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-800">
              <User className="w-6 h-6" />
            </div>
            <div className="space-y-2">
              <div className="text-xs text-slate-500">1 hồ sơ độc lập</div>
              <h2 className="font-display text-xl font-bold text-slate-900">Chế độ Cá nhân</h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Theo dõi lượng khí CO₂, CH₄, SO₂, N₂O, NOₓ từ khẩu phần ăn hằng ngày, phương tiện di chuyển và hóa đơn điện nước của riêng bạn.
              </p>
            </div>
            <ul className="text-xs text-slate-600 space-y-1.5 pt-2 border-t border-slate-100">
              <li>· Phân loại độ tuổi Người lớn (≥ 15 tuổi) hoặc Trẻ em (&lt; 15 tuổi)</li>
              <li>· Chọn ngày trên lịch và điền chi tiết từng bữa ăn</li>
              <li>· Thống kê tổng kết theo tháng và cả năm</li>
            </ul>
          </div>
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-800">
            <span>Chọn chế độ Cá nhân</span>
            <ArrowRight className="w-4 h-4" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelectMode('family')}
          className={`text-left bg-white rounded-2xl p-7 border transition-colors flex flex-col justify-between space-y-6 ${
            selectedMode === 'family'
              ? 'border-emerald-700 ring-1 ring-emerald-700'
              : 'border-slate-200 hover:border-emerald-600'
          }`}
        >
          <div className="space-y-4">
            <div className="w-12 h-12 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-800">
              <Users className="w-6 h-6" />
            </div>
            <div className="space-y-2">
              <div className="text-xs text-slate-500">Nhiều hồ sơ thành viên</div>
              <h2 className="font-display text-xl font-bold text-slate-900">Chế độ Gia đình</h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Tạo hồ sơ cho từng thành viên trong gia đình (bố, mẹ, con cái theo mốc 15 tuổi), quản lý linh hoạt bữa ăn chung và bữa riêng.
              </p>
            </div>
            <ul className="text-xs text-slate-600 space-y-1.5 pt-2 border-t border-slate-100">
              <li>· Tạo &amp; quản lý nhiều hồ sơ thành viên trong cùng hộ gia đình</li>
              <li>· Tách biệt Bữa chung (cả nhà) và Bữa riêng (từng người)</li>
              <li>· Tính chung hóa đơn điện nước cuối tháng &amp; bình quân đầu người</li>
            </ul>
          </div>
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-teal-800">
            <span>Chọn chế độ Gia đình</span>
            <ArrowRight className="w-4 h-4" />
          </div>
        </button>
      </div>
    </main>
  );
}
