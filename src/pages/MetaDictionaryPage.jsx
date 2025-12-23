import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Download, Upload, Search, Save, X, Loader2, FileSpreadsheet } from 'lucide-react';
import { apiService } from '../services/apiService';

export default function MetaDictionaryPage() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [formData, setFormData] = useState({ name: '', desc: '', owner: '', keyword: '', function: '' });
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        loadDictionary();
    }, []);

    const loadDictionary = async () => {
        try {
            const data = await apiService.fetchDictionary();
            setItems(data);
        } catch (error) {
            console.error('Failed to load dictionary', error);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenModal = (item = null) => {
        if (item) {
            setEditingItem(item);
            setFormData({ ...item });
        } else {
            setEditingItem(null);
            setFormData({ name: '', desc: '', owner: '', keyword: '', function: '' });
        }
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingItem(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setProcessing(true);
        try {
            await apiService.saveDictionaryItem(formData);
            await loadDictionary();
            handleCloseModal();
        } catch (error) {
            console.error('Failed to save', error);
        } finally {
            setProcessing(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('정말 삭제하시겠습니까?')) return;
        try {
            await apiService.deleteDictionaryItem(id);
            await loadDictionary();
        } catch (error) {
            console.error('Failed to delete', error);
        }
    };

    const handleDownloadTemplate = async () => {
        alert('엑셀 양식 다운로드를 시작합니다. (Mock)');
        await apiService.downloadDictionaryTemplate();
    };

    const handleUpload = async () => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.xlsx, .xls';
        input.onchange = async (e) => {
            const file = e.target.files[0];
            if (!file) return;

            setProcessing(true);
            try {
                await apiService.uploadDictionary(file);
                await loadDictionary();
                alert('업로드가 완료되었습니다.');
            } catch (error) {
                console.error('Upload failed', error);
            } finally {
                setProcessing(false);
            }
        };
        input.click();
    };

    const filteredItems = items.filter(item =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.desc.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.keyword.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) return <div className="flex justify-center p-12"><Loader2 className="animate-spin text-blue-600" /></div>;

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">메타사전</h1>
                    <p className="text-gray-500">비즈니스 용어 및 메타데이터를 관리합니다.</p>
                </div>
                <div className="flex gap-2">
                    <button onClick={handleDownloadTemplate} className="px-4 py-2 text-green-700 bg-green-50 hover:bg-green-100 rounded-lg font-medium transition-colors flex items-center gap-2 border border-green-200">
                        <Download className="w-4 h-4" />
                        양식 다운로드
                    </button>
                    <button onClick={handleUpload} className="px-4 py-2 text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg font-medium transition-colors flex items-center gap-2 border border-blue-200">
                        <Upload className="w-4 h-4" />
                        엑셀 업로드
                    </button>
                    <button onClick={() => handleOpenModal()} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2 shadow-sm">
                        <Plus className="w-4 h-4" />
                        용어 등록
                    </button>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 flex flex-col h-[600px]">
                {/* Toolbar */}
                <div className="p-4 border-b border-gray-200">
                    <div className="relative max-w-md">
                        <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            placeholder="용어명, 설명, 키워드 검색..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                        />
                    </div>
                </div>

                {/* Table */}
                <div className="flex-1 overflow-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 border-b border-gray-200 sticky top-0">
                            <tr>
                                <th className="px-6 py-3 w-16">No</th>
                                <th className="px-6 py-3 w-48">Name</th>
                                <th className="px-6 py-3">Desc</th>
                                <th className="px-6 py-3 w-32">Owner</th>
                                <th className="px-6 py-3 w-48">Keyword</th>
                                <th className="px-6 py-3 w-48">Function</th>
                                <th className="px-6 py-3 w-24 text-center">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredItems.map((item, index) => (
                                <tr key={item.id} className="bg-white border-b hover:bg-gray-50">
                                    <td className="px-6 py-4 text-gray-500">{index + 1}</td>
                                    <td className="px-6 py-4 font-medium text-gray-900">{item.name}</td>
                                    <td className="px-6 py-4 text-gray-600">{item.desc}</td>
                                    <td className="px-6 py-4 text-gray-600">{item.owner}</td>
                                    <td className="px-6 py-4 text-gray-600">
                                        {item.keyword && (
                                            <div className="flex flex-wrap gap-1">
                                                {item.keyword.split(',').map((k, i) => (
                                                    <span key={i} className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded text-xs">{k.trim()}</span>
                                                ))}
                                            </div>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-gray-500 font-mono text-xs truncate max-w-xs" title={item.function}>{item.function}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center justify-center gap-2">
                                            <button onClick={() => handleOpenModal(item)} className="p-1 text-gray-400 hover:text-blue-600 transition-colors">
                                                <Edit2 className="w-4 h-4" />
                                            </button>
                                            <button onClick={() => handleDelete(item.id)} className="p-1 text-gray-400 hover:text-red-600 transition-colors">
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {filteredItems.length === 0 && (
                                <tr>
                                    <td colSpan="7" className="px-6 py-12 text-center text-gray-500">
                                        등록된 용어가 없습니다.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-gray-50">
                            <h3 className="font-bold text-lg text-gray-900">{editingItem ? '용어 수정' : '용어 등록'}</h3>
                            <button onClick={handleCloseModal} className="text-gray-400 hover:text-gray-600">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Name <span className="text-red-500">*</span></label>
                                <input
                                    required
                                    type="text"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full rounded-lg border-gray-300 border p-2.5 focus:ring-2 focus:ring-blue-500 outline-none"
                                    placeholder="예: 고객ID"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Description <span className="text-red-500">*</span></label>
                                <textarea
                                    required
                                    rows="3"
                                    value={formData.desc}
                                    onChange={e => setFormData({ ...formData, desc: e.target.value })}
                                    className="w-full rounded-lg border-gray-300 border p-2.5 focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                                    placeholder="용어에 대한 설명을 입력하세요"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Owner</label>
                                    <input
                                        type="text"
                                        value={formData.owner}
                                        onChange={e => setFormData({ ...formData, owner: e.target.value })}
                                        className="w-full rounded-lg border-gray-300 border p-2.5 focus:ring-2 focus:ring-blue-500 outline-none"
                                        placeholder="담당자"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Keyword</label>
                                    <input
                                        type="text"
                                        value={formData.keyword}
                                        onChange={e => setFormData({ ...formData, keyword: e.target.value })}
                                        className="w-full rounded-lg border-gray-300 border p-2.5 focus:ring-2 focus:ring-blue-500 outline-none"
                                        placeholder="콤마(,)로 구분"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Function (Logic)</label>
                                <input
                                    type="text"
                                    value={formData.function}
                                    onChange={e => setFormData({ ...formData, function: e.target.value })}
                                    className="w-full rounded-lg border-gray-300 border p-2.5 focus:ring-2 focus:ring-blue-500 outline-none font-mono text-sm"
                                    placeholder="SQL 또는 수식 입력"
                                />
                            </div>

                            <div className="pt-4 flex justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={handleCloseModal}
                                    className="px-4 py-2 text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 rounded-lg font-medium transition-colors"
                                >
                                    취소
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2 disabled:opacity-50"
                                >
                                    {processing && <Loader2 className="w-4 h-4 animate-spin" />}
                                    저장
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
