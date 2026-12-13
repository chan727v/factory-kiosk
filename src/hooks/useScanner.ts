import { useEffect, useRef, useState } from 'react';

type KeyboardEventType = KeyboardEvent & {
    key: string;
};

interface UseScannerOptions {
  onScan?: (scannedValue: string) => void;
  minLength?: number;
  maxLength?: number;
  timeout?: number;
}

export const useScanner = ({
                             onScan,
                             minLength = 1,
                             maxLength = 40,
                             timeout = 600
                           }: UseScannerOptions) => {
  const [scanning, setScanning] = useState(false);
  const scanBuffer = useRef<string>('');
  const submitTimer = useRef<NodeJS.Timeout>();
  const lastKeyPressTime = useRef<number>(0); // 마지막 키 입력 시간을 저장

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEventType) => {
      // 숫자만 입력 받기
      if (/^\d$/.test(e.key)) {
        e.preventDefault();
        console.log("Key pressed:", e.key); // 디버깅 로그 추가
        
        const currentTime = Date.now();
        const timeSinceLastPress = currentTime - lastKeyPressTime.current;
        
        // timeout 시간 내에 입력된 경우 이전 타이머 취소
        if (timeSinceLastPress < timeout && submitTimer.current) {
          clearTimeout(submitTimer.current);
        }
        
        lastKeyPressTime.current = currentTime;
        scanBuffer.current += e.key;
        setScanning(true); // 상태 업데이트를 트리거

        // 입력이 멈추고 timeout ms 후에 자동 제출
        submitTimer.current = setTimeout(() => {
          const value = scanBuffer.current;
          console.log("Timeout executed for:", value);
          
          // 유효성 검사
          if (value.length >= minLength && value.length <= maxLength) {
            console.log("onScan value::", value);
            onScan?.(value);
          }

          // 버퍼 초기화
          scanBuffer.current = '';
          setScanning(false); // 상태 업데이트를 트리거
        }, timeout);

        console.log("New timeout set for:", scanBuffer.current);
      }
    };

    if (typeof window !== 'undefined') {
        window.addEventListener('keydown', handleKeyPress);
        
        return () => {
            window.removeEventListener('keydown', handleKeyPress);
        };
    }
  }, [onScan, minLength, maxLength, timeout]);

  return { currentValue: scanBuffer.current }; // scanBuffer.current를 반환
};