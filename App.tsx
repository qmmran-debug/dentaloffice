
import React, { useState, useEffect } from 'react';
import { User, LeaveRequest, Notification as AppNotification, LeaveStatus, ModuleType, BackupEntry } from './types';
import { APP_NAME, STORAGE_KEY } from './constants';
import Login from './components/Login';
import AdminDashboard from './components/AdminDashboard';
import StaffDashboard from './components/StaffDashboard';
import Navbar from './components/Navbar';
import Register from './components/Register';
import MainMenu from './components/MainMenu';
import ManualModule from './components/ManualModule';
import DocumentModule from './components/DocumentModule';
import BulletinModule from './components/BulletinModule';
import RepairModule from './components/RepairModule';
import { analyzeClinicData } from './services/geminiService';

const App: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [view, setView] = useState<'LOGIN' | 'REGISTER' | 'DASHBOARD'>('LOGIN');
  const [activeModule, setActiveModule] = useState<ModuleType>('MENU');
  const [bulletinInitialTab, setBulletinInitialTab] = useState<'NOTICE' | 'CALENDAR' | 'GENERAL'>('NOTICE');
  const [isSyncing, setIsSyncing] = useState(false);
  const [aiInsight, setAiInsight] = useState<string | null>(null);

  // Gemini AI 동기화 시뮬레이션
  const handleAiSync = async () => {
    if (!currentUser || isSyncing) return;
    setIsSyncing(true);
    
    const allData = {
      users,
      leaveRequests,
      repairs: localStorage.getItem('SGP_REPAIR_DATA'),
      bulletin: localStorage.getItem('SGP_BULLETIN_DATA')
    };

    const insight = await analyzeClinicData(allData);
    setAiInsight(insight);
    setIsSyncing(false);
  };

  useEffect(() => {
    const savedData = localStorage.getItem(STORAGE_KEY);
    if (savedData) {
      const parsed = JSON.parse(savedData);
      setUsers(parsed.users || []);
      setLeaveRequests(parsed.leaveRequests || []);
      setNotifications(parsed.notifications || []);
    } else {
      const initialAdmin: User = {
        id: 'admin-0', email: 'admin@plant.com', name: '관리자', role: 'ADMIN',
        password: '', totalLeave: 0, usedLeave: 0, isRegistered: false,
        permissions: { LEAVE: true, INSURANCE: true, REPAIR: true, MANUAL: true, DOCUMENT: true, DESK: true, LINKS: true, BULLETIN: true }
      };
      setUsers([initialAdmin]);
    }
  }, []);

  useEffect(() => {
    if (users.length > 0) {
      const dataToSave = { users, leaveRequests, notifications };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
    }
  }, [users, leaveRequests, notifications]);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    setView('DASHBOARD');
    setActiveModule('MENU');
    // 로그인 시 자동 동기화 시도
    setTimeout(handleAiSync, 1000);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setView('LOGIN');
    setActiveModule('MENU');
  };

  const handleActionLeave = (requestId: string, status: LeaveStatus) => {
    const request = leaveRequests.find(r => r.id === requestId);
    if (!request) return;
    setLeaveRequests(leaveRequests.map(r => r.id === requestId ? { ...r, status } : r));
    if (status === 'APPROVED') {
      setUsers(users.map(u => u.id === request.userId ? { ...u, usedLeave: u.usedLeave + request.days } : u));
    }
  };

  const renderModuleContent = () => {
    if (activeModule === 'MENU') {
      return <MainMenu currentUser={currentUser} onSelectModule={(m, t) => { setActiveModule(m); if(t) setBulletinInitialTab(t as any); }} />;
    }

    if (activeModule === 'LEAVE') {
      return currentUser?.role === 'ADMIN' ? (
        <AdminDashboard 
          mode="LEAVE"
          users={users.filter(u => u.role === 'STAFF')} 
          requests={leaveRequests} 
          aiInsight={aiInsight}
          onRefreshAi={handleAiSync}
          isAiLoading={isSyncing}
          onUpdateStaff={(uid, updates) => setUsers(users.map(u => u.id === uid ? { ...u, ...updates } : u))}
          onAction={handleActionLeave}
        />
      ) : (
        <StaffDashboard 
          user={users.find(u => u.id === currentUser?.id)!} 
          requests={leaveRequests.filter(r => r.userId === currentUser?.id)} 
          onApply={(req) => setLeaveRequests([...leaveRequests, { ...req, id: 'req-'+Date.now(), userId: currentUser.id, userName: currentUser.name, status: 'PENDING', createdAt: new Date().toISOString() }])}
        />
      );
    }

    if (activeModule === 'REPAIR') return <RepairModule currentUser={currentUser} users={users} />;
    if (activeModule === 'MANUAL') return <ManualModule />;
    if (activeModule === 'DOCUMENT') return <DocumentModule />;
    if (activeModule === 'BULLETIN') return <BulletinModule currentUser={currentUser} initialTab={bulletinInitialTab} />;
    
    if (activeModule === 'LINKS' && currentUser?.role === 'ADMIN') {
      return (
        <AdminDashboard 
          mode="STAFF"
          users={users.filter(u => u.role === 'STAFF')} 
          requests={leaveRequests} 
          onAddStaff={(n, e, tl, ps, pe, perms) => setUsers([...users, { id: Date.now().toString(), name: n, email: e, role: 'STAFF', totalLeave: tl, usedLeave: 0, leavePeriodStart: ps, leavePeriodEnd: pe, isRegistered: false, permissions: perms }])}
          onUpdateStaff={(uid, updates) => setUsers(users.map(u => u.id === uid ? { ...u, ...updates } : u))}
          onAction={handleActionLeave}
        />
      );
    }

    return null;
  };

  return (
    <div className="min-h-screen flex flex-col">
      {currentUser && (
        <Navbar 
          user={currentUser} 
          activeModule={activeModule}
          isSyncing={isSyncing}
          onLogout={handleLogout} 
          onGoHome={() => setActiveModule('MENU')}
          notifications={notifications.filter(n => n.userId === currentUser.id)}
          onClearNotification={(id) => setNotifications(notifications.filter(n => n.id !== id))}
        />
      )}
      <main className="flex-grow container mx-auto px-4 py-8">
        {view === 'LOGIN' && <Login users={users} setUsers={setUsers} onLogin={handleLogin} onGoRegister={() => setView('REGISTER')} />}
        {view === 'REGISTER' && <Register users={users} setUsers={setUsers} onRegisterSuccess={() => setView('LOGIN')} onGoLogin={() => setView('LOGIN')} />}
        {view === 'DASHBOARD' && renderModuleContent()}
      </main>
      <footer className="bg-white border-t py-6 text-center text-gray-500 text-sm font-medium">
        &copy; {new Date().getFullYear()} {APP_NAME} | Gemini AI Cloud Connected
      </footer>
    </div>
  );
};

export default App;
