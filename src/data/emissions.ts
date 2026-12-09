import type {
  AgeGroup,
  AppMode,
  DailyRecord,
  ElectricityMode,
  EmissionEvaluation,
  EvaluationAdvice,
  EvaluationLevel,
  FamilyMember,
  FoodCategory,
  FoodOption,
  FruitSubGroup,
  GasTotals,
  MealEntry,
  MemberBreakdownItem,
  MonthlyUtilityRecord,
  PeriodComparison,
  PeriodSummary,
  TierBreakdownItem,
  TransportEnergy,
  TransportEntry,
  TransportOption,
  TransportOwnership,
  VegSubGroup,
  WaterMode,
} from '../types/atmotrack';

export const GWP100 = {
  CO2: 1,
  CH4: 28,
  N2O: 273,
} as const;

export const FOOD_CATEGORY_LABELS: Record<FoodCategory, string> = {
  starch: 'Tinh bột & Ngũ cốc',
  meat: 'Thịt, Cá & Trứng',
  vegetable: 'Rau củ, Đậu & Gia vị',
  mushroom: 'Nấm các loại',
  fruit: 'Trái cây',
  dairy: 'Sữa & SP từ sữa (Động vật)',
  plant_milk: 'Sữa hạt & Hạt thực vật',
  snack_drink: 'Ăn vặt & Đồ uống ngoài',
};

export const VEG_SUBGROUP_LABELS: Record<VegSubGroup, string> = {
  leafy: 'Rau ăn lá (Rau xanh)',
  fruiting_flower: 'Rau ăn quả, hoa & thân',
  legume: 'Họ Đậu & Chế phẩm đậu',
  root: 'Củ & Quả củ',
  herb_spice: 'Rau gia vị & Thảo mộc',
};

export const FRUIT_SUBGROUP_LABELS: Record<FruitSubGroup, string> = {
  everyday: 'Trái cây ăn hằng ngày (Chuối, Ổi, Dưa hấu, Thanh long...)',
  citrus: 'Cam, Quýt, Bưởi, Chanh (Họ có múi)',
  seasonal: 'Trái cây theo mùa (Xoài, Vải, Nhãn, Mận, Sầu riêng, Bơ)',
  imported_processed: 'Trái cây nhập khẩu & Chế biến (Táo, Nho, Dâu, Sấy)',
};

