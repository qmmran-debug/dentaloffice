
import React, { useState, useEffect } from 'react';
import { User, ModuleType } from '../types';

interface MainMenuProps {
  currentUser: User | null;
  onSelectModule: (module: ModuleType, subTab?: string) => void;
}

interface RepairStatus {
  id: string;
  item: string;
  status: '접수' | '수리중' | '보류' | '완료';
}

const REPAIR_STORAGE_KEY = 'SGP_REPAIR_DATA';

const MainMenu: React.FC<MainMenuProps> = ({ currentUser, onSelectModule }) => {
  const [activeRepairs, setActiveRepairs] = useState<RepairStatus[]>([]);

  useEffect(() => {
    const savedRepairs = localStorage.getItem(REPAIR_STORAGE_KEY);
    if (savedRepairs) {
      const allRepairs: RepairStatus[] = JSON.parse(savedRepairs);
      // '접수', '수리중', '보류'인 항목만 필터링
      const active = allRepairs.filter(r => ['접수', '수리중', '보류'].includes(r.status));
      setActiveRepairs(active);
    }
  }, []);

  const menuItems = [
    { id: 'LEAVE', title: '1. 연차 신청', icon: '📅', color: 'bg-blue-500' },
    { id: 'INSURANCE', title: '2. 사보험 신청 서류', icon: '📄', color: 'bg-emerald-500' },
    { id: 'REPAIR', title: '3. 수리 신청', icon: '🔧', color: 'bg-amber-500' },
    { id: 'MANUAL', title: '4. Manual', icon: '📖', color: 'bg-purple-500' },
    { id: 'DOCUMENT', title: '5. Document', icon: '📁', color: 'bg-indigo-500' },
    { id: 'DESK', title: '6. Desk', icon: '🖥️', color: 'bg-slate-600' },
    { id: 'LINKS', title: '7. 관리 페이지', icon: '🔗', color: 'bg-rose-500' },
  ];

  const visibleMenuItems = menuItems.filter(item => {
    if (!currentUser) return false;
    if (currentUser.role === 'ADMIN') return true;
    return currentUser.permissions?.[item.id as ModuleType] === true;
  });

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case '접수': return 'text-amber-500 bg-amber-50';
      case '수리중': return 'text-blue-500 bg-blue-50';
      case '보류': return 'text-gray-400 bg-gray-50';
      default: return 'text-gray-400 bg-gray-50';
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8">
      <div className="mb-10 flex flex-col md:flex-row items-center justify-between px-4 gap-6">
        <div className="flex flex-col items-center md:items-start text-center md:text-left">
          <h2 className="text-3xl font-black text-gray-800 tracking-tight">병원 관리 시스템</h2>
          
          {/* 수리 현황 바 */}
          <div className="mt-3 flex flex-wrap gap-2 justify-center md:justify-start">
            {activeRepairs.length > 0 ? (
              <div className="flex items-center bg-white px-3 py-1.5 rounded-full border border-gray-100 shadow-sm animate-pulse-subtle">
                <span className="text-[10px] font-bold text-gray-400 mr-2 uppercase tracking-tight">현 시점 수리 현황:</span>
                <div className="flex gap-2 overflow-x-auto no-scrollbar max-w-[300px]">
                  {activeRepairs.map((r) => (
                    <div key={r.id} className="flex items-center whitespace-nowrap">
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md mr-1 ${getStatusBadgeColor(r.status)}`}>
                        {r.status}
                      </span>
                      <span className="text-[10px] font-bold text-gray-600">{r.item}</span>
                      <span className="mx-1 text-gray-200 last:hidden">|</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-gray-400 mt-2 font-medium text-xs">원하시는 업무 메뉴를 선택해주세요</p>
            )}
          </div>
        </div>
        
        <div className="flex items-center bg-white border border-gray-100 rounded-2xl shadow-sm p-1">
          <div className="px-4 py-2 text-[11px] font-bold text-gray-400 border-r border-gray-50 mr-1 hidden sm:block">
            원내 게시판
          </div>
          <div className="flex space-x-0.5">
            <button 
              onClick={() => onSelectModule('BULLETIN', 'NOTICE')}
              className="px-3 py-2 text-[11px] font-bold text-red-500 hover:bg-red-50 rounded-xl transition-all"
            >
              공지사항
            </button>
            <button 
              onClick={() => onSelectModule('BULLETIN', 'CALENDAR')}
              className="px-3 py-2 text-[11px] font-bold text-amber-500 hover:bg-amber-50 rounded-xl transition-all"
            >
              일정 달력
            </button>
            <button 
              onClick={() => onSelectModule('BULLETIN', 'GENERAL')}
              className="px-3 py-2 text-[11px] font-bold text-sky-500 hover:bg-sky-50 rounded-xl transition-all"
            >
              자유게시판
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 px-4">
        {visibleMenuItems.length > 0 ? (
          visibleMenuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onSelectModule(item.id as ModuleType)}
              className="group relative bg-white p-8 rounded-3xl shadow-sm border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 text-left overflow-hidden"
            >
              <div className={`w-14 h-14 ${item.color} rounded-2xl flex items-center justify-center text-2xl shadow-lg mb-6 group-hover:scale-110 transition-transform`}>
                {item.icon}
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">{item.title}</h3>
              <p className="text-sm text-gray-400 font-medium">클릭하여 이동하기</p>
              <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-gray-50 rounded-full group-hover:bg-gray-100 transition-colors z-0 opacity-50"></div>
            </button>
          ))
        ) : (
          <div className="col-span-full py-20 text-center bg-white rounded-3xl border border-dashed">
            <p className="text-gray-400 font-medium">부여된 접근 권한이 없습니다.<br/>관리자에게 메뉴 권한 설정을 요청하세요.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MainMenu;
