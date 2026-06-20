import { useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import HeroSection from '../components/home/HeroSection';
import FeaturedSection from '../components/home/FeaturedSection';
import HeulwenChatbot from '../components/chat/HeulwenChatbot';
import ChatFAB from '../components/chat/ChatFAB';
import { GraduationCap, Award, Globe, Star } from 'lucide-react';

const highlights = [
  { icon: GraduationCap, title: 'Chất lượng đào tạo', desc: 'Được công nhận đạt chuẩn kiểm định chất lượng quốc gia và quốc tế', num: 'Top 10' },
  { icon: Award, title: 'Học bổng', desc: 'Nhiều suất học bổng từ 25% đến 100% học phí cho tân sinh viên', num: '500+' },
  { icon: Globe, title: 'Hợp tác quốc tế', desc: 'Liên kết đào tạo và trao đổi sinh viên với các trường ĐH nước ngoài', num: '30+' },
  { icon: Star, title: 'Tỷ lệ việc làm', desc: 'Sinh viên tốt nghiệp có việc làm đúng ngành trong năm đầu', num: '92%' },
];

export default function Home() {
  const [chatOpen, setChatOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar onOpenChat={() => setChatOpen(true)} />

      <main className="flex-1">
        <HeroSection onOpenChat={() => setChatOpen(true)} />
        <FeaturedSection onOpenChat={() => setChatOpen(true)} />

        {/* Why Vinh University */}
        <section className="section-padding bg-white">
          <div className="max-w-7xl mx-auto px-6 lg:px-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              <div>
                <p className="font-inter text-sm font-medium tracking-widest uppercase text-[#C8A951] mb-3">
                  Tại sao chọn Đại học Vinh?
                </p>
                <h2 className="font-playfair text-4xl md:text-5xl font-bold text-[#0A1931] mb-5 leading-tight">
                  Nơi ươm mầm<br />
                  <span className="italic text-[#1A3A6B]">tài năng Việt</span>
                </h2>
                <div className="w-16 h-px bg-[#C8A951] mb-6" />
                <p className="font-inter text-gray-600 leading-relaxed text-lg">
                  Đại học Vinh — một trong những trung tâm đào tạo lớn nhất khu vực Bắc Trung Bộ với hơn 60 năm kinh nghiệm. Môi trường học tập tiên tiến, đội ngũ giảng viên chất lượng cao và cơ hội việc làm vượt trội.
                </p>
                <Link
                  to="/majors"
                  className="inline-flex items-center gap-2 mt-6 px-6 py-3 border-2 border-[#1A3A6B] text-[#1A3A6B] font-inter font-semibold text-sm rounded-full hover:bg-[#1A3A6B] hover:text-white transition-all duration-300"
                >
                  Khám phá ngành học
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {highlights.map((h) => (
                  <div key={h.title} className="stagger-item p-5 bg-[#FCFCFD] rounded-2xl border border-gray-100 hover:border-[#C8A951]/40 shadow-sm hover:shadow-md transition-all duration-300">
                    <div className="w-10 h-10 rounded-xl bg-[#1A3A6B] flex items-center justify-center mb-3">
                      <h.icon className="w-5 h-5 text-[#C8A951]" />
                    </div>
                    <div className="font-playfair text-3xl font-bold text-[#1A3A6B] mb-1">{h.num}</div>
                    <div className="font-inter text-sm font-semibold text-[#0A1931] mb-1">{h.title}</div>
                    <p className="font-inter text-xs text-gray-500 leading-relaxed">{h.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Campus Image Banner */}
        <div className="relative h-64 md:h-96 overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=1920&q=80"
            alt="Sinh viên Đại học Vinh học tập"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A1931]/60 to-transparent flex items-end">
            <div className="px-10 pb-10">
              <p className="font-playfair text-white text-2xl md:text-3xl italic font-medium">
                "Nơi học thuật gặp gỡ tương lai"
              </p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
      <HeulwenChatbot isOpen={chatOpen} onClose={() => setChatOpen(false)} />
      <ChatFAB onClick={() => setChatOpen(true)} isOpen={chatOpen} />
    </div>
  );
}