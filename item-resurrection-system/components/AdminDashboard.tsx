
import React, { useState, useEffect } from 'react';
import { storage } from '../services/storage';
import { User } from '../types';

interface AdminDashboardProps {
  user: User;
  onLogout: () => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ user, onLogout }) => {
  const [pendingUsers, setPendingUsers] = useState<User[]>([]);
  const [newTypeName, setNewTypeName] = useState('');
  const [newTypeAttrs, setNewTypeAttrs] = useState('');

  useEffect(() => {
    setPendingUsers(storage.getPendingUsers());
  }, []);

  const handleApprove = (username: string) => {
    if (storage.approveUser(username)) {
      setPendingUsers(storage.getPendingUsers());
      alert(`用户 ${username} 已批准`);
    }
  };

  const handleAddType = () => {
    if (!newTypeName || !newTypeAttrs) {
      alert('请填写完整信息');
      return;
    }
    const attrs = newTypeAttrs.replace(/，/g, ',').split(',').map(a => a.trim()).filter(a => a);
    const res = storage.addItemType(newTypeName, attrs);
    alert(res.message);
    if (res.success) {
      setNewTypeName('');
      setNewTypeAttrs('');
    }
  };

  return (
    <div className="min-h-screen">
      <nav className="glass-effect sticky top-0 z-50 px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white font-bold shadow-xl">A</div>
          <h1 className="text-xl font-black text-slate-800 tracking-tight">管理后台</h1>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={() => window.location.reload()} className="text-sm text-indigo-600 font-bold hover:bg-indigo-50 px-4 py-2 rounded-xl transition-all">返回用户端</button>
          <button onClick={onLogout} className="px-5 py-2 text-slate-500 hover:text-red-500 font-bold text-sm transition-colors">安全退出</button>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-6 py-12 space-y-10">
        {/* User Approval Section */}
        <section className="glass-effect p-10 rounded-[2.5rem] border-white/50">
          <h2 className="text-2xl font-bold text-slate-800 mb-8 flex items-center gap-3">
            <span className="w-3 h-8 bg-amber-400 rounded-full"></span>
            待审核用户
          </h2>
          <div className="overflow-hidden bg-white/40 rounded-3xl border border-white/60 shadow-sm">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-white/60">
                  <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">申请账号</th>
                  <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">通讯详情</th>
                  <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-right">决策控制</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/40">
                {pendingUsers.map(u => (
                  <tr key={u.username} className="hover:bg-white/60 transition-colors">
                    <td className="px-8 py-5 font-bold text-slate-700">{u.username}</td>
                    <td className="px-8 py-5 text-xs text-slate-500 leading-relaxed font-medium">
                      📞 {u.info.phone}<br/>✉️ {u.info.email}
                    </td>
                    <td className="px-8 py-5 text-right">
                      <button 
                        onClick={() => handleApprove(u.username)}
                        className="px-6 py-2 bg-emerald-500 text-white rounded-xl font-bold text-xs hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-100 active:scale-95"
                      >
                        批准授权
                      </button>
                    </td>
                  </tr>
                ))}
                {pendingUsers.length === 0 && (
                  <tr>
                    <td colSpan={3} className="px-8 py-16 text-center text-slate-400 font-medium">
                      <div className="flex flex-col items-center gap-2">
                        <svg className="w-10 h-10 text-slate-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
                        所有申请均已处理完毕
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Category Management */}
        <section className="glass-effect p-10 rounded-[2.5rem] border-white/50">
          <h2 className="text-2xl font-bold text-slate-800 mb-8 flex items-center gap-3">
            <span className="w-3 h-8 bg-indigo-500 rounded-full"></span>
            系统类型定义
          </h2>
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] mb-3 px-1">类型全称</label>
                <input 
                  type="text" 
                  placeholder="例如：怀旧古董、智能办公"
                  className="ios-input w-full rounded-2xl px-6 py-4 outline-none"
                  value={newTypeName}
                  onChange={(e) => setNewTypeName(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] mb-3 px-1">特定属性描述 (逗号分隔)</label>
                <input 
                  type="text" 
                  placeholder="例如：年代,出处,珍稀度"
                  className="ios-input w-full rounded-2xl px-6 py-4 outline-none"
                  value={newTypeAttrs}
                  onChange={(e) => setNewTypeAttrs(e.target.value)}
                />
              </div>
            </div>
            <button 
              onClick={handleAddType}
              className="w-full py-5 bg-slate-800 text-white font-black rounded-2xl hover:bg-slate-900 transition-all shadow-2xl shadow-slate-200 active:scale-[0.99] tracking-widest uppercase text-sm"
            >
              确立并发布新分类
            </button>
          </div>
        </section>
      </main>
    </div>
  );
};

export default AdminDashboard;
