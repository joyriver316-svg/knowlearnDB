import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, Table, Database, Brain, Code, ChevronRight, Download } from 'lucide-react';
import { apiService } from '../services/apiService';

export default function AnalysisPage() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [analyzedData, setAnalyzedData] = useState([]);
    const [activeTableId, setActiveTableId] = useState(null);

    useEffect(() => {
        const loadAnalysis = async () => {
            const selectedIds = JSON.parse(localStorage.getItem('selectedTableIds') || '[]');
            if (selectedIds.length === 0) {
                navigate('/select');
                return;
            }

            try {
                const data = await apiService.analyzeTables(selectedIds);
                setAnalyzedData(data);
                if (data.length > 0) setActiveTableId(data[0].id);
            } catch (error) {
                console.error('Analysis failed', error);
            } finally {
                setLoading(false);
            }
        };
        loadAnalysis();
    }, [navigate]);

    const activeTable = analyzedData.find(t => t.id === activeTableId);

    const handleExport = () => {
        navigate('/convert');
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center h-full min-h-[400px]">
                <div className="relative">
                    <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
                    <Brain className="w-8 h-8 text-blue-600 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
                </div>
                <h2 className="mt-6 text-xl font-bold text-gray-900">AI 분석 진행 중...</h2>
                <p className="text-gray-500 mt-2">IT 메타데이터 추출 및 비즈니스 의미를 추론하고 있습니다.</p>
            </div>
        );
    }

    return (
        <div className="flex h-[calc(100vh-8rem)] gap-6">
            {/* Sidebar: Table List */}
            <div className="w-64 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">
                <div className="p-4 border-b border-gray-200 bg-gray-50">
                    <h3 className="font-semibold text-gray-900">분석 대상 테이블</h3>
                </div>
                <div className="overflow-y-auto flex-1 p-2 space-y-1">
                    {analyzedData.map(table => (
                        <button
                            key={table.id}
                            onClick={() => setActiveTableId(table.id)}
                            className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors flex items-center justify-between group ${activeTableId === table.id
                                ? 'bg-blue-50 text-blue-700 font-medium'
                                : 'text-gray-600 hover:bg-gray-50'
                                }`}
                        >
                            <span className="truncate">{table.name}</span>
                            {activeTableId === table.id && <ChevronRight className="w-4 h-4" />}
                        </button>
                    ))}
                </div>
                <div className="p-4 border-t border-gray-200">
                    <button
                        onClick={handleExport}
                        className="w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
                    >
                        <Download className="w-4 h-4" />
                        결과 내보내기
                    </button>
                </div>
            </div>

            {/* Main Content: Analysis Details */}
            <div className="flex-1 overflow-y-auto space-y-6 pr-2">
                {activeTable && (
                    <>
                        {/* Header Info */}
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                            <div className="flex items-start justify-between mb-4">
                                <div>
                                    <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                                        <Table className="w-6 h-6 text-blue-600" />
                                        {activeTable.name}
                                    </h2>
                                    <p className="text-gray-500 mt-1">{activeTable.comment}</p>
                                </div>
                                <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded border border-blue-200">
                                    Confidence Score: 98%
                                </span>
                            </div>

                            <div className="grid grid-cols-2 gap-6 mt-6">
                                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                                    <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                                        <Brain className="w-4 h-4 text-purple-600" />
                                        비즈니스 정의 (AI Generated)
                                    </h4>
                                    <p className="text-sm text-gray-600 leading-relaxed">{activeTable.bizMeta.desc}</p>
                                </div>
                                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                                    <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                                        <Code className="w-4 h-4 text-green-600" />
                                        추천 비즈니스 로직
                                    </h4>
                                    <code className="text-xs bg-gray-800 text-green-400 p-2 rounded block font-mono">
                                        {activeTable.bizMeta.functions}
                                    </code>
                                </div>
                            </div>
                        </div>

                        {/* Schema & Biz Meta Table */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                            <div className="p-4 border-b border-gray-200 bg-gray-50 flex items-center gap-2">
                                <Database className="w-5 h-5 text-gray-500" />
                                <h3 className="font-semibold text-gray-900">컬럼 상세 분석</h3>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm text-left">
                                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 border-b border-gray-200">
                                        <tr>
                                            <th className="px-6 py-3">Physical Name</th>
                                            <th className="px-6 py-3">Type</th>
                                            <th className="px-6 py-3">Logical Name</th>
                                            <th className="px-6 py-3">PK</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {activeTable.columns.map((col, idx) => (
                                            <tr key={idx} className="bg-white border-b hover:bg-gray-50">
                                                <td className="px-6 py-4 font-medium text-gray-900">{col.name}</td>
                                                <td className="px-6 py-4 text-gray-500 font-mono text-xs">{col.type}</td>
                                                <td className="px-6 py-4 text-gray-600">{col.comment}</td>
                                                <td className="px-6 py-4">
                                                    {col.pk && (
                                                        <span className="bg-yellow-100 text-yellow-800 text-xs font-medium px-2 py-0.5 rounded">PK</span>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Sample Data */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                            <div className="p-4 border-b border-gray-200 bg-gray-50 flex items-center gap-2">
                                <Table className="w-5 h-5 text-gray-500" />
                                <h3 className="font-semibold text-gray-900">샘플 데이터 (Top 3)</h3>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm text-left">
                                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 border-b border-gray-200">
                                        <tr>
                                            {activeTable.columns.map(col => (
                                                <th key={col.name} className="px-6 py-3 whitespace-nowrap">{col.name}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {activeTable.sampleData.map((row, idx) => (
                                            <tr key={idx} className="bg-white border-b hover:bg-gray-50">
                                                {activeTable.columns.map(col => (
                                                    <td key={col.name} className="px-6 py-4 whitespace-nowrap text-gray-600">
                                                        {row[col.name]}
                                                    </td>
                                                ))}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
