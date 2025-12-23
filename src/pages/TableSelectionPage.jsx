import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Loader2, ArrowRight, CheckSquare, Square } from 'lucide-react';
import { apiService } from '../services/apiService';

export default function TableSelectionPage() {
    const navigate = useNavigate();
    const [tables, setTables] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedIds, setSelectedIds] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');

    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    useEffect(() => {
        const loadTables = async () => {
            try {
                const data = await apiService.fetchTables();
                setTables(data);
            } catch (error) {
                console.error('Failed to fetch tables', error);
            } finally {
                setLoading(false);
            }
        };
        loadTables();
    }, []);

    const toggleSelect = (id) => {
        setSelectedIds(prev =>
            prev.includes(id) ? prev.filter(tid => tid !== id) : [...prev, id]
        );
    };

    const toggleSelectAll = () => {
        if (selectedIds.length === tables.length) {
            setSelectedIds([]);
        } else {
            setSelectedIds(tables.map(t => t.id));
        }
    };

    const handleAnalyze = () => {
        if (selectedIds.length === 0) return;
        localStorage.setItem('selectedTableIds', JSON.stringify(selectedIds));
        navigate('/analyze');
    };

    const filteredTables = tables.filter(t =>
        t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.comment.includes(searchTerm)
    );

    // Pagination Logic
    const totalPages = Math.ceil(filteredTables.length / itemsPerPage);
    const paginatedTables = filteredTables.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    const handlePageChange = (page) => {
        if (page >= 1 && page <= totalPages) {
            setCurrentPage(page);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center h-64">
                <Loader2 className="w-8 h-8 text-blue-600 animate-spin mb-4" />
                <p className="text-gray-500">테이블 목록을 불러오는 중...</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">테이블 선택</h1>
                    <p className="text-gray-500">분석할 테이블을 선택해주세요.</p>
                </div>
                <div className="text-sm text-gray-500">
                    선택됨: <span className="font-bold text-blue-600">{selectedIds.length}</span> / {tables.length}
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 flex flex-col h-[600px]">
                {/* Toolbar */}
                <div className="p-4 border-b border-gray-200 flex items-center gap-4">
                    <div className="relative flex-1">
                        <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            placeholder="테이블명 또는 코멘트 검색..."
                            value={searchTerm}
                            onChange={(e) => {
                                setSearchTerm(e.target.value);
                                setCurrentPage(1); // Reset to first page on search
                            }}
                            className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                        />
                    </div>
                </div>

                {/* Table Header */}
                <div className="bg-gray-50 px-6 py-3 border-b border-gray-200 grid grid-cols-12 gap-4 text-sm font-medium text-gray-500">
                    <div className="col-span-1 flex items-center">
                        <button onClick={toggleSelectAll} className="hover:text-gray-700">
                            {selectedIds.length === tables.length && tables.length > 0 ? (
                                <CheckSquare className="w-5 h-5 text-blue-600" />
                            ) : (
                                <Square className="w-5 h-5" />
                            )}
                        </button>
                    </div>
                    <div className="col-span-4">테이블명 (Physical)</div>
                    <div className="col-span-5">코멘트 (Logical)</div>
                    <div className="col-span-2 text-center">컬럼 수</div>
                </div>

                {/* Table List */}
                <div className="flex-1 overflow-auto">
                    {paginatedTables.map((table) => (
                        <div
                            key={table.id}
                            className={`px-6 py-2 border-b border-gray-100 grid grid-cols-12 gap-4 items-center hover:bg-blue-50 transition-colors cursor-pointer ${selectedIds.includes(table.id) ? 'bg-blue-50/50' : ''
                                }`}
                            onClick={() => toggleSelect(table.id)}
                        >
                            <div className="col-span-1 flex items-center" onClick={(e) => e.stopPropagation()}>
                                <button onClick={() => toggleSelect(table.id)}>
                                    {selectedIds.includes(table.id) ? (
                                        <CheckSquare className="w-5 h-5 text-blue-600" />
                                    ) : (
                                        <Square className="w-5 h-5 text-gray-400" />
                                    )}
                                </button>
                            </div>
                            <div className="col-span-4 font-medium text-gray-900">{table.name}</div>
                            <div className="col-span-5 text-gray-600">{table.comment}</div>
                            <div className="col-span-2 text-center text-gray-500">{table.columnCount}</div>
                        </div>
                    ))}

                    {paginatedTables.length === 0 && (
                        <div className="p-12 text-center text-gray-500">
                            검색 결과가 없습니다.
                        </div>
                    )}
                </div>

                {/* Pagination & Footer Action */}
                <div className="p-4 border-t border-gray-200 bg-gray-50 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => handlePageChange(currentPage - 1)}
                            disabled={currentPage === 1}
                            className="px-3 py-1 rounded border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            이전
                        </button>
                        <span className="text-sm text-gray-600">
                            Page {currentPage} of {totalPages || 1}
                        </span>
                        <button
                            onClick={() => handlePageChange(currentPage + 1)}
                            disabled={currentPage === totalPages || totalPages === 0}
                            className="px-3 py-1 rounded border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            다음
                        </button>
                    </div>

                    <button
                        onClick={handleAnalyze}
                        disabled={selectedIds.length === 0}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg font-medium transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        분석 시작
                        <ArrowRight className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </div>
    );
}
