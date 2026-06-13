import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Users,
  Plus,
  Settings,
  Trash2,
  Shield,
  Clock,
  Mail,
  User,
} from 'lucide-react';
import { Card, CardBody } from '../components/UI/Card';
import { Button } from '../components/UI/Button';
import { Tag } from '../components/UI/Tag';
import { useStore } from '../store/useStore';
import { MemberRole } from '../types';

export const MemberManagement: React.FC = () => {
  const { projectId } = useParams();
  const { projects, users, addMember, updateMember, removeMember } = useStore();
  const [showAddMember, setShowAddMember] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [selectedRole, setSelectedRole] = useState<MemberRole>('editor');

  const project = projects.find((p) => p.id === projectId);

  useEffect(() => {
    if (!project && projectId) {
      const storedProjects = JSON.parse(localStorage.getItem('projects') || 'null');
      if (storedProjects) {
        const foundProject = storedProjects.find((p: any) => p.id === projectId);
        if (foundProject) {
          setCurrentProject(foundProject);
        }
      }
    }
  }, [project, projectId]);

  const setCurrentProject = (proj: any) => {
    const { setCurrentProject } = useStore.getState();
    setCurrentProject(proj);
  };

  if (!project) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-gray-500">项目不存在</p>
      </div>
    );
  }

  const handleAddMember = () => {
    if (!selectedUserId) {
      alert('请选择用户');
      return;
    }

    const existingMember = project.members.find(m => m.userId === selectedUserId);
    if (existingMember) {
      alert('该用户已在项目中');
      return;
    }

    const member = {
      userId: selectedUserId,
      projectId: project.id,
      role: selectedRole,
      permissions: selectedRole === 'editor' ? ['read', 'write'] : ['read'],
    };

    addMember(project.id, member);
    setShowAddMember(false);
    setSelectedUserId('');
    setSelectedRole('editor');
    alert('添加成功！');
  };

  const handleRoleChange = (memberId: string, newRole: MemberRole) => {
    updateMember(project.id, memberId, {
      role: newRole,
      permissions: newRole === 'editor' ? ['read', 'write'] : ['read'],
    });
  };

  const handleRemoveMember = (memberId: string) => {
    const member = project.members.find(m => m.userId === memberId);
    if (member?.role === 'owner') {
      alert('不能删除项目所有者');
      return;
    }

    if (confirm('确定要移除该成员吗？')) {
      removeMember(project.id, memberId);
    }
  };

  const getRoleLabel = (role: MemberRole) => {
    const labels = {
      owner: '所有者',
      editor: '编辑者',
      viewer: '查看者',
    };
    return labels[role];
  };

  const getRoleColor = (role: MemberRole) => {
    const colors = {
      owner: 'error' as const,
      editor: 'primary' as const,
      viewer: 'default' as const,
    };
    return colors[role];
  };

  const availableUsers = users.filter(
    u => !project.members.find(m => m.userId === u.id)
  );

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            成员权限
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {project.name} - 管理团队成员和权限
          </p>
        </div>
        <Button onClick={() => setShowAddMember(true)}>
          <Plus className="w-4 h-4 mr-2" />
          添加成员
        </Button>
      </div>

      <Card>
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
              <Users className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                团队成员
              </h2>
              <p className="text-sm text-gray-500">
                共 {project.members.length} 名成员
              </p>
            </div>
          </div>
        </div>
        <CardBody className="divide-y divide-gray-100 dark:divide-gray-800">
          {project.members.map((member) => {
            const user = users.find((u) => u.id === member.userId) || {
              id: member.userId,
              name: `用户 ${member.userId}`,
              email: 'user@example.com',
              avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${member.userId}`,
              role: 'viewer' as const,
            };

            return (
              <div
                key={member.userId}
                className="py-4 first:pt-0 last:pb-0 flex items-center justify-between"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="w-12 h-12 rounded-full border-2 border-primary"
                  />
                  <div>
                    <h3 className="font-medium text-gray-900 dark:text-white">
                      {user.name}
                    </h3>
                    <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                      <Mail className="w-4 h-4" />
                      <span>{user.email}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-gray-400" />
                    <select
                      value={member.role}
                      onChange={(e) =>
                        handleRoleChange(
                          member.userId,
                          e.target.value as MemberRole
                        )
                      }
                      disabled={member.role === 'owner'}
                      className="px-3 py-1 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm"
                    >
                      <option value="owner">所有者</option>
                      <option value="editor">编辑者</option>
                      <option value="viewer">查看者</option>
                    </select>
                  </div>

                  <Tag color={getRoleColor(member.role)}>
                    {getRoleLabel(member.role)}
                  </Tag>

                  {member.role !== 'owner' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveMember(member.userId)}
                    >
                      <Trash2 className="w-4 h-4 text-error" />
                    </Button>
                  )}
                </div>
              </div>
            );
          })}

          {project.members.length === 0 && (
            <div className="text-center py-12">
              <Users className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
              <p className="text-gray-500 dark:text-gray-400 mb-4">暂无成员</p>
              <Button onClick={() => setShowAddMember(true)}>
                <Plus className="w-4 h-4 mr-2" />
                添加成员
              </Button>
            </div>
          )}
        </CardBody>
      </Card>

      <Card>
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-warning/10 rounded-lg flex items-center justify-center">
              <Settings className="w-5 h-5 text-warning" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                权限说明
              </h2>
              <p className="text-sm text-gray-500">不同角色的权限说明</p>
            </div>
          </div>
        </div>
        <CardBody>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-4 bg-error/5 dark:bg-error/10 rounded-lg">
              <div className="flex items-center gap-2 mb-3">
                <Shield className="w-5 h-5 text-error" />
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  所有者
                </h3>
              </div>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li className="flex items-center gap-2">
                  <CheckIcon /> 完全控制项目
                </li>
                <li className="flex items-center gap-2">
                  <CheckIcon /> 管理团队成员
                </li>
                <li className="flex items-center gap-2">
                  <CheckIcon /> 删除项目
                </li>
                <li className="flex items-center gap-2">
                  <CheckIcon /> 所有编辑权限
                </li>
              </ul>
            </div>

            <div className="p-4 bg-primary/5 dark:bg-primary/10 rounded-lg">
              <div className="flex items-center gap-2 mb-3">
                <Shield className="w-5 h-5 text-primary" />
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  编辑者
                </h3>
              </div>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li className="flex items-center gap-2">
                  <CheckIcon /> 编辑接口文档
                </li>
                <li className="flex items-center gap-2">
                  <CheckIcon /> 提交变更申请
                </li>
                <li className="flex items-center gap-2">
                  <CheckIcon /> 使用调试工具
                </li>
                <li className="flex items-center gap-2">
                  <CheckIcon /> 查看所有接口
                </li>
              </ul>
            </div>

            <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <div className="flex items-center gap-2 mb-3">
                <Shield className="w-5 h-5 text-gray-400" />
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  查看者
                </h3>
              </div>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li className="flex items-center gap-2">
                  <CheckIcon /> 查看接口文档
                </li>
                <li className="flex items-center gap-2">
                  <CheckIcon /> 使用调试工具
                </li>
                <li className="flex items-center gap-2">
                  <CheckIcon /> 添加评论
                </li>
                <li className="flex items-center gap-2 text-gray-400">
                  <XIcon /> 不能编辑接口
                </li>
              </ul>
            </div>
          </div>
        </CardBody>
      </Card>

      {showAddMember && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                添加成员
              </h2>
            </div>
            <CardBody>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    选择用户
                  </label>
                  {availableUsers.length > 0 ? (
                    <select
                      value={selectedUserId}
                      onChange={(e) => setSelectedUserId(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                    >
                      <option value="">选择用户...</option>
                      {availableUsers.map((user) => (
                        <option key={user.id} value={user.id}>
                          {user.name} ({user.email})
                        </option>
                      ))}
                    </select>
                  ) : (
                    <p className="text-sm text-gray-500">所有用户都已在项目中</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    角色
                  </label>
                  <select
                    value={selectedRole}
                    onChange={(e) => setSelectedRole(e.target.value as MemberRole)}
                    className="w-full px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                  >
                    <option value="editor">编辑者</option>
                    <option value="viewer">查看者</option>
                  </select>
                </div>
              </div>
            </CardBody>
            <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setShowAddMember(false)}>
                取消
              </Button>
              <Button
                onClick={handleAddMember}
                disabled={!selectedUserId || availableUsers.length === 0}
              >
                添加
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

const CheckIcon = () => (
  <svg className="w-4 h-4 text-success" fill="currentColor" viewBox="0 20 20">
    <path
      fillRule="evenodd"
      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
      clipRule="evenodd"
    />
  </svg>
);

const XIcon = () => (
  <svg className="w-4 h-4 text-gray-400" fill="currentColor" viewBox="0 20 20">
    <path
      fillRule="evenodd"
      d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
      clipRule="evenodd"
    />
  </svg>
);