export const FOOD_OPTIONS: FoodOption[] = [
  {
    id: 'cooked_rice',
    name: 'Cơm & Xôi (Cơm trắng, gạo lứt, xôi — đã nấu chín, ~150g/bát)',
    category: 'starch',
    unitHint: 'g',
    defaultAmount: 200,
    perKg: { co2: 1550, ch4: 45, so2: 4.3, n2o: 2.9, nox: 4.6 },
  },
  {
    id: 'pho_bun_noodle',
    name: 'Bún, Phở & Mì sợi (Bún, phở, miến, mì gói, mì Ý)',
    category: 'starch',
    unitHint: 'g',
    defaultAmount: 250,
    perKg: { co2: 1650, ch4: 30, so2: 5, n2o: 2.3, nox: 4.9 },
  },
  {
    id: 'bread_banh_mi',
    name: 'Bánh mì, Bánh bao & Ngũ cốc (Bánh mì, bánh bao, ngô, yến mạch)',
    category: 'starch',
    unitHint: 'g',
    defaultAmount: 140,
    perKg: { co2: 1200, ch4: 3.8, so2: 4.2, n2o: 1.7, nox: 4.4 },
  },
  {
    id: 'beef',
    name: 'Thịt bò',
    category: 'meat',
    unitHint: 'g',
    perKg: { co2: 26500, ch4: 1150, so2: 85, n2o: 42, nox: 68 },
  },
  {
    id: 'lamb',
    name: 'Thịt cừu / Thịt dê',
    category: 'meat',
    unitHint: 'g',
    perKg: { co2: 19800, ch4: 920, so2: 64, n2o: 35, nox: 52 },
  },
  {
    id: 'pork',
    name: 'Thịt heo (Thịt lợn)',
    category: 'meat',
    unitHint: 'g',
    perKg: { co2: 6800, ch4: 112, so2: 38, n2o: 8.5, nox: 28 },
  },
  {
    id: 'processed_meat',
    name: 'Giò chả / Xúc xích / Thịt nguội',
    category: 'meat',
    unitHint: 'g',
    perKg: { co2: 7900, ch4: 135, so2: 45, n2o: 9.8, nox: 33 },
  },
  {
    id: 'poultry',
    name: 'Thịt gà / Thịt vịt / Chim',
    category: 'meat',
    unitHint: 'g',
    perKg: { co2: 4900, ch4: 34, so2: 24, n2o: 6.2, nox: 19 },
  },
  {
    id: 'freshwater_fish',
    name: 'Cá nước ngọt (Cá chép, rô phi, cá tra...)',
    category: 'meat',
    unitHint: 'g',
    perKg: { co2: 4400, ch4: 108, so2: 32, n2o: 3.8, nox: 29 },
  },
  {
    id: 'seafood',
    name: 'Cá biển / Tôm / Mực / Hải sản',
    category: 'meat',
    unitHint: 'g',
    perKg: { co2: 6100, ch4: 98, so2: 54, n2o: 4.5, nox: 52 },
  },
  {
    id: 'eggs',
    name: 'Trứng gà / Trứng vịt (nhập theo quả)',
    category: 'meat',
    unitHint: 'quả',
    inputUnit: 'quả',
    gramsPerUnit: 55,
    defaultAmount: 2,
    perKg: { co2: 3100, ch4: 22, so2: 15, n2o: 4.8, nox: 13 },
  },
  {
    id: 'quail_eggs',
    name: 'Trứng cút (nhập theo quả)',
    category: 'meat',
    unitHint: 'quả',
    inputUnit: 'quả',
    gramsPerUnit: 10,
    defaultAmount: 5,
    perKg: { co2: 3100, ch4: 22, so2: 15, n2o: 4.8, nox: 13 },
  },
  {
    id: 'water_spinach',
    name: 'Rau muống / Rau lang / Rau dền / Mồng tơi',
    category: 'vegetable',
    subGroup: 'leafy',
    subGroupLabel: 'Rau ăn lá (Rau xanh)',
    unitHint: 'g',
    perKg: { co2: 340, ch4: 1.3, so2: 1.2, n2o: 0.6, nox: 1.6 },
  },
  {
    id: 'mustard_greens',
    name: 'Cải xanh / Cải ngọt / Cải thìa / Rau ngót',
    category: 'vegetable',
    subGroup: 'leafy',
    subGroupLabel: 'Rau ăn lá (Rau xanh)',
    unitHint: 'g',
    perKg: { co2: 390, ch4: 1.5, so2: 1.4, n2o: 0.7, nox: 1.8 },
  },
  {
    id: 'cabbage',
    name: 'Bắp cải / Cải thảo / Xà lách xoong',
    category: 'vegetable',
    subGroup: 'leafy',
    subGroupLabel: 'Rau ăn lá (Rau xanh)',
    unitHint: 'g',
    perKg: { co2: 420, ch4: 1.6, so2: 1.5, n2o: 0.7, nox: 1.9 },
  },
  {
    id: 'lettuce_salad',
    name: 'Xà lách / Rau cải cúc (Tần ô) / Rau cần',
    category: 'vegetable',
    subGroup: 'leafy',
    subGroupLabel: 'Rau ăn lá (Rau xanh)',
    unitHint: 'g',
    perKg: { co2: 440, ch4: 1.5, so2: 1.6, n2o: 0.8, nox: 1.9 },
  },
  {
    id: 'broccoli',
    name: 'Bông cải xanh / Súp lơ trắng / Atisô',
    category: 'vegetable',
    subGroup: 'fruiting_flower',
    subGroupLabel: 'Rau ăn quả, hoa & thân',
    unitHint: 'g',
    perKg: { co2: 560, ch4: 2.1, so2: 1.9, n2o: 1.1, nox: 2.3 },
  },
  {
    id: 'gourds_squash',
    name: 'Bí xanh / Bí đỏ / Bầu / Mướp / Su su',
    category: 'vegetable',
    subGroup: 'fruiting_flower',
    subGroupLabel: 'Rau ăn quả, hoa & thân',
    unitHint: 'g',
    perKg: { co2: 370, ch4: 1.4, so2: 1.3, n2o: 0.6, nox: 1.6 },
  },
  {
    id: 'tomato_cucumber',
    name: 'Cà chua / Dưa chuột (dưa leo) / Khổ qua (mướp đắng)',
    category: 'vegetable',
    subGroup: 'fruiting_flower',
    subGroupLabel: 'Rau ăn quả, hoa & thân',
    unitHint: 'g',
    perKg: { co2: 680, ch4: 2.3, so2: 2.4, n2o: 1.2, nox: 2.7 },
  },
  {
    id: 'eggplant_pepper',
    name: 'Cà tím / Ớt chuông / Đậu bắp / Măng tây',
    category: 'vegetable',
    subGroup: 'fruiting_flower',
    subGroupLabel: 'Rau ăn quả, hoa & thân',
    unitHint: 'g',
    perKg: { co2: 740, ch4: 2.5, so2: 2.6, n2o: 1.3, nox: 3.1 },
  },
  {
    id: 'tofu',
    name: 'Đậu phụ (Đậu hũ) / Tàu hũ ky',
    category: 'vegetable',
    subGroup: 'legume',
    subGroupLabel: 'Họ Đậu & Chế phẩm đậu',
    unitHint: 'g',
    perKg: { co2: 1900, ch4: 4.5, so2: 6.2, n2o: 1.9, nox: 6.8 },
  },
  {
    id: 'dried_beans',
    name: 'Đậu đen / Đậu xanh / Đậu đỏ / Đậu nành hạt',
    category: 'vegetable',
    subGroup: 'legume',
    subGroupLabel: 'Họ Đậu & Chế phẩm đậu',
    unitHint: 'g',
    perKg: { co2: 1100, ch4: 2.8, so2: 3.4, n2o: 1.6, nox: 4.1 },
  },
  {
    id: 'lentils_chickpeas',
    name: 'Đậu lăng / Đậu gà / Đậu Hà Lan khô',
    category: 'vegetable',
    subGroup: 'legume',
    subGroupLabel: 'Họ Đậu & Chế phẩm đậu',
    unitHint: 'g',
    perKg: { co2: 920, ch4: 2.2, so2: 2.9, n2o: 1.4, nox: 3.5 },
  },
  {
    id: 'green_beans',
    name: 'Đậu cô ve / Đậu đũa / Đậu Hà Lan tươi / Giá đỗ',
    category: 'vegetable',
    subGroup: 'legume',
    subGroupLabel: 'Họ Đậu & Chế phẩm đậu',
    unitHint: 'g',
    perKg: { co2: 640, ch4: 1.8, so2: 2.1, n2o: 0.9, nox: 2.4 },
  },
  {
    id: 'potato_sweet',
    name: 'Khoai tây / Khoai lang',
    category: 'vegetable',
    subGroup: 'root',
    subGroupLabel: 'Củ & Quả củ',
    unitHint: 'g',
    perKg: { co2: 360, ch4: 1.2, so2: 1.3, n2o: 0.6, nox: 1.6 },
  },
  {
    id: 'taro_cassava',
    name: 'Khoai môn / Khoai sọ / Sắn (Khoai mì) / Củ sen',
    category: 'vegetable',
    subGroup: 'root',
    subGroupLabel: 'Củ & Quả củ',
    unitHint: 'g',
    perKg: { co2: 410, ch4: 1.4, so2: 1.4, n2o: 0.7, nox: 1.8 },
  },
  {
    id: 'carrot_radish',
    name: 'Cà rốt / Củ cải trắng / Củ dền / Su hào',
    category: 'vegetable',
    subGroup: 'root',
    subGroupLabel: 'Củ & Quả củ',
    unitHint: 'g',
    perKg: { co2: 320, ch4: 1.1, so2: 1.1, n2o: 0.5, nox: 1.4 },
  },
  {
    id: 'scallion_coriander',
    name: 'Hành lá / Ngò rí (Rau mùi) / Thì là / Hẹ',
    category: 'vegetable',
    subGroup: 'herb_spice',
    subGroupLabel: 'Rau gia vị & Thảo mộc',
    unitHint: 'g',
    defaultAmount: 30,
    perKg: { co2: 450, ch4: 1.4, so2: 1.5, n2o: 0.7, nox: 1.8 },
  },
  {
    id: 'aromatic_herbs',
    name: 'Rau thơm / Tía tô / Kinh giới / Húng quế / Lá lốt / Diếp cá',
    category: 'vegetable',
    subGroup: 'herb_spice',
    subGroupLabel: 'Rau gia vị & Thảo mộc',
    unitHint: 'g',
    defaultAmount: 30,
    perKg: { co2: 420, ch4: 1.3, so2: 1.4, n2o: 0.6, nox: 1.7 },
  },
  {
    id: 'ginger_lemongrass',
    name: 'Sả / Gừng / Nghệ / Riềng / Lá chanh',
    category: 'vegetable',
    subGroup: 'herb_spice',
    subGroupLabel: 'Rau gia vị & Thảo mộc',
    unitHint: 'g',
    defaultAmount: 30,
    perKg: { co2: 480, ch4: 1.4, so2: 1.6, n2o: 0.7, nox: 2 },
  },
  {
    id: 'onion_garlic_chili',
    name: 'Hành tím / Hành tây / Tỏi / Ớt tươi',
    category: 'vegetable',
    subGroup: 'herb_spice',
    subGroupLabel: 'Rau gia vị & Thảo mộc',
    unitHint: 'g',
    defaultAmount: 30,
    perKg: { co2: 430, ch4: 1.3, so2: 1.5, n2o: 0.6, nox: 1.9 },
  },
  {
    id: 'straw_oyster_mushroom',
    name: 'Nấm rơm / Nấm bào ngư (Nấm sò)',
    category: 'mushroom',
    unitHint: 'g',
    perKg: { co2: 880, ch4: 2.8, so2: 2.9, n2o: 0.8, nox: 3.2 },
  },
  {
    id: 'enoki_king_oyster',
    name: 'Nấm kim châm / Nấm đùi gà / Nấm hải sản',
    category: 'mushroom',
    unitHint: 'g',
    perKg: { co2: 1120, ch4: 3.4, so2: 3.6, n2o: 1, nox: 4.1 },
  },
  {
    id: 'shiitake_fresh',
    name: 'Nấm hương tươi / Nấm mỡ / Nấm linh chi nâu',
    category: 'mushroom',
    unitHint: 'g',
    perKg: { co2: 1050, ch4: 3.2, so2: 3.4, n2o: 0.9, nox: 3.8 },
  },
  {
    id: 'dried_mushrooms',
    name: 'Nấm hương khô / Mộc nhĩ (Nấm mèo)',
    category: 'mushroom',
    unitHint: 'g',
    defaultAmount: 40,
    perKg: { co2: 1650, ch4: 4.5, so2: 5.1, n2o: 1.3, nox: 5.4 },
  },
  {
    id: 'banana',
    name: 'Chuối (tiêu, sứ, cau)',
    category: 'fruit',
    subGroup: 'everyday',
    subGroupLabel: 'Trái cây ăn hằng ngày',
    unitHint: 'g',
    perKg: { co2: 520, ch4: 1.9, so2: 2.8, n2o: 0.7, nox: 2.9 },
  },
  {
    id: 'papaya_guava',
    name: 'Đu đủ / Ổi / Thanh long / Dừa tươi',
    category: 'fruit',
    subGroup: 'everyday',
    subGroupLabel: 'Trái cây ăn hằng ngày',
    unitHint: 'g',
    perKg: { co2: 430, ch4: 1.5, so2: 2, n2o: 0.6, nox: 2.1 },
  },
  {
    id: 'watermelon_pineapple',
    name: 'Dưa hấu / Dưa lưới / Dứa (Thơm)',
    category: 'fruit',
    subGroup: 'everyday',
    subGroupLabel: 'Trái cây ăn hằng ngày',
    unitHint: 'g',
    perKg: { co2: 390, ch4: 1.4, so2: 1.7, n2o: 0.5, nox: 2 },
  },
  {
    id: 'orange_tangerine',
    name: 'Cam sành / Cam vàng / Quýt',
    category: 'fruit',
    subGroup: 'citrus',
    subGroupLabel: 'Cam, Quýt, Bưởi, Chanh',
    unitHint: 'g',
    perKg: { co2: 440, ch4: 1.5, so2: 2, n2o: 0.6, nox: 2.2 },
  },
  {
    id: 'pomelo_lemon',
    name: 'Bưởi (da xanh, Diễn, Năm Roi) / Chanh / Tắc',
    category: 'fruit',
    subGroup: 'citrus',
    subGroupLabel: 'Cam, Quýt, Bưởi, Chanh',
    unitHint: 'g',
    perKg: { co2: 380, ch4: 1.3, so2: 1.7, n2o: 0.5, nox: 1.9 },
  },
  {
    id: 'mango_lychee',
    name: 'Xoài / Vải thiều / Nhãn / Chôm chôm / Mít',
    category: 'fruit',
    subGroup: 'seasonal',
    subGroupLabel: 'Trái cây theo mùa',
    unitHint: 'g',
    perKg: { co2: 590, ch4: 2, so2: 2.6, n2o: 0.8, nox: 2.8 },
  },
  {
    id: 'durian_avocado',
    name: 'Sầu riêng / Bơ (trái bơ) / Măng cụt / Mãng cầu',
    category: 'fruit',
    subGroup: 'seasonal',
    subGroupLabel: 'Trái cây theo mùa',
    unitHint: 'g',
    perKg: { co2: 1120, ch4: 3.4, so2: 4.1, n2o: 1.5, nox: 4.3 },
  },
  {
    id: 'plum_peach',
    name: 'Mận (Hậu, Bắc) / Đào / Hồng giòn / Roi',
    category: 'fruit',
    subGroup: 'seasonal',
    subGroupLabel: 'Trái cây theo mùa',
    unitHint: 'g',
    perKg: { co2: 540, ch4: 1.7, so2: 2.2, n2o: 0.7, nox: 2.4 },
  },
  {
    id: 'apple_pear',
    name: 'Táo / Lê (bảo quản kho lạnh)',
    category: 'fruit',
    subGroup: 'imported_processed',
    subGroupLabel: 'Nhập khẩu & Chế biến',
    unitHint: 'g',
    perKg: { co2: 890, ch4: 2.8, so2: 4.8, n2o: 0.9, nox: 4.9 },
  },
  {
    id: 'grape_kiwi',
    name: 'Nho / Kiwi / Lựu / Dâu tây / Việt quất / Cherry',
    category: 'fruit',
    subGroup: 'imported_processed',
    subGroupLabel: 'Nhập khẩu & Chế biến',
    unitHint: 'g',
    perKg: { co2: 1450, ch4: 3.9, so2: 6.8, n2o: 1.3, nox: 7.2 },
  },
  {
    id: 'dried_fruit_juice',
    name: 'Trái cây sấy dẻo / Sấy giòn / Nước ép đóng hộp',
    category: 'fruit',
    subGroup: 'imported_processed',
    subGroupLabel: 'Nhập khẩu & Chế biến',
    unitHint: 'g',
    perKg: { co2: 1850, ch4: 4.6, so2: 7.5, n2o: 1.3, nox: 7.1 },
  },
  {
    id: 'fresh_milk',
    name: 'Sữa tươi bò (Nguyên kem / Tách béo — tính theo ml)',
    category: 'dairy',
    unitHint: 'ml',
    inputUnit: 'ml',
    gramsPerUnit: 1.03,
    defaultAmount: 220,
    perKg: { co2: 1650, ch4: 46, so2: 5.8, n2o: 2.1, nox: 6.4 },
  },
  {
    id: 'condensed_milk',
    name: 'Sữa đặc có đường',
    category: 'dairy',
    unitHint: 'g',
    defaultAmount: 40,
    perKg: { co2: 3400, ch4: 88, so2: 11.2, n2o: 3.9, nox: 11.8 },
  },
  {
    id: 'milk_powder',
    name: 'Sữa bột / Sữa công thức từ sữa bò',
    category: 'dairy',
    unitHint: 'g',
    defaultAmount: 35,
    perKg: { co2: 10800, ch4: 275, so2: 31, n2o: 11.4, nox: 29 },
  },
  {
    id: 'yogurt',
    name: 'Sữa chua ăn / Sữa chua uống men sống',
    category: 'dairy',
    unitHint: 'g',
    defaultAmount: 100,
    perKg: { co2: 2150, ch4: 52, so2: 7.1, n2o: 2.4, nox: 7.6 },
  },
  {
    id: 'cheese',
    name: 'Phô mai (Cheddar, Mozzarella, Phô mai miếng)',
    category: 'dairy',
    unitHint: 'g',
    defaultAmount: 40,
    perKg: { co2: 11800, ch4: 340, so2: 34, n2o: 13.5, nox: 31 },
  },
  {
    id: 'butter',
    name: 'Bơ động vật (Butter) / Kem tươi (Whipping cream)',
    category: 'dairy',
    unitHint: 'g',
    defaultAmount: 25,
    perKg: { co2: 13900, ch4: 385, so2: 38, n2o: 15.2, nox: 35 },
  },
  {
    id: 'soy_milk',
    name: 'Sữa đậu nành (Không phải sữa động vật — tính theo ml)',
    category: 'plant_milk',
    unitHint: 'ml',
    inputUnit: 'ml',
    gramsPerUnit: 1.01,
    defaultAmount: 250,
    perKg: { co2: 680, ch4: 1.8, so2: 2.3, n2o: 0.7, nox: 2.5 },
  },
  {
    id: 'oat_milk',
    name: 'Sữa yến mạch (Oat milk — tính theo ml)',
    category: 'plant_milk',
    unitHint: 'ml',
    inputUnit: 'ml',
    gramsPerUnit: 1.01,
    defaultAmount: 250,
    perKg: { co2: 610, ch4: 1.5, so2: 2.1, n2o: 0.6, nox: 2.2 },
  },
  {
    id: 'nut_milk',
    name: 'Sữa hạnh nhân / Óc chó / Hạt điều (tính theo ml)',
    category: 'plant_milk',
    unitHint: 'ml',
    inputUnit: 'ml',
    gramsPerUnit: 1.01,
    defaultAmount: 250,
    perKg: { co2: 760, ch4: 1.9, so2: 2.6, n2o: 0.8, nox: 2.8 },
  },
  {
    id: 'whole_nuts',
    name: 'Đậu phộng (Lạc) / Hạt điều / Hạnh nhân / Óc chó',
    category: 'plant_milk',
    unitHint: 'g',
    defaultAmount: 50,
    perKg: { co2: 1450, ch4: 3.6, so2: 4.8, n2o: 1.8, nox: 5.2 },
  },
  {
    id: 'milk_tea',
    name: 'Trà sữa & Cà phê sữa (có sữa / kem béo — ml)',
    category: 'snack_drink',
    unitHint: 'ml',
    inputUnit: 'ml',
    gramsPerUnit: 1.03,
    defaultAmount: 350,
    perKg: { co2: 2200, ch4: 34, so2: 7.2, n2o: 2.5, nox: 6.9 },
  },
  {
    id: 'soda_energy_drink',
    name: 'Nước ngọt, Trà trái cây & Cà phê đen (không sữa — ml)',
    category: 'snack_drink',
    unitHint: 'ml',
    inputUnit: 'ml',
    gramsPerUnit: 1.02,
    defaultAmount: 330,
    perKg: { co2: 780, ch4: 1.9, so2: 3.4, n2o: 0.7, nox: 3.2 },
  },
  {
    id: 'beer_alcohol',
    name: 'Bia & Đồ uống có cồn (ml)',
    category: 'snack_drink',
    unitHint: 'ml',
    inputUnit: 'ml',
    gramsPerUnit: 1.01,
    defaultAmount: 330,
    perKg: { co2: 1180, ch4: 3.2, so2: 5.5, n2o: 1.1, nox: 5.1 },
  },
  {
    id: 'fried_chicken_fastfood',
    name: 'Đồ ăn nhanh (Gà rán, burger, pizza, khoai tây chiên)',
    category: 'snack_drink',
    unitHint: 'g',
    defaultAmount: 180,
    perKg: { co2: 5600, ch4: 46, so2: 27, n2o: 7.1, nox: 23 },
  },
  {
    id: 'cakes_pastries',
    name: 'Đồ ăn vặt & Bánh ngọt (Bánh ngọt, kem, chè, bánh tráng, snack)',
    category: 'snack_drink',
    unitHint: 'g',
    defaultAmount: 120,
    perKg: { co2: 3650, ch4: 45, so2: 14, n2o: 4.5, nox: 13 },
  },
];

