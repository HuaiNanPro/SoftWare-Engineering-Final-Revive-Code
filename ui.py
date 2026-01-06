import tkinter as tk
from tkinter import ttk, messagebox
from models import SystemData  # 导入我们上一量编写的数据模型

class App(tk.Tk):
    def __init__(self):
        super().__init__()
        self.title("物品复活系统 - Item Resurrection")
        self.geometry("900x600")
        
        # 实例化业务逻辑模型
        self.system = SystemData()
        
        # 初始化界面
        self.current_frame = None
        self.show_login_frame()

    def clear_frame(self):
        """清空当前窗口内容，用于页面切换"""
        if self.current_frame:
            self.current_frame.destroy()
        self.current_frame = tk.Frame(self)
        self.current_frame.pack(fill=tk.BOTH, expand=True)

    # ===============================
    # 1. 登录与注册页面
    # ===============================
    def show_login_frame(self):
        self.clear_frame()
        
        # 居中容器
        center_frame = tk.Frame(self.current_frame)
        center_frame.place(relx=0.5, rely=0.5, anchor="center")

        tk.Label(center_frame, text="物品复活系统", font=("微软雅黑", 24, "bold")).pack(pady=30)
        
        # 用户名输入
        tk.Label(center_frame, text="用户名:").pack(anchor="w")
        entry_user = tk.Entry(center_frame, width=30)
        entry_user.pack(pady=5)
        
        # 密码输入
        tk.Label(center_frame, text="密码:").pack(anchor="w")
        entry_pass = tk.Entry(center_frame, show="*", width=30)
        entry_pass.pack(pady=5)

        # 按钮区
        btn_frame = tk.Frame(center_frame)
        btn_frame.pack(pady=20)
        
        def do_login():
            u = entry_user.get()
            p = entry_pass.get()
            success, result = self.system.login(u, p)
            if success:
                if result == 'admin':
                    self.show_admin_dashboard()
                else:
                    self.show_user_dashboard()
            else:
                messagebox.showerror("登录失败", result)

        tk.Button(btn_frame, text="登录", width=10, command=do_login, bg="#dddddd").pack(side=tk.LEFT, padx=10)
        tk.Button(btn_frame, text="注册新用户", width=10, command=self.open_register_window).pack(side=tk.LEFT, padx=10)

    def open_register_window(self):
        """弹出注册窗口"""
        reg_win = tk.Toplevel(self)
        reg_win.title("新用户注册")
        reg_win.geometry("400x350")
        
        # 使用 Grid 布局制作表单
        tk.Label(reg_win, text="用户名:").grid(row=0, column=0, padx=10, pady=10)
        e_user = tk.Entry(reg_win); e_user.grid(row=0, column=1)
        
        tk.Label(reg_win, text="密码:").grid(row=1, column=0, padx=10, pady=10)
        e_pass = tk.Entry(reg_win, show="*"); e_pass.grid(row=1, column=1)
        
        tk.Label(reg_win, text="地址:").grid(row=2, column=0, padx=10, pady=10)
        e_addr = tk.Entry(reg_win); e_addr.grid(row=2, column=1)
        
        tk.Label(reg_win, text="电话:").grid(row=3, column=0, padx=10, pady=10)
        e_phone = tk.Entry(reg_win); e_phone.grid(row=3, column=1)

        tk.Label(reg_win, text="邮箱:").grid(row=4, column=0, padx=10, pady=10)
        e_email = tk.Entry(reg_win); e_email.grid(row=4, column=1)

        def submit():
            info = {
                "address": e_addr.get(),
                "phone": e_phone.get(),
                "email": e_email.get()
            }
            if not e_user.get() or not e_pass.get():
                messagebox.showwarning("提示", "用户名和密码不能为空")
                return

            success, msg = self.system.register(e_user.get(), e_pass.get(), info)
            messagebox.showinfo("注册结果", msg)
            if success:
                reg_win.destroy()

        tk.Button(reg_win, text="提交注册", command=submit).grid(row=5, column=0, columnspan=2, pady=20)

    # ===============================
    # 2. 普通用户主界面
    # ===============================
    def show_user_dashboard(self):
        self.clear_frame()
        
        # 顶部导航栏
        nav_frame = tk.Frame(self.current_frame, bg="#f0f0f0", height=50)
        nav_frame.pack(fill=tk.X)
        
        tk.Label(nav_frame, text=f"欢迎回来，{self.system.current_user['username']}", bg="#f0f0f0", font=("Arial", 12)).pack(side=tk.LEFT, padx=20, pady=10)
        
        tk.Button(nav_frame, text="退出登录", command=self.show_login_frame).pack(side=tk.RIGHT, padx=20)
        tk.Button(nav_frame, text="发布物品", command=self.open_add_item_window).pack(side=tk.RIGHT, padx=5)
        
        # 搜索区
        search_frame = tk.Frame(self.current_frame)
        search_frame.pack(fill=tk.X, padx=20, pady=10)
        
        tk.Label(search_frame, text="分类:").pack(side=tk.LEFT)
        cb_cat = ttk.Combobox(search_frame, values=list(self.system.item_types.keys()), state="readonly", width=10)
        cb_cat.pack(side=tk.LEFT, padx=5)
        
        tk.Label(search_frame, text="关键字:").pack(side=tk.LEFT)
        e_key = tk.Entry(search_frame)
        e_key.pack(side=tk.LEFT, padx=5)
        
        def do_search():
            if not cb_cat.get():
                messagebox.showwarning("提示", "请先选择一个分类")
                return
            results = self.system.search_items(cb_cat.get(), e_key.get())
            self.refresh_treeview(results)

        tk.Button(search_frame, text="搜索", command=do_search).pack(side=tk.LEFT, padx=10)
        tk.Button(search_frame, text="显示全部", command=lambda: self.refresh_treeview(self.system.items)).pack(side=tk.LEFT)
        
        # 删除按钮
        def do_delete():
            selected = self.tree.selection()
            if not selected:
                messagebox.showwarning("提示", "请先选择要删除的物品")
                return
            item_id = int(self.tree.item(selected[0])['values'][0]) # 获取第一列ID
            success, msg = self.system.delete_item(item_id)
            messagebox.showinfo("操作结果", msg)
            if success:
                self.refresh_treeview(self.system.items)

        tk.Button(search_frame, text="删除选中物品", command=do_delete, fg="red").pack(side=tk.RIGHT)

        # 物品列表 (Treeview)
        cols = ("id", "name", "category", "desc", "owner", "contact")
        self.tree = ttk.Treeview(self.current_frame, columns=cols, show="headings")
        
        self.tree.heading("id", text="ID")
        self.tree.column("id", width=50)
        self.tree.heading("name", text="物品名称")
        self.tree.heading("category", text="分类")
        self.tree.heading("desc", text="描述")
        self.tree.column("desc", width=300)
        self.tree.heading("owner", text="发布人")
        self.tree.heading("contact", text="联系方式")
        
        self.tree.pack(fill=tk.BOTH, expand=True, padx=20, pady=10)
        
        # 初始加载数据
        self.refresh_treeview(self.system.items)

    def refresh_treeview(self, items):
        """刷新列表显示"""
        # 清空旧数据
        for item in self.tree.get_children():
            self.tree.delete(item)
        
        # 插入新数据
        for item in items:
            contact = f"{item['base']['phone']}"
            self.tree.insert("", tk.END, values=(
                item['id'],
                item['base']['name'],
                item['category'],
                item['base']['desc'],
                item['owner'],
                contact
            ))

    def open_add_item_window(self):
        """发布物品窗口 (核心：动态属性)"""
        win = tk.Toplevel(self)
        win.title("发布新物品")
        win.geometry("500x500")

        # 1. 选择分类
        tk.Label(win, text="请先选择分类:").pack(pady=10)
        cb_cat = ttk.Combobox(win, values=list(self.system.item_types.keys()), state="readonly")
        cb_cat.pack()

        # 容器：用于放置动态生成的输入框
        dynamic_frame = tk.Frame(win)
        dynamic_frame.pack(pady=10, fill=tk.X, padx=50)

        # 存储动态输入控件的字典
        self.dynamic_entries = {} 

        def on_category_change(event):
            # 清空旧控件
            for widget in dynamic_frame.winfo_children():
                widget.destroy()
            self.dynamic_entries.clear()

            cat = cb_cat.get()
            attributes = self.system.item_types.get(cat, [])
            
            tk.Label(dynamic_frame, text=f"--- 填写 {cat} 专属属性 ---", fg="blue").pack(pady=5)
            
            for attr in attributes:
                row = tk.Frame(dynamic_frame)
                row.pack(fill=tk.X, pady=2)
                tk.Label(row, text=f"{attr}:", width=10, anchor="e").pack(side=tk.LEFT)
                e = tk.Entry(row)
                e.pack(side=tk.LEFT, expand=True, fill=tk.X)
                self.dynamic_entries[attr] = e # 存入字典，以便稍后获取值

        cb_cat.bind("<<ComboboxSelected>>", on_category_change)

        # 2. 基础信息
        tk.Label(win, text="--- 基础信息 ---").pack(pady=5)
        
        f_base = tk.Frame(win)
        f_base.pack()
        
        tk.Label(f_base, text="物品名称:").grid(row=0, column=0, pady=5)
        e_name = tk.Entry(f_base); e_name.grid(row=0, column=1)
        
        tk.Label(f_base, text="物品描述:").grid(row=1, column=0, pady=5)
        e_desc = tk.Entry(f_base); e_desc.grid(row=1, column=1)

        def save_item():
            cat = cb_cat.get()
            if not cat:
                messagebox.showwarning("错误", "请选择分类")
                return
            
            # 获取当前用户的信息作为物品联系方式
            user_info = self.system.current_user['info']
            base_info = {
                "name": e_name.get(),
                "desc": e_desc.get(),
                "address": user_info.get('address', ''),
                "phone": user_info.get('phone', ''),
                "email": user_info.get('email', '')
            }
            
            # 获取动态属性的值
            specific_info = {attr: entry.get() for attr, entry in self.dynamic_entries.items()}
            
            if self.system.add_item(cat, base_info, specific_info):
                messagebox.showinfo("成功", "物品发布成功！")
                self.refresh_treeview(self.system.items) # 刷新主界面列表
                win.destroy()

        tk.Button(win, text="立即发布", command=save_item, bg="#88cc88").pack(pady=20)

    # ===============================
    # 3. 管理员界面
    # ===============================
    def show_admin_dashboard(self):
        self.clear_frame()
        tk.Label(self.current_frame, text="管理员控制台", font=("Arial", 18, "bold")).pack(pady=20)
        
        # 上半部分：用户审批
        frame_top = tk.LabelFrame(self.current_frame, text="用户审批", padx=10, pady=10)
        frame_top.pack(fill=tk.BOTH, expand=True, padx=20, pady=10)
        
        lb_users = tk.Listbox(frame_top, height=5)
        lb_users.pack(side=tk.LEFT, fill=tk.BOTH, expand=True)
        
        scrollbar = tk.Scrollbar(frame_top)
        scrollbar.pack(side=tk.LEFT, fill=tk.Y)
        lb_users.config(yscrollcommand=scrollbar.set)
        scrollbar.config(command=lb_users.yview)

        def load_pending_users():
            lb_users.delete(0, tk.END)
            users = self.system.get_pending_users()
            for u in users:
                lb_users.insert(tk.END, u['username'])
        
        load_pending_users()

        def do_approve():
            selection = lb_users.curselection()
            if not selection: return
            username = lb_users.get(selection[0])
            self.system.approve_user(username)
            messagebox.showinfo("成功", f"用户 {username} 已批准")
            load_pending_users()

        tk.Button(frame_top, text="批准选中用户", command=do_approve).pack(side=tk.LEFT, padx=10, anchor="n")

        # 下半部分：物品类型管理
        frame_bot = tk.LabelFrame(self.current_frame, text="添加新物品类型", padx=10, pady=10)
        frame_bot.pack(fill=tk.BOTH, expand=True, padx=20, pady=10)
        
        tk.Label(frame_bot, text="类型名称 (如: 家具):").grid(row=0, column=0, sticky="e")
        e_type = tk.Entry(frame_bot); e_type.grid(row=0, column=1, pady=5)
        
        tk.Label(frame_bot, text="属性列表 (用逗号隔开):").grid(row=1, column=0, sticky="e")
        e_attrs = tk.Entry(frame_bot, width=40); e_attrs.grid(row=1, column=1, pady=5)
        tk.Label(frame_bot, text="例如: 材质,尺寸,颜色").grid(row=1, column=2, padx=5)

        def do_add_type():
            t_name = e_type.get()
            t_attrs_str = e_attrs.get()
            if not t_name or not t_attrs_str:
                messagebox.showerror("错误", "请填写完整信息")
                return
            
            # 处理中文或英文逗号
            attrs = t_attrs_str.replace("，", ",").split(",")
            attrs = [a.strip() for a in attrs if a.strip()] # 去除空格
            
            success, msg = self.system.add_item_type(t_name, attrs)
            if success:
                messagebox.showinfo("成功", msg)
                e_type.delete(0, tk.END)
                e_attrs.delete(0, tk.END)
            else:
                messagebox.showerror("失败", msg)

        tk.Button(frame_bot, text="添加类型", command=do_add_type).grid(row=2, column=1, pady=10)

        tk.Button(self.current_frame, text="退出登录", command=self.show_login_frame, fg="red").pack(pady=10)