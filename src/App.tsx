import { useState } from 'react';
import { AdminView } from './components/AdminView';
import { AgeProfileView } from './components/AgeProfileView';
import { AuthModal } from './components/AuthModal';
import { CalendarView } from './components/CalendarView';
import { DayEntryView } from './components/DayEntryView';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { ModeSelectView } from './components/ModeSelectView';
import { ProfileView } from './components/ProfileView';
import { SummaryView } from './components/SummaryView';
import { shiftDateKey } from './data/emissions';
import {
  clearSession,
  DEFAULT_GUEST_CONFIG,
  getDailyRecords,
  getGuestConfig,
  getStoredSession,
  getUtilities,
  saveDailyRecordLocal,
  saveGuestConfig,
  saveUtilityRecordLocal,
  updateProfileAccount,
} from './services/storage';
import type {
  AgeGroup,
  AppMode,
  DailyRecord,
  FamilyMember,
  GuestConfig,
  MonthlyUtilityRecord,
  ScreenId,
  SummaryPeriod,
  UserAccount,
} from './types/atmotrack';

export default function App() {
  const initialSession = getStoredSession();
  const [user, setUser] = useState<UserAccount | null>(initialSession?.user ?? null);
  const [guestConfig, setGuestConfig] = useState<GuestConfig>(() => getGuestConfig());
  const [screen, setScreen] = useState<ScreenId>('home');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  const [dailyRecords, setDailyRecords] = useState<Record<string, DailyRecord>>(() =>
    initialSession && initialSession.user.role !== 'admin'
      ? initialSession.dailyRecords
      : getDailyRecords('guest')
  );
  const [utilities, setUtilities] = useState<Record<string, MonthlyUtilityRecord>>(() =>
    initialSession && initialSession.user.role !== 'admin'
      ? initialSession.utilities
      : getUtilities('guest')
  );

  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [selectedDateKey, setSelectedDateKey] = useState(
    `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')}`
  );
  const [summaryPeriod, setSummaryPeriod] = useState<SummaryPeriod>('month');

  const isLoggedInUser = Boolean(user && user.role !== 'admin');
  const activeMode: AppMode = user ? user.preferredMode : guestConfig.mode;
  const activeAge: number = user ? user.age : guestConfig.age;
  const activeAgeGroup: AgeGroup = user ? user.ageGroup : guestConfig.ageGroup;
  const activeFamilyName: string = user ? user.familyName : guestConfig.familyName;
  const activeFamilyMembers: FamilyMember[] = user
    ? user.familyMembers
    : guestConfig.familyMembers;

  const handleUpdateUser = (patch: Partial<UserAccount>) => {
    if (!user) return;
    const optimistic: UserAccount = { ...user, ...patch };
    setUser(optimistic);
    if (user.role !== 'admin') {
      setSyncError(null);
      updateProfileAccount(user.id, patch)
        .then((saved) => setUser(saved))
        .catch((err) => {
          setSyncError(err instanceof Error ? err.message : 'Không thể lưu hồ sơ.');
        });
    }
  };

  const handleSelectMode = (mode: AppMode) => {
    if (user) {
      handleUpdateUser({ preferredMode: mode });
    } else {
      const next: GuestConfig = { ...guestConfig, mode };
      setGuestConfig(next);
      saveGuestConfig(next);
    }
    setScreen('age-profile');
  };

  const handleChangePersonalAge = (age: number, ageGroup: AgeGroup) => {
    if (user) {
      handleUpdateUser({ age, ageGroup });
    } else {
      const next: GuestConfig = { ...guestConfig, age, ageGroup };
      setGuestConfig(next);
      saveGuestConfig(next);
    }
  };

  const handleChangeFamily = (familyName: string, familyMembers: FamilyMember[]) => {
    if (user) {
      handleUpdateUser({ familyName, familyMembers });
    } else {
      const next: GuestConfig = { ...guestConfig, familyName, familyMembers };
      setGuestConfig(next);
      saveGuestConfig(next);
    }
  };

  const handleSaveDay = (record: DailyRecord) => {
    setSyncError(null);
    const uid = isLoggedInUser && user ? user.id : 'guest';
    const nextRecords = saveDailyRecordLocal(uid, record.dateKey, record);
    setDailyRecords(nextRecords);
  };

  const handleSaveUtility = (utility: MonthlyUtilityRecord) => {
    setSyncError(null);
    const uid = isLoggedInUser && user ? user.id : 'guest';
    const nextUtilities = saveUtilityRecordLocal(uid, utility.monthKey, utility);
    setUtilities(nextUtilities);
  };

  const handleLogout = () => {
    clearSession();
    setUser(null);
    setSyncError(null);
    setGuestConfig(getGuestConfig() || DEFAULT_GUEST_CONFIG);
    setDailyRecords(getDailyRecords('guest'));
    setUtilities(getUtilities('guest'));
    setScreen('home');
  };

  const previousDateKey = shiftDateKey(selectedDateKey, -1);

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8F6] text-slate-900">
      <Header
        currentScreen={screen}
        user={user}
        onNavigate={(nextScreen) => {
          if (
            (nextScreen === 'profile' && !user) ||
            (nextScreen === 'admin' && user?.role !== 'admin')
          ) {
            setAuthModalOpen(true);
          } else {
            setScreen(nextScreen);
          }
        }}
        onOpenAuth={() => setAuthModalOpen(true)}
      />

      {syncError && (
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div className="bg-rose-50 border border-rose-200 rounded-xl px-4 py-2.5 flex items-center justify-between gap-3 text-xs text-rose-800">
            <span>{syncError}</span>
            <button
              type="button"
              onClick={() => setSyncError(null)}
              className="font-semibold underline shrink-0"
            >
              Đóng
            </button>
          </div>
        </div>
      )}

      <div className="flex-1">
        {screen === 'home' && (
          <HomeView
            user={user}
            onStartAccess={() => setScreen('mode-select')}
            onOpenProfileOrAuth={() => {
              if (user) {
                setScreen(user.role === 'admin' ? 'admin' : 'profile');
              } else {
                setAuthModalOpen(true);
              }
            }}
          />
        )}

        {screen === 'mode-select' && (
          <ModeSelectView
            selectedMode={activeMode}
            onSelectMode={handleSelectMode}
            onBack={() => setScreen('home')}
          />
        )}

        {screen === 'age-profile' && (
          <AgeProfileView
            mode={activeMode}
            age={activeAge}
            ageGroup={activeAgeGroup}
            familyName={activeFamilyName}
            familyMembers={activeFamilyMembers}
            onChangePersonalAge={handleChangePersonalAge}
            onChangeFamily={handleChangeFamily}
            onBack={() => setScreen('mode-select')}
            onContinue={() => setScreen('calendar')}
          />
        )}

        {screen === 'calendar' && (
          <CalendarView
            year={year}
            month={month}
            mode={activeMode}
            ageGroup={activeAgeGroup}
            familyName={activeFamilyName}
            familyMembers={activeFamilyMembers}
            dailyRecords={dailyRecords}
            utilities={utilities}
            onChangeYearMonth={(y, m) => {
              setYear(y);
              setMonth(m);
            }}
            onSelectDate={(dk) => {
              setSelectedDateKey(dk);
              setScreen('day-entry');
            }}
            onOpenSummary={(p) => {
              setSummaryPeriod(p);
              setScreen('summary');
            }}
            onBackToProfileStep={() => setScreen('age-profile')}
          />
        )}

        {screen === 'day-entry' && (
          <DayEntryView
            key={selectedDateKey}
            dateKey={selectedDateKey}
            previousDateKey={previousDateKey}
            mode={activeMode}
            ageGroup={activeAgeGroup}
            familyMembers={activeFamilyMembers}
            existingRecord={dailyRecords[selectedDateKey]}
            previousDayRecord={dailyRecords[previousDateKey]}
            existingUtility={utilities[selectedDateKey.slice(0, 7)]}
            onSaveDay={handleSaveDay}
            onSaveUtility={handleSaveUtility}
            onBackToCalendar={() => setScreen('calendar')}
          />
        )}

        {screen === 'summary' && (
          <SummaryView
            key={summaryPeriod}
            initialPeriod={summaryPeriod}
            initialDateKey={selectedDateKey}
            year={year}
            month={month}
            mode={activeMode}
            ageGroup={activeAgeGroup}
            familyName={activeFamilyName}
            familyMembers={activeFamilyMembers}
            dailyRecords={dailyRecords}
            utilities={utilities}
            onChangeYearMonth={(y, m) => {
              setYear(y);
              setMonth(m);
            }}
            onBackToCalendar={() => setScreen('calendar')}
          />
        )}

        {screen === 'profile' && user && user.role !== 'admin' && (
          <ProfileView
            user={user}
            dailyRecords={dailyRecords}
            utilities={utilities}
            onUpdateUser={(updated) => handleUpdateUser(updated)}
            onLogout={handleLogout}
            onGoToMode={(m) => {
              handleUpdateUser({ preferredMode: m });
              setScreen('age-profile');
            }}
            onGoToCalendar={() => setScreen('calendar')}
          />
        )}

        {screen === 'admin' && user?.role === 'admin' && (
          <AdminView
            adminUser={user}
            onLogout={handleLogout}
            onBackHome={() => setScreen('home')}
          />
        )}
      </div>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <span>AtmoTrack · Ứng dụng định lượng phát thải khí ô nhiễm sinh hoạt hằng ngày</span>
          <span>Dữ liệu tham chiếu: IPCC · Poore &amp; Nemecek · Bộ TN&amp;MT Việt Nam · WHO</span>
        </div>
      </footer>

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={({ user: nextUser, dailyRecords: nextDaily, utilities: nextUtils }) => {
          setSyncError(null);
          setUser(nextUser);
          if (nextUser.role === 'admin') {
            setDailyRecords(getDailyRecords('guest'));
            setUtilities(getUtilities('guest'));
            setScreen('admin');
          } else {
            setDailyRecords(nextDaily || {});
            setUtilities(nextUtils || {});
            setScreen('profile');
          }
        }}
      />
    </div>
  );
}
