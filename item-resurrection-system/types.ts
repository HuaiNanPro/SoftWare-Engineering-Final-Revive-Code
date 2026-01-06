
export type Role = 'user' | 'admin';

export interface UserInfo {
  address: string;
  phone: string;
  email: string;
}

export interface User {
  username: string;
  password?: string;
  role: Role;
  info: UserInfo;
  approved: boolean;
}

export interface ItemBaseInfo {
  name: string;
  desc: string;
  address: string;
  phone: string;
  email: string;
}

export interface Item {
  id: number;
  category: string;
  base: ItemBaseInfo;
  specific: Record<string, string>;
  owner: string;
  created_at: string;
}

export interface ItemTypes {
  [key: string]: string[];
}
