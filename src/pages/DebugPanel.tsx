import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Send,
  Save,
  Clock,
  Copy,
  CheckCircle,
  XCircle,
  Loader,
  Trash2,
  FolderKanban,
  FileText,
  Search,
} from 'lucide-react';
import { Card, CardBody } from '../components/UI/Card';
import { Button } from '../components/UI/Button';
import { MethodTag } from '../components/UI/Tag';
import { useStore } from '../store/useStore';
import { DebugRecord } from '../types';

export const DebugPanel: React.FC = () => {
  const { projectId, interfaceId } = useParams();
  const { projects, debugRecords, addDebugRecord, deleteDebugRecord, currentUser } = useStore();
  const [requestBody, setRequestBody] = useState('');
  const [response, setResponse] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'curl' | 'js' | 'python'>('curl');
  const [selectedRecord, setSelectedRecord] = useState<DebugRecord | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState<string>(projectId || '');
  const [selectedInterfaceId, setSelectedInterfaceId] = useState<string>(interfaceId || '');
  const [interfaceSearchTerm, setInterfaceSearchTerm] = useState('');
  const [hoveredInterfaceId, setHoveredInterfaceId] = useState<string | null>(null);

  const selectedProject = projects.find(p => p.id === selectedProjectId);
  const allInterfaces = projects.flatMap(p =>
    p.modules.flatMap(m =>
      m.interfaces.map(int => ({
        ...int,
        projectName: p.name,
        moduleName: m.name,
        projectId: p.id
      }))
    )
  );

  const filteredInterfaces = allInterfaces.filter(int => {
    const matchesProject = !selectedProjectId || int.projectId === selectedProjectId;
    const matchesSearch = !interfaceSearchTerm ||
      int.name.toLowerCase().includes(interfaceSearchTerm.toLowerCase()) ||
      int.path.toLowerCase().includes(interfaceSearchTerm.toLowerCase());
    return matchesProject && matchesSearch;
  });

  const selectedInterface = allInterfaces.find(i => i.id === selectedInterfaceId);
  const currentInterfaceRecords = debugRecords.filter(r => r.interfaceId === selectedInterfaceId);
  const hoveredInterfaceRecords = debugRecords.filter(r => r.interfaceId === hoveredInterfaceId);

  React.useEffect(() => {
    if (selectedRecord) {
      setRequestBody(selectedRecord.request.body);
    }
  }, [selectedRecord]);

  const handleInterfaceSelect = (int: any) => {
    setSelectedInterfaceId(int.id);
    setSelectedProjectId(int.projectId);
    setRequestBody('');
    setResponse(null);
    setSelectedRecord(null);
  };

  const handleSend = async () => {
    if (!selectedInterface) return;

    setLoading(true);
    setResponse(null);

    setTimeout(() => {
      const mockResponse = {
        status: 200,
        time: Math.floor(Math.random() * 500) + 100,
        headers: {
          'Content-Type': 'application/json',
          'X-Request-Id': `req-${Date.now()}`,
        },
        body: {
          code: 200,
          message: 'success',
          data: {
            id: '12345',
            name: '测试数据',
            createdAt: new Date().toISOString(),
          },
        },
      };
      setLoading(false);
      setResponse(mockResponse);
    }, 1000);
  };

  const handleSaveRecord = () => {
    if (!response || !selectedInterface) return;

    const record: DebugRecord = {
      id: `debug-${Date.now()}`,
      interfaceId: selectedInterface.id,
      request: {
        method: selectedInterface.method,
        url: `https://api.example.com${selectedInterface.path}`,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer <token>',
        },
        body: requestBody,
      },
      response: {
        status: response.status,
        headers: response.headers,
        body: JSON.stringify(response.body, null, 2),
        time: response.time,
      },
      createdBy: currentUser.id,
      createdAt: new Date().toISOString(),
    };

    addDebugRecord(record);
    alert('保存成功！');
  };

  const handleLoadRecord = (record: DebugRecord) => {
    const int = allInterfaces.find(i => i.id === record.interfaceId);
    if (int) {
      handleInterfaceSelect(int);
    }
    setTimeout(() => {
      setSelectedRecord(record);
      setShowHistory(false);
    }, 0);
  };

  const handleDeleteRecord = (recordId: string) => {
    if (confirm('确定要删除这条记录吗？')) {
      deleteDebugRecord(recordId);
      if (selectedRecord?.id === recordId) {
        setSelectedRecord(null);
      }
    }
  };

  if (!selectedInterface) {
    return (
      <div className="space-y-6 animate-fadeIn">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            调试记录
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            选择项目和接口进行调试，悬停接口可查看历史记录
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                选择项目
              </h2>
            </div>
            <CardBody>
              <select
                value={selectedProjectId}
                onChange={(e) => {
                  setSelectedProjectId(e.target.value);
                  setSelectedInterfaceId('');
                }}
                className="w-full px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              >
                <option value="">全部项目</option>
                {projects.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </CardBody>
          </Card>

          <Card>
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-2">
                <Search className="w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="搜索接口..."
                  value={interfaceSearchTerm}
                  onChange={(e) => setInterfaceSearchTerm(e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm"
                />
              </div>
            </div>
            <CardBody className="max-h-96 overflow-y-auto space-y-2">
              {filteredInterfaces.map((int) => (
                <div
                  key={int.id}
                  onClick={() => handleInterfaceSelect(int)}
                  onMouseEnter={() => setHoveredInterfaceId(int.id)}
                  onMouseLeave={() => setHoveredInterfaceId(null)}
                  className={`p-3 rounded-lg cursor-pointer transition-all ${
                    selectedInterfaceId === int.id
                      ? 'bg-primary/10 border-2 border-primary'
                      : 'bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <MethodTag method={int.method} />
                    <span className="text-sm font-medium text-gray-900 dark:text-white flex-1">
                      {int.name}
                    </span>
                    {hoveredInterfaceRecords.filter(r => r.interfaceId === int.id).length > 0 && (
                      <span className="px-2 py-0.5 bg-primary text-white text-xs rounded-full">
                        {hoveredInterfaceRecords.filter(r => r.interfaceId === int.id).length} 条历史
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <FolderKanban className="w-3 h-3" />
                    <span>{int.projectName}</span>
                    <span>•</span>
                    <span className="font-mono">{int.path}</span>
                  </div>

                  {hoveredInterfaceId === int.id && hoveredInterfaceRecords.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                      <p className="text-xs text-gray-500 mb-2">点击加载以下历史记录：</p>
                      <div className="space-y-1 max-h-32 overflow-y-auto">
                        {hoveredInterfaceRecords.slice(0, 3).map((record) => (
                          <div
                            key={record.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleLoadRecord(record);
                            }}
                            className="p-2 bg-white dark:bg-gray-900 rounded text-xs hover:bg-primary/5 cursor-pointer"
                          >
                            <div className="flex items-center justify-between mb-1">
                              <span className={`font-semibold ${
                                record.response.status === 200 ? 'text-success' : 'text-error'
                              }`}>
                                {record.response.status}
                              </span>
                              <span className="text-gray-400">
                                {new Date(record.createdAt).toLocaleString('zh-CN')}
                              </span>
                            </div>
                            <p className="text-gray-600 dark:text-gray-400 font-mono truncate">
                              {record.request.url}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
              {filteredInterfaces.length === 0 && (
                <p className="text-center text-gray-500 py-4">没有找到接口</p>
              )}
            </CardBody>
          </Card>
        </div>
      </div>
    );
  }

  const generateCurl = () => {
    return `curl -X ${selectedInterface.method} 'https://api.example.com${selectedInterface.path}' \\
  -H 'Content-Type: application/json' \\
  -H 'Authorization: Bearer <your-token>' \\
  -d '${requestBody || '{}'}'`;
  };

  const generateJs = () => {
    return `const response = await fetch('https://api.example.com${selectedInterface.path}', {
  method: '${selectedInterface.method}',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer <your-token>'
  },
  body: JSON.stringify(${requestBody || '{}'})
});

const data = await response.json();
console.log(data);`;
  };

  const generatePython = () => {
    return `import requests

response = requests.${selectedInterface.method.toLowerCase()}(
    'https://api.example.com${selectedInterface.path}',
    headers={
        'Content-Type': 'application/json',
        'Authorization': 'Bearer <your-token>'
    },
    json=${requestBody || '{}'}
)

print(response.json())`;
  };

  const codeExamples = {
    curl: generateCurl(),
    js: generateJs(),
    python: generatePython(),
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSelectedInterfaceId('');
              setSelectedProjectId('');
            }}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            返回选择
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              调试工具
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              {selectedInterface.projectName} - {selectedInterface.name}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant="secondary"
            onClick={() => setShowHistory(!showHistory)}
          >
            <Clock className="w-4 h-4 mr-2" />
            历史记录 ({currentInterfaceRecords.length})
          </Button>
        </div>
      </div>

      {showHistory && currentInterfaceRecords.length > 0 && (
        <Card>
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              调试历史
            </h2>
          </div>
          <CardBody className="space-y-2 max-h-96 overflow-y-auto">
            {currentInterfaceRecords.map((record) => (
              <div
                key={record.id}
                className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer transition-colors"
                onClick={() => handleLoadRecord(record)}
              >
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className={`px-2 py-1 text-xs font-bold rounded ${
                      record.response.status === 200
                        ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                        : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                    }`}>
                      {record.response.status}
                    </span>
                    <span className="text-sm text-gray-500">
                      {new Date(record.createdAt).toLocaleString('zh-CN')}
                    </span>
                    <span className="text-xs text-gray-400">
                      {record.response.time}ms
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 font-mono truncate">
                    {record.request.url}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteRecord(record.id);
                    }}
                  >
                    <Trash2 className="w-4 h-4 text-error" />
                  </Button>
                </div>
              </div>
            ))}
          </CardBody>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              请求构建
            </h2>
          </div>
          <CardBody className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                请求方法
              </label>
              <div className="flex items-center gap-3">
                <MethodTag method={selectedInterface.method} />
                <span className="text-sm text-gray-600 dark:text-gray-400 font-mono">
                  {selectedInterface.path}
                </span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                请求头
              </label>
              <div className="space-y-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value="Content-Type"
                    disabled
                    className="flex-1 px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800 text-gray-400 text-sm"
                  />
                  <input
                    type="text"
                    value="application/json"
                    disabled
                    className="flex-1 px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white text-sm"
                  />
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value="Authorization"
                    disabled
                    className="flex-1 px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800 text-gray-400 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Bearer <token>"
                    className="flex-1 px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm"
                  />
                </div>
              </div>
            </div>

            {['POST', 'PUT', 'PATCH'].includes(selectedInterface.method) && (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  请求体
                </label>
                <textarea
                  value={requestBody}
                  onChange={(e) => setRequestBody(e.target.value)}
                  placeholder="输入请求体 (JSON)"
                  rows={8}
                  className="w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 bg-gray-900 text-green-400 font-mono text-sm resize-none"
                />
              </div>
            )}

            <div className="flex gap-2">
              <Button onClick={handleSend} className="flex-1" disabled={loading}>
                {loading ? (
                  <>
                    <Loader className="w-4 h-4 mr-2 animate-spin" />
                    发送中...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    发送请求
                  </>
                )}
              </Button>
              <Button
                variant="success"
                onClick={handleSaveRecord}
                disabled={!response}
              >
                <Save className="w-4 h-4 mr-2" />
                保存
              </Button>
            </div>
          </CardBody>
        </Card>

        <Card>
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              响应结果
            </h2>
          </div>
          <CardBody>
            {loading ? (
              <div className="flex items-center justify-center h-64">
                <Loader className="w-8 h-8 text-primary animate-spin" />
              </div>
            ) : response ? (
              <div className="space-y-4">
                <div className="flex items-center gap-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  {response.status === 200 ? (
                    <CheckCircle className="w-5 h-5 text-success" />
                  ) : (
                    <XCircle className="w-5 h-5 text-error" />
                  )}
                  <span
                    className={`font-semibold ${
                      response.status === 200
                        ? 'text-success'
                        : 'text-error'
                    }`}
                  >
                    HTTP {response.status}
                  </span>
                  <span className="text-sm text-gray-500 flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {response.time}ms
                  </span>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    响应体
                  </label>
                  <pre className="w-full p-4 bg-gray-900 text-green-400 rounded-lg overflow-x-auto text-sm font-mono max-h-96">
                    {JSON.stringify(response.body, null, 2)}
                  </pre>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                <Send className="w-12 h-12 mb-4 opacity-50" />
                <p>点击发送按钮发起请求</p>
              </div>
            )}
          </CardBody>
        </Card>
      </div>

      <Card>
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              调用说明
            </h2>
            <div className="flex gap-2">
              {(['curl', 'js', 'python'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                    activeTab === tab
                      ? 'bg-primary text-white'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                  }`}
                >
                  {tab === 'curl' && 'cURL'}
                  {tab === 'js' && 'JavaScript'}
                  {tab === 'python' && 'Python'}
                </button>
              ))}
            </div>
          </div>
        </div>
        <CardBody>
          <div className="relative">
            <pre className="w-full p-4 bg-gray-900 text-gray-100 rounded-lg overflow-x-auto text-sm font-mono">
              {codeExamples[activeTab]}
            </pre>
            <button
              onClick={() => navigator.clipboard.writeText(codeExamples[activeTab])}
              className="absolute top-2 right-2 p-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors"
            >
              <Copy className="w-4 h-4 text-gray-300" />
            </button>
          </div>
        </CardBody>
      </Card>
    </div>
  );
};