const LEGACY_FOOD_ALIASES: Record<string, string> = {
  sticky_rice: 'cooked_rice',
  instant_noodles: 'pho_bun_noodle',
  oats_corn_cereal: 'bread_banh_mi',
  coffee_milk: 'milk_tea',
  black_coffee_tea: 'soda_energy_drink',
  fresh_juice_smoothie: 'soda_energy_drink',
  street_skewers_snacks: 'cakes_pastries',
  chips_candy: 'cakes_pastries',
  ice_cream: 'cakes_pastries',
};

export function resolveFoodOption(foodId: string): FoodOption | undefined {
  const mappedId = LEGACY_FOOD_ALIASES[foodId] || foodId;
  return FOOD_OPTIONS.find((item) => item.id === mappedId);
}

export const TRANSPORT_OWNERSHIP_LABELS: Record<TransportOwnership, string> = {
  public: 'Công cộng',
  personal: 'Cá nhân',
};

export const TRANSPORT_ENERGY_LABELS: Record<TransportEnergy, string> = {
  electric: 'Điện',
  fuel: 'Xăng / Dầu',
  human: 'Đi bộ / Xe đạp (0 phát thải)',
};

export const TRANSPORT_OPTIONS: TransportOption[] = [
  {
    id: 'e_bus',
    ownership: 'public',
    energy: 'electric',
    name: 'Xe buýt điện (VinBus / E-Bus)',
    unitLabel: 'km',
    perUnit: { co2: 26, ch4: 0.05, so2: 0.11, n2o: 0.003, nox: 0.09 },
  },
  {
    id: 'metro_train',
    ownership: 'public',
    energy: 'electric',
    name: 'Tàu điện Metro / Đường sắt trên cao',
    unitLabel: 'km',
    perUnit: { co2: 34, ch4: 0.08, so2: 0.14, n2o: 0.004, nox: 0.12 },
  },
  {
    id: 'bus_diesel',
    ownership: 'public',
    energy: 'fuel',
    name: 'Xe buýt đô thị (Diesel / CNG)',
    unitLabel: 'km',
    perUnit: { co2: 89, ch4: 0.35, so2: 0.22, n2o: 0.015, nox: 0.85 },
  },
  {
    id: 'intercity_coach_train',
    ownership: 'public',
    energy: 'fuel',
    name: 'Xe khách / Tàu hỏa liên tỉnh (Diesel)',
    unitLabel: 'km',
    perUnit: { co2: 48, ch4: 0.12, so2: 0.18, n2o: 0.008, nox: 0.42 },
  },
  {
    id: 'e_bike_scooter',
    ownership: 'personal',
    energy: 'electric',
    name: 'Xe đạp điện / Xe máy điện',
    unitLabel: 'km',
    perUnit: { co2: 16, ch4: 0.04, so2: 0.07, n2o: 0.002, nox: 0.05 },
  },
  {
    id: 'e_car',
    ownership: 'personal',
    energy: 'electric',
    name: 'Ô tô điện cá nhân (EV — sạc lưới điện VN)',
    unitLabel: 'km',
    perUnit: { co2: 98, ch4: 0.21, so2: 0.42, n2o: 0.011, nox: 0.32 },
  },
  {
    id: 'fuel_motorbike_km',
    ownership: 'personal',
    energy: 'fuel',
    name: 'Xe máy chạy xăng (tính theo km)',
    unitLabel: 'km',
    perUnit: { co2: 75, ch4: 0.31, so2: 0.1, n2o: 0.007, nox: 0.52 },
  },
  {
    id: 'personal_car_compact',
    ownership: 'personal',
    energy: 'fuel',
    name: 'Ô tô xăng 4–5 chỗ (tính theo km)',
    unitLabel: 'km',
    perUnit: { co2: 168, ch4: 0.22, so2: 0.16, n2o: 0.014, nox: 0.56 },
  },
  {
    id: 'fuel_car_suv',
    ownership: 'personal',
    energy: 'fuel',
    name: 'Ô tô xăng / dầu 7 chỗ, SUV (tính theo km)',
    unitLabel: 'km',
    perUnit: { co2: 215, ch4: 0.28, so2: 0.22, n2o: 0.018, nox: 0.78 },
  },
  {
    id: 'fuel_gasoline_liter',
    ownership: 'personal',
    energy: 'fuel',
    name: 'Đổ xăng trực tiếp (tính theo lít xăng)',
    unitLabel: 'lít',
    perUnit: { co2: 2310, ch4: 1.4, so2: 0.65, n2o: 0.055, nox: 3.4 },
  },
  {
    id: 'fuel_diesel_liter',
    ownership: 'personal',
    energy: 'fuel',
    name: 'Dầu Diesel trực tiếp (tính theo lít dầu)',
    unitLabel: 'lít',
    perUnit: { co2: 2680, ch4: 0.9, so2: 1.85, n2o: 0.082, nox: 8.9 },
  },
  {
    id: 'walk_bicycle',
    ownership: 'personal',
    energy: 'human',
    name: 'Đi bộ / Xe đạp thường',
    unitLabel: 'km',
    perUnit: { co2: 0, ch4: 0, so2: 0, n2o: 0, nox: 0 },
  },
];

