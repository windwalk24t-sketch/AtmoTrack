import type {
  AdminOverviewPayload,
  AdminUserPayload,
  AgeGroup,
  DailyRecord,
  GuestConfig,
  MonthlyUtilityRecord,
  UserAccount,
} from '../types/atmotrack';

const ACCOUNTS_KEY = 'atmotrack_accounts_v1';
const SESSION_UID_KEY = 'atmotrack_session_uid_v1';
const GUEST_CONFIG_KEY = 'atmotrack_guest_config_v1';
const ADMIN_ACCOUNT_KEY = 'atmotrack_admin_v1';

export const DEFAULT_GUEST_CONFIG: GuestConfig = {
  mode: 'personal',
  ageGroup: 'adult',
  age: 25,
  familyName: 'Gia đình của tôi',
  familyMembers: [
    {
      id: 'm-1',
      name: 'Thành viên 1 (Người lớn)',
      age: 34,
      ageGroup: 'adult',
      relation: 'Bố / Mẹ',
    },
    {
      id: 'm-2',
      name: 'Thành viên 2 (Trẻ em)',
      age: 10,
      ageGroup: 'child',
      relation: 'Con',
    },
  ],
};

function hashPassword(password: string): string {
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    const chr = password.charCodeAt(i);
    hash = (hash << 5) - hash + chr;
    hash |= 0;
  }
  return `h_${Math.abs(hash).toString(16)}`;
}

export function classifyAgeGroup(age: number): AgeGroup {
  return age >= 15 ? 'adult' : 'child';
}

function readAccounts(): UserAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    return raw ? (JSON.parse(raw) as UserAccount[]) : [];
  } catch {
    return [];
  }
}

