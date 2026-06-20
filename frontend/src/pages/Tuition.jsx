import { useState } from 'react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import HeulwenChatbot from '../components/chat/HeulwenChatbot';
import ChatFAB from '../components/chat/ChatFAB';
import { Wallet, Award, Home, CheckCircle, Sparkles, Info } from 'lucide-react';

const TUITION_DATA = [
  { group: 'Kỹ thuật - Công nghệ', range: '18 – 25 triệu/năm', examples: 'CNTT, Kỹ thuật Điện tử, Xây dựng' },
  { group: 'Sư phạm', range: '14 – 17 triệu/năm', examples: 'SP Toán, SP Văn, SP Tiếng Anh' },
  { group: 'Kinh tế', range: '16 – 22 triệu/năm', examples: 'Quản trị kinh doanh, Kế toán, Tài chính' },
  { group: 'Y tế - Sức khỏe', range: '22 – 28 triệu/năm', examples: 'Y đa khoa, Dược học, Điều dưỡng' },
  { group: 'Ngoại ngữ', range: '15 – 18 triệu/năm', examples: 'Ngôn ngữ Anh, Ngôn ngữ Trung, Ngôn ngữ Nhật' },
  { group: 'Khoa học xã hội', range: '13 – 16 triệu/năm', examples: 'Luật, Công tác xã hội, Báo chí' },
];

const SCHOLARSHIPS = [
  {
    title: 'Học bổng khuyến khích học tập',
    type: 'Định kỳ',
    desc: 'Dành cho sinh viên có kết quả học tập xuất sắc mỗi học kỳ',
    value: '1 – 2.5 lần học phí/học kỳ',
    condition: 'GPA ≥ 3.2/4.0 (Xuất sắc), ≥ 2.8 (Giỏi), ≥ 2.5 (Khá)',
    color: 'border-l-[#C8A951]',
  },
  {
    title: 'Học bổng tân sinh viên',
    type: 'Nhập học',
    desc: 'Dành cho thí sinh đạt kết quả xuất sắc trong kỳ thi tuyển sinh',
    value: '50% – 100% học phí năm học đầu',
    condition: 'Điểm xét tuyển ≥ 27 (100%) hoặc ≥ 25 (50%)',
    color: 'border-l-[#1A3A6B]',
  },
  {
    title: 'Học bổng doanh nghiệp',
    type: 'Đối tác',
    desc: 'Từ các công ty, tập đoàn hợp tác với Đại học Vinh',
    value: '5 – 20 triệu đồng/suất',
    condition: 'Theo tiêu chí riêng của từng doanh nghiệp',
    color: 'border-l-emerald-500',
  },
  {
    title: 'Học bổng chính sách',
    type: 'Nhà nước',
    desc: 'Hỗ trợ sinh viên có hoàn cảnh khó khăn, dân tộc thiểu số',
    value: 'Theo quy định Nhà nước',
    condition: 'Đủ điều kiện theo quy định hiện hành',
    color: 'border-l-blue-500',
  },
];

const KTX_INFO = [
  { label: 'Phòng 4 người', price: '600.000 đ/tháng', desc: 'Điều hòa, tủ lạnh, bàn học cá nhân' },
  { label: 'Phòng 6 người', price: '450.000 đ/tháng', desc: 'Quạt trần, tủ đồ chung, bàn học' },
  { label: 'Phòng VIP (2 người)', price: '1.200.000 đ/tháng', desc: 'Điều hòa, WC riêng, wifi tốc độ cao' },
];

