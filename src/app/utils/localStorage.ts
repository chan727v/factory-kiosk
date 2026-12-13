export enum StorageKey {
    PO_PRINT_HISTORY = 'po-print-history',
    POLINE_PRINT_HISTORY = 'poline-print-history'
}

export const LocalStorage = {
    // 인쇄 이력 저장
    setPrintHistory: (key: StorageKey, poId: string, lineId?: number) => {
        try {
            const history = LocalStorage.getPrintHistory(key);
            
            if (key === StorageKey.PO_PRINT_HISTORY) {
                history[poId] = true;
                localStorage.setItem(key, JSON.stringify(history));
                return;
            }
            
            history[`${poId}-${lineId}`] = true;
            localStorage.setItem(key, JSON.stringify(history));
        } catch (error) {
            console.error('인쇄 이력 저장 실패:', error);
        }
    },

    // 인쇄 이력 조회
    getPrintHistory: (key: StorageKey) => {
        try {
            return JSON.parse(localStorage.getItem(key) || '{}');
        } catch (error) {
            console.error('인쇄 이력 조회 실패:', error);
            return {};
        }
    },

    // 모든 저장소 초기화
    clearAll: () => {
        try {
            localStorage.clear();
        } catch (error) {
            console.error('저장소 초기화 실패:', error);
        }
    },

    // 특정 키의 저장소만 초기화
    clearHistory: (key: StorageKey) => {
        try {
            localStorage.removeItem(key);
        } catch (error) {
            console.error(`${key} 초기화 실패:`, error);
        }
    }
}; 