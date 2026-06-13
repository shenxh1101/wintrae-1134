export type InterfaceStatus = 'draft' | 'pending_review' | 'published' | 'deprecated';
export type ChangeStatus = 'draft' | 'pending' | 'approved' | 'rejected' | 'published';
export type UserRole = 'admin' | 'developer' | 'tester' | 'product';
export type MemberRole = 'owner' | 'editor' | 'viewer';
export type ParameterType = 'string' | 'number' | 'boolean' | 'object' | 'array';
export type ParameterLocation = 'path' | 'query' | 'header' | 'body';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: UserRole;
}

export interface Member {
  userId: string;
  projectId: string;
  role: MemberRole;
  permissions: string[];
  user?: User;
}

export interface Parameter {
  id: string;
  name: string;
  type: ParameterType;
  location: ParameterLocation;
  required: boolean;
  description: string;
  example: string;
}

export interface Response {
  id: string;
  statusCode: number;
  description: string;
  schema: Parameter[];
  example: string;
}

export interface Interface {
  id: string;
  moduleId: string;
  name: string;
  path: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  description: string;
  parameters: Parameter[];
  responses: Response[];
  status: InterfaceStatus;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface Module {
  id: string;
  projectId: string;
  name: string;
  description: string;
  order: number;
  interfaces: Interface[];
}

export interface Project {
  id: string;
  name: string;
  description: string;
  modules: Module[];
  members: Member[];
  createdAt: string;
  updatedAt: string;
}

export interface DebugRecord {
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

export interface Comment {
  id: string;
  targetId: string;
  targetType: 'interface' | 'change';
  content: string;
  author: User;
  action?: 'comment' | 'approve' | 'reject' | 'publish' | 'assign';
  createdAt: string;
}

export interface ChangeRequest {
  id: string;
  interfaceId: string;
  interfaceName?: string;
  interfacePath?: string;
  interfaceMethod?: string;
  applicant: string;
  applicantInfo?: User;
  reviewer?: string;
  reviewerInfo?: User;
  changes: {
    before: Partial<Interface>;
    after: Partial<Interface>;
  };
  status: ChangeStatus;
  comments: Comment[];
  createdAt: string;
  updatedAt: string;
  lastActionAt?: string;
  lastActionBy?: string;
}
