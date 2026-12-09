import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CodeXml,
  Download,
  ExternalLink,
  Flame,
  UserCheck,
  X,
} from 'lucide-react';
import {
  ASSETS,
  BRAND_INFO,
  DEVELOPER_INFO,
  SCIENTIFIC_SOURCES,
  WHY_POLLUTION_INFO,
} from '../data/content';
import type { UserAccount } from '../types/atmotrack';

interface HomeViewProps {
  user: UserAccount | null;
  onStartAccess: () => void;
  onOpenProfileOrAuth: () => void;
}

type InfoModalType = 'developer' | 'why' | 'sources' | null;

export function HomeView({ user, onStartAccess, onOpenProfileOrAuth }: HomeViewProps) {
  const [modal, setModal] = useState<InfoModalType>(null);
  const [timelineTab, setTimelineTab] = useState<'hanoi' | 'global'>('hanoi');
  const [downloading, setDownloading] = useState(false);
  const [downloadMsg, setDownloadMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const handleDownloadStandaloneHtml = async () => {
    setDownloading(true);
    setDownloadMsg(null);
    try {
      const resp = await fetch('/assets/aistudio/atmotrack_56e003f2.html', { cache: 'no-store' });
      let blob: Blob | null = null;
      if (resp.ok) {
        const text = await resp.text();
        if (text.includes('AtmoTrack')) {
          blob = new Blob([text], { type: 'text/html;charset=utf-8' });
        }
      }
      if (!blob) {
        const cloned = document.documentElement.cloneNode(true) as HTMLElement;
        const rootEl = cloned.querySelector('#root');
        if (rootEl) rootEl.innerHTML = '';
        blob = new Blob([`<!doctype html>\n${cloned.outerHTML}`], {
          type: 'text/html;charset=utf-8',
        });
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'atmotrack.html';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      setDownloadMsg({
        type: 'success',
        text: 'Đã tải xuống tệp atmotrack.html (phiên bản HTML độc lập).',
      });
    } catch (err) {
      setDownloadMsg({
        type: 'error',
        text: err instanceof Error ? err.message : 'Tải tệp HTML thất bại, vui lòng thử lại.',
      });
    } finally {
      setDownloading(false);
    }
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-14">
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 lg:p-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-8 space-y-6">
            <div className="flex items-center gap-4">
              <img
                src={ASSETS.logo}
                alt="Biểu tượng AtmoTrack"
                referrerPolicy="no-referrer"
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border border-emerald-900/15 shrink-0"
              />
              <div>
                <p className="text-xs font-mono text-emerald-800 tracking-wide">
                  Hệ thống định lượng khí thải sinh hoạt
                </p>
                <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 text-balance">
                  {BRAND_INFO.name}
                </h1>
              </div>
            </div>

            <p className="font-display text-xl sm:text-2xl font-semibold text-emerald-900 text-balance">
              “{BRAND_INFO.slogan}”
            </p>

            <p className="text-base text-slate-600 max-w-2xl leading-relaxed">
              {BRAND_INFO.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={onStartAccess}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-semibold text-white bg-emerald-800 rounded-xl hover:bg-emerald-900 transition-colors whitespace-nowrap shrink-0"
              >
                <span>Truy cập công cụ tính</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onOpenProfileOrAuth}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-semibold text-slate-800 bg-slate-50 border border-slate-300 rounded-xl hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
              >
                <UserCheck className="w-4 h-4 text-emerald-800" />
                <span>
                  {user
                    ? user.role === 'admin'
                      ? `Bảng quản trị (${user.fullName})`
                      : `Hồ sơ của bạn (${user.fullName})`
                    : 'Hồ sơ của bạn (Cần đăng nhập)'}
                </span>
              </button>
            </div>

            <div className="pt-1 space-y-2">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleDownloadStandaloneHtml}
                  disabled={downloading}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100 transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
                >
                  <Download className="w-4 h-4" />
                  <span>{downloading ? 'Đang đóng gói 1 file HTML...' : 'Tải về 1 file HTML duy nhất'}</span>
                </button>
                <span className="text-xs text-slate-500">
                  Gộp toàn bộ HTML, CSS, JavaScript &amp; hình ảnh thành tệp atmotrack.html chạy trực tiếp trên trình duyệt hoặc Tiiny.host.
                </span>
              </div>
              {downloadMsg && (
                <p
                  className={`text-xs font-medium ${
                    downloadMsg.type === 'error' ? 'text-rose-700' : 'text-emerald-800'
                  }`}
                >
                  {downloadMsg.text}
                </p>
              )}
            </div>
          </div>

          <div className="lg:col-span-4 bg-[#F6F8F6] border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="text-xs font-medium text-slate-500">Chỉ số khí theo dõi hằng ngày</div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { formula: 'CO₂', name: 'Carbon dioxide' },
                { formula: 'CH₄', name: 'Methane' },
                { formula: 'SO₂', name: 'Sulfur dioxide' },
                { formula: 'N₂O & NOₓ', name: 'Oxit nitơ' },
              ].map((gas) => (
                <div key={gas.formula} className="bg-white border border-slate-200 rounded-lg p-3">
                  <div className="font-mono text-base font-semibold text-slate-900 tabular-nums">
                    {gas.formula}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">{gas.name}</div>
                </div>
              ))}
            </div>
            <p className="text-xs text-slate-600 leading-relaxed pt-1 border-t border-slate-200">
              Hỗ trợ chế độ Cá nhân &amp; Gia đình · Phân loại mốc 15 tuổi · Lịch theo dõi từng ngày &amp; hóa đơn điện nước cuối tháng.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">
              Tìm hiểu nền tảng &amp; Dữ liệu khoa học
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Nhấp vào từng ô bên dưới để xem thông tin chi tiết về tác giả, thực trạng ô nhiễm và nguồn tham chiếu.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <button
            type="button"
            onClick={() => setModal('developer')}
            className="group text-left bg-white border border-slate-200 rounded-2xl overflow-hidden hover:border-emerald-700 transition-colors flex flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
          >
            <div className="aspect-[4/3] w-full bg-slate-100 overflow-hidden">
              <img
                src={DEVELOPER_INFO.image}
                alt={DEVELOPER_INFO.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
              />
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span>01</span>
                  <span aria-hidden="true">·</span>
                  <span>{DEVELOPER_INFO.kicker}</span>
                </div>
                <h3 className="font-display text-lg font-bold text-slate-900 group-hover:text-emerald-800 transition-colors">
                  {DEVELOPER_INFO.title}
                </h3>
                <p className="text-sm text-slate-600 line-clamp-3 leading-relaxed">
                  {DEVELOPER_INFO.mission}
                </p>
              </div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 pt-2 border-t border-slate-100">
                <CodeXml className="w-4 h-4" />
                <span>Xem thông tin chi tiết</span>
                <ArrowRight className="w-3.5 h-3.5 ml-auto group-hover:translate-x-0.5 transition-transform" />
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setModal('why')}
            className="group text-left bg-white border border-slate-200 rounded-2xl overflow-hidden hover:border-amber-700 transition-colors flex flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700"
          >
            <div className="aspect-[4/3] w-full bg-slate-100 overflow-hidden">
              <img
                src={WHY_POLLUTION_INFO.image}
                alt={WHY_POLLUTION_INFO.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
              />
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span>02</span>
                  <span aria-hidden="true">·</span>
                  <span>{WHY_POLLUTION_INFO.kicker}</span>
                </div>
                <h3 className="font-display text-lg font-bold text-slate-900 group-hover:text-amber-800 transition-colors">
                  {WHY_POLLUTION_INFO.title}
                </h3>
                <p className="text-sm text-slate-600 line-clamp-3 leading-relaxed">
                  Phép so sánh trực quan (hít bụi mịn Hà Nội ngày đỉnh điểm ngang hút cả bao thuốc), số liệu biến động theo thời gian &amp; hệ lụy sức khỏe.
                </p>
              </div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 pt-2 border-t border-slate-100">
                <Flame className="w-4 h-4" />
                <span>Xem so sánh &amp; số liệu theo năm</span>
                <ArrowRight className="w-3.5 h-3.5 ml-auto group-hover:translate-x-0.5 transition-transform" />
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setModal('sources')}
            className="group text-left bg-white border border-slate-200 rounded-2xl overflow-hidden hover:border-teal-700 transition-colors flex flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
          >
            <div className="aspect-[4/3] w-full bg-slate-100 overflow-hidden">
              <img
                src={SCIENTIFIC_SOURCES.image}
                alt={SCIENTIFIC_SOURCES.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
              />
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span>03</span>
                  <span aria-hidden="true">·</span>
                  <span>{SCIENTIFIC_SOURCES.kicker}</span>
                </div>
                <h3 className="font-display text-lg font-bold text-slate-900 group-hover:text-teal-800 transition-colors">
                  {SCIENTIFIC_SOURCES.title}
                </h3>
                <p className="text-sm text-slate-600 line-clamp-3 leading-relaxed">
                  Tổng hợp hệ số quy đổi từ IPCC, FAO, Poore &amp; Nemecek, Bộ TN&amp;MT Việt Nam, DEFRA và WHO.
                </p>
              </div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-800 pt-2 border-t border-slate-100">
                <BookOpen className="w-4 h-4" />
                <span>Xem danh mục nguồn dữ liệu</span>
                <ArrowRight className="w-3.5 h-3.5 ml-auto group-hover:translate-x-0.5 transition-transform" />
              </div>
            </div>
          </button>
        </div>
      </section>

      {modal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setModal(null)}
        >
          <div
            className={`bg-white border border-slate-200 rounded-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6 ${
              modal === 'why' ? 'max-w-4xl' : 'max-w-2xl'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <p className="text-xs text-slate-500">
                  {modal === 'developer' && DEVELOPER_INFO.kicker}
                  {modal === 'why' && WHY_POLLUTION_INFO.kicker}
                  {modal === 'sources' && SCIENTIFIC_SOURCES.kicker}
                </p>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-900 mt-1">
                  {modal === 'developer' && DEVELOPER_INFO.title}
                  {modal === 'why' && WHY_POLLUTION_INFO.title}
                  {modal === 'sources' && SCIENTIFIC_SOURCES.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModal(null)}
                aria-label="Đóng hộp thoại"
                className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {modal === 'developer' && (
              <div className="space-y-5 text-sm text-slate-700 leading-relaxed">
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1">
                  <div className="font-semibold text-slate-900">{DEVELOPER_INFO.authorName}</div>
                  <div className="text-xs text-slate-600">
                    {DEVELOPER_INFO.role} · {DEVELOPER_INFO.location}
                  </div>
                </div>
                <p>{DEVELOPER_INFO.mission}</p>
                <div className="space-y-2">
                  <div className="font-semibold text-slate-900">Định hướng thiết kế phương pháp tính:</div>
                  <ul className="space-y-2 list-disc pl-5">
                    {DEVELOPER_INFO.methodology.map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                  </ul>
                </div>
                <div className="bg-emerald-50/60 border border-emerald-200 rounded-xl p-4 space-y-2.5">
                  <div className="font-semibold text-emerald-950">Ý nghĩa tên gọi &amp; Logo</div>
                  <div className="flex items-start gap-3">
                    <img
                      src={ASSETS.logo}
                      alt="Biểu tượng AtmoTrack"
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-xl object-cover border border-emerald-900/20 shrink-0 mt-0.5"
                    />
                    <div className="space-y-1.5 text-xs text-slate-700 leading-relaxed">
                      <p>
                        <strong className="text-slate-900">
                          {DEVELOPER_INFO.brandMeaning.nameTitle}:
                        </strong>{' '}
                        {DEVELOPER_INFO.brandMeaning.nameDetail}
                      </p>
                      <p>
                        <strong className="text-slate-900">
                          {DEVELOPER_INFO.brandMeaning.logoTitle}:
                        </strong>{' '}
                        {DEVELOPER_INFO.brandMeaning.logoDetail}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="text-xs text-slate-500 pt-2 border-t border-slate-200">
                  Liên hệ dự án: {DEVELOPER_INFO.contactEmail}
                </div>
              </div>
            )}

            {modal === 'why' && (
              <div className="space-y-6 text-sm text-slate-700 leading-relaxed">
                <p>{WHY_POLLUTION_INFO.lead}</p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {WHY_POLLUTION_INFO.stats.map((st) => (
                    <div
                      key={st.value}
                      className="bg-amber-50/60 border border-amber-200/80 rounded-xl p-3.5"
                    >
                      <div className="font-mono text-xl sm:text-2xl font-bold text-amber-900 tabular-nums">
                        {st.value}
                      </div>
                      <div className="text-xs text-slate-700 mt-1 leading-snug">{st.label}</div>
                    </div>
                  ))}
                </div>

                <div className="space-y-3">
                  <h4 className="font-display text-base font-bold text-slate-900">
                    1. So sánh trực quan với đời sống hằng ngày
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {WHY_POLLUTION_INFO.comparisons.map((cmp) => (
                      <div
                        key={cmp.headline}
                        className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1.5"
                      >
                        <div className="font-display text-sm font-bold text-slate-900">
                          {cmp.headline}
                        </div>
                        <div className="font-mono text-xs font-semibold text-emerald-800">
                          {cmp.metric}
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">{cmp.detail}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <h4 className="font-display text-base font-bold text-slate-900">
                      2. Số liệu biến động theo thời gian
                    </h4>
                    <div className="inline-flex p-1 bg-slate-100 rounded-lg text-xs">
                      <button
                        type="button"
                        onClick={() => setTimelineTab('hanoi')}
                        className={`px-3 py-1 rounded-md font-semibold transition-colors ${
                          timelineTab === 'hanoi'
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Bụi mịn PM2.5 Hà Nội (2019–2024)
                      </button>
                      <button
                        type="button"
                        onClick={() => setTimelineTab('global')}
                        className={`px-3 py-1 rounded-md font-semibold transition-colors ${
                          timelineTab === 'global'
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        CO₂ &amp; Nhiệt độ toàn cầu (1980–2025)
                      </button>
                    </div>
                  </div>

                  {timelineTab === 'hanoi' ? (
                    <div className="space-y-4">
                      <div className="pt-6 pb-2 border-b border-slate-200">
                        <div className="flex items-end gap-3 h-40">
                          {WHY_POLLUTION_INFO.timelineHanoiPm25.map((row) => {
                            const pct = Math.round((row.pm25 / 55) * 100);
                            return (
                              <div
                                key={row.year}
                                className="flex-1 flex flex-col items-center justify-end h-full gap-1.5"
                                title={`${row.year}: ${row.pm25} µg/m³ (~${row.cigarettesPerDay} điếu/ngày)`}
                              >
                                <span className="font-mono text-[11px] font-bold text-amber-900 tabular-nums">
                                  {row.pm25.toFixed(1)}
                                </span>
                                <div
                                  className="w-full max-w-[48px] bg-amber-700/85 rounded-t-md transition-all"
                                  style={{ height: `${Math.max(12, pct)}%` }}
                                />
                                <span className="font-mono text-xs font-semibold text-slate-700">
                                  {row.year}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                        <div className="text-[11px] text-slate-600 mt-2">
                          Đơn vị: µg/m³ trung bình năm (Khuyến nghị an toàn của WHO là ≤ 5 µg/m³). Vào các ngày nghịch nhiệt mùa đông, PM2.5 thực tế thường vọt lên 150–300+ µg/m³.
                        </div>
                      </div>

                      <div className="overflow-x-auto border border-slate-200 rounded-lg">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                            <tr>
                              <th className="py-2 px-3 font-semibold">Năm</th>
                              <th className="py-2 px-3 font-semibold text-right">PM2.5 (µg/m³)</th>
                              <th className="py-2 px-3 font-semibold text-right">
                                Quy đổi thuốc lá/ngày
                              </th>
                              <th className="py-2 px-3 font-semibold text-right">
                                So với chuẩn WHO
                              </th>
                              <th className="py-2 px-3 font-semibold">Ghi chú bối cảnh</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {WHY_POLLUTION_INFO.timelineHanoiPm25.map((row) => (
                              <tr key={row.year}>
                                <td className="py-2 px-3 font-mono font-semibold text-slate-900">
                                  {row.year}
                                </td>
                                <td className="py-2 px-3 text-right font-mono tabular-nums text-amber-900 font-semibold">
                                  {row.pm25.toFixed(1)}
                                </td>
                                <td className="py-2 px-3 text-right font-mono tabular-nums text-slate-700">
                                  ~{row.cigarettesPerDay.toFixed(1)} điếu
                                </td>
                                <td className="py-2 px-3 text-right font-mono tabular-nums text-rose-800 font-semibold">
                                  {row.whoRatio}
                                </td>
                                <td className="py-2 px-3 text-slate-600">{row.note}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="pt-6 pb-2 border-b border-slate-200">
                        <div className="flex items-end gap-3 h-40">
                          {WHY_POLLUTION_INFO.timelineCo2.map((row) => {
                            const pct = Math.round(((row.co2Ppm - 300) / 140) * 100);
                            return (
                              <div
                                key={row.year}
                                className="flex-1 flex flex-col items-center justify-end h-full gap-1.5"
                                title={`${row.year}: ${row.co2Ppm} ppm (${row.tempAnomaly})`}
                              >
                                <span className="font-mono text-[11px] font-bold text-slate-900 tabular-nums">
                                  {row.co2Ppm}
                                </span>
                                <div
                                  className="w-full max-w-[48px] bg-emerald-800 rounded-t-md transition-all"
                                  style={{ height: `${Math.max(15, pct)}%` }}
                                />
                                <span className="font-mono text-xs font-semibold text-slate-700">
                                  {row.year}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                        <div className="text-[11px] text-slate-600 mt-2">
                          Mức CO₂ tiền công nghiệp (~1850) là 280 ppm. Chỉ trong 45 năm (1980–2025), nồng độ CO₂ tăng thêm +85 ppm, kéo nhiệt độ trung bình Trái Đất sát ngưỡng +1,5°C.
                        </div>
                      </div>

                      <div className="overflow-x-auto border border-slate-200 rounded-lg">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                            <tr>
                              <th className="py-2 px-3 font-semibold">Mốc năm</th>
                              <th className="py-2 px-3 font-semibold text-right">CO₂ (ppm)</th>
                              <th className="py-2 px-3 font-semibold text-right">Tăng nhiệt độ</th>
                              <th className="py-2 px-3 font-semibold">Diễn biến khí hậu</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {WHY_POLLUTION_INFO.timelineCo2.map((row) => (
                              <tr key={row.year}>
                                <td className="py-2 px-3 font-mono font-semibold text-slate-900">
                                  {row.year}
                                </td>
                                <td className="py-2 px-3 text-right font-mono tabular-nums font-semibold text-emerald-900">
                                  {row.co2Ppm} ppm
                                </td>
                                <td className="py-2 px-3 text-right font-mono tabular-nums font-semibold text-amber-900">
                                  {row.tempAnomaly}
                                </td>
                                <td className="py-2 px-3 text-slate-600">{row.note}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  <h4 className="font-display text-base font-bold text-slate-900">
                    3. Hệ lụy nghiêm trọng của từng nhóm khí thải
                  </h4>
                  <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl">
                    {WHY_POLLUTION_INFO.consequences.map((item, idx) => (
                      <div key={idx} className="p-4 space-y-1">
                        <div className="font-mono text-xs font-semibold text-slate-900">
                          {item.gas}
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">{item.impact}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {modal === 'sources' && (
              <div className="space-y-5 text-sm text-slate-700 leading-relaxed">
                <p>{SCIENTIFIC_SOURCES.intro}</p>
                <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl">
                  {SCIENTIFIC_SOURCES.sources.map((src, idx) => (
                    <div
                      key={idx}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="font-semibold text-slate-900">{src.name}</div>
                        <div className="text-xs text-slate-600">{src.scope}</div>
                      </div>
                      <a
                        href={src.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100 transition-colors whitespace-nowrap shrink-0 self-start sm:self-center"
                      >
                        <span>Mở nguồn</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => {
                  setModal(null);
                  onStartAccess();
                }}
                className="px-5 py-2.5 text-xs font-semibold text-white bg-emerald-800 rounded-lg hover:bg-emerald-900 transition-colors"
              >
                Bắt đầu tính phát thải ngay
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
