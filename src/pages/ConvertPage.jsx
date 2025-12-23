import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileJson, ArrowRightLeft, Database, Copy, Check, Edit2, Save } from 'lucide-react';
import { apiService } from '../services/apiService';

const DEFAULT_PROMPT = `# Role
너는 온톨로지 및 그래프 데이터베이스 설계 전문가야. 제공된 정형 데이터(IT메타, BIZ메타, 샘플 레코드)를 분석하여 ArangoDB에 저장할 수 있는 '트리플(S-P-O)' 구조로 변환해줘.

# Task
1. 데이터를 분석하여 개체(Subject), 관계(Predicate), 대상(Object)을 추출한다.
2. 결과물은 ArangoDB의 Vertex와 Edge 컬렉션에 바로 삽입할 수 있는 JSON 형태로 출력한다.
3. 관계(Edge)는 비즈니스 의미를 담은 동사형(예: belongs_to, participates_in, has_skill)으로 정의한다.

# Ontology Schema Guide
- Vertex Types: Table, Column, User, Project, Department, BusinessTerm
- Edge Types: 
  - [Table] --(has_column)--> [Column]
  - [Column] --(maps_to)--> [BusinessTerm]
  - [User] --(belongs_to)--> [Department]
  - [User] --(assigned_to)--> [Project]
  - [User] --(has_capability)--> [BusinessTerm]

# Output Format (JSON)
{
  "vertices": [
    {"_key": "unique_id", "label": "Type", "properties": { "name": "...", "desc": "..." }}
  ],
  "edges": [
    {"_from": "vertex_id_1", "_to": "vertex_id_2", "label": "relationship_name", "properties": { "weight": 1 }}
  ]
}

# Input Data
[여기에 샘플 데이터를 붙여넣으세요]`;