export default function Tuition() {
  const [chatOpen, setChatOpen] = useState(false);
  const [tab, setTab] = useState('tuition');

  const tabs = [
    { id: 'tuition', label: 'Học phí', icon: Wallet },
    { id: 'scholarship', label: 'Học bổng', icon: Award },
    { id: 'ktx', label: 'Ký túc xá', icon: Home },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar onOpenChat={() => setChatOpen(true)} />

      {/* Hero */}
      <div className="bg-gradient-to-r from-[#0A1931] to-[#1A3A6B] pt-28 pb-16 px-6 lg:px-10">
        <div className="max-w-7xl mx-auto">
          <p className="font-inter text-sm font-medium tracking-widest uppercase text-[#C8A951] mb-3">Chi phí & hỗ trợ</p>
          <h1 className="font-playfair text-4xl md:text-5xl font-bold text-white mb-4">Học phí, Học bổng & KTX</h1>
          <p className="font-inter text-white/65 text-lg max-w-xl">Thông tin chi tiết về chi phí học tập và các chính sách hỗ trợ sinh viên</p>
        </div>
      </div>

      <main className="flex-1 bg-[#FCFCFD]">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-10">
          {/* Tabs */}
          <div className="flex gap-2 mb-10 p-1.5 bg-white rounded-2xl border border-gray-100 shadow-sm w-fit">
            {tabs.map(t => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-inter text-sm font-medium transition-all duration-200 ${
                  tab === t.id
                    ? 'bg-[#1A3A6B] text-white shadow-md'
                    : 'text-gray-500 hover:text-[#1A3A6B]'
                }`}
              >
                <t.icon className="w-4 h-4" />
                {t.label}
              </button>
            ))}
          </div>

          {/* Tuition */}
          {tab === 'tuition' && (
            <div id="tuition">
              <h2 className="font-playfair text-3xl font-bold text-[#0A1931] mb-2">Mức học phí theo nhóm ngành</h2>
              <div className="w-12 h-px bg-[#C8A951] mb-3" />
              <p className="font-inter text-gray-500 text-sm mb-8 flex items-center gap-2">
                <Info className="w-4 h-4 text-[#C8A951]" />
                Học phí áp dụng cho năm học 2026–2027, có thể thay đổi theo quy định Nhà nước
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {TUITION_DATA.map((t, i) => (
                  <div key={i} className="stagger-item p-5 bg-white rounded-2xl border border-gray-100 hover:border-[#C8A951]/30 hover:shadow-md transition-all duration-300">
                    <div className="flex items-start justify-between mb-3">
                      <div className="font-playfair text-base font-semibold text-[#0A1931]">{t.group}</div>
                      <div className="font-inter text-base font-bold text-[#C8A951] text-right shrink-0 ml-4">{t.range}</div>
                    </div>
                    <p className="font-inter text-sm text-gray-500">{t.examples}</p>
                  </div>
                ))}
              </div>
              <div className="mt-6 p-4 bg-[#1A3A6B]/5 rounded-xl border border-[#1A3A6B]/10">
                <p className="font-inter text-sm text-[#1A3A6B]">
                  <strong>Lưu ý:</strong> Sinh viên Sư phạm được miễn học phí theo Nghị định 116/2020/NĐ-CP. Mức học phí trên là dự kiến, có thể điều chỉnh.
                </p>
              </div>
            </div>
          )}

          {/* Scholarships */}
          {tab === 'scholarship' && (
            <div>
              <h2 className="font-playfair text-3xl font-bold text-[#0A1931] mb-2">Chính sách học bổng</h2>
              <div className="w-12 h-px bg-[#C8A951] mb-8" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {SCHOLARSHIPS.map((s, i) => (
                  <div key={i} className={`stagger-item bg-white p-5 rounded-2xl border border-gray-100 border-l-4 ${s.color} hover:shadow-md transition-all duration-300`}>
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <span className="font-inter text-xs font-semibold text-[#C8A951] uppercase tracking-wider">{s.type}</span>
                        <h3 className="font-playfair text-lg font-semibold text-[#0A1931] mt-0.5">{s.title}</h3>
                      </div>
                    </div>
                    <p className="font-inter text-sm text-gray-500 mb-3">{s.desc}</p>
                    <div className="p-3 bg-[#FCFCFD] rounded-xl">
                      <div className="flex items-center gap-2 mb-1">
                        <CheckCircle className="w-4 h-4 text-[#C8A951]" />
                        <span className="font-inter text-sm font-semibold text-[#0A1931]">{s.value}</span>
                      </div>
                      <p className="font-inter text-xs text-gray-500 ml-6">{s.condition}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* KTX */}
          {tab === 'ktx' && (
            <div id="ktx">
              <h2 className="font-playfair text-3xl font-bold text-[#0A1931] mb-2">Ký túc xá sinh viên</h2>
              <div className="w-12 h-px bg-[#C8A951] mb-8" />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
                {KTX_INFO.map((k, i) => (
                  <div key={i} className="stagger-item bg-white p-6 rounded-2xl border border-gray-100 hover:border-[#C8A951]/30 hover:shadow-md transition-all duration-300 text-center">
                    <Home className="w-10 h-10 text-[#C8A951] mx-auto mb-3" />
                    <div className="font-playfair text-lg font-semibold text-[#0A1931] mb-1">{k.label}</div>
                    <div className="font-inter text-2xl font-bold text-[#1A3A6B] mb-2">{k.price}</div>
                    <p className="font-inter text-sm text-gray-500">{k.desc}</p>
                  </div>
                ))}
              </div>
              <div className="bg-white rounded-2xl border border-gray-100 p-6">
                <h3 className="font-playfair text-xl font-semibold text-[#0A1931] mb-4">Điều kiện & quy trình đăng ký</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {[
                    'Là sinh viên chính quy Đại học Vinh',
                    'Không có nhà riêng tại TP. Vinh',
                    'Đăng ký online qua Cổng SV',
                    'Ký hợp đồng lưu trú theo học kỳ',
                    'Đặt cọc 1 tháng tiền phòng',
                    'Có thể gia hạn mỗi học kỳ',
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-[#C8A951] shrink-0" />
                      <span className="font-inter text-sm text-[#0A1931]">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* AI Help */}
          <div className="mt-12 bg-gradient-to-r from-[#0A1931] to-[#1A3A6B] rounded-3xl p-8 text-white flex flex-col md:flex-row items-center gap-6 justify-between">
            <div>
              <h3 className="font-playfair text-2xl font-bold mb-2">Cần tư vấn thêm?</h3>
              <p className="font-inter text-white/70">Hỏi Heulwen về học phí, học bổng và ký túc xá ngay lập tức.</p>
            </div>
            <button
              onClick={() => setChatOpen(true)}
              className="shrink-0 flex items-center gap-2 px-6 py-3 bg-[#C8A951] hover:bg-[#967C34] text-white font-semibold font-inter rounded-xl transition-colors"
            >
              <Sparkles className="w-4 h-4" /> Hỏi AI Heulwen
            </button>
          </div>
        </div>
      </main>

      <Footer />
      <HeulwenChatbot isOpen={chatOpen} onClose={() => setChatOpen(false)} />
      <ChatFAB onClick={() => setChatOpen(true)} isOpen={chatOpen} />
    </div>
  );
}