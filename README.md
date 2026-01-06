# 物品复活系统 (Item Resurrection System) v2.0

> **2024年秋季学期 软件工程课程大作业**

![Python](https://img.shields.io/badge/Python-3.8%2B-blue)
![GUI](https://img.shields.io/badge/GUI-Tkinter-yellow)
![Architecture](https://img.shields.io/badge/Architecture-MVC-green)
![Status](https://img.shields.io/badge/Status-Completed-success)

## 👤 作者信息 (Author)
- **姓名**: 帅哲
- **学号**: 521431910032
- **课程**: 软件工程 (Software Engineering)
- **指导教师**: 曹健 教授

---

## 📖 项目背景与目标
**“物品复活”** 是一个面向校园场景的物品全生命周期管理平台。针对大学生毕业季或校区搬迁时产生的“弃之可惜，留之无地”的闲置物品问题，提供了一个规范化的流转渠道。

本项目旨在通过软件工程的方法论，实现一个具有**高内聚低耦合**架构的桌面应用程序，重点解决了物品分类多样性带来的数据存储与展示难题。

---

## 🌟 核心亮点 (Key Features)

### 1. 严格的 MVC 架构设计
摒弃了脚本式的编程习惯，本项目严格遵循 **Model-View-Controller** 设计模式：
- **Model (`models.py`)**: 负责数据的 CRUD、JSON 持久化存储、业务规则校验（如用户审批逻辑）。
- **View (`ui.py`)**: 基于 `Tkinter` 的 GUI 封装，只负责绘图与用户交互，不包含业务逻辑。
- **Controller (`main.py`)**: 程序入口与事件驱动中心。

### 2. 动态属性绑定 (Dynamic Attribute Binding)
这是本系统的核心创新点。不同于传统的固定字段数据库，本系统支持**元数据驱动**的表单生成：
- 管理员定义“书籍”类型拥有 `[作者, ISBN]`，定义“食品”类型拥有 `[保质期, 重量]`。
- **动态 GUI**: 当用户在发布页面切换分类时，界面会根据元数据自动渲染出完全不同的输入控件。
- **动态存储**: 底层采用非结构化的 JSON 方案灵活存储差异化数据。

### 3. 基于角色的权限控制 (RBAC)
- **管理员 (Admin)**: 拥有上帝视角，负责定义物品类型元数据，以及审批新注册的用户。
- **普通用户 (User)**: 注册后需经管理员审批方可激活，保障社区环境安全。

---

## 🛠️ 安装与运行 (Installation)

本项目零依赖（Zero-Dependency），无需安装复杂的数据库或第三方库，开箱即用。

1. **环境要求**: Python 3.8 或更高版本。
2. **下载代码**:
   ```bash
   git clone [ https://github.com/HuaiNanPro/SoftWare-Engineering-Final-Revive-Code.git)
   cd Item-Resurrection
