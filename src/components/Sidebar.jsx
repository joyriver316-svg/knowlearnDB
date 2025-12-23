import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Database, Table, FileSearch, Download, Activity, Book, ChevronLeft, ChevronRight, Bot } from 'lucide-react';

const navItems = [
    { path: '/connect', label: '데이터 연결', icon: Database },
    { path: '/select', label: '테이블 선택', icon: Table },
    { path: '/dictionary', label: '메타사전', icon: Book },
    { path: '/analyze', label: '메타/샘플 추출', icon: FileSearch },
    { path: '/convert', label: '변환하기', icon: Download },
    { path: '/agent', label: '에이전트', icon: Bot },
];

export default function Sidebar() {
    const [isCollapsed, setIsCollapsed] = useState(false);

    return (
        <div className={`${isCollapsed ? 'w-20' : 'w-64'} bg-white border-r border-gray-200 flex flex-col transition-all duration-300 relative z-10`}>
            <div className={`p-4 border-b border-gray-200 flex items-center ${isCollapsed ? 'justify-center' : 'justify-between'} h-16`}>
                <div className={`flex items-center gap-2 ${isCollapsed ? 'hidden' : 'flex'}`}>
                    <Activity className="w-6 h-6 text-blue-600 flex-shrink-0" />
                    <span className="text-base font-bold text-gray-900 whitespace-nowrap overflow-hidden">KNOWLEARN CORE</span>
                </div>
                {isCollapsed && <Activity className="w-8 h-8 text-blue-600" />}
                <button
                    onClick={() => setIsCollapsed(!isCollapsed)}
                    className={`p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors ${isCollapsed ? 'absolute -right-3 top-6 bg-white border border-gray-200 shadow-sm z-50' : ''}`}
                >
                    {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-5 h-5" />}
                </button>
            </div>

            <nav className="flex-1 p-3 space-y-1">
                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) =>
                            `flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-colors ${isActive
                                ? 'bg-blue-50 text-blue-700'
                                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                            } ${isCollapsed ? 'justify-center' : ''}`
                        }
                        title={isCollapsed ? item.label : ''}
                    >
                        <item.icon className="w-5 h-5 flex-shrink-0" />
                        {!isCollapsed && <span className="whitespace-nowrap">{item.label}</span>}
                    </NavLink>
                ))}
            </nav>

            <div className="p-4 border-t border-gray-200 overflow-hidden">
                {!isCollapsed && (
                    <div className="text-xs text-gray-500 whitespace-nowrap">
                        <p>Project: Nolan</p>
                        <p>Version: 0.1.0 (Mock)</p>
                    </div>
                )}
            </div>
        </div>
    );
}
