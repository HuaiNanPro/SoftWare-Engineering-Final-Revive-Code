
import React, { useState, useEffect } from 'react';
import { storage } from '../services/storage';
import { User, ItemTypes } from '../types';

interface AddItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User;
}

const AddItemModal: React.FC<AddItemModalProps> = ({ isOpen, onClose, user }) => {
  const [categories, setCategories] = useState<ItemTypes>({});
  const [selectedCat, setSelectedCat] = useState('');
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [specificInfo, setSpecificInfo] = useState<Record<string, string>>({});

  useEffect(() => {
    setCategories(storage.getItemTypes());
  }, []);

  // 辅助函数：判断是否为日期相关字段
  const isDateField = (label: string) => {
    const dateKeywords = ['日期', '时间', '保质期', '年份', '截止'];
    return dateKeywords.some(keyword => label.includes(keyword));
  };

  const handleCatChange = (cat: string) => {
    setSelectedCat(cat);
    const attrs = categories[cat] || [];
    const newSpecific: Record<string, string> = {};
    attrs.forEach(attr => {
      newSpecific[attr] = '';
    });
    setSpecificInfo(newSpecific);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCat || !name) {
      alert('请填写必要信息');
      return;
    }

    const baseInfo = {
      name,
      desc,
      address: user.info.address,
      phone: user.info.phone,
      email: user.info.email
    };

    if (storage.addItem(selectedCat, baseInfo, specificInfo)) {
      alert('物品发布成功！');
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/30 backdrop-blur-md">
      <div className="glass-effect w-full max-w-xl rounded-[2.5rem] overflow-hidden animate-in zoom-in duration-300 border-white/60">
        <div className="px-10 py-8 border-b border-white/40 flex justify-between items-center bg-white/20">
          <div>
            <h2 className="text-2xl font-black text-slate-800 tracking-tight">发布物品</h2>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1">Item Registration</p>
          </div>
          <button onClick={onClose} className="w-10 h-10 flex items-center justify-center bg-white/60 hover:bg-white rounded-full text-slate-400 hover:text-slate-600 transition-all border border-white/80">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-10 space-y-8 max-h-[75vh] overflow-y-auto custom-scrollbar">
          <div className="space-y-6">
            <div>
              <label className="block text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] mb-3 px-1">物品分类</label>
              <select 
                className="ios-input w-full rounded-2xl px-5 py-3 outline-none cursor-pointer appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2224%22%20height%3D%2224%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22currentColor%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpolyline%20points%3D%226%209%2012%2015%2018%209%22%3E%3C%2Fpolyline%3E%3C%2Fsvg%3E')] bg-[length:20px] bg-[right_1.25rem_center] bg-no-repeat"
                value={selectedCat}
                onChange={(e) => handleCatChange(e.target.value)}
              >
                <option value="">-- 点击选择适合的分类 --</option>
                {Object.keys(categories).map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] mb-3 px-1">物品全名</label>
                <input 
                  type="text" 
                  className="ios-input w-full rounded-2xl px-5 py-3 outline-none"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="例如：1980年代复古机械键盘"
                />
              </div>
              <div>
                <label className="block text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] mb-3 px-1">描述与故事</label>
                <textarea 
                  className="ios-input w-full rounded-2xl px-5 py-3 outline-none min-h-[120px] resize-none"
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                  placeholder="讲述它的过去，或是为何值得被复活..."
                />
              </div>
            </div>

            {selectedCat && (
              <div className="animate-in fade-in slide-in-from-top-2 space-y-5">
                <div className="flex items-center gap-2 mb-4">
                  <span className="h-px bg-indigo-100 flex-1"></span>
                  <span className="text-[10px] font-black text-indigo-300 uppercase tracking-[0.3em] whitespace-nowrap">详细特征</span>
                  <span className="h-px bg-indigo-100 flex-1"></span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {Object.keys(specificInfo).map(attr => (
                    <div key={attr}>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">{attr}</label>
                      <input 
                        type={isDateField(attr) ? "date" : "text"} 
                        className="ios-input w-full rounded-xl px-4 py-2 text-sm outline-none block"
                        value={specificInfo[attr]}
                        onChange={(e) => setSpecificInfo({ ...specificInfo, [attr]: e.target.value })}
                        placeholder={isDateField(attr) ? "" : "请输入..."}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="bg-indigo-50/40 backdrop-blur-sm p-6 rounded-2xl border border-indigo-100/50">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 text-indigo-600">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0114 0z" /></svg>
              </div>
              <p className="text-[11px] text-slate-500 font-medium leading-relaxed">
                <strong className="text-slate-800 uppercase tracking-widest mr-1">隐私提示:</strong>
                发布后，您的联系电话 <span className="text-indigo-600 font-black tracking-wider">{user.info.phone}</span> 将对潜在感兴趣的用户公开，以便沟通。
              </p>
            </div>
          </div>

          <button 
            type="submit"
            className="w-full py-5 bg-indigo-600 text-white font-black rounded-2xl hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 active:scale-[0.99] tracking-widest uppercase text-sm"
          >
            发布复活请求
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddItemModal;
