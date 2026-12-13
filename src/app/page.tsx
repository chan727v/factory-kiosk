'use client';
import { useRouter } from 'next/navigation'; // useRouter import
import '../styles/idle.css'; // idle 스타일
import React from "react";

export default function Home() {
    const router = useRouter(); // useRouter 훅 사용

    const handleClick = () => {
        router.push('/login'); // 로그인 페이지로 이동   // redirect('/login')
    };

    return (
        <div className="idle-bg-style" onClick={handleClick}>
            <img className='idle-vector' src="/icons/idle_vector.svg" alt="IdleVector"></img>

            <img className='idle-cb-main' src="/icons/cb_main.svg" alt="CbMain"></img>

            <div className="ts-animation"></div>

            <img className='idle-text' src="/icons/idle_text.svg" alt="IdleText" />
            <img className='idle-title' src="/icons/idle_title.svg" alt="IdleTitle" />
            <img className='idle-logo' src="/icons/idle_logo.svg" alt="IdleLogo" />

        </div>
    );
}