export const VIETNAM_ELECTRICITY_PER_KWH = {
  co2: 642,
  ch4: 0.42,
  so2: 2.35,
  n2o: 0.018,
  nox: 1.75,
};

export const WATER_PER_M3 = {
  co2: 340,
  ch4: 2.6,
  so2: 0.45,
  n2o: 0.042,
  nox: 0.38,
};

export const DEFAULT_MEAL_LABELS = [
  'Bữa sáng',
  'Bữa trưa',
  'Bữa tối',
  'Bữa phụ / Ăn vặt 1',
  'Bữa phụ / Ăn vặt 2',
  'Đồ uống / Ăn ngoài',
];

export function emptyGases(): GasTotals {
  return {
    co2Grams: 0,
    ch4Grams: 0,
    so2Grams: 0,
    n2oGrams: 0,
    noxGrams: 0,
    co2eKg: 0,
  };
}

export function calcCo2eKg(co2Grams: number, ch4Grams: number, n2oGrams: number): number {
  return (co2Grams * GWP100.CO2 + ch4Grams * GWP100.CH4 + n2oGrams * GWP100.N2O) / 1000;
}

export function addGases(a: GasTotals, b: GasTotals): GasTotals {
  const co2Grams = a.co2Grams + b.co2Grams;
  const ch4Grams = a.ch4Grams + b.ch4Grams;
  const so2Grams = a.so2Grams + b.so2Grams;
  const n2oGrams = a.n2oGrams + b.n2oGrams;
  return {
    co2Grams,
    ch4Grams,
    so2Grams,
    n2oGrams,
    noxGrams: a.noxGrams + b.noxGrams,
    co2eKg: calcCo2eKg(co2Grams, ch4Grams, n2oGrams),
  };
}

export function scaleGases(gases: GasTotals, factor: number): GasTotals {
  const co2Grams = gases.co2Grams * factor;
  const ch4Grams = gases.ch4Grams * factor;
  const so2Grams = gases.so2Grams * factor;
  const n2oGrams = gases.n2oGrams * factor;
  return {
    co2Grams,
    ch4Grams,
    so2Grams,
    n2oGrams,
    noxGrams: gases.noxGrams * factor,
    co2eKg: calcCo2eKg(co2Grams, ch4Grams, n2oGrams),
  };
}

export function getMealParticipants(meal: MealEntry, members: FamilyMember[]): string[] {
  if (members.length === 0) return [];
  const validIds = new Set(members.map((m) => m.id));
  if (Array.isArray(meal.participantIds)) {
    return meal.participantIds.filter((id) => validIds.has(id));
  }
  if (meal.shareType === 'individual' && meal.memberId && validIds.has(meal.memberId)) {
    return [meal.memberId];
  }
  return members.map((m) => m.id);
}

export function getTransportParticipants(tr: TransportEntry, members: FamilyMember[]): string[] {
  if (members.length === 0) return [];
  const validIds = new Set(members.map((m) => m.id));
  if (Array.isArray(tr.participantIds)) {
    return tr.participantIds.filter((id) => validIds.has(id));
  }
  if (tr.memberId && tr.memberId !== 'shared' && validIds.has(tr.memberId)) {
    return [tr.memberId];
  }
  return members.map((m) => m.id);
}

