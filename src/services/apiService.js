import { MOCK_TABLES, MOCK_DICTIONARY } from './mockData';

const DELAY = 800; // Simulate network latency

export const apiService = {
    // Simulate DB Connection
    connectDB: async (credentials) => {
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({ success: true, message: 'Connected successfully' });
            }, DELAY);
        });
    },

    // Simulate File Upload
    uploadFile: async (file) => {
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({ success: true, message: 'File uploaded successfully' });
            }, DELAY);
        });
    },

    // Fetch list of tables
    fetchTables: async () => {
        return new Promise((resolve) => {
            setTimeout(() => {
                // Return simplified list for selection
                const tables = MOCK_TABLES.map(t => ({
                    id: t.id,
                    name: t.name,
                    comment: t.comment,
                    columnCount: t.columns.length
                }));
                resolve(tables);
            }, DELAY);
        });
    },

    // Analyze specific tables (returns full details including generated biz meta)
    analyzeTables: async (tableIds) => {
        return new Promise((resolve) => {
            setTimeout(() => {
                const selectedTables = MOCK_TABLES.filter(t => tableIds.includes(t.id));
                resolve(selectedTables);
            }, DELAY * 2); // Longer delay for "analysis"
        });
    },

    // Meta Dictionary APIs
    fetchDictionary: async () => {
        return new Promise((resolve) => {
            setTimeout(() => {
                const stored = localStorage.getItem('mockDictionary');
                if (stored) {
                    resolve(JSON.parse(stored));
                } else {
                    // Initialize mock data in local storage if empty
                    localStorage.setItem('mockDictionary', JSON.stringify(MOCK_DICTIONARY));
                    resolve(MOCK_DICTIONARY);
                }
            }, DELAY);
        });
    },

    saveDictionaryItem: async (item) => {
        return new Promise((resolve) => {
            setTimeout(() => {
                const stored = JSON.parse(localStorage.getItem('mockDictionary') || '[]');
                if (item.id) {
                    // Update
                    const index = stored.findIndex(i => i.id === item.id);
                    if (index !== -1) stored[index] = item;
                } else {
                    // Create
                    const newId = Math.max(...stored.map(i => i.id), 0) + 1;
                    stored.push({ ...item, id: newId });
                }
                localStorage.setItem('mockDictionary', JSON.stringify(stored));
                resolve({ success: true });
            }, DELAY);
        });
    },

    deleteDictionaryItem: async (id) => {
        return new Promise((resolve) => {
            setTimeout(() => {
                const stored = JSON.parse(localStorage.getItem('mockDictionary') || '[]');
                const filtered = stored.filter(i => i.id !== id);
                localStorage.setItem('mockDictionary', JSON.stringify(filtered));
                resolve({ success: true });
            }, DELAY);
        });
    },

    downloadDictionaryTemplate: async () => {
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({ success: true, url: '#' }); // Mock URL
            }, DELAY);
        });
    },

    uploadDictionary: async (file) => {
        return new Promise((resolve) => {
            setTimeout(() => {
                // Mock processing: just add some dummy data
                const stored = JSON.parse(localStorage.getItem('mockDictionary') || '[]');
                const newItems = [
                    { id: Date.now(), name: '업로드된_용어', desc: '엑셀에서 업로드됨', owner: '시스템', keyword: '업로드', function: '' }
                ];
                localStorage.setItem('mockDictionary', JSON.stringify([...stored, ...newItems]));
                resolve({ success: true, count: 1 });
            }, DELAY * 2);
        });
    },

    convertToTriples: async (tableIds, prompt) => {
        return new Promise((resolve) => {
            setTimeout(() => {
                // Mock ArangoDB Triple Structure
                const mockResult = {
                    "vertices": [
                        { "_key": "v_table_1", "label": "Table", "properties": { "name": "TB_CUST_INFO", "desc": "고객기본정보" } },
                        { "_key": "v_col_1", "label": "Column", "properties": { "name": "CUST_ID", "type": "VARCHAR(20)" } },
                        { "_key": "v_col_2", "label": "Column", "properties": { "name": "CUST_NM", "type": "VARCHAR(50)" } },
                        { "_key": "v_term_1", "label": "BusinessTerm", "properties": { "name": "고객", "desc": "서비스를 이용하는 개인 또는 단체" } }
                    ],
                    "edges": [
                        { "_from": "v_table_1", "_to": "v_col_1", "label": "has_column", "properties": {} },
                        { "_from": "v_table_1", "_to": "v_col_2", "label": "has_column", "properties": {} },
                        { "_from": "v_col_1", "_to": "v_term_1", "label": "maps_to", "properties": { "confidence": 0.95 } }
                    ]
                };
                resolve(mockResult);
            }, DELAY * 2);
        });
    },

    chatAgent: async (message) => {
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve(`"${message}"에 대한 분석 결과입니다. 해당 데이터는 현재 안전하게 관리되고 있으며, 요청하신 시각화 자료를 준비할 수 있습니다.`);
            }, DELAY);
        });
    }
};
