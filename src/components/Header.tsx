import { ASSETS } from '../data/content';
import type { ScreenId, UserAccount } from '../types/atmotrack';

interface HeaderProps {
  currentScreen: ScreenId;
  user: UserAccount | null;
  onNavigate: (screen: ScreenId) => void;
  onOpenAuth: () => void;
}

export function Header({ currentScreen, user, onNavigate, onOpenAuth }: HeaderProps) {
  const isAdmin = user?.role === 'admin';
  const navItems: { id: ScreenId; label: string }[] = [
    { id: 'home', label: 'Trang chủ' },
    { id: 'mode-select', label: 'Tính phát thải' },
    { id: 'calendar', label: 'Lịch theo dõi' },
    { id: 'summary', label: 'Tổng kết' },
    isAdmin ? { id: 'admin', label: 'Quản trị' } : { id: 'profile', label: 'Hồ sơ' },
  ];

  const isCalcFlow =
    currentScreen === 'mode-select' ||
    currentScreen === 'age-profile' ||
    currentScreen === 'day-entry';

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 rounded-md"
        >
          <img
            src={ASSETS.logo}
            alt="Logo AtmoTrack"
            referrerPolicy="no-referrer"
            className="w-8 h-8 rounded-lg object-cover border border-emerald-900/20"
          />
          <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            AtmoTrack
          </span>
        </button>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          {navItems.map((item) => {
            const active =
              item.id === currentScreen || (item.id === 'mode-select' && isCalcFlow);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.id === 'profile' && !user) {
                    onOpenAuth();
                  } else {
                    onNavigate(item.id);
                  }
                }}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                  active
                    ? 'text-emerald-800 border-emerald-700 font-semibold'
                    : 'text-slate-600 border-transparent hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          {user ? (
            <button
              type="button"
              onClick={() => onNavigate(isAdmin ? 'admin' : 'profile')}
              className="px-4 py-2 text-xs font-semibold text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100 transition-colors whitespace-nowrap shrink-0 max-w-[180px] truncate"
            >
              {isAdmin ? `Admin · ${user.fullName}` : user.fullName}
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="px-4 py-2 text-xs font-semibold text-white bg-emerald-800 rounded-lg hover:bg-emerald-900 transition-colors whitespace-nowrap shrink-0"
            >
              Đăng nhập
            </button>
          )}
        </div>
      </div>

      <nav className="md:hidden flex items-center gap-4 px-4 py-2 border-t border-slate-100 overflow-x-auto text-xs font-medium">
        {navItems.map((item) => {
          const active =
            item.id === currentScreen || (item.id === 'mode-select' && isCalcFlow);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (item.id === 'profile' && !user) {
                  onOpenAuth();
                } else {
                  onNavigate(item.id);
                }
              }}
              className={`py-1 whitespace-nowrap shrink-0 ${
                active ? 'text-emerald-800 font-semibold underline underline-offset-4' : 'text-slate-600'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
