import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Save,
  Plus,
  Trash2,
  Copy,
  Bug,
  GitPullRequest,
} from 'lucide-react';
import { Card, CardBody } from '../components/UI/Card';
import { Button } from '../components/UI/Button';
import { MethodTag } from '../components/UI/Tag';
import { useStore } from '../store/useStore';
import { Parameter, Response, ChangeRequest } from '../types';

export const InterfaceEditor: React.FC = () => {
  const { projectId, interfaceId } = useParams();
  const navigate = useNavigate();
  const { projects, updateInterface, addChangeRequest, currentUser } = useStore();
  const [activeTab, setActiveTab] = useState<'params' | 'response' | 'docs'>('params');
  const [showChangeModal, setShowChangeModal] = useState(false);
  const [changeDescription, setChangeDescription] = useState('');

  const project = projects.find((p) => p.id === projectId);
  const interfaceItem = project?.modules
    .flatMap((m) => m.interfaces)
    .find((i) => i.id === interfaceId);

  if (!project || !interfaceItem) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-gray-500">接口不存在</p>
      </div>
    );
  }

  const [formData, setFormData] = useState({
    name: interfaceItem.name,
    path: interfaceItem.path,
    method: interfaceItem.method,
    description: interfaceItem.description,
    parameters: interfaceItem.parameters,
    responses: interfaceItem.responses.length > 0
      ? interfaceItem.responses
      : [
          { id: 'res-1', statusCode: 200, description: '成功响应', schema: [], example: '' },
          { id: 'res-2', statusCode: 400, description: '参数错误', schema: [], example: '' },
        ],
  });

  const handleSave = () => {
    updateInterface(interfaceItem.id, formData);
    alert('保存成功');
  };

  const handleSaveAndSubmitChange = () => {
    updateInterface(interfaceItem.id, formData);

    const changeRequest: ChangeRequest = {
      id: `cr-${Date.now()}`,
      interfaceId: interfaceItem.id,
      interfaceName: formData.name,
      interfacePath: formData.path,
      interfaceMethod: formData.method,
      applicant: currentUser.id,
      applicantInfo: currentUser,
      changes: {
        before: {
          name: interfaceItem.name,
          path: interfaceItem.path,
          method: interfaceItem.method,
          description: interfaceItem.description,
          parameters: interfaceItem.parameters,
          responses: interfaceItem.responses,
        },
        after: formData,
      },
      status: 'pending',
      comments: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      lastActionAt: new Date().toISOString(),
      lastActionBy: currentUser.id,
    };

    addChangeRequest(changeRequest);
    setShowChangeModal(false);
    setChangeDescription('');
    alert('保存并提交变更成功！');

    if (confirm('是否跳转到变更评审页面？')) {
      navigate(`/projects/${projectId}/changes`);
    }
  };

  const addParameter = () => {
    const newParam: Parameter = {
      id: `param-${Date.now()}`,
      name: '',
      type: 'string',
      location: 'query',
      required: false,
      description: '',
      example: '',
    };
    setFormData({
      ...formData,
      parameters: [...formData.parameters, newParam],
    });
  };

  const updateParameter = (index: number, updates: Partial<Parameter>) => {
    const newParams = [...formData.parameters];
    newParams[index] = { ...newParams[index], ...updates };
    setFormData({ ...formData, parameters: newParams });
  };

  const deleteParameter = (index: number) => {
    setFormData({
      ...formData,
      parameters: formData.parameters.filter((_, i) => i !== index),
    });
  };

  const updateResponse = (index: number, updates: Partial<Response>) => {
    const newResponses = [...formData.responses];
    newResponses[index] = { ...newResponses[index], ...updates };
    setFormData({ ...formData, responses: newResponses });
  };

  const addResponse = () => {
    const newResponse: Response = {
      id: `res-${Date.now()}`,
      statusCode: 400,
      description: '错误响应',
      schema: [],
      example: '',
    };
    setFormData({
      ...formData,
      responses: [...formData.responses, newResponse],
    });
  };

  const deleteResponse = (index: number) => {
    setFormData({
      ...formData,
      responses: formData.responses.filter((_, i) => i !== index),
    });
  };

  const groupedParams = {
    path: formData.parameters.filter((p) => p.location === 'path'),
    query: formData.parameters.filter((p) => p.location === 'query'),
    header: formData.parameters.filter((p) => p.location === 'header'),
    body: formData.parameters.filter((p) => p.location === 'body'),
  };

  const generateCurl = () => {
    return `curl -X ${formData.method} 'https://api.example.com${formData.path}' \\
  -H 'Content-Type: application/json' \\
  -H 'Authorization: Bearer <your-token>' \\
  -d '${JSON.stringify(
    formData.parameters.reduce((acc, p) => ({ ...acc, [p.name]: p.example }), {}),
    null,
    2
  )}'`;
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {showChangeModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-lg">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                提交变更申请
              </h2>
            </div>
            <CardBody className="space-y-4">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                  接口：<span className="font-semibold text-gray-900 dark:text-white">{interfaceItem.name}</span>
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  路径：<span className="font-mono">{interfaceItem.path}</span>
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  变更说明
                </label>
                <textarea
                  value={changeDescription}
                  onChange={(e) => setChangeDescription(e.target.value)}
                  placeholder="请描述本次变更的内容和原因..."
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 bg-white dark:bg-gray-800 text-gray-900 dark:text-white resize-none"
                />
              </div>
            </CardBody>
            <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setShowChangeModal(false)}>
                取消
              </Button>
              <Button onClick={handleSaveAndSubmitChange}>
                <GitPullRequest className="w-4 h-4 mr-2" />
                保存并提交
              </Button>
            </div>
          </Card>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to={`/projects/${projectId}/interfaces`}>
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              返回
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              {interfaceItem.name}
            </h1>
            <p className="text-sm text-gray-500 mt-1">{project.name}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Link to={`/projects/${projectId}/interfaces/${interfaceId}/debug`}>
            <Button variant="secondary">
              <Bug className="w-4 h-4 mr-2" />
              调试
            </Button>
          </Link>
          <Button onClick={() => setShowChangeModal(true)} variant="warning">
            <GitPullRequest className="w-4 h-4 mr-2" />
            提交变更
          </Button>
          <Button onClick={handleSave}>
            <Save className="w-4 h-4 mr-2" />
            保存
          </Button>
        </div>
      </div>

      <Card>
        <CardBody>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                接口名称
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                请求方法
              </label>
              <select
                value={formData.method}
                onChange={(e) =>
                  setFormData({ ...formData, method: e.target.value as any })
                }
                className="w-full px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              >
                <option value="GET">GET</option>
                <option value="POST">POST</option>
                <option value="PUT">PUT</option>
                <option value="DELETE">DELETE</option>
                <option value="PATCH">PATCH</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                接口路径
              </label>
              <input
                type="text"
                value={formData.path}
                onChange={(e) => setFormData({ ...formData, path: e.target.value })}
                className="w-full px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 bg-white dark:bg-gray-800 text-gray-900 dark:text-white font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              接口描述
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
              className="w-full px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 bg-white dark:bg-gray-800 text-gray-900 dark:text-white resize-none"
            />
          </div>
        </CardBody>
      </Card>

      <Card>
        <div className="border-b border-gray-200 dark:border-gray-700">
          <div className="flex gap-6 px-6">
            {(['params', 'response', 'docs'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-4 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab
                    ? 'border-primary text-primary'
                    : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                {tab === 'params' && '请求参数'}
                {tab === 'response' && '返回参数'}
                {tab === 'docs' && '接口文档'}
              </button>
            ))}
          </div>
        </div>

        <CardBody>
          {activeTab === 'params' && (
            <div className="space-y-6">
              {Object.entries(groupedParams).map(([location, params]) => (
                <div key={location}>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-white uppercase">
                      {location === 'path' && 'Path 参数'}
                      {location === 'query' && 'Query 参数'}
                      {location === 'header' && 'Header 参数'}
                      {location === 'body' && 'Body 参数'}
                    </h3>
                    <Button variant="ghost" size="sm" onClick={addParameter}>
                      <Plus className="w-4 h-4 mr-1" />
                      添加
                    </Button>
                  </div>

                  {params.length > 0 ? (
                    <div className="space-y-2">
                      {params.map((param) => {
                        const globalIndex = formData.parameters.findIndex(
                          (p) => p.id === param.id
                        );
                        return (
                          <div
                            key={param.id}
                            className="grid grid-cols-12 gap-2 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
                          >
                            <input
                              type="text"
                              placeholder="参数名"
                              value={param.name}
                              onChange={(e) =>
                                updateParameter(globalIndex, { name: e.target.value })
                              }
                              className="col-span-2 px-3 py-2 border border-gray-200 dark:border-gray-700 rounded focus:outline-none focus:ring-2 focus:ring-primary/50 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm"
                            />
                            <select
                              value={param.type}
                              onChange={(e) =>
                                updateParameter(globalIndex, {
                                  type: e.target.value as any,
                                })
                              }
                              className="col-span-2 px-3 py-2 border border-gray-200 dark:border-gray-700 rounded focus:outline-none focus:ring-2 focus:ring-primary/50 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm"
                            >
                              <option value="string">string</option>
                              <option value="number">number</option>
                              <option value="boolean">boolean</option>
                              <option value="object">object</option>
                              <option value="array">array</option>
                            </select>
                            <input
                              type="text"
                              placeholder="示例值"
                              value={param.example}
                              onChange={(e) =>
                                updateParameter(globalIndex, {
                                  example: e.target.value,
                                })
                              }
                              className="col-span-3 px-3 py-2 border border-gray-200 dark:border-gray-700 rounded focus:outline-none focus:ring-2 focus:ring-primary/50 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm"
                            />
                            <input
                              type="text"
                              placeholder="描述"
                              value={param.description}
                              onChange={(e) =>
                                updateParameter(globalIndex, {
                                  description: e.target.value,
                                })
                              }
                              className="col-span-4 px-3 py-2 border border-gray-200 dark:border-gray-700 rounded focus:outline-none focus:ring-2 focus:ring-primary/50 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm"
                            />
                            <div className="col-span-1 flex items-center gap-1">
                              <input
                                type="checkbox"
                                checked={param.required}
                                onChange={(e) =>
                                  updateParameter(globalIndex, {
                                    required: e.target.checked,
                                  })
                                }
                                className="w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary"
                              />
                              <span className="text-xs text-gray-500">必填</span>
                            </div>
                            <button
                              onClick={() => deleteParameter(globalIndex)}
                              className="col-span-1 p-2 text-error hover:bg-error/10 rounded"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-400 text-center py-4">暂无参数</p>
                  )}
                </div>
              ))}
            </div>
          )}

          {activeTab === 'response' && (
            <div className="space-y-6">
              {formData.responses.map((response, index) => (
                <div key={response.id}>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <input
                        type="number"
                        value={response.statusCode}
                        onChange={(e) =>
                          updateResponse(index, {
                            statusCode: parseInt(e.target.value) || 200,
                          })
                        }
                        className="px-3 py-1 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm w-24"
                      />
                      <input
                        type="text"
                        value={response.description}
                        onChange={(e) =>
                          updateResponse(index, { description: e.target.value })
                        }
                        placeholder="响应描述"
                        className="px-3 py-1 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm"
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteResponse(index)}
                      >
                        <Trash2 className="w-4 h-4 text-error" />
                      </Button>
                    </div>
                  </div>
                  <textarea
                    value={response.example}
                    onChange={(e) =>
                      updateResponse(index, { example: e.target.value })
                    }
                    placeholder="输入响应示例 (JSON)"
                    rows={8}
                    className="w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 bg-gray-900 text-green-400 font-mono text-sm resize-none"
                  />
                </div>
              ))}
              <Button variant="secondary" onClick={addResponse}>
                <Plus className="w-4 h-4 mr-2" />
                添加响应示例
              </Button>
            </div>
          )}

          {activeTab === 'docs' && (
            <div className="space-y-6">
              <div className="bg-gray-900 text-gray-100 rounded-lg p-4">
                <div className="flex justify-between items-center mb-2">
                  <h4 className="text-sm font-semibold text-gray-400">cURL 示例</h4>
                  <button
                    onClick={() => navigator.clipboard.writeText(generateCurl())}
                    className="px-3 py-1 bg-gray-800 hover:bg-gray-700 rounded text-sm"
                  >
                    <Copy className="w-4 h-4 inline mr-1" />
                    复制
                  </button>
                </div>
                <pre className="text-sm overflow-x-auto">
                  {generateCurl()}
                </pre>
              </div>
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
};
