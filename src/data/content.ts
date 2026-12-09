import atmoLogo from '../assets/images/atmo_logo.jpg';
import atmoHero from '../assets/images/atmo_hero.jpg';
import atmoPersonal from '../assets/images/atmo_personal.jpg';
import atmoFamily from '../assets/images/atmo_family.jpg';

export const ASSETS = {
  logo: atmoLogo,
  hero: atmoHero,
  personal: atmoPersonal,
  family: atmoFamily,
};

export const BRAND_INFO = {
  name: 'AtmoTrack',
  slogan: 'Đo lường từng hành động — Kiến tạo bầu khí quyển xanh',
  subtitle:
    'Hệ thống tính toán và đánh giá lượng khí phát thải gây ô nhiễm không khí (CO₂, CH₄, SO₂, N₂O, NOₓ) từ bữa ăn, di chuyển và điện nước hằng ngày.',
};

export const DEVELOPER_INFO = {
  title: 'Thông tin nhà phát triển',
  kicker: 'Hồ sơ dự án & Tác giả',
  image: atmoHero,
  authorName: 'Nhóm Nghiên cứu Công nghệ Môi trường AtmoTrack',
  role: 'Hệ thống tính toán và đánh giá lượng khí phát thải gây ô nhiễm không khí từ sinh hoạt hằng ngày',
  mission:
    'Biến các số liệu khoa học khí hậu phức tạp thành công cụ theo dõi trực quan, giúp mỗi cá nhân và hộ gia đình tại Việt Nam nhận diện chính xác nguồn phát thải từ những lựa chọn nhỏ nhất mỗi ngày.',
  methodology: [
    'Phân tách riêng 5 loại khí chủ chốt: CO₂ (hiệu ứng nhà kính dài hạn), CH₄ (tiềm năng nóng lên gấp 28 lần CO₂), SO₂ (tác nhân mưa axit & bụi mịn thứ cấp), N₂O và NOₓ.',
    'Tùy biến theo mốc độ tuổi 15 tuổi (Người lớn và Trẻ em) và hỗ trợ theo dõi song song Cá nhân lẫn Gia đình nhiều thành viên.',
    'Tích hợp tính toán hóa đơn Điện và Nước cuối tháng theo biểu giá bậc thang Việt Nam (EVN 5–6 bậc & nước sinh hoạt theo bậc/nhân khẩu) cùng hệ số phát thải lưới điện quốc gia.',
  ],
  brandMeaning: {
    nameTitle: 'Tên gọi AtmoTrack = Atmo (Khí quyển) + Track (Theo dõi)',
    nameDetail:
      'Atmo viết tắt từ Atmosphere (bầu khí quyển), Track là ghi nhận và theo dõi dấu vết phát thải qua từng ngày, tuần, tháng, năm. Ghép lại mang thông điệp: theo dõi tác động của sinh hoạt hằng ngày lên bầu khí quyển.',
    logoTitle: 'Biểu tượng Khối cầu – Chiếc lá – Dòng khí (Tối giản đa nghĩa)',
    logoDetail:
      'Được thiết kế tối giản trên nền xanh rừng sâu với hai sắc trắng và ngọc mint: (1) Hai vòng cung ôm trọn tạo hình Trái Đất và tầng khí quyển đang luân chuyển; (2) Khối trung tâm vừa mang dáng chiếc lá xanh hấp thụ CO₂, vừa giống giọt không khí tinh khiết; (3) Đường gân lá vươn chéo tựa kim đo hướng lên trên, gợi nhắc tinh thần đo lường và kiểm soát phát thải theo từng ngày.',
  },
  contactEmail: 'contact@atmotrack.vn',
  location: 'Việt Nam · Phiên bản Dữ liệu 2026',
};

