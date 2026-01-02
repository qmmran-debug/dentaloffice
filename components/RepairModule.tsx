
import React, { useState, useEffect } from 'react';
import { User } from '../types';

interface RepairRequest {
  id: string;
  status: '접수' | '수리중' | '완료' | '보류'; // 1. 진행상태
  item: string; // 2. 수선품
  requester: string; // 3. 수리신청자
  requestDate: string; // 4. 수리 신청날짜
  expectedDate: string; // 5. 수리완료 예정날짜
  repairCost: number; // 6. 수리비용
  callOutFee: number; // 7. 출장비
  memo: string; // 8. 메모
}

const STORAGE_KEY = 'SGP_REPAIR_DATA';

interface RepairModuleProps {
  currentUser: User | null;
  users: User[];
}

const RepairModule: React.FC<RepairModuleProps> = ({ currentUser, users }) => {
  const [repairs, setRepairs] = useState<RepairRequest[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // 오늘 날짜 구하기 (YYYY-MM-DD)
  const today = new Date().toISOString().split('T')[0];

  // 폼 상태
  const [formData, setFormData] = useState({
    item: '',
    requester: '',
    requestDate: today,
    expectedDate: '',
    repairCost: 0,
    callOutFee: 0,
    memo: '',
    status: '접수' as RepairRequest['status'],
  });

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      setRepairs(JSON.parse(saved));
    } else {
      // 초기 샘플 데이터
      const initial: RepairRequest[] = [
        {
          id: 'rep-1',
          status: '수리중',
          item: '3번 체어 핸드피스',
          requester: '관리자',
          requestDate: '2025-05-10',
          expectedDate: '2025-05-15',
          repairCost: 150000,
          callOutFee: 30000,
          memo: '주수 불량으로 인한 카트리지 교체 필요'
        }
      ];
      setRepairs(initial);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(repairs));
  }, [repairs]);

  const handleOpenAddModal = () => {
    setEditingId(null);
    setFormData({
      item: '',
      requester: currentUser?.name || '',
      requestDate: today,
      expectedDate: '',
      repairCost: 0,
      callOutFee: 0,
      memo: '',
      status: '접수',
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (repair: RepairRequest) => {
    setEditingId(repair.id);
    setFormData({
      item: repair.item,
      requester: repair.requester,
      requestDate: repair.requestDate,
      expectedDate: repair.expectedDate,
      repairCost: repair.repairCost,
      callOutFee: repair.callOutFee,
      memo: repair.memo,
      status: repair.status,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      setRepairs(repairs.map(r => r.id === editingId ? {
        ...r,
        ...formData
      } : r));
    } else {
      const newRepair: RepairRequest = {
        id: 'rep-' + Date.now(),
        ...formData,
      };
      setRepairs([newRepair, ...repairs]);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('정말 삭제하시겠습니까?')) {
      setRepairs(repairs.filter(r => r.id !== id));
    }
  };

  const getStatusColor = (status: RepairRequest['status']) => {
    switch (status) {
      case '접수': return 'bg-amber-100 text-amber-700';
      case '수리중': return 'bg-blue-100 text-blue-700';
      case '완료': return 'bg-emerald-100 text-emerald-700';
      case '보류': return 'bg-gray-100 text-gray-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">장비 수리 신청 및 현황</h2>
          <p className="text-gray-500 text-sm mt-1">원내 모든 장비 및 시설 수리 내역을 관리합니다.</p>
        </div>
        <button 
          onClick={handleOpenAddModal}
          className="bg-sky-500 text-white px-6 py-3 rounded-2xl font-bold text-sm shadow-lg shadow-sky-100 hover:bg-sky-600 transition-all flex items-center space-x-2"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" /></svg>
          <span>수리 신청하기</span>
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 text-[11px] font-bold text-gray-400 uppercase tracking-wider border-b">
                <th className="px-6 py-4">진행상태</th>
                <th className="px-6 py-4">수선품</th>
                <th className="px-6 py-4">신청자</th>
                <th className="px-6 py-4">신청날짜</th>
                <th className="px-6 py-4">완료예정일</th>
                <th className="px-6 py-4 text-right">수리비용</th>
                <th className="px-6 py-4 text-right">출장비</th>
                <th className="px-6 py-4">메모</th>
                <th className="px-6 py-4"></th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {repairs.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-6 py-20 text-center text-gray-400 font-medium">등록된 수리 내역이 없습니다.</td>
                </tr>
              ) : (
                repairs.map((repair) => (
                  <tr 
                    key={repair.id} 
                    className="hover:bg-gray-50 transition-colors group cursor-pointer"
                    onClick={() => handleOpenEditModal(repair)}
                  >
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${getStatusColor(repair.status)}`}>
                        {repair.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-bold text-gray-800 text-sm">{repair.item}</td>
                    <td className="px-6 py-4 text-xs font-semibold text-gray-600">{repair.requester}</td>
                    <td className="px-6 py-4 text-xs text-gray-400">{repair.requestDate}</td>
                    <td className="px-6 py-4 text-xs font-bold text-sky-600">{repair.expectedDate || '-'}</td>
                    <td className="px-6 py-4 text-sm font-bold text-gray-700 text-right">
                      {repair.repairCost > 0 ? repair.repairCost.toLocaleString() + '원' : '-'}
                    </td>
                    <td className="px-6 py-4 text-sm font-bold text-gray-700 text-right">
                      {repair.callOutFee > 0 ? repair.callOutFee.toLocaleString() + '원' : '-'}
                    </td>
                    <td className="px-6 py-4 text-xs text-gray-400 max-w-[200px] truncate">{repair.memo}</td>
                    <td className="px-6 py-4 text-right">
                      {currentUser?.role === 'ADMIN' && (
                        <button 
                          onClick={(e) => { e.stopPropagation(); handleDelete(repair.id); }}
                          className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-500 transition-all p-1"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 모달 창 */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}></div>
          <div className="relative bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b bg-gray-50 flex justify-between items-center">
              <h3 className="text-xl font-bold text-gray-800">
                {editingId ? '수리 정보 수정' : '새 수리 신청'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* 2. 수선품 */}
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-2 ml-1">수선품 명칭</label>
                  <input 
                    type="text" 
                    className="w-full bg-white border-gray-200 border rounded-2xl px-4 py-3 text-sm font-bold text-black focus:ring-2 focus:ring-sky-500 outline-none transition-all" 
                    placeholder="예: 3번 유니트 체어 시트, 엑스레이 센서 등" 
                    required 
                    value={formData.item}
                    onChange={(e) => setFormData({...formData, item: e.target.value})}
                  />
                </div>

                {/* 3. 수리신청자 (Dropdown으로 변경) */}
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-2 ml-1">수리 신청자</label>
                  <select 
                    className="w-full bg-white border-gray-200 border rounded-2xl px-4 py-3 text-sm font-bold text-black focus:ring-2 focus:ring-sky-500 outline-none transition-all appearance-none cursor-pointer" 
                    required 
                    value={formData.requester}
                    onChange={(e) => setFormData({...formData, requester: e.target.value})}
                  >
                    <option value="">직원 선택</option>
                    {users.map(u => (
                      <option key={u.id} value={u.name}>{u.name} ({u.role})</option>
                    ))}
                  </select>
                </div>

                {/* 4. 수리 신청날짜 */}
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-2 ml-1">수리 신청날짜</label>
                  <input 
                    type="date" 
                    className="w-full bg-white border-gray-200 border rounded-2xl px-4 py-3 text-sm font-bold text-black focus:ring-2 focus:ring-sky-500 outline-none transition-all" 
                    required 
                    value={formData.requestDate}
                    onChange={(e) => setFormData({...formData, requestDate: e.target.value})}
                  />
                </div>

                {/* 5. 수리완료 예정날짜 */}
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-2 ml-1">수리완료 예정날짜</label>
                  <input 
                    type="date" 
                    className="w-full bg-white border-gray-200 border rounded-2xl px-4 py-3 text-sm font-bold text-black focus:ring-2 focus:ring-sky-500 outline-none transition-all" 
                    value={formData.expectedDate}
                    onChange={(e) => setFormData({...formData, expectedDate: e.target.value})}
                  />
                </div>

                {/* 1. 진행상태 */}
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-2 ml-1">진행 상태</label>
                  <select 
                    value={formData.status}
                    onChange={(e) => setFormData({...formData, status: e.target.value as any})}
                    className="w-full bg-white border-gray-200 border rounded-2xl px-4 py-3 text-sm font-black text-black focus:ring-2 focus:ring-sky-500 outline-none transition-all appearance-none cursor-pointer"
                  >
                    <option value="접수">접수</option>
                    <option value="수리중">수리중</option>
                    <option value="완료">완료</option>
                    <option value="보류">보류</option>
                  </select>
                </div>

                {/* 6. 수리비용 */}
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-2 ml-1">수리비용 (원)</label>
                  <input 
                    type="number" 
                    className="w-full bg-white border-gray-200 border rounded-2xl px-4 py-3 text-sm font-bold text-black focus:ring-2 focus:ring-sky-500 outline-none transition-all" 
                    placeholder="0"
                    value={formData.repairCost}
                    onChange={(e) => setFormData({...formData, repairCost: parseInt(e.target.value) || 0})}
                  />
                </div>

                {/* 7. 출장비 */}
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-2 ml-1">출장비 (원)</label>
                  <input 
                    type="number" 
                    className="w-full bg-white border-gray-200 border rounded-2xl px-4 py-3 text-sm font-bold text-black focus:ring-2 focus:ring-sky-500 outline-none transition-all" 
                    placeholder="0"
                    value={formData.callOutFee}
                    onChange={(e) => setFormData({...formData, callOutFee: parseInt(e.target.value) || 0})}
                  />
                </div>

                {/* 8. 메모 */}
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-2 ml-1">상세 메모</label>
                  <textarea 
                    className="w-full bg-white border-gray-200 border rounded-2xl px-4 py-3 text-sm font-medium text-black focus:ring-2 focus:ring-sky-500 outline-none h-28 resize-none transition-all" 
                    placeholder="수리 업체 정보나 고장 증상에 대한 상세한 내용을 입력하세요." 
                    required
                    value={formData.memo}
                    onChange={(e) => setFormData({...formData, memo: e.target.value})}
                  />
                </div>
              </div>

              <div className="pt-4 flex space-x-3">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 bg-gray-100 text-gray-500 font-bold py-4 rounded-2xl hover:bg-gray-200 transition-all"
                >
                  취소
                </button>
                <button 
                  type="submit" 
                  className="flex-[2] bg-sky-500 text-white font-bold py-4 rounded-2xl hover:bg-sky-600 transition-all shadow-lg shadow-sky-100"
                >
                  {editingId ? '수정 내용 저장' : '수리 신청 완료'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default RepairModule;
