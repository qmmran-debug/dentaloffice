
import React, { useState } from 'react';
import { User } from '../types';
import { APP_NAME } from '../constants';

interface RegisterProps {
  users: User[];
  setUsers: React.Dispatch<React.SetStateAction<User[]>>;
  onRegisterSuccess: () => void;
  onGoLogin: () => void;
}

const Register: React.FC<RegisterProps> = ({ users, setUsers, onRegisterSuccess, onGoLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const staffUser = users.find(u => u.email === email && u.role === 'STAFF');
    if (!staffUser) {
      setError('관리자에 의해 등록되지 않은 이메일입니다. 관리자에게 문의하세요.');
      return;
    }

    if (staffUser.isRegistered) {
      setError('이미 가입된 이메일입니다. 로그인해주세요.');
      return;
    }

    if (password !== confirmPassword) {
      setError('비밀번호가 일치하지 않습니다.');
      return;
    }

    if (password.length < 6) {
      setError('비밀번호는 최소 6자 이상이어야 합니다.');
      return;
    }

    const updatedUsers = users.map(u => 
      u.email === email ? { ...u, password, isRegistered: true } : u
    );
    setUsers(updatedUsers);
    alert('가입이 완료되었습니다! 로그인 해주세요.');
    onRegisterSuccess();
  };

  return (
    <div className="max-w-md mx-auto mt-20 bg-white p-8 rounded-3xl shadow-xl border">
      <div className="text-center mb-10">
        <h1 className="text-2xl font-bold text-gray-800">직원 가입</h1>
        <p className="text-gray-500 mt-2">관리자가 등록한 이메일로 가입을 완료하세요</p>
      </div>

      <form onSubmit={handleRegister} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">이메일 주소</label>
          <input 
            type="email" 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border-gray-200 border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-sky-500 transition-all"
            placeholder="등록된 이메일을 입력하세요"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">비밀번호 설정</label>
          <input 
            type="password" 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border-gray-200 border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-sky-500 transition-all"
            placeholder="••••••••"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">비밀번호 확인</label>
          <input 
            type="password" 
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full border-gray-200 border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-sky-500 transition-all"
            placeholder="••••••••"
            required
          />
        </div>

        {error && <p className="text-red-500 text-xs font-medium text-center">{error}</p>}

        <button 
          type="submit"
          className="w-full bg-sky-500 text-white font-bold py-4 rounded-xl hover:bg-sky-600 transition-all shadow-lg shadow-sky-100"
        >
          가입 완료하기
        </button>
      </form>

      <div className="mt-8 pt-6 border-t text-center">
        <button onClick={onGoLogin} className="text-sm font-bold text-gray-500 hover:text-sky-500">
          이미 가입하셨나요? 로그인으로 돌아가기
        </button>
      </div>
    </div>
  );
};

export default Register;
