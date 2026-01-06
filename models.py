import json
import os

class SystemData:
    """
    系统数据管理类 (Model层)
    负责管理用户、物品、物品类型的数据存储与逻辑处理
    """

    DATA_FILE = "app_data.json"  # 数据存储文件路径

    def __init__(self):
        # 初始化数据结构
        self.users = []      # 存储用户列表 (List of Dict)
        self.items = []      # 存储物品列表 (List of Dict)
        self.item_types = {} # 存储物品分类定义 (Dict: 类型名 -> 属性列表)
        self.current_user = None # 当前登录的用户对象

        # 尝试加载历史数据，如果文件不存在则初始化默认数据
        if not self.load_data():
            self._init_default_data()

    def _init_default_data(self):
        """初始化默认数据（仅在无本地数据时调用）"""
        # 默认物品分类配置
        self.item_types = {
            "食品": ["保质期", "重量", "口味"],
            "书籍": ["作者", "出版社", "ISBN"],
            "电子产品": ["品牌", "型号", "购买日期"]
        }
        # 默认管理员账户 (无需审批)
        self.users.append({
            "username": "admin",
            "password": "123",
            "role": "admin",
            "info": {},
            "approved": True
        })
        self.save_data()

    # ===========================
    #  数据持久化 (Save/Load)
    # ===========================
    def save_data(self):
        """将内存中的数据保存到 JSON 文件"""
        data = {
            "users": self.users,
            "items": self.items,
            "item_types": self.item_types
        }
        try:
            with open(self.DATA_FILE, 'w', encoding='utf-8') as f:
                json.dump(data, f, ensure_ascii=False, indent=4)
        except Exception as e:
            print(f"保存数据失败: {e}")

    def load_data(self):
        """从 JSON 文件加载数据"""
        if not os.path.exists(self.DATA_FILE):
            return False
        try:
            with open(self.DATA_FILE, 'r', encoding='utf-8') as f:
                data = json.load(f)
                self.users = data.get("users", [])
                self.items = data.get("items", [])
                self.item_types = data.get("item_types", {})
            return True
        except Exception:
            return False

    # ===========================
    #  用户管理模块 (User Logic)
    # ===========================
    def register(self, username, password, contact_info):
        """
        注册新用户
        :param contact_info: 字典，包含 address, phone, email
        :return: (bool, string) 成功状态, 提示信息
        """
        for u in self.users:
            if u['username'] == username:
                return False, "用户名已存在"
        
        new_user = {
            "username": username,
            "password": password,
            "role": "user",        # 默认为普通用户
            "info": contact_info,  # 联系方式
            "approved": False      # 默认未批准
        }
        self.users.append(new_user)
        self.save_data() # 立即保存
        return True, "注册成功，请等待管理员批准"

    def login(self, username, password):
        """
        用户登录验证
        :return: (bool, string) 成功状态, 错误信息或用户角色
        """
        for u in self.users:
            if u['username'] == username and u['password'] == password:
                # 检查普通用户是否获批
                if u['role'] == 'user' and not u['approved']:
                    return False, "账户尚未被管理员批准，请稍候"
                
                self.current_user = u
                return True, u['role']
        
        return False, "用户名或密码错误"

    def logout(self):
        """注销当前用户"""
        self.current_user = None

    def get_pending_users(self):
        """获取所有待批准的用户列表 (管理员用)"""
        return [u for u in self.users if u['role'] == 'user' and not u['approved']]

    def approve_user(self, username):
        """批准指定用户 (管理员用)"""
        for u in self.users:
            if u['username'] == username:
                u['approved'] = True
                self.save_data()
                return True
        return False

    # ===========================
    #  物品管理模块 (Item Logic)
    # ===========================
    def add_item_type(self, type_name, attributes):
        """添加新的物品分类 (管理员用)"""
        if type_name in self.item_types:
            return False, "该类型已存在"
        self.item_types[type_name] = attributes
        self.save_data()
        return True, "添加成功"

    def add_item(self, category, base_info, specific_info):
        """
        发布物品
        :param category: 物品分类 (如 '书籍')
        :param base_info: 基础信息 (名称, 描述, 地址, 电话, 邮箱)
        :param specific_info: 特有属性 (如 {'作者': 'XXX'})
        """
        item_id = 1
        if self.items:
            item_id = max(item['id'] for item in self.items) + 1

        new_item = {
            "id": item_id,
            "category": category,
            "base": base_info,
            "specific": specific_info,
            "owner": self.current_user['username'],
            "created_at": str(datetime.now())[:19] # 记录时间
        }
        self.items.append(new_item)
        self.save_data()
        return True

    def delete_item(self, item_id):
        """
        删除物品 (仅允许删除自己的物品，管理员可删除所有)
        """
        for i, item in enumerate(self.items):
            if item['id'] == item_id:
                # 权限检查：只有物品所有者或管理员可以删除
                if item['owner'] == self.current_user['username'] or self.current_user['role'] == 'admin':
                    del self.items[i]
                    self.save_data()
                    return True, "删除成功"
                else:
                    return False, "无权删除他人的物品"
        return False, "物品不存在"

    def search_items(self, category, keyword):
        """
        搜索物品
        逻辑：先匹配分类，再在名称或描述中匹配关键字
        """
        results = []
        for item in self.items:
            if item['category'] == category:
                # 简单的模糊匹配
                if keyword == "" or (keyword in item['base']['name']) or (keyword in item['base']['desc']):
                    results.append(item)
        return results

# 为了在 models.py 内部使用 datetime，需要在头部补充导入
from datetime import datetime