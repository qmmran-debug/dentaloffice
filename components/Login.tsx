
import React, { useState } from 'react';
import { User } from '../types';
import { APP_NAME } from '../constants';

interface LoginProps {
  users: User[];
  setUsers: React.Dispatch<React.SetStateAction<User[]>>;
  onLogin: (user: User) => void;
  onGoRegister: () => void;
}

const Login: React.FC<LoginProps> = ({ users, setUsers, onLogin, onGoRegister }) => {
  const [loginType, setLoginType] = useState<'STAFF' | 'ADMIN'>('STAFF');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const adminUser = users.find(u => u.role === 'ADMIN');
  const isAdminPasswordSet = adminUser && adminUser.password !== '';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (loginType === 'ADMIN') {
      if (!adminUser) return;

      if (!isAdminPasswordSet) {
        if (password.length < 4) {
          setError('관리자 비밀번호는 4자 이상이어야 합니다.');
          return;
        }
        const updatedUsers = users.map(u => 
          u.role === 'ADMIN' ? { ...u, password, isRegistered: true } : u
        );
        setUsers(updatedUsers);
        onLogin({ ...adminUser, password, isRegistered: true });
        return;
      }

      if (adminUser.password === password) {
        onLogin(adminUser);
      } else {
        setError('관리자 비밀번호가 일치하지 않습니다.');
      }
    } else {
      const user = users.find(u => u.email === email && u.role === 'STAFF');
      if (!user || !user.isRegistered) {
        setError('존재하지 않는 사용자이거나 가입되지 않은 이메일입니다.');
        return;
      }

      if (user.password !== password) {
        setError('비밀번호가 일치하지 않습니다.');
        return;
      }

      onLogin(user);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-16 bg-white p-8 rounded-3xl shadow-xl border border-gray-100">
      <div className="text-center mb-8">
        <div className="inline-block w-16 h-16 bg-sky-500 rounded-2xl mb-4 flex items-center justify-center text-white font-black text-3xl shadow-lg shadow-sky-100">
          S
        </div>
        <h1 className="text-2xl font-bold text-gray-800">{APP_NAME}</h1>
        <p className="text-gray-500 mt-2 text-sm font-medium">병원 관리 시스템</p>
      </div>

      <div className="flex bg-gray-100 p-1 rounded-xl mb-8">
        <button 
          onClick={() => { setLoginType('STAFF'); setError(''); }}
          className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all ${loginType === 'STAFF' ? 'bg-white text-sky-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
        >
          직원 로그인
        </button>
        <button 
          onClick={() => { setLoginType('ADMIN'); setError(''); }}
          className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all ${loginType === 'ADMIN' ? 'bg-white text-sky-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
        >
          관리자 접속
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {loginType === 'STAFF' && (
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5 ml-1">이메일 주소</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border-gray-200 border rounded-xl px-4 py-3.5 outline-none focus:ring-2 focus:ring-sky-500 transition-all text-sm"
              placeholder="example@plant.com"
              required
            />
          </div>
        )}

        <div>
          <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5 ml-1">
            {loginType === 'ADMIN' ? (isAdminPasswordSet ? '관리자 비밀번호' : '새 관리자 비밀번호') : '비밀번호'}
          </label>
          <input 
            type="password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border-gray-200 border rounded-xl px-4 py-3.5 outline-none focus:ring-2 focus:ring-sky-500 transition-all text-sm"
            placeholder="••••••••"
            required
          />
        </div>

        {error && (
          <div className="flex items-center justify-center space-x-1.5 bg-red-50 p-3 rounded-xl">
            <p className="text-red-600 text-xs font-bold">{error}</p>
          </div>
        )}

        <button type="submit" className="w-full bg-sky-500 text-white font-bold py-4 rounded-xl hover:bg-sky-600 transition-all shadow-lg">
          {loginType === 'ADMIN' ? (isAdminPasswordSet ? '관리자 로그인' : '관리자 설정') : '직원 로그인'}
        </button>
      </form>

      {loginType === 'STAFF' && (
        <div className="mt-8 pt-6 border-t text-center">
          <button onClick={onGoRegister} className="text-sm font-bold text-sky-500 hover:text-sky-600 underline underline-offset-4">
            직원 가입하기
          </button>
        </div>
      )}
    </div>
  );
};

export default Login;
