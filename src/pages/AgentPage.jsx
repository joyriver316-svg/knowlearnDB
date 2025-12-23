import { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, MessageSquare } from 'lucide-react';
import { apiService } from '../services/apiService';

const SUGGESTED_QUESTIONS = [
    "고객 테이블의 주요 컬럼은 무엇인가요?",
    "가장 최근에 가입한 고객 10명을 보여줘",
    "상품별 매출 현황을 그래프로 그려줘"
];

export default function AgentPage() {
    const [messages, setMessages] = useState([
        { id: 1, type: 'bot', text: '안녕하세요! 데이터에 대해 궁금한 점이 있으신가요? 무엇이든 물어보세요.' }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = async (text) => {
        if (!text.trim()) return;

        const userMessage = { id: Date.now(), type: 'user', text: text };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setLoading(true);

        try {
            const response = await apiService.chatAgent(text);
            const botMessage = { id: Date.now() + 1, type: 'bot', text: response };
            setMessages(prev => [...prev, botMessage]);
        } catch (error) {
            console.error('Chat failed', error);
            const errorMessage = { id: Date.now() + 1, type: 'bot', text: '죄송합니다. 오류가 발생했습니다.' };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-[calc(100vh-8rem)] bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            {/* Header */}
            <div className="p-4 border-b border-gray-200 bg-gray-50 flex items-center gap-2">
                <Bot className="w-6 h-6 text-blue-600" />
                <div>
                    <h1 className="text-lg font-bold text-gray-900">AI Agent</h1>
                    <p className="text-xs text-gray-500">데이터 분석 및 시각화 도우미</p>
                </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50">
                {messages.map((msg) => (
                    <div
                        key={msg.id}
                        className={`flex items-start gap-3 ${msg.type === 'user' ? 'flex-row-reverse' : ''}`}
                    >
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.type === 'user' ? 'bg-blue-600' : 'bg-green-600'}`}>
                            {msg.type === 'user' ? <User className="w-5 h-5 text-white" /> : <Bot className="w-5 h-5 text-white" />}
                        </div>
                        <div className={`max-w-[70%] px-4 py-2.5 rounded-2xl text-sm ${msg.type === 'user'
                                ? 'bg-blue-600 text-white rounded-tr-none'
                                : 'bg-white border border-gray-200 text-gray-800 rounded-tl-none shadow-sm'
                            }`}>
                            {msg.text}
                        </div>
                    </div>
                ))}
                {loading && (
                    <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-full bg-green-600 flex items-center justify-center flex-shrink-0">
                            <Bot className="w-5 h-5 text-white" />
                        </div>
                        <div className="bg-white border border-gray-200 px-4 py-3 rounded-2xl rounded-tl-none shadow-sm">
                            <div className="flex gap-1">
                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-75" />
                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-150" />
                            </div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Suggested Questions */}
            <div className="p-4 bg-white border-t border-gray-100">
                <div className="flex flex-wrap gap-2 mb-4">
                    {SUGGESTED_QUESTIONS.map((question, index) => (
                        <button
                            key={index}
                            onClick={() => handleSend(question)}
                            disabled={loading}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 text-xs font-medium rounded-full hover:bg-blue-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <MessageSquare className="w-3.5 h-3.5" />
                            {question}
                        </button>
                    ))}
                </div>

                {/* Input Area */}
                <div className="relative">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSend(input)}
                        placeholder="질문을 입력하세요..."
                        disabled={loading}
                        className="w-full pl-4 pr-12 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                    />
                    <button
                        onClick={() => handleSend(input)}
                        disabled={!input.trim() || loading}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <Send className="w-5 h-5" />
                    </button>
                </div>
            </div>
        </div>
    );
}
