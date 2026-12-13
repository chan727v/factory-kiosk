import { useState, useCallback } from 'react';

export function usePrinter() {
    const [error, setError] = useState<string | null>(null);

    const connect = useCallback(async () => {
        try {
            const printer = await window.electron.printer.getPrinter();
            if (!printer) {
                throw new Error('프린터를 찾을 수 없습니다.');
            }
            setError(null);
            return true;
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : '프린터 연결 실패';
            setError(errorMessage);
            throw err;
        }
    }, []);
    
    const print = useCallback(async (htmlContent: string) => {
        try {
            // await connect();
            
            console.log('프린터로 전송 시도...');
            const result = await window.electron.printer.print(htmlContent);
            console.log('프린터 응답:', result);

            if (!result) {
                throw new Error('프린터 출력에 실패했습니다. 프린터 연결 상태를 확인해주세요.');
            }

            setError(null);
            return true;
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : '인쇄 중 오류가 발생했습니다.';
            console.error('인쇄 중 오류:', err);
            setError(errorMessage);
            return false;
        }
    }, []);

    return { print, error };
} 