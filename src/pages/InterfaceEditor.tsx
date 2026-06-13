import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Save,
  Send,
  Plus,
  Trash2,
  Copy,
  ChevronRight,
  FileText,
  Bug,
} from 'lucide-react';
import { Card, CardBody } from '../components/UI/Card';
import { Button } from '../components/UI/Button';
import { MethodTag, Tag } from '../components/UI/Tag';
import { useStore } from '../store/useStore';
import { Parameter, Response } from '../types';

export const InterfaceEditor: React.FC = () => {
  const { projectId, interfaceId } = useParams();
  const { projects, updateInterface } = useStore();
  const [activeTab, setActiveTab] = useState<'params' | 'response' | 'docs'>('params');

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
    responses: interfaceItem.responses,
  });

  const handleSave = () => {
    updateInterface(interfaceItem.id, formData);
    alert('保存成功');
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

  const groupedParams = {
    path: formData.parameters.filter((p) => p.location === 'path'),
    query: formData.parameters.filter((p) => p.location === 'query'),
    header: formData.parameters.filter((p) => p.location === 'header'),
    body: formData.parameters.filter((p) => p.location === 'body'),
  };

  return (
    <div className="space-y-6 animate-fadeIn">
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
                      {params.map((param, idx) => {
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
              <div>
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
                  成功响应 (200)
                </h3>
                <textarea
                  value={interfaceItem.responses[0]?.example || ''}
                  placeholder="输入成功响应示例"
                  rows={10}
                  className="w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 bg-gray-900 text-green-400 font-mono text-sm resize-none"
                />
              </div>

              <div>
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
                  错误响应 (400/401/500)
                </h3>
                <textarea
                  value={interfaceItem.responses[1]?.example || ''}
                  placeholder="输入错误响应示例"
                  rows={6}
                  className="w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 bg-gray-900 text-red-400 font-mono text-sm resize-none"
                />
              </div>
            </div>
          )}

          {activeTab === 'docs' && (
            <div className="prose dark:prose-invert max-w-none">
              <h3>接口调用说明</h3>
              <div className="bg-gray-900 text-gray-100 rounded-lg p-4 mt-4">
                <h4 className="text-sm font-semibold mb-2 text-gray-400">cURL 示例</h4>
                <pre className="text-sm overflow-x-auto">
                  {`curl -X ${formData.method} 'https://api.example.com${formData.path}' \\
  -H 'Content-Type: application/json' \\
  -H 'Authorization: Bearer <token>' \\
  -d '${JSON.stringify(
    formData.parameters.reduce((acc, p) => ({ ...acc, [p.name]: p.example }), {}),
    null,
    2
  )}'`}
                </pre>
              </div>
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
};
