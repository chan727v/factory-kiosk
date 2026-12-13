'use client';

import React, {useEffect, useState} from 'react';
import {useRouter} from 'next/navigation';
import {clientCookies, CookieToken} from "@/app/utils/cookies";
import 'src/styles/qr.css';
import NavigationBar from "@/components/NavigationBar";
import Loading from "@/components/Loading";
import {useScanner} from "@/hooks/useScanner";
import BottomModal, {ModalType} from "@/components/BottomModal"; // idle 스타일
// import { useBluetoothManager } from '@/hooks/useBluetoothManager';

export default function LoginPage() {
    const router = useRouter();
    const [error, setError] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true)
    }, []);

    const handleScan = async (scannedValue: string) => {
        setError('');
        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ id: Number(scannedValue) }),
            });

            const data = await response.json();

            if (!response.ok) {
                console.error("data.message::", data.message);
                throw new Error(data.message);
            }

            router.push('/po');

        } catch (err) {
            console.error("Login error:", err);
            setError(err instanceof Error ? err.message : '알 수 없는 에러가 발생했습니다.');
            setIsModalOpen(true);
        }
    };

    const { currentValue } = useScanner({
        onScan: handleScan
    });

    const handleModalClose = () => {
        setIsModalOpen(false);
    };

    if (!isMounted) return <Loading/>;

    return (
        <div className="qr-bg-style">
            <NavigationBar showBackButton={true} showHomeButton={false} enableTimer={false}/>
            <svg className="qr-vector" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1080"></svg>
            <div className="qr-animation"></div>
            <img className='qr-text' src="/icons/qr_text.svg" alt="QrText"></img>
            <img className='qr-text-detail' src="/icons/qr_text_detail.svg" alt="QrTextDetail"></img>

            <img className='qr-frame' src="/icons/qr_frame.svg" alt="QrFrame"></img>
            <img className='qr-here' src="/icons/qr_here.svg" alt="QrHere"></img>

            {isModalOpen && (
                <BottomModal
                    isOpen={isModalOpen}
                    onConfirm={() => {}}
                    selectedLineName=""
                    onClose={handleModalClose}
                    modalType={ModalType.ERROR}
                    errorMessage={error}
                />
            )}
        </div>
    );
}