export default function ConvertPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [prompt, setPrompt] = useState(() => localStorage.getItem('customPrompt') || DEFAULT_PROMPT);
  const [isEditing, setIsEditing] = useState(false);
  const [result, setResult] = useState(null);
  const [selectedTables, setSelectedTables] = useState([]);
  const [copied, setCopied] = useState(false);

  const [activeTab, setActiveTab] = useState('json');
  const [leftWidth, setLeftWidth] = useState(50); // Percentage
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!isDragging) return;
      const containerWidth = window.innerWidth - 300; // Approximate container width (minus sidebar/padding)
      const newWidth = (e.clientX - 288) / containerWidth * 100; // 288 is sidebar width + padding
      if (newWidth > 20 && newWidth < 80) {
        setLeftWidth(newWidth);
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  useEffect(() => {
    const loadTables = async () => {
      const selectedIds = JSON.parse(localStorage.getItem('selectedTableIds') || '[]');
      if (selectedIds.length === 0) {
        navigate('/select');
        return;
      }
      const tables = await apiService.analyzeTables(selectedIds);
      setSelectedTables(tables);
    };
    loadTables();
  }, [navigate]);

  const handleConvert = async () => {
    setLoading(true);
    try {
      const data = await apiService.convertToTriples(selectedTables.map(t => t.id), prompt);
      setResult(data);
      setActiveTab('graph'); // Switch to graph view on success
    } catch (error) {
      console.error('Conversion failed', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (result) {
      navigator.clipboard.writeText(JSON.stringify(result, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSavePrompt = () => {
    localStorage.setItem('customPrompt', prompt);
    setIsEditing(false);
  };

  return (
    <div className="flex h-[calc(100vh-8rem)] gap-0 select-none">
      {/* Left Panel: Prompt Editor */}
      <div
        className="flex flex-col bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden"
        style={{ width: `${leftWidth}%` }}
      >
        <div className="p-4 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-gray-500" />
            <h3 className="font-semibold text-gray-900">변환 프롬프트 설정</h3>
          </div>
          <div className="flex items-center gap-2">
            {isEditing ? (
              <button
                onClick={handleSavePrompt}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Save className="w-3.5 h-3.5" />
                저장
              </button>
            ) : (
              <button
                onClick={() => setIsEditing(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <Edit2 className="w-3.5 h-3.5" />
                수정
              </button>
            )}
            <span className="text-xs text-gray-500 border-l border-gray-300 pl-2 ml-1">
              선택된 테이블: {selectedTables.length}개
            </span>
          </div>
        </div>
        <div className="flex-1 p-4 flex flex-col gap-4">
          <div className="flex-1 relative">
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              readOnly={!isEditing}
              className={`w-full h-full p-4 text-sm font-mono border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none transition-colors ${isEditing ? 'bg-white border-gray-300' : 'bg-gray-50 border-gray-200 text-gray-600'
                }`}
              placeholder="프롬프트를 입력하세요..."
            />
          </div>
          <button
            onClick={handleConvert}
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-medium transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                변환 중...
              </>
            ) : (
              <>
                <ArrowRightLeft className="w-5 h-5" />
                트리플 구조로 변환하기
              </>
            )}
          </button>
        </div>
      </div>

      {/* Resizer Handle */}
      <div
        className="w-4 flex items-center justify-center cursor-col-resize hover:bg-blue-50 transition-colors group"
        onMouseDown={() => setIsDragging(true)}
      >
        <div className="w-1 h-8 bg-gray-300 rounded-full group-hover:bg-blue-400 transition-colors" />
      </div>

      {/* Right Panel: Result View */}
      <div
        className="flex flex-col bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden"
        style={{ width: `${100 - leftWidth}%` }}
      >
        <div className="p-2 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
          <div className="flex bg-gray-200 rounded-lg p-1">
            <button
              onClick={() => setActiveTab('json')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${activeTab === 'json' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
            >
              JSON 결과
            </button>
            <button
              onClick={() => setActiveTab('graph')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${activeTab === 'graph' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
            >
              그래프 시각화
            </button>
          </div>
          {activeTab === 'json' && result && (
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 text-xs font-medium text-gray-600 hover:text-gray-900 transition-colors px-2"
            >
              {copied ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
              {copied ? '복사됨' : 'JSON 복사'}
            </button>
          )}
        </div>
        <div className="flex-1 p-0 overflow-hidden bg-[#1e1e1e] relative">
          {result ? (
            activeTab === 'json' ? (
              <pre className="h-full overflow-auto p-4 text-sm font-mono text-green-400">
                {JSON.stringify(result, null, 2)}
              </pre>
            ) : (
              <div className="flex h-full">
                {/* Graph Image Area */}
                <div className="flex-1 bg-white overflow-auto flex items-center justify-center border-r border-gray-200">
                  <img src="/graph_viz_mock.png" alt="Graph Visualization" className="max-w-full max-h-full object-contain" />
                </div>

                {/* Graph Settings Sidebar */}
                <div className="w-80 bg-white p-4 overflow-y-auto flex flex-col gap-6">
                  <h3 className="font-semibold text-gray-900 text-lg">Graph Settings</h3>

                  <div className="space-y-4">
                    <div className="space-y-1">
                      <label className="text-sm font-medium text-gray-700">Graph name</label>
                      <select className="w-full rounded-lg border-gray-300 border p-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none">
                        <option>KnowlearnGraph</option>
                        <option>CustomerGraph</option>
                        <option>ProductGraph</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-sm font-medium text-gray-700">Start node</label>
                      <select className="w-full rounded-lg border-gray-300 border p-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none">
                        <option>ObjectNodes</option>
                        <option>TableNodes</option>
                        <option>UserNodes</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-sm font-medium text-gray-700">Start value</label>
                      <select className="w-full rounded-lg border-gray-300 border p-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none">
                        <option>ObjectNodes/(CH2CH2O)8_32...</option>
                        <option>TB_CUST_INFO</option>
                        <option>TB_PROD_MST</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-sm font-medium text-gray-700">Layout</label>
                      <select className="w-full rounded-lg border-gray-300 border p-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none">
                        <option>forceAtlas2</option>
                        <option>fruchterman</option>
                        <option>random</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-sm font-medium text-gray-700">Depth</label>
                      <input
                        type="number"
                        defaultValue={3}
                        className="w-full rounded-lg border-gray-300 border p-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-sm font-medium text-gray-700">Limit</label>
                      <input
                        type="number"
                        defaultValue={250}
                        className="w-full rounded-lg border-gray-300 border p-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                      />
                    </div>

                    <button className="w-full bg-green-500 hover:bg-green-600 text-white py-2.5 rounded-lg font-medium transition-colors shadow-sm mt-4">
                      그래프 생성
                    </button>
                  </div>
                </div>
              </div>
            )
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-gray-500">
              <ArrowRightLeft className="w-12 h-12 mb-4 opacity-20" />
              <p>왼쪽의 '변환하기' 버튼을 눌러주세요.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
