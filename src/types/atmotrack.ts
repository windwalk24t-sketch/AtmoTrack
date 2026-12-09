export type AgeGroup = 'adult' | 'child';

export type AppMode = 'personal' | 'family';

export type ScreenId =
  | 'home'
  | 'mode-select'
  | 'age-profile'
  | 'calendar'
  | 'day-entry'
  | 'summary'
  | 'profile'
  | 'admin';

export type SummaryPeriod = 'week' | 'month' | 'year';

export type FoodCategory =
  | 'starch'
  | 'meat'
  | 'vegetable'
  | 'mushroom'
  | 'fruit'
  | 'dairy'
  | 'plant_milk'
  | 'snack_drink';

export type VegSubGroup = 'leafy' | 'fruiting_flower' | 'legume' | 'root' | 'herb_spice';

export type FruitSubGroup = 'everyday' | 'citrus' | 'seasonal' | 'imported_processed';

export interface GasTotals {
  co2Grams: number;
  ch4Grams: number;
  so2Grams: number;
  n2oGrams: number;
  noxGrams: number;
  co2eKg: number;
}

export interface EmissionPerUnit {
  co2: number;
  ch4: number;
  so2: number;
  n2o: number;
  nox: number;
}

export interface FoodOption {
  id: string;
  name: string;
  category: FoodCategory;
  subGroup?: VegSubGroup | FruitSubGroup;
  subGroupLabel?: string;
  unitHint: string;
  inputUnit?: 'g' | 'ml' | 'quả';
  gramsPerUnit?: number;
  defaultAmount?: number;
  perKg: EmissionPerUnit;
}

export interface MealFoodItem {
  id: string;
  category: FoodCategory;
  subGroup?: string;
  foodId: string;
  weightGrams: number;
}

export interface MealEntry {
  id: string;
  label: string;
  shareType: 'shared' | 'individual';
  memberId?: string;
  participantIds?: string[];
  items: MealFoodItem[];
}

export type TransportOwnership = 'public' | 'personal';
export type TransportEnergy = 'electric' | 'fuel' | 'human';

export interface TransportOption {
  id: string;
  ownership: TransportOwnership;
  energy: TransportEnergy;
  name: string;
  unitLabel: 'km' | 'lít';
  perUnit: EmissionPerUnit;
}

export interface TransportEntry {
  id: string;
  ownership: TransportOwnership;
  energy: TransportEnergy;
  optionId: string;
  amount: number;
  selected?: boolean;
  memberId?: string;
  participantIds?: string[];
}

export interface DailyRecord {
  dateKey: string;
  mode: AppMode;
  memberId: string;
  ageGroup: AgeGroup;
  mealCount: number;
  meals: MealEntry[];
  transports: TransportEntry[];
  updatedAt: string;
}

export type ElectricityMode = 'vn_tiered_5' | 'vn_tiered_6' | 'flat_rate' | 'direct_kwh';
export type WaterMode = 'vn_hanoi_tiered' | 'vn_hcm_tiered' | 'flat_rate' | 'direct_m3';

export interface MonthlyUtilityRecord {
  monthKey: string;
  electricityAmountVnd: number;
  electricityPricePerKwh: number;
  electricityMode?: ElectricityMode;
  electricityDirectKwh?: number;
  electricityVatPercent?: number;
  waterAmountVnd: number;
  waterPricePerM3: number;
  waterMode?: WaterMode;
  waterDirectM3?: number;
  waterHouseholdCount?: number;
  updatedAt: string;
}

export interface TierBreakdownItem {
  label: string;
  units: number;
  unitPrice: number;
  costPreTax: number;
}

export interface FamilyMember {
  id: string;
  name: string;
  age: number;
  ageGroup: AgeGroup;
  relation?: string;
}

export interface UserAccount {
  id: string;
  email: string;
  fullName: string;
  passwordHash?: string;
  age: number;
  ageGroup: AgeGroup;
  preferredMode: AppMode;
  familyName: string;
  familyMembers: FamilyMember[];
  createdAt: string;
  role?: 'user' | 'admin';
  loginCount?: number;
  lastLoginAt?: string;
  adminRating?: string;
  adminNote?: string;
  reviewedAt?: string;
}

export interface GuestConfig {
  mode: AppMode;
  ageGroup: AgeGroup;
  age: number;
  familyName: string;
  familyMembers: FamilyMember[];
}

export type EvaluationLevel = 'none' | 'low' | 'moderate' | 'high' | 'critical';

export interface EvaluationAdvice {
  title: string;
  detail: string;
  potentialSavingText?: string;
}

export interface EmissionEvaluation {
  level: EvaluationLevel;
  label: string;
  summaryText: string;
  actualCo2eKg: number;
  targetCo2eKg: number;
  ratioToTarget: number;
  advices: EvaluationAdvice[];
}

export interface PeriodComparison {
  hasPreviousData: boolean;
  previousLabel: string;
  currentCo2eKg: number;
  previousCo2eKg: number;
  deltaKg: number;
  deltaPercent: number | null;
  direction: 'up' | 'down' | 'same' | 'no-prev';
  headline: string;
  detail: string;
}

export interface PeriodSummary {
  total: GasTotals;
  food: GasTotals;
  transport: GasTotals;
  electricity: GasTotals;
  water: GasTotals;
}

export interface MemberBreakdownItem {
  member: FamilyMember;
  food: GasTotals;
  transport: GasTotals;
  total: GasTotals;
  mealCount: number;
  transportCount: number;
}

export interface AdminUserPayload {
  user: UserAccount;
  dailyRecords: Record<string, DailyRecord>;
  utilities: Record<string, MonthlyUtilityRecord>;
}

export interface AdminOverviewPayload {
  totalUsers: number;
  loggedInUsersCount: number;
  totalLoginEvents: number;
  totalLoggedDays: number;
  totalUtilityMonths: number;
  users: AdminUserPayload[];
}
