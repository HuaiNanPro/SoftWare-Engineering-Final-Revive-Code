
import React, { useState, useEffect } from 'react';
import { User, Item, ItemTypes } from '../types';
import { storage } from '../services/storage';
import AddItemModal from './AddItemModal';

interface UserDashboardProps {
  user: User;
  onLogout: () => void;
}

const UserDashboard: React.FC<UserDashboardProps> = ({ user, onLogout }) => {
  const [items, setItems] = useState<Item[]>([]);
  const [categories, setCategories] = useState<ItemTypes>({});
  const [selectedCategory, setSelectedCategory] = useState('');
  const [keyword, setKeyword] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    setItems(storage.getAllItems());
    setCategories(storage.getItemTypes());
  }, []);

  const handleSearch = () => {
    const results = storage.searchItems(selectedCategory, keyword);
    setItems(results);
  };

  const handleShowAll = () => {
    setSelectedCategory('');
    setKeyword('');
    setItems(storage.getAllItems());
  };

  const handleDelete = (id: number) => {
    if (window.confirm('确定要删除这个物品吗？')) {
      const res = storage.deleteItem(id);
      alert(res.message);
      if (res.success) {
        setItems(storage.getAllItems());
      }
    }
  };

  return (
    <div className="min-h-screen">
      {/* Top Navbar */}
      <nav className="glass-effect sticky top-0 z-50 px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold shadow-lg shadow-indigo-100">R</div>
          <h1 className="text-xl font-black text-slate-800 tracking-tight hidden sm:block">物品复活</h1>
        </div>
        <div className="flex items-center gap-6">
          <div className="hidden md:block text-right">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">当前用户</p>
            <p className="text-sm font-bold text-slate-700">{user.username}</p>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setIsModalOpen(true)}
              className="px-6 py-2 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700 transition-all shadow-md active:scale-95"
            >
              发布物品
            </button>
            <button 
              onClick={onLogout}
              className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
              title="退出登录"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-10">
        {/* Search Header - Glass Enhanced */}
        <div className="glass-effect p-8 rounded-[2.5rem] mb-12 flex flex-wrap items-end gap-6 border-white/50">
          <div className="flex-1 min-w-[240px]">
            <label className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] block mb-3 px-1">分类探索</label>
            <select 
              className="ios-input w-full rounded-2xl px-5 py-3 outline-none cursor-pointer appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2224%22%20height%3D%2224%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22currentColor%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpolyline%20points%3D%226%209%2012%2015%2018%209%22%3E%3C%2Fpolyline%3E%3C%2Fsvg%3E')] bg-[length:20px] bg-[right_1.25rem_center] bg-no-repeat"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="">全部类别</option>
              {Object.keys(categories).map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
          <div className="flex-[2] min-w-[240px]">
            <label className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] block mb-3 px-1">搜索关键字</label>
            <div className="relative">
              <input 
                type="text" 
                placeholder="搜索名称、描述或背后的故事..."
                className="ios-input w-full rounded-2xl px-12 py-3 outline-none"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
              />
              <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={handleSearch}
              className="px-8 py-3 bg-slate-800 text-white rounded-2xl font-bold hover:bg-slate-900 transition-all hover:shadow-lg active:scale-95"
            >
              搜索
            </button>
            <button 
              onClick={handleShowAll}
              className="px-8 py-3 bg-white/50 text-slate-600 rounded-2xl font-bold hover:bg-white transition-all border border-white/80 active:scale-95"
            >
              重置
            </button>
          </div>
        </div>

        {/* Items Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {items.map(item => (
            <div key={item.id} className="group glass-effect rounded-[2rem] overflow-hidden hover:scale-[1.02] transition-all duration-500 border-white/40">
              <div className="p-8">
                <div className="flex justify-between items-start mb-6">
                  <span className="px-3 py-1 bg-white text-indigo-600 text-[10px] font-black uppercase tracking-widest rounded-full shadow-sm">
                    {item.category}
                  </span>
                  <span className="text-[10px] text-slate-400 font-bold uppercase">{item.created_at.split(' ')[0]}</span>
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-3 group-hover:text-indigo-600 transition-colors">{item.base.name}</h3>
                <p className="text-slate-500 text-sm mb-6 line-clamp-2 leading-relaxed">{item.base.desc}</p>
                
                <div className="bg-white/40 backdrop-blur-sm p-5 rounded-2xl mb-6 border border-white/60">
                  <div className="grid grid-cols-2 gap-y-3 gap-x-4">
                    {Object.entries(item.specific).map(([k, v]) => (
                      <div key={k} className="flex flex-col">
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider">{k}</span>
                        <span className="font-bold text-slate-700 text-xs truncate">{v || '不详'}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-6 border-t border-slate-100/50">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-indigo-600 font-black text-sm shadow-sm border border-indigo-50">
                      {item.owner.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">持有者</p>
                      <p className="text-xs font-bold text-slate-700">{item.owner}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">联系电话</p>
                    <p className="text-sm font-black text-indigo-600">{item.base.phone}</p>
                  </div>
                </div>

                {(user.username === item.owner || user.role === 'admin') && (
                  <button 
                    onClick={() => handleDelete(item.id)}
                    className="mt-6 w-full py-3 bg-red-50/50 text-red-500 text-xs font-bold rounded-xl hover:bg-red-500 hover:text-white transition-all opacity-0 group-hover:opacity-100 flex items-center justify-center gap-2"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    删除
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </main>

      {isModalOpen && (
        <AddItemModal 
          isOpen={isModalOpen} 
          onClose={() => {
            setIsModalOpen(false);
            setItems(storage.getAllItems());
          }} 
          user={user}
        />
      )}
    </div>
  );
};

export default UserDashboard;