function writeAccounts(accounts: UserAccount[]): void {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

function readAdminAccount(): UserAccount | null {
  try {
    const raw = localStorage.getItem(ADMIN_ACCOUNT_KEY);
    return raw ? (JSON.parse(raw) as UserAccount) : null;
  } catch {
    return null;
  }
}

function writeAdminAccount(admin: UserAccount): void {
  localStorage.setItem(ADMIN_ACCOUNT_KEY, JSON.stringify(admin));
}

function dailyStorageKey(uid: string): string {
  return `atmotrack_daily_${uid}_v1`;
}

function utilityStorageKey(uid: string): string {
  return `atmotrack_utility_${uid}_v1`;
}

export function getGuestConfig(): GuestConfig {
  try {
    const raw = localStorage.getItem(GUEST_CONFIG_KEY);
    return raw ? (JSON.parse(raw) as GuestConfig) : DEFAULT_GUEST_CONFIG;
  } catch {
    return DEFAULT_GUEST_CONFIG;
  }
}

export function saveGuestConfig(config: GuestConfig): void {
  localStorage.setItem(GUEST_CONFIG_KEY, JSON.stringify(config));
}

export function getDailyRecords(uid: string): Record<string, DailyRecord> {
  try {
    const raw = localStorage.getItem(dailyStorageKey(uid));
    return raw ? (JSON.parse(raw) as Record<string, DailyRecord>) : {};
  } catch {
    return {};
  }
}

export function saveDailyRecordLocal(
  uid: string,
  dateKey: string,
  record: DailyRecord
): Record<string, DailyRecord> {
  const next = {
    ...getDailyRecords(uid),
    [dateKey]: {
      ...record,
      dateKey,
      updatedAt: new Date().toISOString(),
    },
  };
  localStorage.setItem(dailyStorageKey(uid), JSON.stringify(next));
  return next;
}

export function getUtilities(uid: string): Record<string, MonthlyUtilityRecord> {
  try {
    const raw = localStorage.getItem(utilityStorageKey(uid));
    return raw ? (JSON.parse(raw) as Record<string, MonthlyUtilityRecord>) : {};
  } catch {
    return {};
  }
}

export function saveUtilityRecordLocal(
  uid: string,
  monthKey: string,
  utility: MonthlyUtilityRecord
): Record<string, MonthlyUtilityRecord> {
  const next = {
    ...getUtilities(uid),
    [monthKey]: {
      ...utility,
      monthKey,
      updatedAt: new Date().toISOString(),
    },
  };
  localStorage.setItem(utilityStorageKey(uid), JSON.stringify(next));
  return next;
}

export function getStoredSession(): {
  user: UserAccount;
  dailyRecords: Record<string, DailyRecord>;
  utilities: Record<string, MonthlyUtilityRecord>;
} | null {
  try {
    const uid = localStorage.getItem(SESSION_UID_KEY);
    if (!uid) return null;
    if (uid === 'admin') {
      const admin = readAdminAccount();
      if (!admin) return null;
      return { user: admin, dailyRecords: {}, utilities: {} };
    }
    const user = readAccounts().find((acc) => acc.id === uid);
    if (!user) return null;
    return {
      user: { ...user, role: 'user' },
      dailyRecords: getDailyRecords(user.id),
      utilities: getUtilities(user.id),
    };
  } catch {
    return null;
  }
}

export function clearSession(): void {
  localStorage.removeItem(SESSION_UID_KEY);
}

export async function registerAccount(params: {
  email: string;
  fullName: string;
  password: string;
  age: number;
}): Promise<{
  user: UserAccount;
  dailyRecords: Record<string, DailyRecord>;
  utilities: Record<string, MonthlyUtilityRecord>;
}> {
  const email = params.email.trim().toLowerCase();
  if (!email || !email.includes('@')) {
    throw new Error('Vui lòng nhập địa chỉ email hợp lệ.');
  }
  if (!params.fullName.trim()) {
    throw new Error('Vui lòng nhập họ và tên.');
  }
  if (params.password.length < 4) {
    throw new Error('Mật khẩu cần tối thiểu 4 ký tự.');
  }

  const accounts = readAccounts();
  if (accounts.some((acc) => acc.email === email)) {
    throw new Error('Email này đã được đăng ký. Vui lòng đăng nhập.');
  }

  const age = Math.min(110, Math.max(1, Math.round(params.age || 18)));
  const ageGroup = classifyAgeGroup(age);
  const now = new Date().toISOString();

  const user: UserAccount = {
    id: `u_${Date.now().toString(36)}`,
    email,
    fullName: params.fullName.trim(),
    passwordHash: hashPassword(params.password),
    age,
    ageGroup,
    preferredMode: 'personal',
    familyName: `Gia đình ${params.fullName.trim()}`,
    familyMembers: [
      {
        id: 'self',
        name: params.fullName.trim(),
        age,
        ageGroup,
        relation: 'Chủ hộ',
      },
    ],
    createdAt: now,
    role: 'user',
    loginCount: 1,
    lastLoginAt: now,
  };

  accounts.push(user);
  writeAccounts(accounts);
  localStorage.setItem(SESSION_UID_KEY, user.id);

  return {
    user,
    dailyRecords: getDailyRecords(user.id),
    utilities: getUtilities(user.id),
  };
}

export async function loginAccount(
  emailInput: string,
  password: string
): Promise<{
  user: UserAccount;
  dailyRecords: Record<string, DailyRecord>;
  utilities: Record<string, MonthlyUtilityRecord>;
}> {
  const email = emailInput.trim().toLowerCase();
  const accounts = readAccounts();
  const idx = accounts.findIndex((acc) => acc.email === email);
  if (idx < 0) {
    throw new Error('Không tìm thấy tài khoản với email này.');
  }
  const found = accounts[idx];
  if (found.passwordHash !== hashPassword(password)) {
    throw new Error('Mật khẩu không chính xác.');
  }

  const updated: UserAccount = {
    ...found,
    role: 'user',
    loginCount: (found.loginCount ?? 0) + 1,
    lastLoginAt: new Date().toISOString(),
  };
  accounts[idx] = updated;
  writeAccounts(accounts);
  localStorage.setItem(SESSION_UID_KEY, updated.id);

  return {
    user: updated,
    dailyRecords: getDailyRecords(updated.id),
    utilities: getUtilities(updated.id),
  };
}

export async function updateProfileAccount(
  uid: string,
  patch: Partial<UserAccount>
): Promise<UserAccount> {
  const accounts = readAccounts();
  const idx = accounts.findIndex((acc) => acc.id === uid);
  if (idx < 0) {
    throw new Error('Không tìm thấy hồ sơ cục bộ.');
  }
  const current = accounts[idx];
  const age =
    typeof patch.age === 'number' && Number.isFinite(patch.age)
      ? Math.min(110, Math.max(1, Math.round(patch.age)))
      : current.age;

  const updated: UserAccount = {
    ...current,
    ...patch,
    age,
    ageGroup: classifyAgeGroup(age),
    role: 'user',
  };
  accounts[idx] = updated;
  writeAccounts(accounts);
  return updated;
}

export async function getAdminStatus(): Promise<{
  configured: boolean;
  usingEnvPasscode: boolean;
  adminEmail?: string;
}> {
  const admin = readAdminAccount();
  return {
    configured: Boolean(admin),
    usingEnvPasscode: false,
    adminEmail: admin?.email || 'admin@atmotrack.vn',
  };
}

export async function claimAdminAccount(params: {
  email: string;
  fullName: string;
  password: string;
}): Promise<{ user: UserAccount }> {
  const email = params.email.trim().toLowerCase();
  if (!email || !email.includes('@')) {
    throw new Error('Vui lòng nhập email quản trị hợp lệ.');
  }
  if (!params.fullName.trim()) {
    throw new Error('Vui lòng nhập tên hiển thị quản trị viên.');
  }
  if (params.password.length < 6) {
    throw new Error('Mật khẩu quản trị cần tối thiểu 6 ký tự.');
  }

  const now = new Date().toISOString();
  const admin: UserAccount = {
    id: 'admin',
    email,
    fullName: params.fullName.trim(),
    passwordHash: hashPassword(params.password),
    age: 30,
    ageGroup: 'adult',
    preferredMode: 'personal',
    familyName: 'Quản trị',
    familyMembers: [],
    createdAt: now,
    role: 'admin',
    loginCount: 1,
    lastLoginAt: now,
  };
  writeAdminAccount(admin);
  localStorage.setItem(SESSION_UID_KEY, 'admin');
  return { user: admin };
}

export async function loginAdminAccount(
  emailInput: string,
  password: string
): Promise<{ user: UserAccount }> {
  const admin = readAdminAccount();
  if (!admin) {
    throw new Error('Chưa thiết lập tài khoản Quản trị viên.');
  }
  if (admin.email !== emailInput.trim().toLowerCase()) {
    throw new Error('Email Quản trị viên không chính xác.');
  }
  if (admin.passwordHash !== hashPassword(password)) {
    throw new Error('Mật khẩu Quản trị viên không chính xác.');
  }
  const updated: UserAccount = {
    ...admin,
    role: 'admin',
    loginCount: (admin.loginCount ?? 0) + 1,
    lastLoginAt: new Date().toISOString(),
  };
  writeAdminAccount(updated);
  localStorage.setItem(SESSION_UID_KEY, 'admin');
  return { user: updated };
}

export async function fetchAdminOverview(): Promise<AdminOverviewPayload> {
  const accounts = readAccounts();
  let totalLoginEvents = 0;
  let loggedInUsersCount = 0;
  let totalLoggedDays = 0;
  let totalUtilityMonths = 0;

  const users: AdminUserPayload[] = accounts.map((acc) => {
    const dailyRecords = getDailyRecords(acc.id);
    const utilities = getUtilities(acc.id);
    const logins = acc.loginCount ?? 0;
    if (logins > 0) loggedInUsersCount += 1;
    totalLoginEvents += logins;
    totalLoggedDays += Object.keys(dailyRecords).length;
    totalUtilityMonths += Object.keys(utilities).length;
    return {
      user: { ...acc, role: 'user' },
      dailyRecords,
      utilities,
    };
  });

  return {
    totalUsers: accounts.length,
    loggedInUsersCount,
    totalLoginEvents,
    totalLoggedDays,
    totalUtilityMonths,
    users,
  };
}

export async function submitAdminReview(
  uid: string,
  review: { adminRating: string; adminNote: string }
): Promise<UserAccount> {
  const accounts = readAccounts();
  const idx = accounts.findIndex((acc) => acc.id === uid);
  if (idx < 0) {
    throw new Error('Không tìm thấy tài khoản người dùng.');
  }
  const updated: UserAccount = {
    ...accounts[idx],
    adminRating: review.adminRating.trim(),
    adminNote: review.adminNote.trim(),
    reviewedAt: new Date().toISOString(),
  };
  accounts[idx] = updated;
  writeAccounts(accounts);
  return updated;
}
