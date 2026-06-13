import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  GitPullRequest,
  CheckCircle,
  XCircle,
  MessageSquare,
  Send,
} from 'lucide-react';
import { Card, CardBody } from '../components/UI/Card';
import { Button } from '../components/UI/Button';
import { ChangeStatusTag } from '../components/UI/Tag';
import { useStore } from '../store/useStore';
import { Comment } from '../types';

export const ChangeReview: React.FC = () => {
  const { projectId } = useParams();
  const { changeRequests, projects, updateChangeRequest, addComment, currentUser } = useStore();
  const [selectedChange, setSelectedChange] = useState<string | null>(null);
  const [newComment, setNewComment] = useState('');

  const project = projects.find((p) => p.id === projectId);

  useEffect(() => {
    if (!project && projectId) {
      const storedProjects = JSON.parse(localStorage.getItem('projects') || 'null');
      if (storedProjects) {
        const foundProject = storedProjects.find((p: any) => p.id === projectId);
        if (foundProject) {
          const { setCurrentProject } = useStore.getState();
          setCurrentProject(foundProject);
        }
      }
    }
  }, [project, projectId]);

  const projectChanges = projectId
    ? changeRequests.filter((c) => {
        // 找到接口所属的项目
        const projectWithInterface = projects.find((p) =>
          p.modules.some((m) =>
            m.interfaces.some((i) => i.id === c.interfaceId)
          )
        );
        // 只返回属于当前项目的变更
        return projectWithInterface?.id === projectId;
      })
    : [];

  const handleApprove = (changeId: string) => {
    updateChangeRequest(changeId, { status: 'approved' });
    alert('已通过变更申请');
  };

  const handleReject = (changeId: string) => {
    updateChangeRequest(changeId, { status: 'rejected' });
    alert('已拒绝变更申请');
  };

  const handlePublish = (changeId: string) => {
    updateChangeRequest(changeId, { status: 'published' });
    alert('已发布变更');
  };

  const handleAddComment = () => {
    if (!selectedChange || !newComment.trim()) return;

    const comment: Comment = {
      id: `comment-${Date.now()}`,
      targetId: selectedChange,
      targetType: 'change',
      content: newComment.trim(),
      author: currentUser,
      createdAt: new Date().toISOString(),
    };

    addComment(selectedChange, comment);
    setNewComment('');
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            变更评审
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {project ? `${project.name} - ` : ''}管理和评审接口变更申请
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardBody className="text-center">
            <p className="text-3xl font-bold text-primary mb-1">
              {projectChanges.filter((c) => c.status === 'pending').length}
            </p>
            <p className="text-sm text-gray-500">待评审</p>
          </CardBody>
        </Card>
        <Card>
          <CardBody className="text-center">
            <p className="text-3xl font-bold text-success mb-1">
              {projectChanges.filter((c) => c.status === 'approved').length}
            </p>
            <p className="text-sm text-gray-500">已通过</p>
          </CardBody>
        </Card>
        <Card>
          <CardBody className="text-center">
            <p className="text-3xl font-bold text-error mb-1">
              {projectChanges.filter((c) => c.status === 'rejected').length}
            </p>
            <p className="text-sm text-gray-500">已拒绝</p>
          </CardBody>
        </Card>
        <Card>
          <CardBody className="text-center">
            <p className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
              {projectChanges.length}
            </p>
            <p className="text-sm text-gray-500">总计</p>
          </CardBody>
        </Card>
      </div>

      {projectId ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            {projectChanges.map((change) => (
              <Card
                key={change.id}
                hover
                className={`cursor-pointer transition-all ${
                  selectedChange === change.id
                    ? 'ring-2 ring-primary'
                    : ''
                }`}
                onClick={() => setSelectedChange(change.id)}
              >
                <CardBody>
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                        <GitPullRequest className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 dark:text-white">
                          {change.interfaceName || '接口变更'}
                        </h3>
                        <p className="text-sm text-gray-500 mt-1">
                          申请人：{change.applicantInfo?.name || '未知'}
                        </p>
                      </div>
                    </div>
                    <ChangeStatusTag status={change.status} />
                  </div>

                  <div className="space-y-2 mb-4">
                    <div className="text-sm">
                      <span className="text-gray-500">变更时间：</span>
                      <span className="text-gray-900 dark:text-white">
                        {new Date(change.createdAt).toLocaleString('zh-CN')}
                      </span>
                    </div>
                    <div className="text-sm">
                      <span className="text-gray-500">评论数：</span>
                      <span className="text-gray-900 dark:text-white">
                        {change.comments.length}
                      </span>
                    </div>
                  </div>

                  {change.status === 'pending' && (
                    <div className="flex gap-2 pt-4 border-t border-gray-100 dark:border-gray-800">
                      <Button
                        size="sm"
                        variant="success"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleApprove(change.id);
                        }}
                      >
                        <CheckCircle className="w-4 h-4 mr-1" />
                        通过
                      </Button>
                      <Button
                        size="sm"
                        variant="error"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleReject(change.id);
                        }}
                      >
                        <XCircle className="w-4 h-4 mr-1" />
                        拒绝
                      </Button>
                      <Button size="sm" variant="secondary">
                        <MessageSquare className="w-4 h-4 mr-1" />
                        评论
                      </Button>
                    </div>
                  )}

                  {change.status === 'approved' && (
                    <div className="flex gap-2 pt-4 border-t border-gray-100 dark:border-gray-800">
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePublish(change.id);
                        }}
                      >
                        <CheckCircle className="w-4 h-4 mr-1" />
                        发布
                      </Button>
                      <Button size="sm" variant="secondary">
                        <MessageSquare className="w-4 h-4 mr-1" />
                        评论
                      </Button>
                    </div>
                  )}
                </CardBody>
              </Card>
            ))}

            {projectChanges.length === 0 && (
              <Card>
                <CardBody className="text-center py-12">
                  <GitPullRequest className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                  <p className="text-gray-500 dark:text-gray-400">暂无变更申请</p>
                  <p className="text-sm text-gray-400 mt-2">
                    在接口编辑页面修改后可以提交变更申请
                  </p>
                </CardBody>
              </Card>
            )}
          </div>

          <Card>
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                变更详情
              </h2>
            </div>
            <CardBody>
              {selectedChange ? (
                (() => {
                  const change = changeRequests.find((c) => c.id === selectedChange);
                  if (!change) return null;

                  return (
                    <div className="space-y-4">
                      <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
                        <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          变更前
                        </h4>
                        <pre className="text-xs text-gray-600 dark:text-gray-400 overflow-x-auto max-h-40">
                          {JSON.stringify(change.changes.before, null, 2)}
                        </pre>
                      </div>

                      <div className="bg-primary/5 dark:bg-primary/10 rounded-lg p-4">
                        <h4 className="text-sm font-medium text-primary mb-2">
                          变更后
                        </h4>
                        <pre className="text-xs text-gray-900 dark:text-white overflow-x-auto max-h-40">
                          {JSON.stringify(change.changes.after, null, 2)}
                        </pre>
                      </div>

                      <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                        <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                          评论 ({change.comments.length})
                        </h4>
                        <div className="space-y-3 max-h-64 overflow-y-auto mb-4">
                          {change.comments.map((comment) => (
                            <div
                              key={comment.id}
                              className="flex gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
                            >
                              <img
                                src={comment.author.avatar}
                                alt={comment.author.name}
                                className="w-8 h-8 rounded-full"
                              />
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                                    {comment.author.name}
                                  </span>
                                  <span className="text-xs text-gray-400">
                                    {new Date(comment.createdAt).toLocaleString('zh-CN')}
                                  </span>
                                </div>
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                  {comment.content}
                                </p>
                              </div>
                            </div>
                          ))}

                          {change.comments.length === 0 && (
                            <p className="text-sm text-gray-400 text-center py-4">
                              暂无评论
                            </p>
                          )}
                        </div>

                        {change.status !== 'published' && (
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={newComment}
                              onChange={(e) => setNewComment(e.target.value)}
                              placeholder="输入评论..."
                              className="flex-1 px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm"
                              onKeyPress={(e) => {
                                if (e.key === 'Enter') {
                                  handleAddComment();
                                }
                              }}
                            />
                            <Button
                              size="sm"
                              onClick={handleAddComment}
                              disabled={!newComment.trim()}
                            >
                              <Send className="w-4 h-4" />
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })()
              ) : (
                <div className="text-center py-12 text-gray-400">
                  <GitPullRequest className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>选择变更查看详情</p>
                </div>
              )}
            </CardBody>
          </Card>
        </div>
      ) : (
        <Card>
          <CardBody className="text-center py-12">
            <GitPullRequest className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <p className="text-gray-500 dark:text-gray-400">
              请先选择一个项目查看变更申请
            </p>
          </CardBody>
        </Card>
      )}
    </div>
  );
};
