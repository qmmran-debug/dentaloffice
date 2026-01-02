
import React, { useState, useEffect } from 'react';
import { User, LeaveRequest, LeaveStatus, ModuleType, BackupEntry } from '../types';
import { STORAGE_KEY } from '../constants';

interface AdminDashboardProps {
  mode: 'LEAVE' | 'STAFF';
  users: User[];
  requests: LeaveRequest[];
  aiInsight?: string | null;
  onRefreshAi?: () => void;
  isAiLoading?: boolean;
  onAddStaff?: (name: string, email: string, totalLeave: number, periodStart: string, periodEnd: string, permissions: { [key in ModuleType]?: boolean }) => void;
  onUpdateStaff: (userId: string, updates: Partial<User>) => void;
  onAction: (id: string, status: LeaveStatus) => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ mode, users, requests, aiInsight, onRefreshAi, isAiLoading, onAddStaff, onUpdateStaff, onAction }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [totalLeave, setTotalLeave] = useState('15');
  const [periodStart, setPeriodStart] = useState('');
  const [periodEnd, setPeriodEnd] = useState('');
  const [permissions, setPermissions] = useState<{ [key in ModuleType]?: boolean }>({
    LEAVE: true, BULLETIN: true
  });

  const moduleLabels: { [key in ModuleType]?: string } = {
    LEAVE: '연차 신청', INSURANCE: '사보험 서류', REPAIR: '수리 신청', MANUAL: 'Manual',
    DOCUMENT: 'Document', DESK: 'Desk', LINKS: '관리 페이지', BULLETIN: '원내 게시판'
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onAddStaff) {
      onAddStaff(name, email, parseInt(totalLeave), periodStart, periodEnd, permissions);
      setName(''); setEmail(''); setTotalLeave('15'); setPeriodStart(''); setPeriodEnd('');
    }
  };

  if (mode === 'LEAVE') {
    return (
      <div className="space-y-8">
        {/* Gemini AI Insight Card */}
        <div className="bg-gradient-to-br from-gray-900 to-sky-900 rounded-3xl p-8 shadow-2xl text-white relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
            <svg className="w-32 h-32" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L4.5 20.29l.71.71L12 18l6.79 3 .71-.71L12 2z"/></svg>
          </div>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-sky-500 rounded-xl flex items-center justify-center shadow-lg">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
                </div>
                <div>
                  <h2 className="text-xl font-black">인공지능 경영 인사이트</h2>
                  <p className="text-sky-300 text-xs font-bold uppercase tracking-wider">Powered by Gemini 3 Pro</p>
                </div>
              </div>
              <button 
                onClick={onRefreshAi}
                disabled={isAiLoading}
                className={`px-4 py-2 bg-white/10 hover:bg-white/20 rounded-xl text-xs font-bold transition-all border border-white/10 ${isAiLoading ? 'animate-pulse' : ''}`}
              >
                {isAiLoading ? '분석 중...' : '데이터 분석 업데이트'}
              </button>
            </div>
            <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10 min-h-[100px]">
              {aiInsight ? (
                <div className="text-sm leading-relaxed text-gray-100 whitespace-pre-wrap font-medium">
                  {aiInsight}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-4 text-sky-200/50">
                  <p className="text-sm">데이터를 수집하고 있습니다. 버튼을 눌러 분석을 시작하세요.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl shadow-sm border overflow-hidden">
          <div className="p-6 border-b bg-gray-50 flex justify-between items-center">
            <h2 className="text-xl font-bold text-gray-800">연차 신청 내역 관리</h2>
            <div className="bg-sky-100 text-sky-700 px-3 py-1 rounded-full text-xs font-bold">
              대기 중: {requests.filter(r => r.status === 'PENDING').length}건
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                  <th className="px-6 py-4 font-semibold">직원명</th>
                  <th className="px-6 py-4 font-semibold">기간</th>
                  <th className="px-6 py-4 font-semibold text-center">일수</th>
                  <th className="px-6 py-4 font-semibold">상태</th>
                  <th className="px-6 py-4 text-right">관리</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {requests.length === 0 ? (
                  <tr><td colSpan={5} className="px-6 py-12 text-center text-gray-400">내역이 없습니다.</td></tr>
                ) : (
                  requests.map(req => (
                    <tr key={req.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 font-bold text-gray-800">{req.userName}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{req.startDate} ~ {req.endDate}</td>
                      <td className="px-6 py-4 text-sm text-center font-bold">{req.days}일</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${req.status === 'APPROVED' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                          {req.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        {req.status === 'PENDING' && (
                          <div className="flex justify-end space-x-2">
                            <button onClick={() => onAction(req.id, 'APPROVED')} className="px-3 py-1 bg-sky-500 text-white text-[11px] font-bold rounded-lg">승인</button>
                            <button onClick={() => onAction(req.id, 'REJECTED')} className="px-3 py-1 bg-red-500 text-white text-[11px] font-bold rounded-lg">반려</button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
      <div className="xl:col-span-2 bg-white rounded-3xl border shadow-sm p-6">
        <h2 className="text-xl font-bold mb-6">직원 계정 관리</h2>
        <div className="space-y-4">
          {users.map(u => (
            <div key={u.id} className="p-4 border rounded-2xl flex justify-between items-center hover:bg-gray-50">
              <div>
                <p className="font-bold text-gray-800">{u.name}</p>
                <p className="text-xs text-gray-400">{u.email}</p>
              </div>
              <div className="text-right">
                <p className="text-xs font-bold text-sky-600">잔여: {u.totalLeave - u.usedLeave}일</p>
                <p className="text-[10px] text-gray-400">총 {u.totalLeave}일 중 {u.usedLeave}일 사용</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="bg-white rounded-3xl border p-6 h-fit sticky top-24">
        <h3 className="text-lg font-bold mb-6">새 직원 초대</h3>
        <form onSubmit={handleAddSubmit} className="space-y-4">
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full border rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-sky-500 outline-none" placeholder="이름" required />
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full border rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-sky-500 outline-none" placeholder="이메일" required />
          <input type="number" value={totalLeave} onChange={(e) => setTotalLeave(e.target.value)} className="w-full border rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-sky-500 outline-none" placeholder="부여 연차" required />
          <button type="submit" className="w-full bg-sky-500 text-white font-bold py-4 rounded-xl shadow-lg">초대장 발송</button>
        </form>
      </div>
    </div>
  );
};

export default AdminDashboard;
