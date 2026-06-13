import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Plus,
  Settings,
  Users,
  FileText,
  FolderKanban,
  ChevronRight,
  MoreVertical,
  ArrowLeft,
} from 'lucide-react';
import { Card, CardBody } from '../components/UI/Card';
import { Button } from '../components/UI/Button';
import { useStore } from '../store/useStore';

export const ProjectDetail: React.FC = () => {
  const { projectId } = useParams();
  const { projects, setCurrentProject, addModule } = useStore();
  const [showAddModule, setShowAddModule] = useState(false);
  const [newModule, setNewModule] = useState({ name: '', description: '' });

  const project = projects.find((p) => p.id === projectId);

  React.useEffect(() => {
    if (project) {
      setCurrentProject(project);
    }
  }, [project, setCurrentProject]);

  if (!project) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-gray-500">项目不存在</p>
      </div>
    );
  }

  const handleAddModule = () => {
    if (newModule.name.trim()) {
      const module = {
        id: `mod-${Date.now()}`,
        projectId: project.id,
        name: newModule.name,
        description: newModule.description,
        order: project.modules.length + 1,
        interfaces: [],
      };
      addModule(project.id, module);
      setNewModule({ name: '', description: '' });
      setShowAddModule(false);
    }
  };

  const totalInterfaces = project.modules.reduce(
    (sum, m) => sum + m.interfaces.length,
    0
  );

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center gap-4 mb-6">
        <Link to="/projects">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="w-4 h-4 mr-2" />
            返回
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            {project.name}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">{project.description}</p>
        </div>
        <div className="flex gap-2">
          <Link to={`/projects/${project.id}/members`}>
            <Button variant="secondary">
              <Users className="w-4 h-4 mr-2" />
              成员管理
            </Button>
          </Link>
          <Button variant="secondary">
            <Settings className="w-4 h-4 mr-2" />
            设置
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardBody className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-primary to-blue-400 rounded-xl flex items-center justify-center">
              <FileText className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm text-gray-500">接口总数</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {totalInterfaces}
              </p>
            </div>
          </CardBody>
        </Card>
        <Card>
          <CardBody className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-success to-emerald-400 rounded-xl flex items-center justify-center">
              <FolderKanban className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm text-gray-500">模块数量</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {project.modules.length}
              </p>
            </div>
          </CardBody>
        </Card>
        <Card>
          <CardBody className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-400 rounded-xl flex items-center justify-center">
              <Users className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm text-gray-500">团队成员</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {project.members.length}
              </p>
            </div>
          </CardBody>
        </Card>
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">模块列表</h2>
        <Button onClick={() => setShowAddModule(true)}>
          <Plus className="w-4 h-4 mr-2" />
          添加模块
        </Button>
      </div>

      <div className="space-y-4">
        {project.modules.map((module) => (
          <Card key={module.id}>
            <CardBody>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                    <FolderKanban className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      {module.name}
                    </h3>
                    <p className="text-sm text-gray-500">{module.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Link to={`/projects/${project.id}/interfaces?module=${module.id}`}>
                    <Button variant="secondary" size="sm">
                      <FileText className="w-4 h-4 mr-2" />
                      查看接口
                    </Button>
                  </Link>
                  <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">
                    <MoreVertical className="w-4 h-4 text-gray-400" />
                  </button>
                </div>
              </div>

              {module.interfaces.length > 0 && (
                <div className="border-t border-gray-100 dark:border-gray-800 pt-4">
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    接口列表 ({module.interfaces.length})
                  </p>
                  <div className="space-y-2">
                    {module.interfaces.slice(0, 3).map((int) => (
                      <Link
                        key={int.id}
                        to={`/projects/${project.id}/interfaces/${int.id}`}
                        className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                      >
                        <span
                          className={`px-2 py-1 text-xs font-bold rounded ${
                            int.method === 'GET'
                              ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                              : int.method === 'POST'
                              ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                              : int.method === 'PUT'
                              ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'
                              : int.method === 'DELETE'
                              ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                              : 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400'
                          }`}
                        >
                          {int.method}
                        </span>
                        <span className="flex-1 text-sm text-gray-900 dark:text-white">
                          {int.name}
                        </span>
                        <span className="text-xs text-gray-500 font-mono">{int.path}</span>
                        <ChevronRight className="w-4 h-4 text-gray-400" />
                      </Link>
                    ))}
                    {module.interfaces.length > 3 && (
                      <Link
                        to={`/projects/${project.id}/interfaces?module=${module.id}`}
                        className="block text-center text-sm text-primary hover:text-primary-600 py-2"
                      >
                        查看全部 {module.interfaces.length} 个接口
                      </Link>
                    )}
                  </div>
                </div>
              )}
            </CardBody>
          </Card>
        ))}

        {project.modules.length === 0 && (
          <Card>
            <CardBody className="text-center py-12">
              <FolderKanban className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
              <p className="text-gray-500 dark:text-gray-400 mb-4">暂无模块</p>
              <Button onClick={() => setShowAddModule(true)}>
                <Plus className="w-4 h-4 mr-2" />
                添加第一个模块
              </Button>
            </CardBody>
          </Card>
        )}
      </div>

      {showAddModule && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                添加模块
              </h2>
            </div>
            <CardBody className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  模块名称
                </label>
                <input
                  type="text"
                  value={newModule.name}
                  onChange={(e) => setNewModule({ ...newModule, name: e.target.value })}
                  placeholder="输入模块名称"
                  className="w-full px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  模块描述
                </label>
                <textarea
                  value={newModule.description}
                  onChange={(e) =>
                    setNewModule({ ...newModule, description: e.target.value })
                  }
                  placeholder="输入模块描述"
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 bg-white dark:bg-gray-800 text-gray-900 dark:text-white resize-none"
                />
              </div>
            </CardBody>
            <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setShowAddModule(false)}>
                取消
              </Button>
              <Button onClick={handleAddModule}>添加</Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