export function computeMemberBreakdown(
  record: DailyRecord | undefined,
  members: FamilyMember[]
): MemberBreakdownItem[] {
  const map = new Map<string, MemberBreakdownItem>();
  for (const m of members) {
    map.set(m.id, {
      member: m,
      food: emptyGases(),
      transport: emptyGases(),
      total: emptyGases(),
      mealCount: 0,
      transportCount: 0,
    });
  }
  if (!record || members.length === 0) return Array.from(map.values());

  for (const meal of record.meals) {
    let mealGases = emptyGases();
    for (const item of meal.items) {
      const food = resolveFoodOption(item.foodId);
      if (!food || item.weightGrams <= 0) continue;
      const kg = item.weightGrams / 1000;
      const co2Grams = food.perKg.co2 * kg;
      const ch4Grams = food.perKg.ch4 * kg;
      const so2Grams = food.perKg.so2 * kg;
      const n2oGrams = food.perKg.n2o * kg;
      const noxGrams = food.perKg.nox * kg;
      mealGases = addGases(mealGases, {
        co2Grams,
        ch4Grams,
        so2Grams,
        n2oGrams,
        noxGrams,
        co2eKg: calcCo2eKg(co2Grams, ch4Grams, n2oGrams),
      });
    }
    const participants = getMealParticipants(meal, members);
    if (participants.length === 0) continue;
    const share = scaleGases(mealGases, 1 / participants.length);
    for (const pid of participants) {
      const entry = map.get(pid);
      if (entry) {
        if (meal.items.length > 0) entry.mealCount += 1;
        entry.food = addGases(entry.food, share);
        entry.total = addGases(entry.total, share);
      }
    }
  }

  for (const tr of record.transports) {
    if (tr.selected === false || tr.amount <= 0) continue;
    const opt = TRANSPORT_OPTIONS.find((o) => o.id === tr.optionId);
    if (!opt) continue;
    const co2Grams = opt.perUnit.co2 * tr.amount;
    const ch4Grams = opt.perUnit.ch4 * tr.amount;
    const so2Grams = opt.perUnit.so2 * tr.amount;
    const n2oGrams = opt.perUnit.n2o * tr.amount;
    const trGases: GasTotals = {
      co2Grams,
      ch4Grams,
      so2Grams,
      n2oGrams,
      noxGrams: opt.perUnit.nox * tr.amount,
      co2eKg: calcCo2eKg(co2Grams, ch4Grams, n2oGrams),
    };
    const participants = getTransportParticipants(tr, members);
    if (participants.length === 0) continue;
    const share = scaleGases(trGases, 1 / participants.length);
    for (const pid of participants) {
      const entry = map.get(pid);
      if (entry) {
        entry.transportCount += 1;
        entry.transport = addGases(entry.transport, share);
        entry.total = addGases(entry.total, share);
      }
    }
  }

  return Array.from(map.values());
}

export function computeDaySummary(
  record: DailyRecord | undefined,
  _memberCountFallback = 1
): { total: GasTotals; food: GasTotals; transport: GasTotals } {
  if (!record) {
    return { total: emptyGases(), food: emptyGases(), transport: emptyGases() };
  }
  let foodTotals = emptyGases();
  for (const meal of record.meals) {
    for (const item of meal.items) {
      const food = resolveFoodOption(item.foodId);
      if (!food || item.weightGrams <= 0) continue;
      const kg = item.weightGrams / 1000;
      const co2Grams = food.perKg.co2 * kg;
      const ch4Grams = food.perKg.ch4 * kg;
      const n2oGrams = food.perKg.n2o * kg;
      foodTotals = addGases(foodTotals, {
        co2Grams,
        ch4Grams,
        so2Grams: food.perKg.so2 * kg,
        n2oGrams,
        noxGrams: food.perKg.nox * kg,
        co2eKg: calcCo2eKg(co2Grams, ch4Grams, n2oGrams),
      });
    }
  }
  let transportTotals = emptyGases();
  for (const tr of record.transports) {
    if (tr.selected === false || tr.amount <= 0) continue;
    const opt = TRANSPORT_OPTIONS.find((o) => o.id === tr.optionId);
    if (!opt) continue;
    const co2Grams = opt.perUnit.co2 * tr.amount;
    const ch4Grams = opt.perUnit.ch4 * tr.amount;
    const n2oGrams = opt.perUnit.n2o * tr.amount;
    transportTotals = addGases(transportTotals, {
      co2Grams,
      ch4Grams,
      so2Grams: opt.perUnit.so2 * tr.amount,
      n2oGrams,
      noxGrams: opt.perUnit.nox * tr.amount,
      co2eKg: calcCo2eKg(co2Grams, ch4Grams, n2oGrams),
    });
  }
  return {
    total: addGases(foodTotals, transportTotals),
    food: foodTotals,
    transport: transportTotals,
  };
}

interface TariffTier {
  label: string;
  spanUnits: number;
  unitPrice: number;
}

const EVN_5_TIERS: TariffTier[] = [
  { label: 'Bậc 1 (0–100 kWh)', spanUnits: 100, unitPrice: 1901 },
  { label: 'Bậc 2 (101–200 kWh)', spanUnits: 100, unitPrice: 2289 },
  { label: 'Bậc 3 (201–400 kWh)', spanUnits: 200, unitPrice: 2894 },
  { label: 'Bậc 4 (401–700 kWh)', spanUnits: 300, unitPrice: 3456 },
  { label: 'Bậc 5 (>700 kWh)', spanUnits: Infinity, unitPrice: 3844 },
];

const EVN_6_TIERS: TariffTier[] = [
  { label: 'Bậc 1 (0–50 kWh)', spanUnits: 50, unitPrice: 1984 },
  { label: 'Bậc 2 (51–100 kWh)', spanUnits: 50, unitPrice: 2050 },
  { label: 'Bậc 3 (101–200 kWh)', spanUnits: 100, unitPrice: 2380 },
  { label: 'Bậc 4 (201–300 kWh)', spanUnits: 100, unitPrice: 2998 },
  { label: 'Bậc 5 (301–400 kWh)', spanUnits: 100, unitPrice: 3350 },
  { label: 'Bậc 6 (>400 kWh)', spanUnits: Infinity, unitPrice: 3460 },
];

const WATER_HANOI_TIERS: TariffTier[] = [
  { label: 'Bậc 1 (0–10 m³)', spanUnits: 10, unitPrice: 8500 },
  { label: 'Bậc 2 (11–20 m³)', spanUnits: 10, unitPrice: 9900 },
  { label: 'Bậc 3 (21–30 m³)', spanUnits: 10, unitPrice: 16000 },
  { label: 'Bậc 4 (>30 m³)', spanUnits: Infinity, unitPrice: 27000 },
];

function buildWaterHcmTiers(householdCount: number): TariffTier[] {
  const count = Math.max(1, Math.round(householdCount || 1));
  return [
    { label: `Bậc 1 (0–${4 * count} m³)`, spanUnits: 4 * count, unitPrice: 6700 },
    { label: `Bậc 2 (${4 * count + 1}–${6 * count} m³)`, spanUnits: 2 * count, unitPrice: 12900 },
    { label: `Bậc 3 (>${6 * count} m³)`, spanUnits: Infinity, unitPrice: 14400 },
  ];
}

function solveTieredUnits(
  totalAmountVnd: number,
  tiers: TariffTier[],
  taxMultiplier: number
): { units: number; breakdown: TierBreakdownItem[] } {
  if (totalAmountVnd <= 0 || taxMultiplier <= 0) {
    return { units: 0, breakdown: [] };
  }
  let remaining = totalAmountVnd / taxMultiplier;
  let totalUnits = 0;
  const breakdown: TierBreakdownItem[] = [];
  for (const tier of tiers) {
    if (remaining <= 0.01) break;
    if (!Number.isFinite(tier.spanUnits)) {
      const units = remaining / tier.unitPrice;
      totalUnits += units;
      breakdown.push({
        label: tier.label,
        units,
        unitPrice: tier.unitPrice,
        costPreTax: remaining,
      });
      remaining = 0;
      break;
    }
    const maxTierCost = tier.spanUnits * tier.unitPrice;
    if (remaining <= maxTierCost) {
      const units = remaining / tier.unitPrice;
      totalUnits += units;
      breakdown.push({
        label: tier.label,
        units,
        unitPrice: tier.unitPrice,
        costPreTax: remaining,
      });
      remaining = 0;
      break;
    }
    totalUnits += tier.spanUnits;
    remaining -= maxTierCost;
    breakdown.push({
      label: tier.label,
      units: tier.spanUnits,
      unitPrice: tier.unitPrice,
      costPreTax: maxTierCost,
    });
  }
  return { units: totalUnits, breakdown };
}

export function resolveElectricityMode(utility?: MonthlyUtilityRecord): ElectricityMode {
  if (!utility) return 'vn_tiered_5';
  if (utility.electricityMode) return utility.electricityMode;
  return utility.electricityAmountVnd > 0 ? 'flat_rate' : 'vn_tiered_5';
}

export function resolveWaterMode(utility?: MonthlyUtilityRecord): WaterMode {
  if (!utility) return 'vn_hanoi_tiered';
  if (utility.waterMode) return utility.waterMode;
  return utility.waterAmountVnd > 0 ? 'flat_rate' : 'vn_hanoi_tiered';
}

export function hasUtilityData(utility?: MonthlyUtilityRecord): boolean {
  if (!utility) return false;
  return (
    utility.electricityAmountVnd > 0 ||
    (utility.electricityDirectKwh ?? 0) > 0 ||
    utility.waterAmountVnd > 0 ||
    (utility.waterDirectM3 ?? 0) > 0
  );
}

