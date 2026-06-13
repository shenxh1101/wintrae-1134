import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  Search,
  Plus,
  MoreVertical,
  Copy,
  Trash2,
  Edit,
  Download,
  FolderKanban,
} from 'lucide-react';
import { Card } from '../components/UI/Card';
import { Button } from '../components/UI/Button';
import { InterfaceStatusTag, MethodTag } from '../components/UI/Tag';
import { useStore } from '../store/useStore';
import { InterfaceStatus } from '../types';

export const InterfaceList: React.FC = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { projects, setCurrentProject } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<InterfaceStatus | 'all'>('all');
  const [methodFilter, setMethodFilter] = useState<string>('all');
  const [selectedProjectId, setSelectedProjectId] = useState<string>(projectId || '');

  useEffect(() => {
    if (projectId) {
      setSelectedProjectId(projectId);
      const project = projects.find(p => p.id === projectId);
      if (project) {
        setCurrentProject(project);
      }
    }
  }, [projectId, projects, setCurrentProject]);

  const handleProjectChange = (newProjectId: string) => {
    setSelectedProjectId(newProjectId);
    if (newProjectId) {
      navigate(`/projects/${newProjectId}/interfaces`);
    } else {
      navigate('/interfaces');
    }
  };

  const selectedProject = projects.find(p => p.id === selectedProjectId);

  const allInterfaces = selectedProjectId
    ? (selectedProject?.modules.flatMap((m) =>
        m.interfaces.map((int) => ({ ...int, moduleName: m.name, projectName: selectedProject.name }))
      ) || [])
    : projects.flatMap(p =>
        p.modules.flatMap(m =>
          m.interfaces.map(int => ({ ...int, moduleName: m.name, projectName: p.name }))
        )
      );

  const filteredInterfaces = allInterfaces.filter((int) => {
    const matchesSearch =
      int.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      int.path.toLowerCase().includes(searchTerm.toLowerCase()) ||
      int.description.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || int.status === statusFilter;
    const matchesMethod = methodFilter === 'all' || int.method === methodFilter;

    return matchesSearch && matchesStatus && matchesMethod;
  });

  const statusOptions: Array<{ value: InterfaceStatus | 'all'; label: string }> = [
    { value: 'all', label: '全部状态' },
    { value: 'draft', label: '草稿' },
    { value: 'pending_review', label: '待评审' },
    { value: 'published', label: '已发布' },
    { value: 'deprecated', label: '已废弃' },
  ];

  const methodOptions = [
    { value: 'all', label: '全部方法' },
    { value: 'GET', label: 'GET' },
    { value: 'POST', label: 'POST' },
    { value: 'PUT', label: 'PUT' },
    { value: 'DELETE', label: 'DELETE' },
    { value: 'PATCH', label: 'PATCH' },
  ];

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            接口目录
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {selectedProject ? `${selectedProject.name} - ` : '全部项目 - '}
            共 {filteredInterfaces.length} 个接口
          </p>
        </div>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          添加接口
        </Button>
      </div>

      <Card>
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="搜索接口名称、路径或描述..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              />
            </div>
            <div className="flex gap-2">
              <select
                value={selectedProjectId}
                onChange={(e) => handleProjectChange(e.target.value)}
                className="px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              >
                <option value="">全部项目</option>
                {projects.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as InterfaceStatus | 'all')}
                className="px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              >
                {statusOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <select
                value={methodFilter}
                onChange={(e) => setMethodFilter(e.target.value)}
                className="px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              >
                {methodOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <Button variant="secondary">
                <Download className="w-4 h-4 mr-2" />
                导出
              </Button>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-800/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  接口名称
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  方法路径
                </th>
                {!selectedProjectId && (
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    项目
                  </th>
                )}
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  模块
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  状态
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  版本
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  更新时间
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  操作
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-100 dark:divide-gray-800">
              {filteredInterfaces.map((int) => (
                <tr
                  key={int.id}
                  className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                >
                  <td className="px-6 py-4">
                    <Link
                      to={`/projects/${int.moduleId.split('-')[0]}/interfaces/${int.id}`}
                      className="text-sm font-medium text-gray-900 dark:text-white hover:text-primary"
                    >
                      {int.name}
                    </Link>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <MethodTag method={int.method} />
                      <span className="text-sm text-gray-600 dark:text-gray-400 font-mono">
                        {int.path}
                      </span>
                    </div>
                  </td>
                  {!selectedProjectId && (
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <FolderKanban className="w-4 h-4 text-primary" />
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          {int.projectName}
                        </span>
                      </div>
                    </td>
                  )}
                  <td className="px-6 py-4">
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {int.moduleName}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <InterfaceStatusTag status={int.status} />
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      v{int.version}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {new Date(int.updatedAt).toLocaleDateString('zh-CN')}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Link to={`/projects/${int.moduleId.split('-')[0]}/interfaces/${int.id}`}>
                        <Button variant="ghost" size="sm">
                          <Edit className="w-4 h-4" />
                        </Button>
                      </Link>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => navigator.clipboard.writeText(int.path)}
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Trash2 className="w-4 h-4 text-error" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredInterfaces.length === 0 && (
            <div className="text-center py-12">
              <FolderKanban className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
              <p className="text-gray-500 dark:text-gray-400">没有找到匹配的接口</p>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};
