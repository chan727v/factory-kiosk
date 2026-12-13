'use client'

import { useEffect, useRef } from 'react';

/**
 * 이벤트 리스너를 관리하는 커스텀 훅
 * @param eventType - 등록할 이벤트 타입 (예: 'click', 'mousemove' 등)
 * @param callback - 이벤트 발생 시 실행할 콜백 함수
 * @param element - 이벤트를 등록할 DOM 요소 (기본값: window)
 */
export function useEventListener(
    eventType: string,
    callback: (e: Event) => void,
    element: typeof window | null = window
) {
    // 콜백 함수를 ref로 관리하여 불필요한 재생성 방지
    const callbackRef = useRef(callback);

    // 콜백이 변경될 때마다 ref 업데이트
    useEffect(() => {
        callbackRef.current = callback;
    }, [callback]);

    // 이벤트 리스너 등록 및 정리
    useEffect(() => {
        if (!element) return;
        
        const handler = (e: Event) => callbackRef.current(e);
        element.addEventListener(eventType, handler);
        
        // 컴포넌트 언마운트 시 이벤트 리스너 제거
        return () => element.removeEventListener(eventType, handler);
    }, [eventType, element]);
} 