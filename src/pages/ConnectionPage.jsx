import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Database, FileUp, Loader2, CheckCircle } from 'lucide-react';
import { apiService } from '../services/apiService';

export default function ConnectionPage() {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('db');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleConnect = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            // Simulate API call
            if (activeTab === 'db') {
                await apiService.connectDB({});
            } else {
                await apiService.uploadFile({});
            }
            // Navigate to next step
            navigate('/select');
        } catch (err) {
            setError('연결에 실패했습니다. 다시 시도해주세요.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto space-y-8">
            <div className="text-center space-y-2">
                <h1 className="text-3xl font-bold text-gray-900">데이터 소스 연결</h1>
                <p className="text-gray-500">분석할 데이터베이스 또는 파일을 연결해주세요.</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="flex border-b border-gray-200">
                    <button
                        onClick={() => setActiveTab('db')}
                        className={`flex-1 py-4 text-sm font-medium flex items-center justify-center gap-2 transition-colors ${activeTab === 'db'
                                ? 'bg-blue-50 text-blue-700 border-b-2 border-blue-700'
                                : 'text-gray-600 hover:bg-gray-50'
                            }`}
                    >
                        <Database className="w-4 h-4" />
                        Database 연결
                    </button>
                    <button
                        onClick={() => setActiveTab('file')}
                        className={`flex-1 py-4 text-sm font-medium flex items-center justify-center gap-2 transition-colors ${activeTab === 'file'
                                ? 'bg-blue-50 text-blue-700 border-b-2 border-blue-700'
                                : 'text-gray-600 hover:bg-gray-50'
                            }`}
                    >
                        <FileUp className="w-4 h-4" />
                        파일 업로드
                    </button>
                </div>

                <div className="p-8">
                    {activeTab === 'db' ? (
                        <form onSubmit={handleConnect} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">DBMS Type</label>
                                    <select className="w-full rounded-lg border-gray-300 border p-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none">
                                        <option>Oracle</option>
                                        <option>MySQL</option>
                                        <option>PostgreSQL</option>
                                        <option>SQL Server</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Host</label>
                                    <input type="text" placeholder="localhost" className="w-full rounded-lg border-gray-300 border p-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Port</label>
                                    <input type="text" placeholder="3306" className="w-full rounded-lg border-gray-300 border p-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Database Name</label>
                                    <input type="text" placeholder="mydb" className="w-full rounded-lg border-gray-300 border p-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
                                    <input type="text" placeholder="admin" className="w-full rounded-lg border-gray-300 border p-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                                    <input type="password" placeholder="••••••••" className="w-full rounded-lg border-gray-300 border p-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />
                                </div>
                            </div>

                            <div className="pt-4">
                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {isLoading ? (
                                        <>
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                            연결 중...
                                        </>
                                    ) : (
                                        <>
                                            <CheckCircle className="w-5 h-5" />
                                            연결하기
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    ) : (
                        <div className="space-y-6">
                            <div className="border-2 border-dashed border-gray-300 rounded-xl p-12 text-center hover:border-blue-500 transition-colors cursor-pointer bg-gray-50 hover:bg-blue-50 group">
                                <FileUp className="w-12 h-12 text-gray-400 mx-auto mb-4 group-hover:text-blue-500 transition-colors" />
                                <p className="text-gray-600 font-medium">클릭하여 파일을 업로드하거나 드래그 앤 드롭하세요</p>
                                <p className="text-sm text-gray-400 mt-2">지원 형식: CSV, XLSX (최대 100MB)</p>
                            </div>
                            <button
                                onClick={handleConnect}
                                disabled={isLoading}
                                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        업로드 중...
                                    </>
                                ) : (
                                    <>
                                        <FileUp className="w-5 h-5" />
                                        업로드 및 분석 시작
                                    </>
                                )}
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
