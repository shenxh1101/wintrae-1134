# 接口管理平台 - 技术架构文档

## 1. 架构设计

### 1.1 整体架构

```mermaid
graph TB
    subgraph 前端层
        A[React 应用]
    end
    
    subgraph 数据层
        B[Mock Data Store]
        C[LocalStorage]
    end
    
    A --> B
    A --> C
    
    style A fill:#3B82F6
    style B fill:#10B981
    style C fill:#F59E0B
```

## 2. 技术选型

### 2.1 前端技术栈

- **框架**：React 18 + TypeScript
- **构建工具**：Vite
- **样式方案**：Tailwind CSS
- **路由管理**：React Router v6
- **状态管理**：React Context + useReducer
- **代码编辑器**：Monaco Editor（用于接口参数编辑）
- **数据可视化**：Recharts（用于统计图表）

### 2.2 数据存储

- **模拟数据**：使用 JavaScript 对象模拟后端数据
- **本地存储**：LocalStorage 持久化用户数据和偏好设置
- **初始数据**：预置示例项目和接口数据

### 2.3 依赖版本

```json
{
  "react": "^18.2.0",
  "react-dom": "^18.2.0",
  "react-router-dom": "^6.20.0",
  "typescript": "^5.3.0",
  "vite": "^5.0.0",
  "tailwindcss": "^3.3.0",
  "@monaco-editor/react": "^4.6.0",
  "recharts": "^2.10.0",
  "lucide-react": "^0.294.0",
  "@dnd-kit/core": "^6.1.0"
}
```

## 3. 路由定义

| 路由 | 页面 | 功能描述 |
|------|------|---------|
| / | 首页仪表盘 | 统计概览、最近更新、快捷入口 |
| /projects | 项目空间 | 项目列表、创建项目 |
| /projects/:projectId | 项目详情 | 模块管理、环境配置 |
| /projects/:projectId/interfaces | 接口目录 | 接口列表、筛选搜索 |
| /projects/:projectId/interfaces/:interfaceId | 接口详情 | 参数编辑、调试记录 |
| /projects/:projectId/interfaces/:interfaceId/debug | 调试工具 | 发送请求、查看响应 |
| /projects/:projectId/changes | 变更评审 | 变更申请列表、版本对比 |
| /projects/:projectId/changes/:changeId | 变更详情 | 评论讨论、审批流程 |
| /projects/:projectId/members | 成员权限 | 成员管理、权限配置 |
| /settings | 全局设置 | 主题切换、个人信息 |

## 4. 核心组件架构

### 4.1 组件树

```
App
├── Layout
│   ├── Sidebar（导航栏）
│   ├── Header（顶栏）
│   └── MainContent（主内容区）
├── Pages
│   ├── Dashboard（首页仪表盘）
│   ├── ProjectList（项目列表）
│   ├── ProjectDetail（项目详情）
│   ├── InterfaceList（接口目录）
│   ├── InterfaceEditor（接口编辑器）
│   ├── DebugPanel（调试面板）
│   ├── ChangeReview（变更评审）
│   └── MemberManagement（成员管理）
└── Components
    ├── UI（通用组件）
    │   ├── Button
    │   ├── Card
    │   ├── Modal
    │   ├── Table
    │   ├── Form
    │   └── Tag
    ├── InterfaceEditor
    │   ├── ParameterForm
    │   ├── ResponseEditor
    │   └── CodePreview
    ├── DebugPanel
    │   ├── RequestBuilder
    │   └── ResponseViewer
    └── ChangeReview
        ├── DiffViewer
        └── CommentThread
```

## 5. 数据模型

### 5.1 数据结构定义

