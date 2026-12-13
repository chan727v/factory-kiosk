'use client';

import {useIdleTimer} from "@/hooks/useIdleTimer";
import HomeModal from "@/components/HomeModal";
import LogoutModal from "@/components/LogoutModal";
import {useState} from 'react';
import {useRouter} from 'next/navigation';
import 'src/styles/navigation.css';


interface NavigationBarProps {
    showBackButton?: boolean;
    showHomeButton?: boolean;
    enableTimer?: boolean;
}

export default function NavigationBar({
                                          showBackButton = true,
                                          showHomeButton = true,
                                          enableTimer = true,
                                      }: NavigationBarProps) {
    const router = useRouter();
    // 자동 로그아웃을 위한 타이머 및 상태
    const {isModalOpen, countDown, handleLogout, handleExtend} = useIdleTimer(enableTimer);
    // 홈 버튼 클릭 시 모달 상태
    const [isHomeModalOpen, setIsHomeModalOpen] = useState(false);

    // 뒤로가기 버튼 클릭 핸들러
    const handleBackClick = async () => {
        if (window.location.pathname === '/po') {
            setIsHomeModalOpen(true);
            return;
        }
        if (window.location.pathname === '/login') {
            await fetch('/api/auth/logout', {method: 'POST'});
            router.push('/');
            return;
        }
        window.history.back();
    }

    // HOME 버튼 클릭 핸들러
    const handleHomeClick = () => {
        setIsHomeModalOpen(true);
    };

    // HOME 모달 닫기
    const handleHomeModalClose = () => {
        setIsHomeModalOpen(false);
    };

    // HOME 모달에서 확인 클릭 시
    const handleHomeModalConfirm = async () => {
        await fetch('/api/auth/logout', { method: 'POST' });
        router.push('/login');
        setIsHomeModalOpen(false);
    };

    return (
        <>
            {/* 뒤로가기 버튼 */}
            {showBackButton && (
                <img
                    className='back'
                    src="/icons/back.svg"
                    alt="Back"
                    onClick={handleBackClick}
                />
            )}

            {/* 타이틀 */}
            <img
                className='cb-title'
                src="/icons/cb_title.svg"
                alt="CbTitle"
            />

            {/* 홈 버튼 */}
            {showHomeButton && (
                <img
                    className='home'
                    src="/icons/home.svg"
                    alt="Home"
                    onClick={handleHomeClick}
                />
            )}

            {/* HOME 버튼 클릭 시 나타나는 모달 */}
            <HomeModal
                isOpen={isHomeModalOpen}
                onClose={handleHomeModalClose}
                onConfirm={handleHomeModalConfirm}
            />

            {/* 3분 경과 시 자동으로 나타나는 로그아웃 모달 */}
            <LogoutModal
                isOpen={isModalOpen}
                onLogout={handleLogout}
                onExtend={handleExtend}
                countDown={countDown}
            />
        </>
    );
}