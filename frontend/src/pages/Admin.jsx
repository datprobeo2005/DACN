import { useState } from 'react';
import { FileText, BookOpen, HelpCircle, Info, BarChart3, Users, GraduationCap, MessageSquare, FileUp } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { useMajors, useMajorMutations } from '@/hooks/useMajors';
import { useFAQs, useFAQMutations } from '@/hooks/useFAQs';
import { useUsers, useUserMutations } from '@/hooks/useUsers';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { StatCard } from '@/components/admin/StatCard';
import { MajorList } from '@/components/admin/MajorList';
import { FAQList } from '@/components/admin/FAQList';
import { UserList } from '@/components/admin/UserList';
import DocumentsTab from '@/components/admin/DocumentsTab';

const TABS = [
  { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
  { id: 'majors', label: 'Ngành học', icon: BookOpen },
  { id: 'faqs', label: 'Câu hỏi thường gặp', icon: HelpCircle },
  { id: 'admissions', label: 'Thông tin tuyển sinh', icon: Info },
  { id: 'documents', label: 'Tài liệu AI', icon: FileUp },
  { id: 'users', label: 'Người dùng', icon: Users, adminOnly: true },
];

export default function Admin() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const { user, role, logout } = useAuth();

  const { data: majors = [] } = useMajors();
  const { data: faqs = [] } = useFAQs();
  const { data: users = [] } = useUsers(role === 'admin');

  const majorMutations = useMajorMutations();
  const faqMutations = useFAQMutations();
  const { updateRole } = useUserMutations();

  const visibleTabs = TABS.filter(t => !t.adminOnly || role === 'admin');

  return (
    <div className="min-h-screen admin-bg">
      <AdminHeader user={user} role={role} onLogout={logout} />

      <div className="flex">
        <AdminSidebar tabs={visibleTabs} activeTab={activeTab} onSelect={setActiveTab} />

        <div className="flex-1 p-6 lg:p-8 overflow-auto">
          {activeTab === 'dashboard' && (
            <div>
              <h1 className="font-playfair text-2xl font-bold text-white mb-6">Dashboard</h1>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <StatCard label="Ngành học" value={majors.length} icon={BookOpen} color="bg-[#1A3A6B]" />
                <StatCard label="Câu hỏi FAQ" value={faqs.length} icon={HelpCircle} color="bg-[#C8A951]" />
                <StatCard label="Người dùng" value={users.length || '—'} icon={Users} color="bg-emerald-700" />
                <StatCard label="Năm tuyển sinh" value="2026" icon={GraduationCap} color="bg-purple-700" />
              </div>
              <div className="bg-white/10 rounded-2xl p-5 border border-white/10">
                <h3 className="font-playfair text-lg font-semibold text-white mb-2">Hướng dẫn nhanh</h3>
                <ul className="space-y-2">
                  {[
                    'Thêm ngành học trong tab "Ngành học"',
                    'Cập nhật câu hỏi thường gặp trong "Câu hỏi thường gặp"',
                    'AI Heulwen sẽ tự động sử dụng thông tin cập nhật',
                    'Admin có thể phân quyền người dùng trong tab "Người dùng"',
                  ].map((tip, i) => (
                    <li key={i} className="flex items-center gap-2 font-inter text-sm text-white/70">
                      <span className="w-5 h-5 rounded-full bg-[#C8A951] text-white text-xs flex items-center justify-center shrink-0">{i + 1}</span>
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'majors' && (
            <MajorList
              majors={majors}
              role={role}
              onCreate={d => majorMutations.create.mutate(d)}
              onUpdate={(id, d) => majorMutations.update.mutate({ id, data: d })}
              onDelete={id => majorMutations.remove.mutate(id)}
            />
          )}

          {activeTab === 'faqs' && (
            <FAQList
              faqs={faqs}
              role={role}
              onCreate={d => faqMutations.create.mutate(d)}
              onUpdate={(id, d) => faqMutations.update.mutate({ id, data: d })}
              onDelete={id => faqMutations.remove.mutate(id)}
            />
          )}

          {activeTab === 'admissions' && (
            <div className="text-center py-20">
              <FileText className="w-14 h-14 text-white/20 mx-auto mb-4" />
              <h2 className="font-playfair text-2xl font-bold text-white mb-2">Thông tin tuyển sinh</h2>
              <p className="font-inter text-white/50">Phần quản lý thông tin tuyển sinh chi tiết</p>
            </div>
          )}

          {activeTab === 'documents' && (
            <DocumentsTab role={role} />
          )}

          {activeTab === 'users' && role === 'admin' && (
            <UserList
              users={users}
              onRoleChange={(id, role) => updateRole.mutate({ id, role })}
            />
          )}
        </div>
      </div>
    </div>
  );
}
