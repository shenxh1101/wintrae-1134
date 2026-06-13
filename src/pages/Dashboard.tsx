import React from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  GitPullRequest,
  Users,
  TrendingUp,
  Clock,
  ArrowRight,
  Plus,
  FolderKanban,
} from 'lucide-react';
import { Card, CardBody } from '../components/UI/Card';
import { Button } from '../components/UI/Button';
import { InterfaceStatusTag, ChangeStatusTag } from '../components/UI/Tag';
import { useStore } from '../store/useStore';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer } from 'recharts';

const data = [
  { name: '周一', interfaces: 12 },
  { name: '周二', interfaces: 19 },
  { name: '周三', interfaces: 15 },
  { name: '周四', interfaces: 22 },
  { name: '周五', interfaces: 18 },
  { name: '周六', interfaces: 8 },
  { name: '周日', interfaces: 5 },
];

export const Dashboard: React.FC = () => {
  const { projects, changeRequests, users, currentUser } = useStore();

  const totalInterfaces = projects.reduce(
    (sum, p) => sum + p.modules.reduce((s, m) => s + m.interfaces.length, 0),
    0
  );

  const pendingChanges = changeRequests.filter((c) => c.status === 'pending').length;

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            欢迎回来，{currentUser.name}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            这是您的接口管理平台仪表盘
          </p>
        </div>
        <Link to="/projects">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            新建项目
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="overflow-hidden">
          <CardBody>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">接口总数</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">{totalInterfaces}</p>
                <p className="text-xs text-success mt-1 flex items-center">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  +12% 本周
                </p>
              </div>
              <div className="w-16 h-16 bg-gradient-to-br from-primary to-blue-400 rounded-2xl flex items-center justify-center shadow-lg shadow-primary/30">
                <FileText className="w-8 h-8 text-white" />
              </div>
            </div>
          </CardBody>
        </Card>

        <Card className="overflow-hidden">
          <CardBody>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">待评审</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">{pendingChanges}</p>
                <p className="text-xs text-warning mt-1 flex items-center">
                  <Clock className="w-3 h-3 mr-1" />
                  需要处理
                </p>
              </div>
              <div className="w-16 h-16 bg-gradient-to-br from-warning to-amber-400 rounded-2xl flex items-center justify-center shadow-lg shadow-warning/30">
                <GitPullRequest className="w-8 h-8 text-white" />
              </div>
            </div>
          </CardBody>
        </Card>

        <Card className="overflow-hidden">
          <CardBody>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">项目数量</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">{projects.length}</p>
                <p className="text-xs text-gray-500 mt-1 flex items-center">
                  <FolderKanban className="w-3 h-3 mr-1" />
                  活跃项目
                </p>
              </div>
              <div className="w-16 h-16 bg-gradient-to-br from-success to-emerald-400 rounded-2xl flex items-center justify-center shadow-lg shadow-success/30">
                <FolderKanban className="w-8 h-8 text-white" />
              </div>
            </div>
          </CardBody>
        </Card>

        <Card className="overflow-hidden">
          <CardBody>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">团队成员</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">{users.length}</p>
                <p className="text-xs text-primary mt-1 flex items-center">
                  <Users className="w-3 h-3 mr-1" />
                  在线协作
                </p>
              </div>
              <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-400 rounded-2xl flex items-center justify-center shadow-lg shadow-purple-500/30">
                <Users className="w-8 h-8 text-white" />
              </div>
            </div>
          </CardBody>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              接口更新趋势
            </h2>
          </div>
          <CardBody>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data}>
                  <XAxis dataKey="name" stroke="#9CA3AF" />
                  <YAxis stroke="#9CA3AF" />
                  <Bar dataKey="interfaces" fill="#3B82F6" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardBody>
        </Card>

        <Card>
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              快速操作
            </h2>
          </div>
          <CardBody className="space-y-3">
            <Link to="/projects">
              <Button variant="secondary" className="w-full justify-start">
                <FolderKanban className="w-4 h-4 mr-2" />
                创建新项目
                <ArrowRight className="w-4 h-4 ml-auto" />
              </Button>
            </Link>
            <Link to="/changes">
              <Button variant="secondary" className="w-full justify-start">
                <GitPullRequest className="w-4 h-4 mr-2" />
                查看变更申请
                <ArrowRight className="w-4 h-4 ml-auto" />
              </Button>
            </Link>
            <Link to="/interfaces">
              <Button variant="secondary" className="w-full justify-start">
                <FileText className="w-4 h-4 mr-2" />
                浏览接口文档
                <ArrowRight className="w-4 h-4 ml-auto" />
              </Button>
            </Link>
          </CardBody>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">最近更新</h2>
            <Link to="/projects" className="text-primary hover:text-primary-600 text-sm font-medium">
              查看全部
            </Link>
          </div>
          <CardBody className="divide-y divide-gray-100 dark:divide-gray-800">
            {projects.slice(0, 3).map((project) =>
              project.modules.map((module) =>
                module.interfaces.slice(0, 2).map((int) => (
                  <div key={int.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {int.name}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                          {project.name} / {module.name}
                        </p>
                        <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                          {new Date(int.updatedAt).toLocaleString('zh-CN')}
                        </p>
                      </div>
                      <InterfaceStatusTag status={int.status} />
                    </div>
                  </div>
                ))
              )
            )}
          </CardBody>
        </Card>

        <Card>
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              待处理变更
            </h2>
            <Link to="/changes" className="text-primary hover:text-primary-600 text-sm font-medium">
              查看全部
            </Link>
          </div>
          <CardBody className="divide-y divide-gray-100 dark:divide-gray-800">
            {changeRequests
              .filter((c) => c.status === 'pending')
              .slice(0, 4)
              .map((change) => (
                <div key={change.id} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {change.interfaceName || '接口变更'}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        申请人：{change.applicantInfo?.name || '未知'}
                      </p>
                      <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                        {new Date(change.createdAt).toLocaleString('zh-CN')}
                      </p>
                    </div>
                    <ChangeStatusTag status={change.status} />
                  </div>
                </div>
              ))}
          </CardBody>
        </Card>
      </div>
    </div>
  );
};
