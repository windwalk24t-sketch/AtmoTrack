import React, { useEffect, useState } from 'react';
import { Lock, Mail, ShieldCheck, User, X } from 'lucide-react';
import {
  claimAdminAccount,
  getAdminStatus,
  loginAccount,
  loginAdminAccount,
  registerAccount,
} from '../services/storage';
import type { DailyRecord, MonthlyUtilityRecord, UserAccount } from '../types/atmotrack';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (payload: {
    user: UserAccount;
    dailyRecords: Record<string, DailyRecord>;
    utilities: Record<string, MonthlyUtilityRecord>;
  }) => void;
}

type AuthTab = 'login' | 'register' | 'admin';

export function AuthModal({ isOpen, onClose, onSuccess }: AuthModalProps) {
  const [tab, setTab] = useState<AuthTab>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [age, setAge] = useState(22);

  const [adminConfigured, setAdminConfigured] = useState<boolean | null>(null);
  const [adminEmail, setAdminEmail] = useState('admin@atmotrack.vn');
  const [adminName, setAdminName] = useState('Quản trị viên / Giáo viên');
  const [adminPassword, setAdminPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || tab !== 'admin') return;
    let cancelled = false;
    getAdminStatus()
      .then((status) => {
        if (cancelled) return;
        setAdminConfigured(status.configured);
        if (status.adminEmail) setAdminEmail(status.adminEmail);
      })
      .catch(() => {
        if (!cancelled) setAdminConfigured(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, tab]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (tab === 'login') {
        const res = await loginAccount(email, password);
        onSuccess(res);
        onClose();
      } else if (tab === 'register') {
        const res = await registerAccount({ email, fullName, password, age });
        onSuccess(res);
        onClose();
      } else if (adminConfigured === false) {
        const res = await claimAdminAccount({
          email: adminEmail,
          fullName: adminName,
          password: adminPassword,
        });
        onSuccess({ user: res.user, dailyRecords: {}, utilities: {} });
        onClose();
      } else {
        const res = await loginAdminAccount(adminEmail, adminPassword);
        onSuccess({ user: res.user, dailyRecords: {}, utilities: {} });
        onClose();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể xác thực, vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 sm:p-8 space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              {tab === 'login'
                ? 'Đăng nhập AtmoTrack'
                : tab === 'register'
                  ? 'Tạo tài khoản mới'
                  : 'Đăng nhập Quản trị viên'}
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              {tab === 'admin'
                ? 'Dành cho giáo viên hoặc người quản trị xem thống kê người dùng và chấm bài.'
                : 'Lưu trữ đồng bộ lịch sử phát thải cá nhân & gia đình trên trình duyệt.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              setTab('login');
              setError(null);
            }}
            className={`py-2 rounded-md transition-colors ${
              tab === 'login' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Đăng nhập
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('register');
              setError(null);
            }}
            className={`py-2 rounded-md transition-colors ${
              tab === 'register' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Đăng ký
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('admin');
              setError(null);
            }}
            className={`py-2 rounded-md transition-colors ${
              tab === 'admin' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Quản trị viên
          </button>
        </div>

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {tab === 'register' && (
            <>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">Họ và tên</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Nguyễn Văn An"
                    className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Độ tuổi (tự phân loại mốc 15 tuổi)
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min={1}
                    max={110}
                    required
                    value={age}
                    onChange={(e) => setAge(Math.max(1, Number(e.target.value) || 1))}
                    className="w-28 px-3 py-2.5 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700"
                  />
                  <span className="text-xs text-slate-600">
                    Phân loại:{' '}
                    <strong className="text-emerald-800">
                      {age >= 15 ? 'Người lớn (≥ 15 tuổi)' : 'Trẻ em (< 15 tuổi)'}
                    </strong>
                  </span>
                </div>
              </div>
            </>
          )}

          {tab === 'admin' ? (
            <>
              {adminConfigured === false && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-900 leading-relaxed">
                  Chưa có mật khẩu Admin trên trình duyệt này. Hãy tạo mật khẩu quản trị viên lần đầu
                  (tối thiểu 6 ký tự) để mở trang thống kê người dùng.
                </div>
              )}

              {adminConfigured === false && (
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700">
                    Tên hiển thị Quản trị viên / Giáo viên
                  </label>
                  <div className="relative">
                    <ShieldCheck className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={adminName}
                      onChange={(e) => setAdminName(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">Email Quản trị viên</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  {adminConfigured === false
                    ? 'Tạo mật khẩu Admin mới (≥ 6 ký tự)'
                    : 'Mật khẩu / Mã khóa Admin'}
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    minLength={adminConfigured === false ? 6 : 1}
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700"
                  />
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="tenban@example.com"
                    className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">Mật khẩu</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700"
                  />
                </div>
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 text-sm font-semibold text-white bg-emerald-800 rounded-lg hover:bg-emerald-900 transition-colors disabled:opacity-60"
          >
            {loading
              ? 'Đang xử lý...'
              : tab === 'login'
                ? 'Đăng nhập vào hồ sơ'
                : tab === 'register'
                  ? 'Hoàn tất đăng ký'
                  : adminConfigured === false
                    ? 'Tạo Admin & Vào trang quản trị'
                    : 'Đăng nhập Quản trị viên'}
          </button>
        </form>
      </div>
    </div>
  );
}