export function computeUtilitySummary(utility?: MonthlyUtilityRecord): {
  kwh: number;
  m3: number;
  electricity: GasTotals;
  water: GasTotals;
  electricityBreakdown: TierBreakdownItem[];
  waterBreakdown: TierBreakdownItem[];
  electricityModeUsed: ElectricityMode;
  waterModeUsed: WaterMode;
} {
  if (!utility) {
    return {
      kwh: 0,
      m3: 0,
      electricity: emptyGases(),
      water: emptyGases(),
      electricityBreakdown: [],
      waterBreakdown: [],
      electricityModeUsed: 'vn_tiered_5',
      waterModeUsed: 'vn_hanoi_tiered',
    };
  }
  const elecMode = resolveElectricityMode(utility);
  const waterMode = resolveWaterMode(utility);
  const vatMult = 1 + (utility.electricityVatPercent ?? 8) / 100;

  let kwh = 0;
  let electricityBreakdown: TierBreakdownItem[] = [];
  if (elecMode === 'direct_kwh') {
    kwh = Math.max(0, utility.electricityDirectKwh || 0);
  } else if (elecMode === 'vn_tiered_5') {
    const res = solveTieredUnits(utility.electricityAmountVnd, EVN_5_TIERS, vatMult);
    kwh = res.units;
    electricityBreakdown = res.breakdown;
  } else if (elecMode === 'vn_tiered_6') {
    const res = solveTieredUnits(utility.electricityAmountVnd, EVN_6_TIERS, vatMult);
    kwh = res.units;
    electricityBreakdown = res.breakdown;
  } else {
    kwh =
      utility.electricityPricePerKwh > 0 && utility.electricityAmountVnd > 0
        ? utility.electricityAmountVnd / utility.electricityPricePerKwh
        : 0;
  }

  let m3 = 0;
  let waterBreakdown: TierBreakdownItem[] = [];
  if (waterMode === 'direct_m3') {
    m3 = Math.max(0, utility.waterDirectM3 || 0);
  } else if (waterMode === 'vn_hanoi_tiered') {
    const res = solveTieredUnits(utility.waterAmountVnd, WATER_HANOI_TIERS, 1.15);
    m3 = res.units;
    waterBreakdown = res.breakdown;
  } else if (waterMode === 'vn_hcm_tiered') {
    const res = solveTieredUnits(
      utility.waterAmountVnd,
      buildWaterHcmTiers(utility.waterHouseholdCount || 4),
      1.374
    );
    m3 = res.units;
    waterBreakdown = res.breakdown;
  } else {
    m3 =
      utility.waterPricePerM3 > 0 && utility.waterAmountVnd > 0
        ? utility.waterAmountVnd / utility.waterPricePerM3
        : 0;
  }

  const electricity: GasTotals = {
    co2Grams: VIETNAM_ELECTRICITY_PER_KWH.co2 * kwh,
    ch4Grams: VIETNAM_ELECTRICITY_PER_KWH.ch4 * kwh,
    so2Grams: VIETNAM_ELECTRICITY_PER_KWH.so2 * kwh,
    n2oGrams: VIETNAM_ELECTRICITY_PER_KWH.n2o * kwh,
    noxGrams: VIETNAM_ELECTRICITY_PER_KWH.nox * kwh,
    co2eKg: calcCo2eKg(
      VIETNAM_ELECTRICITY_PER_KWH.co2 * kwh,
      VIETNAM_ELECTRICITY_PER_KWH.ch4 * kwh,
      VIETNAM_ELECTRICITY_PER_KWH.n2o * kwh
    ),
  };

  const water: GasTotals = {
    co2Grams: WATER_PER_M3.co2 * m3,
    ch4Grams: WATER_PER_M3.ch4 * m3,
    so2Grams: WATER_PER_M3.so2 * m3,
    n2oGrams: WATER_PER_M3.n2o * m3,
    noxGrams: WATER_PER_M3.nox * m3,
    co2eKg: calcCo2eKg(WATER_PER_M3.co2 * m3, WATER_PER_M3.ch4 * m3, WATER_PER_M3.n2o * m3),
  };

  return {
    kwh,
    m3,
    electricity,
    water,
    electricityBreakdown,
    waterBreakdown,
    electricityModeUsed: elecMode,
    waterModeUsed: waterMode,
  };
}

export function computePeriodSummary(
  records: DailyRecord[],
  utility?: MonthlyUtilityRecord
): PeriodSummary {
  let food = emptyGases();
  let transport = emptyGases();
  for (const r of records) {
    const day = computeDaySummary(r);
    food = addGases(food, day.food);
    transport = addGases(transport, day.transport);
  }
  const { electricity, water } = computeUtilitySummary(utility);
  let total = addGases(food, transport);
  total = addGases(total, electricity);
  total = addGases(total, water);
  return { total, food, transport, electricity, water };
}

export function formatGasMass(grams: number): string {
  return Math.abs(grams) >= 1000 ? `${(grams / 1000).toFixed(2)} kg` : `${grams.toFixed(1)} g`;
}

function classifyRatio(ratio: number): { level: EvaluationLevel; label: string } {
  if (ratio <= 0.75) return { level: 'low', label: 'Tốt · Lối sống xanh' };
  if (ratio <= 1.15) return { level: 'moderate', label: 'Trung bình · Trong ngưỡng kiểm soát' };
  if (ratio <= 1.65) return { level: 'high', label: 'Cao · Cần điều chỉnh' };
  return { level: 'critical', label: 'Rất cao · Vượt ngưỡng cảnh báo' };
}

