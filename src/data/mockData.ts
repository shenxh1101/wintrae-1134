import { Project, ChangeRequest, User, Interface } from '../types';

export const mockUsers: User[] = [
  {
    id: '1',
    name: '张明',
    email: 'zhangming@example.com',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=zhangming',
    role: 'admin',
  },
  {
    id: '2',
    name: '李华',
    email: 'lihua@example.com',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=lihua',
    role: 'developer',
  },
  {
    id: '3',
    name: '王芳',
    email: 'wangfang@example.com',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=wangfang',
    role: 'tester',
  },
  {
    id: '4',
    name: '刘强',
    email: 'liuqiang@example.com',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=liuqiang',
    role: 'product',
  },
];

export const currentUser: User = mockUsers[0];

const createMockInterface = (
  id: string,
  name: string,
  path: string,
  method: Interface['method'],
  status: Interface['status'],
  moduleId: string
): Interface => ({
  id,
  moduleId,
  name,
  path,
  method,
  description: `${name}接口，用于${name}`,
  parameters: [
    {
      id: `${id}-p1`,
      name: 'id',
      type: 'string',
      location: 'path',
      required: true,
      description: '用户ID',
      example: '12345',
    },
    {
      id: `${id}-p2`,
      name: 'page',
      type: 'number',
      location: 'query',
      required: false,
      description: '页码',
      example: '1',
    },
  ],
  responses: [
    {
      id: `${id}-r1`,
      statusCode: 200,
      description: '成功响应',
      schema: [],
      example: '{"code": 200, "message": "success", "data": {}}',
    },
    {
      id: `${id}-r2`,
      statusCode: 400,
      description: '参数错误',
      schema: [],
      example: '{"code": 400, "message": "参数错误", "data": null}',
    },
  ],
  status,
  version: 1,
  createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
  updatedAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
});

export const mockProjects: Project[] = [
  {
    id: '1',
    name: '用户中心',
    description: '用户认证、权限管理、个人信息管理',
    modules: [
      {
        id: '1-1',
        projectId: '1',
        name: '认证模块',
        description: '登录注册相关接口',
        order: 1,
        interfaces: [
          createMockInterface('int-1', '用户登录', '/api/auth/login', 'POST', 'published', '1-1'),
          createMockInterface('int-2', '用户注册', '/api/auth/register', 'POST', 'published', '1-1'),
          createMockInterface('int-3', '退出登录', '/api/auth/logout', 'POST', 'published', '1-1'),
        ],
      },
      {
        id: '1-2',
        projectId: '1',
        name: '用户信息',
        description: '用户信息管理',
        order: 2,
        interfaces: [
          createMockInterface('int-4', '获取用户信息', '/api/user/info', 'GET', 'published', '1-2'),
          createMockInterface('int-5', '更新用户信息', '/api/user/update', 'PUT', 'pending_review', '1-2'),
          createMockInterface('int-6', '修改密码', '/api/user/password', 'PUT', 'draft', '1-2'),
        ],
      },
    ],
    members: [
      { userId: '1', projectId: '1', role: 'owner', permissions: ['read', 'write', 'admin'] },
      { userId: '2', projectId: '1', role: 'editor', permissions: ['read', 'write'] },
      { userId: '3', projectId: '1', role: 'viewer', permissions: ['read'] },
    ],
    createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: '2',
    name: '订单系统',
    description: '订单创建、查询、支付、退款',
    modules: [
      {
        id: '2-1',
        projectId: '2',
        name: '订单管理',
        description: '订单 CRUD 操作',
        order: 1,
        interfaces: [
          createMockInterface('int-7', '创建订单', '/api/order/create', 'POST', 'published', '2-1'),
          createMockInterface('int-8', '查询订单', '/api/order/list', 'GET', 'published', '2-1'),
          createMockInterface('int-9', '订单详情', '/api/order/:id', 'GET', 'published', '2-1'),
        ],
      },
      {
        id: '2-2',
        projectId: '2',
        name: '支付模块',
        description: '支付相关接口',
        order: 2,
        interfaces: [
          createMockInterface('int-10', '发起支付', '/api/pay/create', 'POST', 'pending_review', '2-1'),
          createMockInterface('int-11', '支付回调', '/api/pay/callback', 'POST', 'draft', '2-1'),
        ],
      },
    ],
    members: [
      { userId: '1', projectId: '2', role: 'owner', permissions: ['read', 'write', 'admin'] },
      { userId: '2', projectId: '2', role: 'editor', permissions: ['read', 'write'] },
      { userId: '4', projectId: '2', role: 'editor', permissions: ['read', 'write'] },
    ],
    createdAt: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: '3',
    name: '商品中心',
    description: '商品管理、分类、搜索',
    modules: [
      {
        id: '3-1',
        projectId: '3',
        name: '商品管理',
        description: '商品基本信息',
        order: 1,
        interfaces: [
          createMockInterface('int-12', '商品列表', '/api/product/list', 'GET', 'published', '3-1'),
          createMockInterface('int-13', '商品详情', '/api/product/:id', 'GET', 'published', '3-1'),
          createMockInterface('int-14', '搜索商品', '/api/product/search', 'GET', 'pending_review', '3-1'),
        ],
      },
    ],
    members: [
      { userId: '2', projectId: '3', role: 'owner', permissions: ['read', 'write', 'admin'] },
      { userId: '3', projectId: '3', role: 'editor', permissions: ['read', 'write'] },
    ],
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

export const mockChanges: ChangeRequest[] = [
  {
    id: 'cr-1',
    interfaceId: 'int-5',
    interfaceName: '更新用户信息',
    applicant: '2',
    applicantInfo: mockUsers[1],
    changes: {
      before: {
        parameters: [
          {
            id: 'old-p1',
            name: 'username',
            type: 'string',
            location: 'body',
            required: true,
            description: '用户名',
            example: 'zhangsan',
          },
        ],
      },
      after: {
        parameters: [
          {
            id: 'new-p1',
            name: 'username',
            type: 'string',
            location: 'body',
            required: true,
            description: '用户名（支持emoji）',
            example: 'zhangsan',
          },
          {
            id: 'new-p2',
            name: 'nickname',
            type: 'string',
            location: 'body',
            required: false,
            description: '昵称',
            example: '张三',
          },
        ],
      },
    },
    status: 'pending',
    comments: [
      {
        id: 'c-1',
        targetId: 'cr-1',
        targetType: 'change',
        content: '建议增加 nickname 字段，支持用户设置昵称',
        author: mockUsers[3],
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: 'c-2',
        targetId: 'cr-1',
        targetType: 'change',
        content: '已添加 nickname 字段，请确认',
        author: mockUsers[1],
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      },
    ],
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'cr-2',
    interfaceId: 'int-10',
    interfaceName: '发起支付',
    applicant: '2',
    applicantInfo: mockUsers[1],
    changes: {
      before: {
        path: '/api/pay/create',
        description: '发起支付',
      },
      after: {
        path: '/api/pay/create',
        description: '发起支付（新增支付方式参数）',
        parameters: [
          {
            id: 'pay-p1',
            name: 'amount',
            type: 'number',
            location: 'body',
            required: true,
            description: '支付金额',
            example: '100.00',
          },
          {
            id: 'pay-p2',
            name: 'paymentMethod',
            type: 'string',
            location: 'body',
            required: true,
            description: '支付方式：alipay/wechat/card',
            example: 'alipay',
          },
        ],
      },
    },
    status: 'pending',
    comments: [],
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
];