export const WHY_POLLUTION_INFO = {
  title: 'Vì sao phát triển ứng dụng này?',
  kicker: 'Thực trạng ô nhiễm · So sánh trực quan & Dữ liệu theo thời gian',
  image: atmoPersonal,
  lead: 'Các con số như “35 kg CO₂” hay “45 µg/m³ PM2.5” thường rất trừu tượng. Nhưng khi quy đổi sang đời sống thực, mức độ tàn phá của ô nhiễm không khí và khí thải sinh hoạt lại hiện rõ ngay trong từng hơi thở hằng ngày.',
  comparisons: [
    {
      headline: 'Hít không khí ô nhiễm nặng tại Hà Nội ≈ hút 7–20+ điếu thuốc/ngày',
      metric: '22 µg/m³ PM2.5 ≈ 1 điếu thuốc',
      detail:
        'Theo quy đổi của Berkeley Earth, trung bình năm ở Hà Nội (~43–45 µg/m³) tương đương mỗi người hít thụ động ~2 điếu thuốc mỗi ngày; riêng các ngày ô nhiễm đỉnh điểm mùa đông (PM2.5 đạt 150–300+ µg/m³, AQI 200–300), lượng bụi mịn đi vào phổi tương đương hút từ 7 điếu đến gần 1–2 bao thuốc lá chỉ trong một ngày — kể cả trẻ em dưới 15 tuổi.',
    },
    {
      headline: '1 kg thịt bò phát thải ≈ chạy xe máy xăng gần 400 km',
      metric: '~26,5 kg CO₂ + 1,15 kg CH₄',
      detail:
        'Chăn nuôi bò tạo ra lượng khí Methane (CH₄) rất lớn từ tiêu hóa. Chỉ riêng một bữa ăn nhiều thịt đỏ có thể tạo dấu chân khí hậu ngang một chuyến đi xe máy từ Hà Nội vào tận Vinh hoặc từ TP.HCM đi Đà Lạt.',
    },
    {
      headline: 'Lãng phí 100 kWh điện/tháng ≈ đốt cháy 28 kg than đá',
      metric: '~65,9 kg CO₂e + 235 g SO₂',
      detail:
        'Vì lưới điện Việt Nam vẫn phụ thuộc lớn vào nhiệt điện than và khí, mỗi 100 kWh điện dư thừa (như quên tắt điều hòa, bình nóng lạnh) thải ra hàng trăm gam khí SO₂ và NOₓ — hai tác nhân chính tạo mưa axit và bụi mịn thứ cấp.',
    },
    {
      headline: 'Mỗi người Việt thải trung bình ~3,3 tấn CO₂/năm ≈ 150 cây xanh làm việc cả năm',
      metric: '1 cây trưởng thành hấp thụ ~22 kg CO₂/năm',
      detail:
        'Một người trưởng thành cần tới khoảng 150 cây xanh lớn hấp thụ liên tục suốt 365 ngày chỉ để trung hòa lượng khí phát thải từ sinh hoạt, ăn uống và đi lại trong 1 năm.',
    },
  ],
  stats: [
    {
      value: '7 triệu',
      label: 'ca tử vong sớm mỗi năm toàn cầu liên quan trực tiếp đến ô nhiễm không khí (WHO)',
    },
    {
      value: '424 ppm',
      label: 'nồng độ CO₂ khí quyển năm 2025–2026 — cao nhất trong hơn 800.000 năm qua',
    },
    {
      value: '8–9×',
      label: 'mức bụi mịn PM2.5 trung bình năm tại Hà Nội (~43 µg/m³) so với chuẩn an toàn WHO (5 µg/m³)',
    },
    {
      value: '~60.000',
      label: 'ca tử vong mỗi năm tại Việt Nam có liên hệ với bệnh lý từ không khí ô nhiễm (WHO)',
    },
  ],
  timelineCo2: [
    { year: '1980', co2Ppm: 339, tempAnomaly: '+0,26°C', note: 'Bắt đầu tăng tốc công nghiệp hóa toàn cầu' },
    { year: '1990', co2Ppm: 354, tempAnomaly: '+0,45°C', note: 'Hội nghị khí hậu đầu tiên của IPCC' },
    { year: '2000', co2Ppm: 370, tempAnomaly: '+0,60°C', note: 'Tiêu thụ nhiên liệu hóa thạch tăng mạnh ở châu Á' },
    { year: '2010', co2Ppm: 390, tempAnomaly: '+0,82°C', note: 'Ngưỡng cảnh báo biến đổi khí hậu rõ rệt' },
    { year: '2015', co2Ppm: 401, tempAnomaly: '+1,02°C', note: 'Vượt mốc 400 ppm · Ký Thỏa thuận Paris' },
    { year: '2020', co2Ppm: 414, tempAnomaly: '+1,19°C', note: 'Bất chấp giãn cách COVID-19, CO₂ vẫn tích tụ' },
    { year: '2025', co2Ppm: 424, tempAnomaly: '+1,48°C', note: 'Sát ngưỡng giới hạn nóng lên +1,5°C' },
  ],
  timelineHanoiPm25: [
    { year: '2019', pm25: 46.9, cigarettesPerDay: 2.1, whoRatio: '9,4×', note: 'Đỉnh điểm sương mù bụi mịn đô thị' },
    { year: '2020', pm25: 37.9, cigarettesPerDay: 1.7, whoRatio: '7,6×', note: 'Giảm tạm thời do giãn cách giao thông' },
    { year: '2021', pm25: 36.2, cigarettesPerDay: 1.6, whoRatio: '7,2×', note: 'Hoạt động giao thông giảm từng đợt' },
    { year: '2022', pm25: 40.1, cigarettesPerDay: 1.8, whoRatio: '8,0×', note: 'Phục hồi sản xuất & phương tiện cá nhân' },
    { year: '2023', pm25: 43.7, cigarettesPerDay: 2.0, whoRatio: '8,7×', note: 'Nhiều đợt AQI tím (>200) vào mùa đông' },
    { year: '2024', pm25: 45.4, cigarettesPerDay: 2.1, whoRatio: '9,1×', note: 'Nhiều ngày PM2.5 vượt 150–250 µg/m³ (~7–12 điếu/ngày)' },
  ],
  consequences: [
    {
      gas: 'CO₂ (Carbon Dioxide)',
      impact:
        'Tích tụ hàng thế kỷ trong khí quyển, gây hiệu ứng nhà kính cực đoan, nước biển dâng (đe dọa trực tiếp Đồng bằng sông Cửu Long), nắng nóng kỷ lục và bão lũ bất thường.',
    },
    {
      gas: 'CH₄ (Methane)',
      impact:
        'Giữ nhiệt mạnh gấp 28 lần CO₂ trong 100 năm (và 80 lần trong 20 năm đầu). Phát sinh mạnh từ thịt đỏ, bãi rác hữu cơ và nước thải; thúc đẩy hình thành tầng ozone mặt đất gây tổn thương phổi.',
    },
    {
      gas: 'SO₂ (Sulfur Dioxide) & NOₓ',
      impact:
        'Phát thải từ nhiệt điện than, xe chạy xăng/dầu và chuỗi bảo quản lạnh; phản ứng trong khí quyển tạo mưa axit, ăn mòn công trình và kết tinh thành bụi mịn PM2.5 xâm nhập sâu vào máu.',
    },
    {
      gas: 'Hệ lụy sức khỏe con người & trẻ em (< 15 tuổi)',
      impact:
        'Phổi trẻ em dưới 15 tuổi phát triển chưa hoàn thiện và nhịp thở nhanh hơn người lớn, nên hấp thụ lượng bụi độc tính trên mỗi kg cân nặng cao hơn, dễ dẫn đến hen suyễn, viêm phổi, suy giảm trí nhớ và rút ngắn 1,5–2,5 năm tuổi thọ trung bình.',
    },
  ],
};