export function evaluateDay(
  record: DailyRecord,
  mode: AppMode,
  ageGroup: AgeGroup,
  familyMembers: FamilyMember[],
  utility?: MonthlyUtilityRecord
): EmissionEvaluation {
  const daySummary = computeDaySummary(record, familyMembers.length || 1);
  const targetCo2eKg =
    mode === 'family' && familyMembers.length > 0
      ? familyMembers.reduce((sum, m) => sum + (m.ageGroup === 'adult' ? 4.5 : 3), 0)
      : ageGroup === 'adult'
        ? 4.5
        : 3;

  const actualCo2eKg = daySummary.total.co2eKg;
  const ratioToTarget = targetCo2eKg > 0 ? actualCo2eKg / targetCo2eKg : 0;
  const { level, label } =
    actualCo2eKg === 0 ? { level: 'none' as const, label: 'Chưa có dữ liệu' } : classifyRatio(ratioToTarget);

  const advices: EvaluationAdvice[] = [];
  let redMeatGrams = 0;
  let highDairyGrams = 0;
  let coldFruitGrams = 0;
  let lowCarbonPlantGrams = 0;
  let snackDrinkGrams = 0;

  for (const meal of record.meals) {
    for (const item of meal.items) {
      if (item.foodId === 'beef' || item.foodId === 'lamb') redMeatGrams += item.weightGrams;
      if (item.foodId === 'cheese' || item.foodId === 'butter' || item.foodId === 'condensed_milk') {
        highDairyGrams += item.weightGrams;
      }
      if (item.foodId === 'apple_pear' || item.foodId === 'grape_kiwi' || item.foodId === 'dried_fruit_juice') {
        coldFruitGrams += item.weightGrams;
      }
      if (
        item.category === 'mushroom' ||
        item.category === 'plant_milk' ||
        item.foodId === 'tofu' ||
        item.foodId === 'dried_beans' ||
        item.foodId === 'lentils_chickpeas'
      ) {
        lowCarbonPlantGrams += item.weightGrams;
      }
      if (item.category === 'snack_drink') snackDrinkGrams += item.weightGrams;
    }
  }

  if (redMeatGrams >= 150) {
    const saving = ((redMeatGrams / 1000) * 21.6).toFixed(2);
    advices.push({
      title: 'Giảm thịt bò / thịt đỏ trong khẩu phần',
      detail: `Hôm nay có ${redMeatGrams} g thịt đỏ (gây phát thải CO₂ và khí CH₄ rất cao). Thay bằng thịt gà, cá nước ngọt, trứng hoặc đậu phụ/nấm giúp cắt giảm mạnh khí nhà kính.`,
      potentialSavingText: `Giảm tới ~${saving} kg CO₂e nếu đổi sang thịt trắng/cá`,
    });
  }
  if (highDairyGrams >= 80) {
    advices.push({
      title: 'Cân bằng lại phô mai & bơ động vật',
      detail: `Bạn đã dùng ${highDairyGrams} g chế phẩm sữa đậm đặc (phô mai/bơ). Có thể thay một phần sữa bò bằng sữa đậu nành, sữa yến mạch để giảm ~60–75% phát thải CH₄.`,
    });
  }
  if (snackDrinkGrams >= 500) {
    advices.push({
      title: 'Hạn chế đồ ăn vặt chế biến & đồ uống pha chế đóng gói',
      detail:
        'Trà sữa, đồ chiên rán và nước đóng chai tạo lượng lớn phát thải từ đường sữa, chuỗi bảo quản lạnh và bao bì dùng một lần. Hãy ưu tiên nước lọc, trà mộc hoặc trái cây tươi theo mùa.',
    });
  }
  if (coldFruitGrams >= 200) {
    advices.push({
      title: 'Ưu tiên trái cây theo mùa trong nước',
      detail:
        'Trái cây nhập khẩu và bảo quản kho lạnh dài ngày tốn nhiều điện lạnh và vận tải. Hãy ưu tiên chuối, ổi, cam, bưởi, thanh long đúng mùa địa phương.',
    });
  }

  let carKm = 0;
  let motoKm = 0;
  let fuelLiters = 0;
  let cleanTransportAmount = 0;

  for (const tr of record.transports) {
    if (tr.selected === false || tr.amount <= 0) continue;
    const opt = TRANSPORT_OPTIONS.find((o) => o.id === tr.optionId);
    if (!opt) continue;
    if (opt.energy === 'fuel') {
      if (opt.unitLabel === 'lít') fuelLiters += tr.amount;
      else if (opt.id.includes('car')) carKm += tr.amount;
      else motoKm += tr.amount;
    } else {
      cleanTransportAmount += tr.amount;
    }
  }

  if (carKm >= 10 || fuelLiters >= 2) {
    advices.push({
      title: 'Chuyển chặng ô tô xăng sang xe buýt điện / Metro / đi chung',
      detail:
        'Di chuyển bằng ô tô chạy xăng phát thải lượng CO₂ và NOₓ cao gấp 4–6 lần xe buýt điện hoặc tàu Metro trên cùng quãng đường.',
      potentialSavingText:
        carKm > 0 ? `Tiết kiệm ~${((carKm * 142) / 1000).toFixed(2)} kg CO₂e nếu đi xe buýt điện` : undefined,
    });
  } else if (motoKm >= 20) {
    advices.push({
      title: 'Tối ưu quãng đường xe máy xăng',
      detail: `Quãng đường xe máy xăng hôm nay là ${motoKm} km. Với chặng dưới 3–5 km, đi bộ, xe đạp hoặc xe máy điện giúp giảm đáng kể SO₂ và NOₓ đô thị.`,
    });
  }

  if (utility) {
    const utilSummary = computeUtilitySummary(utility);
    const kwhTarget = mode === 'family' ? 350 : 180;
    if (utilSummary.kwh > kwhTarget) {
      advices.push({
        title: 'Tiết kiệm điện năng cuối tháng',
        detail: `Sản lượng điện tháng ước tính ${utilSummary.kwh.toFixed(0)} kWh (vượt mức chuẩn ${kwhTarget} kWh). Đặt điều hòa 26–27°C, tắt hẳn thiết bị chờ và tận dụng ánh sáng tự nhiên để giảm CO₂ và SO₂ từ nhiệt điện.`,
        potentialSavingText: `Giảm 15% điện tiêu thụ = bớt ~${(utilSummary.electricity.co2eKg * 0.15).toFixed(1)} kg CO₂e/tháng`,
      });
    }
  }

  if (actualCo2eKg === 0) {
    advices.push({
      title: 'Hãy nhập bữa ăn và phương tiện để nhận đánh giá',
      detail:
        'Thêm ít nhất 1 món ăn hoặc 1 phương tiện di chuyển để hệ thống phân tích chi tiết lượng CO₂, CH₄, SO₂ và đề xuất giải pháp giảm phát thải phù hợp.',
    });
  } else if (advices.length === 0) {
    if (lowCarbonPlantGrams > 0 || cleanTransportAmount > 0) {
      advices.push({
        title: 'Duy trì thói quen sinh hoạt ít carbon',
        detail:
          'Khẩu phần giàu thực vật/nấm hoặc việc ưu tiên đi bộ, xe điện, phương tiện công cộng của bạn đang giữ mức phát thải thấp hơn ngưỡng trung bình. Hãy duy trì ổn định trong cả tháng.',
      });
    } else {
      advices.push({
        title: 'Mức phát thải nằm trong ngưỡng kiểm soát',
        detail:
          'Bạn có thể giảm thêm 10–20% lượng CO₂e bằng cách kết hợp 1–2 ngày ăn đạm thực vật (đậu, nấm) mỗi tuần và hạn chế sử dụng túi/đồ chế biến chuỗi lạnh.',
      });
    }
  }

  const summaryText =
    actualCo2eKg === 0
      ? 'Chưa có dữ liệu phát thải trong ngày này.'
      : ratioToTarget <= 0.75
        ? `Thấp hơn ${Math.round((1 - ratioToTarget) * 100)}% so với ngưỡng chuẩn (${targetCo2eKg.toFixed(1)} kg CO₂e/ngày).`
        : ratioToTarget <= 1.15
          ? `Xấp xỉ ngưỡng khuyến nghị (${targetCo2eKg.toFixed(1)} kg CO₂e/ngày).`
          : `Cao hơn ${Math.round((ratioToTarget - 1) * 100)}% so với ngưỡng khuyến nghị (${targetCo2eKg.toFixed(1)} kg CO₂e/ngày).`;

  return {
    level,
    label,
    summaryText,
    actualCo2eKg,
    targetCo2eKg,
    ratioToTarget,
    advices,
  };
}

export function shiftDateKey(dateKey: string, deltaDays: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, (d || 1) + deltaDays);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
}

const WEEKDAY_SHORT = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

export function getWeekDays(dateKey: string): { dateKey: string; dayLabel: string; shortDate: string }[] {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  const mondayOffset = -((dt.getDay() + 6) % 7);
  return Array.from({ length: 7 }).map((_, idx) => {
    const dayDate = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate() + mondayOffset + idx);
    const dk = `${dayDate.getFullYear()}-${String(dayDate.getMonth() + 1).padStart(2, '0')}-${String(dayDate.getDate()).padStart(2, '0')}`;
    const shortDate = `${String(dayDate.getDate()).padStart(2, '0')}/${String(dayDate.getMonth() + 1).padStart(2, '0')}`;
    return { dateKey: dk, dayLabel: WEEKDAY_SHORT[idx], shortDate };
  });
}

export function hasDailyData(record?: DailyRecord): boolean {
  if (!record) return false;
  return (
    record.meals.some((m) => m.items.length > 0) ||
    record.transports.some((t) => t.selected !== false && t.amount > 0)
  );
}

export function comparePeriods(params: {
  currentCo2eKg: number;
  previousCo2eKg: number;
  hasPreviousData: boolean;
  previousLabel: string;
  unitSuffix?: string;
}): PeriodComparison {
  const { currentCo2eKg, previousCo2eKg, hasPreviousData, previousLabel, unitSuffix = 'kg CO₂e' } = params;
  if (!hasPreviousData || previousCo2eKg <= 0) {
    return {
      hasPreviousData: false,
      previousLabel,
      currentCo2eKg,
      previousCo2eKg: 0,
      deltaKg: 0,
      deltaPercent: null,
      direction: 'no-prev',
      headline: `Chưa có dữ liệu ${previousLabel}`,
      detail: `Nhập thêm dữ liệu ở ${previousLabel} để hệ thống tự động đối chiếu mức tăng/giảm CO₂e theo chu kỳ.`,
    };
  }
  const deltaKg = currentCo2eKg - previousCo2eKg;
  const deltaPercent = Math.round((deltaKg / previousCo2eKg) * 100);

  if (Math.abs(deltaKg) < 0.01 || deltaPercent === 0) {
    return {
      hasPreviousData: true,
      previousLabel,
      currentCo2eKg,
      previousCo2eKg,
      deltaKg,
      deltaPercent: 0,
      direction: 'same',
      headline: `Tương đương ${previousLabel} (${previousCo2eKg.toFixed(2)} ${unitSuffix})`,
      detail: `Mức phát thải hiện tại gần như không đổi so với ${previousLabel}.`,
    };
  }

  if (deltaKg < 0) {
    return {
      hasPreviousData: true,
      previousLabel,
      currentCo2eKg,
      previousCo2eKg,
      deltaKg,
      deltaPercent,
      direction: 'down',
      headline: `Giảm ${Math.abs(deltaKg).toFixed(2)} ${unitSuffix} (${Math.abs(deltaPercent)}%) so với ${previousLabel}`,
      detail: `Tín hiệu tích cực — bạn đã cắt giảm phát thải so với mức ${previousCo2eKg.toFixed(2)} ${unitSuffix} của ${previousLabel}.`,
    };
  }

  return {
    hasPreviousData: true,
    previousLabel,
    currentCo2eKg,
    previousCo2eKg,
    deltaKg,
    deltaPercent,
    direction: 'up',
    headline: `Tăng +${deltaKg.toFixed(2)} ${unitSuffix} (+${deltaPercent}%) so với ${previousLabel}`,
    detail: `Phát thải cao hơn mức ${previousCo2eKg.toFixed(2)} ${unitSuffix} của ${previousLabel} — hãy rà soát nhóm thực phẩm, di chuyển hoặc điện nước.`,
  };
}

