import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

interface UseInputControlOptions {
  allowedPaths?: string[];
  blockScanner?: boolean;
  blockKeyboard?: boolean;
}

export const useInputControl = ({
  allowedPaths = ['/login'],
  blockScanner = true,
  blockKeyboard = true
}: UseInputControlOptions = {}) => {
  const pathname = usePathname();

  useEffect(() => {
    const isAllowedPath = pathname ? allowedPaths.includes(pathname) : false;

    const handleInput = (e: KeyboardEvent) => {
      
      // 허용된 경로면 입력 허용
      if (!isAllowedPath) return;

      const currentTime = Date.now();
      const lastInputTime = (handleInput as any).lastTime || 0;
      const timeDiff = currentTime - lastInputTime;

      console.log({
        key: e.key,
        path: pathname,
        isAllowedPath,
        timeDiff,
        isScanner: timeDiff < 50,
        timestamp: new Date().toISOString()
      });
   
      // 스캐너 입력 감지 (50ms 이내의 빠른 입력)
      const isScanner = timeDiff < 50;

      // 스캐너 차단이 활성화되어 있고 스캐너 입력으로 감지된 경우
      if (blockScanner && isScanner) {
        e.preventDefault();
        return;
      }

      // 키보드 차단이 활성화되어 있고 일반 키보드 입력으로 감지된 경우
      if (blockKeyboard && !isScanner) {
        // 특수 키는 허용
        if (e.ctrlKey || e.altKey || e.metaKey) return;
        // 기능 키(F1-F12) 허용
        if (e.key.startsWith('F') && !isNaN(parseInt(e.key.slice(1)))) return;
        
        e.preventDefault();
      }

      (handleInput as any).lastTime = currentTime;
    };

    // 입력 이벤트 리스너 등록
    window.addEventListener('keydown', handleInput, true);
    
    // 클린업
    return () => {
      window.removeEventListener('keydown', handleInput, true);
    };
  }, [pathname, allowedPaths, blockScanner, blockKeyboard]);
}; 