
import { User, Item, ItemTypes, UserInfo } from '../types';
import { INITIAL_ITEM_TYPES, INITIAL_ADMIN } from '../constants';

class SystemDataService {
  private users: User[] = [];
  private items: Item[] = [];
  private itemTypes: ItemTypes = {};
  private currentUser: User | null = null;

  constructor() {
    this.loadData();
  }

  private loadData() {
    const data = localStorage.getItem('app_data');
    if (data) {
      try {
        const parsed = JSON.parse(data);
        this.users = parsed.users || [];
        this.items = parsed.items || [];
        this.itemTypes = parsed.item_types || {};
      } catch (e) {
        this.initDefaultData();
      }
    } else {
      this.initDefaultData();
    }
  }

  private initDefaultData() {
    this.itemTypes = { ...INITIAL_ITEM_TYPES };
    this.users = [{ ...INITIAL_ADMIN }];
    this.saveData();
  }

  private saveData() {
    const data = {
      users: this.users,
      items: this.items,
      item_types: this.itemTypes
    };
    localStorage.setItem('app_data', JSON.stringify(data));
  }

  register(username: string, password: string, contactInfo: UserInfo): { success: boolean; message: string } {
    if (this.users.some(u => u.username === username)) {
      return { success: false, message: "用户名已存在" };
    }
    const newUser: User = {
      username,
      password,
      role: 'user',
      info: contactInfo,
      approved: false
    };
    this.users.push(newUser);
    this.saveData();
    return { success: true, message: "注册成功，请等待管理员批准" };
  }

  login(username: string, password: string): { success: boolean; result?: string; message?: string } {
    const u = this.users.find(u => u.username === username && u.password === password);
    if (u) {
      if (u.role === 'user' && !u.approved) {
        return { success: false, message: "账户尚未被管理员批准，请稍候" };
      }
      this.currentUser = u;
      return { success: true, result: u.role };
    }
    return { success: false, message: "用户名或密码错误" };
  }

  logout() {
    this.currentUser = null;
  }

  getCurrentUser() {
    return this.currentUser;
  }

  getPendingUsers(): User[] {
    return this.users.filter(u => u.role === 'user' && !u.approved);
  }

  approveUser(username: string): boolean {
    const u = this.users.find(u => u.username === username);
    if (u) {
      u.approved = true;
      this.saveData();
      return true;
    }
    return false;
  }

  addItemType(typeName: string, attributes: string[]): { success: boolean; message: string } {
    if (this.itemTypes[typeName]) {
      return { success: false, message: "该类型已存在" };
    }
    this.itemTypes[typeName] = attributes;
    this.saveData();
    return { success: true, message: "添加成功" };
  }

  addItem(category: string, baseInfo: any, specificInfo: any): boolean {
    const itemId = this.items.length > 0 ? Math.max(...this.items.map(i => i.id)) + 1 : 1;
    const newItem: Item = {
      id: itemId,
      category,
      base: baseInfo,
      specific: specificInfo,
      owner: this.currentUser?.username || 'unknown',
      created_at: new Date().toISOString().replace('T', ' ').substring(0, 19)
    };
    this.items.push(newItem);
    this.saveData();
    return true;
  }

  deleteItem(itemId: number): { success: boolean; message: string } {
    const index = this.items.findIndex(i => i.id === itemId);
    if (index !== -1) {
      const item = this.items[index];
      if (item.owner === this.currentUser?.username || this.currentUser?.role === 'admin') {
        this.items.splice(index, 1);
        this.saveData();
        return { success: true, message: "删除成功" };
      }
      return { success: false, message: "无权删除他人的物品" };
    }
    return { success: false, message: "物品不存在" };
  }

  searchItems(category: string, keyword: string): Item[] {
    return this.items.filter(item => {
      const matchesCategory = category === "" || item.category === category;
      const matchesKeyword = keyword === "" || 
        item.base.name.toLowerCase().includes(keyword.toLowerCase()) || 
        item.base.desc.toLowerCase().includes(keyword.toLowerCase());
      return matchesCategory && matchesKeyword;
    });
  }

  getItemTypes(): ItemTypes {
    return this.itemTypes;
  }

  getAllItems(): Item[] {
    return this.items;
  }
}

export const storage = new SystemDataService();
