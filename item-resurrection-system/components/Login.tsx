
import React, { useState } from 'react';
import { storage } from '../services/storage';
import { User, UserInfo } from '../types';

interface LoginProps {
  onLoginSuccess: (user: User) => void;
}

const Login: React.FC<LoginProps> = ({ onLoginSuccess }) => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [regInfo, setRegInfo] = useState<UserInfo>({ address: '', phone: '', email: '' });
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const response = storage.login(username, password);
    if (response.success) {
      const user = storage.getCurrentUser();
      if (user) onLoginSuccess(user);
    } else {
      setError(response.message || '登录失败');
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      setError('用户名和密码不能为空');
      return;
    }
    const response = storage.register(username, password, regInfo);
    if (response.success) {
      setMessage(response.message);
      setIsRegistering(false);
      setError('');
    } else {
      setError(response.message);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen px-4 overflow-hidden">
      {/* 装饰性背景球 */}
      <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-200/30 rounded-full blur-3xl -z-10"></div>
      <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-200/30 rounded-full blur-3xl -z-10"></div>

      <div className="glass-effect p-10 rounded-[2rem] w-full max-w-md animate-in fade-in zoom-in duration-500">
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-indigo-600 rounded-2xl mx-auto mb-4 flex items-center justify-center text-white text-3xl font-bold shadow-xl shadow-indigo-200">R</div>
          <h1 className="text-3xl font-bold text-slate-800 tracking-tight">物品复活系统</h1>
          <p className="text-slate-500 mt-2 font-medium">给予闲置物品第二次生命</p>
        </div>

        {error && <div className="bg-red-50/80 backdrop-blur-sm text-red-600 p-4 rounded-xl mb-6 text-sm font-semibold border border-red-100 animate-in slide-in-from-top-2">{error}</div>}
        {message && <div className="bg-emerald-50/80 backdrop-blur-sm text-emerald-600 p-4 rounded-xl mb-6 text-sm font-semibold border border-emerald-100 animate-in slide-in-from-top-2">{message}</div>}

        <form onSubmit={isRegistering ? handleRegister : handleLogin} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 px-1">用户名</label>
            <input
              type="text"
              className="ios-input w-full px-5 py-3 rounded-2xl outline-none"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="您的独特标识"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 px-1">密码</label>
            <input
              type="password"
              className="ios-input w-full px-5 py-3 rounded-2xl outline-none"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="账户安全凭证"
            />
          </div>

          {isRegistering && (
            <div className="space-y-5 animate-in fade-in slide-in-from-top-4 duration-300">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 px-1">地址</label>
                <input
                  type="text"
                  className="ios-input w-full px-5 py-3 rounded-2xl outline-none"
                  value={regInfo.address}
                  onChange={(e) => setRegInfo({ ...regInfo, address: e.target.value })}
                  placeholder="物品所在地"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 px-1">电话</label>
                  <input
                    type="text"
                    className="ios-input w-full px-5 py-3 rounded-2xl outline-none"
                    value={regInfo.phone}
                    onChange={(e) => setRegInfo({ ...regInfo, phone: e.target.value })}
                    placeholder="联系方式"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 px-1">邮箱</label>
                  <input
                    type="email"
                    className="ios-input w-full px-5 py-3 rounded-2xl outline-none"
                    value={regInfo.email}
                    onChange={(e) => setRegInfo({ ...regInfo, email: e.target.value })}
                    placeholder="重要通知"
                  />
                </div>
              </div>
            </div>
          )}

          <button
            type="submit"
            className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl shadow-xl shadow-indigo-100 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            {isRegistering ? '开启新生活' : '进入系统'}
          </button>
        </form>

        <div className="mt-8 text-center">
          <button
            onClick={() => {
              setIsRegistering(!isRegistering);
              setError('');
              setMessage('');
            }}
            className="text-indigo-600 hover:text-indigo-800 text-sm font-bold transition-colors"
          >
            {isRegistering ? '← 返回登录' : '没有账号？立即加入我们'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