export function evaluatePeriod(params: {
  period: 'week' | 'month' | 'year';
  summary: PeriodSummary;
  loggedDaysCount: number;
  loggedUtilityMonthsCount?: number;
  mode: AppMode;
  ageGroup: AgeGroup;
  familyMembers: FamilyMember[];
}): EmissionEvaluation {
  const { period, summary, loggedDaysCount, loggedUtilityMonthsCount, mode, ageGroup, familyMembers } = params;
  const hasUtility = summary.electricity.co2eKg + summary.water.co2eKg > 0;
  const memberCount = mode === 'family' ? Math.max(1, familyMembers.length) : 1;
  const dailyTarget =
    mode === 'family' && familyMembers.length > 0
      ? familyMembers.reduce((sum, m) => sum + (m.ageGroup === 'adult' ? 4.5 : 3), 0)
      : ageGroup === 'adult'
        ? 4.5
        : 3;

  let targetCo2eKg = 0;
  if (period === 'week') {
    targetCo2eKg = loggedDaysCount > 0 ? dailyTarget * loggedDaysCount : dailyTarget * 7;
  } else {
    const familyScale = mode === 'family' ? 1 + (memberCount - 1) * 0.45 : 1;
    const utilMonths = loggedUtilityMonthsCount === undefined ? (hasUtility ? (period === 'month' ? 1 : 12) : 0) : loggedUtilityMonthsCount;
    const actualUtilTarget = 65 * utilMonths * familyScale;
    const fullUtilTarget = (period === 'month' ? 65 : 780) * familyScale;
    targetCo2eKg =
      loggedDaysCount > 0 || utilMonths > 0
        ? dailyTarget * loggedDaysCount + actualUtilTarget
        : dailyTarget * (period === 'month' ? 30 : 365) + fullUtilTarget;
  }

  const actualCo2eKg = summary.total.co2eKg;
  const ratioToTarget = targetCo2eKg > 0 ? actualCo2eKg / targetCo2eKg : 0;
  const { level, label } =
    actualCo2eKg === 0 ? { level: 'none' as const, label: 'Chưa có dữ liệu' } : classifyRatio(ratioToTarget);

  const advices: EvaluationAdvice[] = [];
  if (actualCo2eKg === 0) {
    advices.push({
      title: 'Chưa đủ dữ liệu để đánh giá',
      detail:
        period === 'week'
          ? 'Hãy chọn các ngày trong tuần trên cuốn lịch để nhập bữa ăn và phương tiện di chuyển.'
          : 'Hãy chọn ngày trên cuốn lịch để nhập bữa ăn, phương tiện di chuyển và hóa đơn điện nước cuối tháng.',
    });
  } else {
    const topSource = [
      { key: 'food', name: 'Ăn uống & Thực phẩm', val: summary.food.co2eKg },
      { key: 'transport', name: 'Giao thông di chuyển', val: summary.transport.co2eKg },
      { key: 'electricity', name: 'Điện sinh hoạt', val: summary.electricity.co2eKg },
      { key: 'water', name: 'Nước sinh hoạt', val: summary.water.co2eKg },
    ].sort((a, b) => b.val - a.val)[0];

    if (topSource.val > 0) {
      const pct = Math.round((topSource.val / actualCo2eKg) * 100);
      if (topSource.key === 'food') {
        advices.push({
          title: `Thực phẩm là nguồn phát thải lớn nhất (${pct}%)`,
          detail:
            'Áp dụng quy tắc “2 ngày xanh mỗi tuần” (thay thịt bò/heo bằng đậu phụ, nấm, cá hoặc rau củ theo mùa) có thể cắt giảm 20–35% lượng CO₂e và CH₄ từ ăn uống.',
          potentialSavingText: `Ước tính giảm ~${(topSource.val * 0.25).toFixed(1)} kg CO₂e`,
        });
      } else if (topSource.key === 'transport') {
        advices.push({
          title: `Giao thông chiếm tỷ trọng cao nhất (${pct}%)`,
          detail:
            'Ưu tiên phương tiện công cộng (xe buýt điện, Metro) hoặc xe điện cá nhân cho các tuyến đi làm/đi học cố định giúp giảm mạnh cả CO₂ và NOₓ.',
          potentialSavingText: `Ước tính giảm ~${(topSource.val * 0.35).toFixed(1)} kg CO₂e`,
        });
      } else if (topSource.key === 'electricity') {
        advices.push({
          title: `Điện sinh hoạt chiếm tỷ trọng cao nhất (${pct}%)`,
          detail:
            'Vệ sinh lưới lọc điều hòa định kỳ, đặt nhiệt độ 26–27°C, dùng đèn LED và tắt bình nóng lạnh khi không sử dụng giúp giảm rõ rệt hóa đơn tiền điện lẫn khí SO₂.',
          potentialSavingText: `Ước tính giảm ~${(topSource.val * 0.2).toFixed(1)} kg CO₂e`,
        });
      } else {
        advices.push({
          title: `Nước sinh hoạt chiếm ${pct}% tổng phát thải`,
          detail:
            'Lắp đầu vòi tiết kiệm nước, kiểm tra rò rỉ bồn cầu và tái sử dụng nước rửa rau tưới cây để giảm lượng nước thải cần xử lý.',
        });
      }
    }

    const ch4Limit = period === 'week' ? 250 : 1000;
    if (summary.total.ch4Grams > ch4Limit) {
      const ch4Text =
        summary.total.ch4Grams >= 1000
          ? `${(summary.total.ch4Grams / 1000).toFixed(2)} kg`
          : `${summary.total.ch4Grams.toFixed(0)} g`;
      advices.push({
        title: 'Khí Methane (CH₄) tích lũy đáng lưu ý',
        detail: `Tổng CH₄ đạt ${ch4Text} — loại khí gây nóng lên toàn cầu mạnh gấp 28 lần CO₂. Hạn chế thịt đỏ, phô mai và tránh lãng phí thực phẩm thừa là cách giảm CH₄ nhanh nhất.`,
      });
    }

    const so2Limit = period === 'week' ? 80 : 300;
    if (summary.total.so2Grams > so2Limit) {
      advices.push({
        title: 'Giảm khí SO₂ (tác nhân mưa axit & bụi mịn)',
        detail: `Lượng SO₂ phát sinh đạt ${summary.total.so2Grams.toFixed(0)} g, chủ yếu đến từ tiêu thụ điện lưới nhiệt điện than và nhiên liệu xăng/dầu. Hạn chế đi xe xăng giờ cao điểm và tiết kiệm điện sẽ trực tiếp giảm khí này.`,
      });
    }

    if (ratioToTarget <= 0.85) {
      advices.push({
        title: 'Kết quả rất tích cực — tiếp tục duy trì',
        detail:
          'Tổng lượng CO₂e hiện đang thấp hơn ngưỡng mục tiêu khuyến nghị. Bạn có thể duy trì thói quen hiện tại sang chu kỳ tiếp theo.',
      });
    }
  }

  const summaryText =
    actualCo2eKg === 0
      ? 'Chưa có dữ liệu trong giai đoạn này.'
      : ratioToTarget <= 0.75
        ? `Thấp hơn ${Math.round((1 - ratioToTarget) * 100)}% so với ngưỡng khuyến nghị (${targetCo2eKg.toFixed(1)} kg CO₂e).`
        : ratioToTarget <= 1.15
          ? `Đạt mức cân bằng quanh ngưỡng khuyến nghị (${targetCo2eKg.toFixed(1)} kg CO₂e).`
          : `Vượt ${Math.round((ratioToTarget - 1) * 100)}% so với ngưỡng khuyến nghị (${targetCo2eKg.toFixed(1)} kg CO₂e).`;

  return {
    level,
    label,
    summaryText,
    actualCo2eKg,
    targetCo2eKg,
    ratioToTarget,
    advices,
  };
}
