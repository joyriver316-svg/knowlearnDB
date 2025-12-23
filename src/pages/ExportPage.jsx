import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, FileText, CheckCircle, ArrowLeft } from 'lucide-react';
import { apiService } from '../services/apiService';

export default function ExportPage() {
    const navigate = useNavigate();
    const [markdown, setMarkdown] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const generateMarkdown = async () => {
            const selectedIds = JSON.parse(localStorage.getItem('selectedTableIds') || '[]');
            if (selectedIds.length === 0) {
                navigate('/select');
                return;
            }

            try {
                const data = await apiService.analyzeTables(selectedIds);

                let md = `# 데이터 명세서 (Data Specification)\n\n`;
                md += `> 생성일시: ${new Date().toLocaleString()}\n\n`;

                data.forEach(table => {
                    md += `## ${table.name} (${table.comment})\n\n`;

                    md += `### 1. 비즈니스 정의 (Business Metadata)\n`;
                    md += `- **설명**: ${table.bizMeta.desc}\n`;
                    md += `- **관리 주체**: ${table.bizMeta.owner}\n`;
                    md += `- **키워드**: ${table.bizMeta.keywords.join(', ')}\n`;
                    md += `- **활용 로직**: \`${table.bizMeta.functions}\`\n\n`;

                    md += `### 2. 스키마 정보 (IT Metadata)\n`;
                    md += `| Physical Name | Logical Name | Type | PK |\n`;
                    md += `|---|---|---|---|\n`;
                    table.columns.forEach(col => {
                        md += `| ${col.name} | ${col.comment} | ${col.type} | ${col.pk ? '✅' : ''} |\n`;
                    });
                    md += `\n`;

                    md += `### 3. 샘플 데이터 (Sample Data)\n`;
                    // Header
                    md += `| ${table.columns.map(c => c.name).join(' | ')} |\n`;
                    md += `| ${table.columns.map(() => '---').join(' | ')} |\n`;
                    // Rows
                    table.sampleData.forEach(row => {
                        md += `| ${table.columns.map(c => row[c.name]).join(' | ')} |\n`;
                    });
                    md += `\n---\n\n`;
                });

                setMarkdown(md);
            } catch (error) {
                console.error('Failed to generate export', error);
            } finally {
                setLoading(false);
            }
        };
        generateMarkdown();
    }, [navigate]);

    const handleDownload = () => {
        const blob = new Blob([markdown], { type: 'text/markdown' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'data_specification.md';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="text-center">
                    <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-500">결과 파일 생성 중...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6 h-[calc(100vh-8rem)] flex flex-col">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">결과 내보내기</h1>
                    <p className="text-gray-500">생성된 데이터 명세서를 확인하고 다운로드하세요.</p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={() => navigate('/analyze')}
                        className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg font-medium transition-colors flex items-center gap-2"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        이전으로
                    </button>
                    <button
                        onClick={handleDownload}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 shadow-sm"
                    >
                        <Download className="w-4 h-4" />
                        Markdown 다운로드
                    </button>
                </div>
            </div>

            <div className="flex-1 bg-gray-900 rounded-xl shadow-lg overflow-hidden border border-gray-700 flex flex-col">
                <div className="bg-gray-800 px-4 py-2 border-b border-gray-700 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-300 font-mono">data_specification.md</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-xs text-green-400 flex items-center gap-1">
                            <CheckCircle className="w-3 h-3" />
                            Generated Successfully
                        </span>
                    </div>
                </div>
                <div className="flex-1 overflow-auto p-6">
                    <pre className="text-gray-300 font-mono text-sm leading-relaxed whitespace-pre-wrap">
                        {markdown}
                    </pre>
                </div>
            </div>
        </div>
    );
}
