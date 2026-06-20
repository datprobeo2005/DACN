import { useState } from 'react';
import { ChevronDown, MessageSquare, TrendingUp, Clock, Users } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function MajorRow({ major, onAskAI }) {
  const [expanded, setExpanded] = useState(false);

  const scoreDiff = major.score_2024 && major.score_2023
    ? (major.score_2024 - major.score_2023).toFixed(1)
    : null;

  return (
    <div className={`border border-gray-100 rounded-xl overflow-hidden transition-all duration-300 bg-white hover:border-[#C8A951]/40 hover:shadow-md ${expanded ? 'border-[#C8A951]/50 shadow-md' : ''}`}>
      <button
        className="w-full flex items-center gap-4 px-6 py-4 text-left"
        onClick={() => setExpanded(!expanded)}
      >
        {/* Category color dot */}
        <div className="w-3 h-3 rounded-full bg-[#1A3A6B] shrink-0" />

        {/* Name */}
        <div className="flex-1 min-w-0">
          <div className="font-playfair text-base font-semibold text-[#0A1931] truncate">{major.name}</div>
          <div className="font-inter text-xs text-gray-500 mt-0.5">{major.faculty}</div>
        </div>

        {/* Code */}
        <div className="hidden md:block font-inter text-sm text-gray-400 w-24 shrink-0">
          {major.code || '—'}
        </div>

        {/* Admission Groups */}
        <div className="hidden lg:block font-inter text-sm text-[#1A3A6B] w-32 shrink-0">
          {major.admission_groups || '—'}
        </div>

        {/* Score 2024 */}
        <div className="w-24 shrink-0 text-right">
          {major.score_2024 ? (
            <div>
              <span className="font-inter text-lg font-bold text-[#1A3A6B]">{major.score_2024}</span>
              {scoreDiff && (
                <span className={`ml-1 text-xs font-inter ${parseFloat(scoreDiff) >= 0 ? 'text-red-500' : 'text-emerald-600'}`}>
                  {parseFloat(scoreDiff) >= 0 ? '↑' : '↓'}{Math.abs(scoreDiff)}
                </span>
              )}
            </div>
          ) : (
            <span className="font-inter text-sm text-gray-400">—</span>
          )}
        </div>

        {/* Expand Icon */}
        <ChevronDown className={`w-4 h-4 text-gray-400 shrink-0 transition-transform duration-300 ${expanded ? 'rotate-180 text-[#C8A951]' : ''}`} />
      </button>

      {/* Expanded Content */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="px-6 pb-5 border-t border-gray-50">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 mb-4">
                <div className="flex items-center gap-3 p-3 bg-[#FCFCFD] rounded-xl">
                  <TrendingUp className="w-5 h-5 text-[#C8A951]" />
                  <div>
                    <div className="font-inter text-xs text-gray-500">Điểm chuẩn 2023/2024</div>
                    <div className="font-inter text-sm font-semibold text-[#0A1931]">
                      {major.score_2023 || '—'} / {major.score_2024 || '—'}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-[#FCFCFD] rounded-xl">
                  <Users className="w-5 h-5 text-[#C8A951]" />
                  <div>
                    <div className="font-inter text-xs text-gray-500">Chỉ tiêu</div>
                    <div className="font-inter text-sm font-semibold text-[#0A1931]">
                      {major.quota ? `${major.quota} SV` : '—'}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-[#FCFCFD] rounded-xl">
                  <Clock className="w-5 h-5 text-[#C8A951]" />
                  <div>
                    <div className="font-inter text-xs text-gray-500">Thời gian đào tạo</div>
                    <div className="font-inter text-sm font-semibold text-[#0A1931]">
                      {major.duration_years ? `${major.duration_years} năm` : '—'}
                    </div>
                  </div>
                </div>
              </div>

              {major.description && (
                <p className="font-inter text-sm text-gray-600 leading-relaxed mb-3">{major.description}</p>
              )}
              {major.career_prospects && (
                <p className="font-inter text-sm text-gray-500"><span className="font-medium text-[#1A3A6B]">Cơ hội nghề nghiệp:</span> {major.career_prospects}</p>
              )}

              <div className="mt-4 flex items-center gap-3">
                <button
                  onClick={() => onAskAI(major.name)}
                  className="flex items-center gap-2 px-4 py-2 bg-[#1A3A6B] hover:bg-[#C8A951] text-white text-sm font-inter font-medium rounded-full transition-all duration-200"
                >
                  <MessageSquare className="w-4 h-4" />
                  Hỏi AI về ngành này
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}