```typescript
interface Project {
  id: string;
  name: string;
  description: string;
  modules: Module[];
  members: Member[];
  createdAt: string;
  updatedAt: string;
}

interface Module {
  id: string;
  projectId: string;
  name: string;
  description: string;
  order: number;
  interfaces: Interface[];
}

interface Interface {
  id: string;
  moduleId: string;
  name: string;
  path: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  description: string;
  parameters: Parameter[];
  responses: Response[];
  status: 'draft' | 'pending_review' | 'published' | 'deprecated';
  version: number;
  debugRecords: DebugRecord[];
  createdAt: string;
  updatedAt: string;
}

interface Parameter {
  id: string;
  name: string;
  type: 'string' | 'number' | 'boolean' | 'object' | 'array';
  location: 'path' | 'query' | 'header' | 'body';
  required: boolean;
  description: string;
  example: string;
}

interface Response {
  id: string;
  statusCode: number;
  description: string;
  schema: Parameter[];
  example: string;
}

interface DebugRecord {
  id: string;
  interfaceId: string;
  request: {
    method: string;
    url: string;
    headers: Record<string, string>;
    body: string;
  };
  response: {
    status: number;
    headers: Record<string, string>;
    body: string;
    time: number;
  };
  createdBy: string;
  createdAt: string;
}

interface ChangeRequest {
  id: string;
  interfaceId: string;
  applicant: string;
  changes: {
    before: Partial<Interface>;
    after: Partial<Interface>;
  };
  status: 'draft' | 'pending' | 'approved' | 'rejected' | 'published';
  comments: Comment[];
  createdAt: string;
  updatedAt: string;
}

interface Comment {
  id: string;
  targetId: string;
  targetType: 'interface' | 'change';
  content: string;
  author: User;
  createdAt: string;
}

interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: 'admin' | 'developer' | 'tester' | 'product';
}

interface Member {
  userId: string;
  projectId: string;
  role: 'owner' | 'editor' | 'viewer';
  permissions: string[];
}
```

## 6. 状态管理

### 6.1 Context 结构

```typescript
// 全局状态
- AuthContext：用户认证状态
- ThemeContext：主题偏好
- ProjectContext：当前项目和模块数据
- InterfaceContext：当前编辑的接口数据
- NotificationContext：通知和消息
```

### 6.2 LocalStorage 结构

```typescript
{
  "user": User,
  "theme": "light" | "dark",
  "recentProjects": string[],
  "favoriteInterfaces": string[],
  "draftChanges": ChangeRequest[]
}
```

## 7. 页面功能详细设计

### 7.1 首页仪表盘

- 统计卡片：接口总数、待评审数、已发布数、团队成员数
- 最近更新列表：显示最近修改的接口和变更
- 快捷操作：新建接口、提交变更、成员邀请

### 7.2 项目空间

- 项目卡片展示：项目名称、描述、成员头像、接口数量、更新时间
- 创建项目：弹窗表单，填写项目名称和描述
- 项目搜索：按名称或关键词搜索

### 7.3 接口目录

- 表格展示：接口名称、路径、方法、状态、负责人、更新时间
- 状态筛选：全部、草稿、待评审、已发布、已废弃
- 方法筛选：GET、POST、PUT、DELETE、PATCH
- 批量操作：批量导出、批量删除

### 7.4 参数编辑

- 基本信息：接口名称、路径、方法、描述
- 请求参数：
  - Path 参数：URL 路径参数
  - Query 参数：URL 查询参数
  - Header 参数：请求头参数
  - Body 参数：请求体参数（JSON 格式编辑器）
- 返回参数：
  - 成功响应：200/201 状态码
  - 错误响应：400/401/403/404/500 状态码
- 字段标记：必填/可选、类型、示例值、说明

### 7.5 调试记录

- 请求构建：选择方法、填写 URL、添加参数
- 请求发送：发送测试请求，显示响应时间和状态码
- 响应查看：格式化 JSON、语法高亮、响应时间
- 调用说明：自动生成 cURL、JavaScript、Python 代码示例
- 历史记录：保存调试记录，对比历史结果

### 7.6 变更评审

- 变更列表：变更申请、申请人、状态、时间
- 版本对比：
  - 左右分栏对比
  - 差异高亮（绿色新增、红色删除）
  - 行号对齐
- 评论讨论：
  - 实时评论
  - @提及成员
  - 评论时间线
- 审批操作：通过、拒绝、返回修改

### 7.7 成员权限

- 成员列表：成员头像、名称、角色、最后活跃时间
- 角色管理：所有者、编辑者、查看者
- 权限配置：
  - 接口管理权限
  - 成员管理权限
  - 变更审批权限
  - 导出权限

## 8. 性能优化

- 代码分割：按路由动态加载页面组件
- 虚拟列表：接口列表使用虚拟滚动
- 防抖搜索：搜索输入防抖处理
- 缓存策略：LocalStorage 缓存常用数据
- 懒加载：图片和大型组件懒加载
