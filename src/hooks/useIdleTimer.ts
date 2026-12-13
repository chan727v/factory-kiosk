'use client'

import { useState, useCallback, useEffect, useRef } from 'react';
import { useRouter } from "next/navigation";
import { useEventListener } from './useEventListener';
import { log } from 'console';

/**
 * 자동 로그아웃을 위한 타이머 Props 인터페이스
 */
interface IdleTimerProps {
    isModalOpen: boolean;      // 로그아웃 모달 표시 여부
    countDown: number;         // 카운트다운 시간 (초)
    handleLogout: () => void; // 로그아웃 처리 함수
    handleExtend: () => void;   // 타이머 초기화 함수
}

/**
 * 자동 로그아웃을 관리하는 커스텀 훅
 * @param enableTimer - 타이머 활성화 여부 (기본값: true)
 * @param countDownSeconds
 */
export const useIdleTimer = (enableTimer: boolean = true, countDownSeconds = 60): IdleTimerProps => {
    
    // 상태 관리
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [countDown, setCountDown] = useState(countDownSeconds);
    const router = useRouter();

    // 시간 상수 정의
    const COUNTDOWN_TIME = countDownSeconds;
    const IDLE_MINUTES = 3;      // 대기 시간 3분
    const MILLISECONDS = 1000;
    const IDLE_TIMEOUT = IDLE_MINUTES * 60 * MILLISECONDS;     // 3분을 밀리초로 변환
    // 타이머 변수 선언
    const idleTimerRef = useRef<NodeJS.Timeout>();
    const countDownTimerRef = useRef<NodeJS.Timeout>();


    useEffect(() => {
        if (enableTimer) {
            resetIdleTimer();
        }

        return () => {
            clearTimeout(idleTimerRef.current);
            clearInterval(countDownTimerRef.current);
        };
    }, [enableTimer]);


    /**
     * 로그아웃 처리 함수
     */
    const handleLogout = useCallback(async () => {
        setIsModalOpen(false);  // 모달 닫기
        await fetch('/api/auth/logout', {method: 'POST'});
        router.push('/login');  // 로그인 페이지로 이동
    }, [router]);


    /**
     * 사용자 활동 감지 시 타이머 초기화 함수
     */
    const resetIdleTimer = useCallback(() => {
        if (!enableTimer) return;

        // 기존 타이머 제거
        clearTimeout(idleTimerRef.current);
        clearInterval(countDownTimerRef.current);
        setCountDown(COUNTDOWN_TIME);

        // 새로운 타이머 설정
        idleTimerRef.current = setTimeout(() => {
            console.log("타이머 설정")
            setIsModalOpen(true);  // 로그아웃 모달 표시

            // 카운트다운 시작
            countDownTimerRef.current = setInterval(() => {
                setCountDown((prev) => {
                    if (prev <= 1) {
                        clearInterval(countDownTimerRef.current);
                        handleLogout();  // 카운트다운 종료 시 로그아웃
                        return 0;
                    }
                    return prev - 1;
                });
            }, MILLISECONDS);
        }, IDLE_TIMEOUT);
    }, [enableTimer, COUNTDOWN_TIME, handleLogout]);

    /**
     * 타이머 초기화 함수
     */
    const handleExtend = useCallback(() => {
        setIsModalOpen(false);
        resetIdleTimer();  // 타이머 재시작 추가
    }, [resetIdleTimer]);

    // 사용자 활동 이벤트 리스너 등록
    useEventListener('mousedown', resetIdleTimer);
    useEventListener('mousemove', resetIdleTimer);
    useEventListener('keypress', resetIdleTimer);
    useEventListener('scroll', resetIdleTimer);
    useEventListener('touchstart', resetIdleTimer);

    return {
        isModalOpen,
        countDown,
        handleLogout,
        handleExtend
    };
};