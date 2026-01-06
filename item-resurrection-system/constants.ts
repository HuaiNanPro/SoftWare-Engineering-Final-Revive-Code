
import { ItemTypes, User } from './types';

export const INITIAL_ITEM_TYPES: ItemTypes = {
  "食品": ["保质期", "重量", "口味"],
  "书籍": ["作者", "出版社", "ISBN"],
  "电子产品": ["品牌", "型号", "购买日期"]
};

export const INITIAL_ADMIN: User = {
  username: "admin",
  password: "123",
  role: "admin",
  info: { address: "", phone: "", email: "" },
  approved: true
};
