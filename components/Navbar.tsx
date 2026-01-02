
import React, { useState } from 'react';
import { User, Notification as AppNotification, ModuleType } from '../types';
import { APP_NAME } from '../constants';

interface NavbarProps {
  user: User;
  activeModule: ModuleType;
  isSyncing?: boolean;
  onLogout: () => void;
  onGoHome: () => void;
  notifications: AppNotification[];
  onClearNotification: (id: string) => void;
}

const Navbar: React.FC<NavbarProps> = ({ user, activeModule, isSyncing, onLogout, onGoHome, notifications, onClearNotification }) => {
  const [showNotifs, setShowNotifs] = useState(false);
  const unreadCount = notifications.filter(n => !n.isRead).length;

  const moduleTitles: { [key in ModuleType]: string } = {
    MENU: APP_NAME,
    LEAVE: '1. 연차 신청',
    INSURANCE: '2. 사보험 신청 서류',
    REPAIR: '3. 수리 신청',
    MANUAL: '4. Manual',
    DOCUMENT: '5. Document',
    DESK: '6. Desk',
    LINKS: '7. 관리 페이지',
    BULLETIN: '원내 게시판'
  };

  return (
    <nav className="bg-white border-b sticky top-0 z-50 shadow-sm">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <button onClick={onGoHome} className="flex items-center space-x-2 group">
          <div className="w-10 h-10 bg-sky-500 rounded-lg flex items-center justify-center text-white font-bold text-xl group-hover:bg-sky-600 transition-colors">
            {activeModule === 'MENU' ? 'S' : <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" /></svg>}
          </div>
          <span className="text-xl font-black text-gray-800 tracking-tight transition-all">
            {moduleTitles[activeModule]}
          </span>
        </button>

        <div className="flex items-center space-x-2 sm:space-x-4">
          {/* Gemini Sync Status */}
          <div className="flex items-center space-x-2 bg-gray-50 px-3 py-1.5 rounded-full border border-gray-100">
            <div className={`w-2 h-2 rounded-full ${isSyncing ? 'bg-sky-400 animate-pulse' : 'bg-emerald-400'}`}></div>
            <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest flex items-center">
              <svg className="w-3 h-3 mr-1 text-sky-500" fill="currentColor" viewBox="0 0 20 20"><path d="M13 7H7v6h6V7z"/><path fillRule="evenodd" d="M5 2a3 3 0 00-3 3v10a3 3 0 003 3h10a3 3 0 003-3V5a3 3 0 00-3-3H5zm0 2h10a1 1 0 011 1v10a1 1 0 01-1 1H5a1 1 0 01-1-1V5a1 1 0 011-1z" clipRule="evenodd"/></svg>
              Gemini AI {isSyncing ? 'Syncing...' : 'Connected'}
            </span>
          </div>

          <div className="relative">
            <button onClick={() => setShowNotifs(!showNotifs)} className="p-2 text-gray-500 hover:text-sky-500 hover:bg-sky-50 rounded-full transition-colors relative">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
              {unreadCount > 0 && <span className="absolute top-1 right-1 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full ring-2 ring-white">{unreadCount}</span>}
            </button>
            {showNotifs && (
              <div className="absolute right-0 mt-2 w-72 sm:w-80 bg-white border rounded-xl shadow-xl overflow-hidden z-50">
                <div className="p-3 border-b bg-gray-50 flex justify-between items-center"><span className="font-semibold text-gray-700">알림 내역</span></div>
                <div className="max-h-96 overflow-y-auto">
                  {notifications.length === 0 ? <div className="p-8 text-center text-gray-400">알림이 없습니다.</div> : 
                    notifications.map(n => (
                      <div key={n.id} className="p-4 border-b hover:bg-gray-50 flex gap-3">
                        <div className="flex-grow"><p className="text-xs font-bold text-gray-800">{n.title}</p><p className="text-[11px] text-gray-600 mt-0.5">{n.message}</p></div>
                        <button onClick={() => onClearNotification(n.id)} className="text-gray-300 hover:text-red-400"><svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg></button>
                      </div>
                    ))
                  }
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center space-x-2 border-l pl-2 sm:pl-4">
            <div className="text-right hidden sm:block"><p className="text-xs font-bold text-gray-800">{user.name}</p><p className="text-[10px] text-gray-500 uppercase">{user.role}</p></div>
            <button onClick={onLogout} className="text-xs text-red-500 hover:bg-red-50 px-2.5 py-1.5 rounded-lg transition-colors font-bold">로그아웃</button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