export const SCIENTIFIC_SOURCES = {
  title: 'Các nguồn dữ liệu khoa học',
  kicker: 'Minh bạch hệ số phát thải',
  image: atmoFamily,
  intro:
    'Mọi công thức quy đổi trong AtmoTrack được tổng hợp và đối chiếu từ các cơ quan khí hậu, nông nghiệp và năng lượng uy tín quốc tế và Việt Nam.',
  sources: [
    {
      name: 'IPCC Guidelines (2006 & 2019 Refinement)',
      scope: 'Phương pháp kiểm kê khí nhà kính quốc gia (CO₂, CH₄, N₂O) & Chỉ số GWP100 (AR6).',
      url: 'https://www.ipcc-nggip.iges.or.jp/public/2019rf/index.html',
    },
    {
      name: 'Poore & Nemecek (Science, 2018) & FAO GLEAM',
      scope: 'Hệ số phát thải vòng đời thực phẩm: thịt, cá, tinh bột, rau củ, trái cây, sữa (ml), đồ uống và thức ăn nhanh.',
      url: 'https://ourworldindata.org/environmental-impacts-of-food',
    },
    {
      name: 'Bộ Tài nguyên & Môi trường Việt Nam (MONRE)',
      scope: 'Hệ số phát thải lưới điện quốc gia Việt Nam (~0,6592 kg CO₂/kWh) phục vụ tính toán điện cuối tháng.',
      url: 'https://dcc.gov.vn/',
    },
    {
      name: 'UK DEFRA & US EPA Emission Factors Hub',
      scope: 'Định mức phát thải giao thông theo km/lít nhiên liệu (công cộng, cá nhân, xe điện, xăng/diesel) và SO₂/NOₓ.',
      url: 'https://www.epa.gov/climateleadership/ghg-emission-factors-hub',
    },
    {
      name: 'World Health Organization (WHO) — Air Quality',
      scope: 'Số liệu tác động sức khỏe toàn cầu của ô nhiễm không khí, PM2.5, SO₂ và NO₂.',
      url: 'https://www.who.int/health-topics/air-pollution',
    },
  ],
};
