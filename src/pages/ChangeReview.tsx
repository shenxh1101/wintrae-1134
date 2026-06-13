import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  GitPullRequest,
  CheckCircle,
  XCircle,
  MessageSquare,
  Send,
  User,
  Clock,
  Filter,
  Users,
} from 'lucide-react';
import { Card, CardBody } from '../components/UI/Card';
import { Button } from '../components/UI/Button';
import { ChangeStatusTag } from '../components/UI/Tag';
import { useStore } from '../store/useStore';
import { Comment } from '../types';

export const ChangeReview: React.FC = () => {
  const { projectId } = useParams();
  const { changeRequests, projects, updateChangeRequest, addComment, assignReviewer, currentUser, users } = useStore();
  const [selectedChange, setSelectedChange] = useState<string | null>(null);
  const [newComment, setNewComment] = useState('');
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedReviewer, setSelectedReviewer] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [reviewerFilter, setReviewerFilter] = useState<string>('all');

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
        const projectWithInterface = projects.find((p) =>
          p.modules.some((m) =>
            m.interfaces.some((i) => i.id === c.interfaceId)
          )
        );
        return projectWithInterface?.id === projectId;
      })
    : [];

  const filteredChanges = projectChanges.filter((c) => {
    const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
    const matchesReviewer = reviewerFilter === 'all' ||
      (reviewerFilter === 'unassigned' && !c.reviewer) ||
      c.reviewer === reviewerFilter;
    return matchesStatus && matchesReviewer;
  });

  const handleApprove = (changeId: string) => {
    updateChangeRequest(changeId, {
      status: 'approved',
      lastActionAt: new Date().toISOString(),
      lastActionBy: currentUser.id,
    });
    const change = changeRequests.find(c => c.id === changeId);
    if (change) {
      const actionComment: Comment = {
        id: `comment-action-${Date.now()}`,
        targetId: changeId,
        targetType: 'change',
        content: `${currentUser.name} 通过了此变更申请`,
        author: currentUser,
        action: 'approve',
        createdAt: new Date().toISOString(),
      };
      addComment(changeId, actionComment);
    }
  };

  const handleReject = (changeId: string) => {
    updateChangeRequest(changeId, {
      status: 'rejected',
      lastActionAt: new Date().toISOString(),
      lastActionBy: currentUser.id,
    });
    const change = changeRequests.find(c => c.id === changeId);
    if (change) {
      const actionComment: Comment = {
        id: `comment-action-${Date.now()}`,
        targetId: changeId,
        targetType: 'change',
        content: `${currentUser.name} 拒绝了此变更申请`,
        author: currentUser,
        action: 'reject',
        createdAt: new Date().toISOString(),
      };
      addComment(changeId, actionComment);
    }
  };

  const handlePublish = (changeId: string) => {
    updateChangeRequest(changeId, {
      status: 'published',
      lastActionAt: new Date().toISOString(),
      lastActionBy: currentUser.id,
    });
    const change = changeRequests.find(c => c.id === changeId);
    if (change) {
      const actionComment: Comment = {
        id: `comment-action-${Date.now()}`,
        targetId: changeId,
        targetType: 'change',
        content: `${currentUser.name} 发布了此变更`,
        author: currentUser,
        action: 'publish',
        createdAt: new Date().toISOString(),
      };
      addComment(changeId, actionComment);
    }
  };

  const handleAssignReviewer = () => {
    if (!selectedChange || !selectedReviewer) return;
    const reviewer = users.find(u => u.id === selectedReviewer);
    if (reviewer) {
      assignReviewer(selectedChange, reviewer.id, reviewer);
      const change = changeRequests.find(c => c.id === selectedChange);
      if (change) {
        const actionComment: Comment = {
          id: `comment-action-${Date.now()}`,
          targetId: selectedChange,
          targetType: 'change',
          content: `${currentUser.name} 指定 ${reviewer.name} 为评审负责人`,
          author: currentUser,
          action: 'assign',
          createdAt: new Date().toISOString(),
        };
        addComment(selectedChange, actionComment);
      }
    }
    setShowAssignModal(false);
    setSelectedReviewer('');
  };

  const handleAddComment = () => {
    if (!selectedChange || !newComment.trim()) return;
    const comment: Comment = {
      id: `comment-${Date.now()}`,
      targetId: selectedChange,
      targetType: 'change',
      content: newComment.trim(),
      author: currentUser,
      action: 'comment',
      createdAt: new Date().toISOString(),
    };
    addComment(selectedChange, comment);
    updateChangeRequest(selectedChange, {
      lastActionAt: new Date().toISOString(),
      lastActionBy: currentUser.id,
    });
    setNewComment('');
  };

  const getUniqueReviewers = () => {
    const reviewers = projectChanges
      .filter(c => c.reviewer)
      .map(c => c.reviewerInfo)
      .filter(Boolean);
    return reviewers as any[];
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {showAssignModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                分配评审负责人
              </h2>
            </div>
            <CardBody>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  选择负责人
                </label>
                <select
                  value={selectedReviewer}
                  onChange={(e) => setSelectedReviewer(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                >
                  <option value="">选择...</option>
                  {project?.members.map(member => {
                    const user = users.find(u => u.id === member.userId);
                    return user ? (
                      <option key={user.id} value={user.id}>
                        {user.name}
                      </option>
                    ) : null;
                  })}
                </select>
              </div>
            </CardBody>
            <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setShowAssignModal(false)}>
                取消
              </Button>
              <Button onClick={handleAssignReviewer} disabled={!selectedReviewer}>
                <User className="w-4 h-4 mr-2" />
                确认分配
              </Button>
            </div>
          </Card>
        </div>
      )}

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
            <Card>
              <CardBody>
                <div className="flex items-center gap-4 flex-wrap">
                  <div className="flex items-center gap-2">
                    <Filter className="w-4 h-4 text-gray-400" />
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">筛选：</span>
                  </div>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-3 py-1 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm"
                  >
                    <option value="all">全部状态</option>
                    <option value="pending">待评审</option>
                    <option value="approved">已通过</option>
                    <option value="rejected">已拒绝</option>
                    <option value="published">已发布</option>
                  </select>
                  <select
                    value={reviewerFilter}
                    onChange={(e) => setReviewerFilter(e.target.value)}
                    className="px-3 py-1 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm"
                  >
                    <option value="all">全部负责人</option>
                    <option value="unassigned">未分配</option>
                    {getUniqueReviewers().map(reviewer => (
                      <option key={reviewer.id} value={reviewer.id}>
                        {reviewer.name}
                      </option>
                    ))}
                  </select>
                </div>
              </CardBody>
            </Card>

            {filteredChanges.map((change) => (
              <Card
                key={change.id}
                hover
                className={`cursor-pointer transition-all ${
                  selectedChange === change.id ? 'ring-2 ring-primary' : ''
                }`}
                onClick={() => setSelectedChange(change.id)}
              >
                <CardBody>
                  <div className="flex items-start justify-between mb-3">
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

                  {change.interfacePath && (
                    <div className="mb-3 px-3 py-2 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <span className={`px-2 py-0.5 text-xs font-bold rounded mr-2 ${
                        change.interfaceMethod === 'GET' ? 'bg-green-100 text-green-700' :
                        change.interfaceMethod === 'POST' ? 'bg-blue-100 text-blue-700' :
                        change.interfaceMethod === 'PUT' ? 'bg-orange-100 text-orange-700' :
                        change.interfaceMethod === 'DELETE' ? 'bg-red-100 text-red-700' :
                        'bg-purple-100 text-purple-700'
                      }`}>
                        {change.interfaceMethod}
                      </span>
                      <span className="text-sm text-gray-600 dark:text-gray-400 font-mono">
                        {change.interfacePath}
                      </span>
                    </div>
                  )}

                  {change.reviewerInfo && (
                    <div className="mb-3 flex items-center gap-2 text-sm">
                      <User className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-600 dark:text-gray-400">
                        负责人：
                      </span>
                      <img
                        src={change.reviewerInfo.avatar}
                        alt={change.reviewerInfo.name}
                        className="w-5 h-5 rounded-full"
                      />
                      <span className="text-gray-900 dark:text-white font-medium">
                        {change.reviewerInfo.name}
                      </span>
                    </div>
                  )}

                  <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
                    <span>提交时间：{new Date(change.createdAt).toLocaleString('zh-CN')}</span>
                    {change.lastActionAt && (
                      <span>最近处理：{new Date(change.lastActionAt).toLocaleString('zh-CN')}</span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 pt-3 border-t border-gray-100 dark:border-gray-800">
                    <span className="text-sm text-gray-500">
                      {change.comments.length} 条评论
                    </span>
                    <div className="flex-1" />
                    {change.status === 'pending' && (
                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          variant="success"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleApprove(change.id);
                          }}
                        >
                          <CheckCircle className="w-3 h-3 mr-1" />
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
                          <XCircle className="w-3 h-3 mr-1" />
                          拒绝
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedChange(change.id);
                            setShowAssignModal(true);
                          }}
                        >
                          <User className="w-3 h-3 mr-1" />
                          分配
                        </Button>
                      </div>
                    )}
                    {change.status === 'approved' && (
                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          variant="primary"
                          onClick={(e) => {
                            e.stopPropagation();
                            handlePublish(change.id);
                          }}
                        >
                          <CheckCircle className="w-3 h-3 mr-1" />
                          发布
                        </Button>
                      </div>
                    )}
                  </div>
                </CardBody>
              </Card>
            ))}

            {filteredChanges.length === 0 && (
              <Card>
                <CardBody className="text-center py-12">
                  <GitPullRequest className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                  <p className="text-gray-500 dark:text-gray-400">暂无变更申请</p>
                  <p className="text-sm text-gray-400 mt-2">
                    {statusFilter !== 'all' || reviewerFilter !== 'all'
                      ? '尝试调整筛选条件'
                      : '在接口编辑页面修改后可以提交变更申请'}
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
                          变更后（提交版本）
                        </h4>
                        <pre className="text-xs text-gray-900 dark:text-white overflow-x-auto max-h-40">
                          {JSON.stringify(change.changes.after, null, 2)}
                        </pre>
                      </div>

                      <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                        <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                          操作历史
                        </h4>
                        <div className="space-y-3 max-h-96 overflow-y-auto">
                          {change.comments.map((comment) => (
                            <div
                              key={comment.id}
                              className={`p-3 rounded-lg ${
                                comment.action ? 'bg-primary/5' : 'bg-gray-50 dark:bg-gray-800'
                              }`}
                            >
                              <div className="flex items-center gap-2 mb-2">
                                <img
                                  src={comment.author.avatar}
                                  alt={comment.author.name}
                                  className="w-6 h-6 rounded-full"
                                />
                                <span className="text-sm font-medium text-gray-900 dark:text-white">
                                  {comment.author.name}
                                </span>
                                <span className="text-xs text-gray-400 flex-1">
                                  {new Date(comment.createdAt).toLocaleString('zh-CN')}
                                </span>
                              </div>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                {comment.content}
                              </p>
                              {comment.action && (
                                <div className="mt-2 flex items-center gap-1">
                                  {comment.action === 'approve' && (
                                    <span className="px-2 py-0.5 bg-success/10 text-success text-xs rounded-full">
                                      已通过
                                    </span>
                                  )}
                                  {comment.action === 'reject' && (
                                    <span className="px-2 py-0.5 bg-error/10 text-error text-xs rounded-full">
                                      已拒绝
                                    </span>
                                  )}
                                  {comment.action === 'publish' && (
                                    <span className="px-2 py-0.5 bg-primary/10 text-primary text-xs rounded-full">
                                      已发布
                                    </span>
                                  )}
                                  {comment.action === 'assign' && (
                                    <span className="px-2 py-0.5 bg-warning/10 text-warning text-xs rounded-full">
                                      已分配
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                          ))}

                          {change.comments.length === 0 && (
                            <p className="text-sm text-gray-400 text-center py-4">
                              暂无评论
                            </p>
                          )}
                        </div>

                        {change.status !== 'published' && (
                          <div className="mt-4 flex gap-2">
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
