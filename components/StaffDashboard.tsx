
import React, { useState } from 'react';
import { User, LeaveRequest } from '../types';

interface StaffDashboardProps {
  user: User;
  requests: LeaveRequest[];
  onApply: (request: { startDate: string, endDate: string, days: number, reason: string }) => void;
}

const StaffDashboard: React.FC<StaffDashboardProps> = ({ user, requests, onApply }) => {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');

  const remainingLeave = user.totalLeave - user.usedLeave;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!startDate || !endDate || !reason) return;
    
    // Calculate days (simple difference)
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

    if (diffDays > remainingLeave) {
      alert('잔여 연차가 부족합니다.');
      return;
    }

    onApply({ startDate, endDate, days: diffDays, reason });
    setStartDate('');
    setEndDate('');
    setReason('');
    alert('연차 신청이 완료되었습니다.');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-8">
        {/* Status Section */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-6 rounded-2xl shadow-sm border">
            <p className="text-sm text-gray-500 font-medium">총 연차</p>
            <p className="text-3xl font-bold text-gray-800 mt-1">{user.totalLeave}일</p>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border">
            <p className="text-sm text-gray-500 font-medium">사용 연차</p>
            <p className="text-3xl font-bold text-red-500 mt-1">{user.usedLeave}일</p>
          </div>
          <div className="bg-sky-500 p-6 rounded-2xl shadow-lg shadow-sky-100 text-white">
            <p className="text-sm opacity-90 font-medium">잔여 연차</p>
            <p className="text-3xl font-bold mt-1">{remainingLeave}일</p>
          </div>
        </div>

        {/* History Table */}
        <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
          <div className="p-6 border-b bg-gray-50">
            <h2 className="text-lg font-bold text-gray-800">나의 연차 신청 내역</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-[10px] uppercase tracking-wider border-b">
                  <th className="px-6 py-4 font-semibold">기간</th>
                  <th className="px-6 py-4 font-semibold">사유</th>
                  <th className="px-6 py-4 font-semibold text-center">일수</th>
                  <th className="px-6 py-4 font-semibold text-right">상태</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {requests.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-gray-400">신청 내역이 없습니다.</td>
                  </tr>
                ) : (
                  requests.sort((a,b) => b.createdAt.localeCompare(a.createdAt)).map(req => (
                    <tr key={req.id}>
                      <td className="px-6 py-4 text-sm font-medium text-gray-700">
                        {req.startDate} ~ {req.endDate}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">{req.reason}</td>
                      <td className="px-6 py-4 text-sm text-gray-700 font-bold text-center">{req.days}일</td>
                      <td className="px-6 py-4 text-right">
                        <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          req.status === 'APPROVED' ? 'bg-green-100 text-green-700' : 
                          req.status === 'REJECTED' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                        }`}>
                          {req.status === 'PENDING' ? '대기중' : req.status === 'APPROVED' ? '승인' : '반려'}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border p-6 h-fit sticky top-24">
        <h2 className="text-xl font-bold text-gray-800 mb-6">연차 신청하기</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">시작일</label>
            <input 
              type="date" 
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full border-gray-200 border rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sky-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">종료일</label>
            <input 
              type="date" 
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full border-gray-200 border rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sky-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">사유</label>
            <textarea 
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full border-gray-200 border rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sky-500 h-24 resize-none"
              placeholder="연차 신청 사유를 입력해주세요"
              required
            />
          </div>
          <button 
            type="submit"
            className="w-full bg-sky-500 text-white font-bold py-3 rounded-xl hover:bg-sky-600 transition-all shadow-lg shadow-sky-100 mt-2"
          >
            신청서 제출
          </button>
          <p className="text-[11px] text-gray-400 text-center">
            * 신청 완료 시 관리자에게 즉시 알림이 전송됩니다.
          </p>
        </form>
      </div>
    </div>
  );
};

export default StaffDashboard;
