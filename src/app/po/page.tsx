'use client';

import { CombinedPoData } from "@/app/dto/CombinedPoData";
import { SupplierData } from "@/app/dto/SupplierData";
import Loading from '@/components/Loading';
import NavigationBar from "@/components/NavigationBar";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useEffect, useState } from 'react';
import 'src/styles/po.css';

export default function PoPage() {
    const router = useRouter();
    const [supplier, setSupplier] = useState<SupplierData | null>(null);
    const [poList, setPoList] = useState<CombinedPoData[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [clickedCard, setClickedCard] = useState<number | null>(null); // 클릭한 카드 상태
    const [isNavigating, setIsNavigating] = useState(false);
    const [mounted, setMounted] = useState(false); // 초기 로딩 상태
    const potest = 0;

    useEffect(() => {
        fetchData();
        setMounted(true)
    }, []);



    const handlePoClick = async (po: CombinedPoData) => {
        setClickedCard(po.id); // 클릭한 카드 ID 저장
        setIsNavigating(true); // 네비게이션 시작 상태 설정

        try {
            // JWT 토큰 업데이트
            const response = await fetch('/api/auth/update-token', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ 
                    currentPoId: po.id,
                    currentPoNo: po.no 
                }),
            });

            if (!response.ok) {
                throw new Error('Failed to update token');
            }

            setTimeout(() => {
                setIsNavigating(false);
                router.push('/poline');
            }, 350);
        } catch (error) {
            console.error('Error updating token:', error);
            setIsNavigating(false);
        }
    };

    const fetchData = async () => {
        try {
            setLoading(true);
            // auth-token은 이미 쿠키에 있으므로 credentials: 'include' 추가
            const response = await fetch('/api/protected/po', {
                credentials: 'include'  // 쿠키를 포함하여 요청
            });

            if (response.status === 401) {
                router.push('/login');
                return;
            }

            const result = await response.json();
            console.log("result::{}", result);

            if (200 !== result.status) {
                throw new Error(result.message);
            }

            setSupplier(result.data.supplier);
            setPoList(result.data.poList);
        } catch (err) {
            setError(err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다.');
        } finally {
            setLoading(false);
        }
    };


    if (!mounted) return <Loading/>;
    if (loading) return <Loading/>;
    if (error) return <div className="flex justify-center items-center min-h-screen text-red-500">{error}</div>;
    if (!supplier) return <div className="flex justify-center items-center min-h-screen text-red-500">협력사 정보를 찾을 수
        없습니다.</div>;
    return (

        <div className="pk-bg-style">
            <NavigationBar showBackButton={true} showHomeButton={true}/>

            {/*/!* 타이틀 이미지 *!/*/}
            <div className='pk-title-rectangle'></div>
            <img className='pk-title' src="/icons/pk_title.svg" alt="PkTitle"></img>
            <p className='pk-title-detail'>{supplier.name} 납품 담당자님 반갑습니다. <br />
                납품하실 PO를 선택하시면 상세 페이지로 이동합니다</p>
            <img className='pk-box' src="/icons/pk_box.svg" alt="PkBox"></img>

            {/* 카드 리스트 */}
            {poList.length === 0 ? (
                <div className="rounded-2xl shadow-sm border border-gray-100 p-12 text-center"
                     style={{position: 'absolute', width: '83%', top: '32%', left: '8.5%'}}>
                    <p className="text-lg" style={{color: 'white', fontSize: '25px'}}>발주 내역이 없습니다</p>
                </div>
            ) : (
                <div className="pk-card-container">
                    {poList.map((po, index) => (
                        <motion.div
                            key={index}
                            className={`pk-card group bg-white rounded-2xl shadow-lg border border-gray-100 p-6 relative`}
                            // 아래에서 위로 올라오는 애니메이션
                            initial={{opacity: 1, y: 1200}} // 초기: 아래 + 불투명
                            animate={{opacity: 1, y: 0}} // 최종: 원래 위치 + 선명
                            transition={{
                                type: "spring",
                                stiffness: 100, // 적절한 강도
                                damping: 15, // 반동 감쇠
                                delay: 0.1, // 순차적 지연
                            }}
                            // hover 시 약간 위로 이동
                            whileHover={{
                                y: -15,
                                transition: {
                                    type: "spring",
                                    stiffness: 400,
                                    damping: 15},
                                }}
                            onClick={po ? () => handlePoClick(po) : undefined}
                        >
                            {po && (
                                <>
                                    {/* 체크 표시 */}
                                    {po.printed ? (
                                        <img className='pk-printed' src="/icons/check_printed.svg" alt="Printed"/>
                                    ) : (
                                        <img className='pk-not-print' src="/icons/check_not_print.svg" alt="Not Print"/>
                                    )}

                                    <span className='pk-number'>{po.id}</span>
                                    <span className='pk-serial-number'>{po.no}</span>
                                    <div className='pk-line1'></div>
                                    <img className='pk-order' src="/icons/pck_title1.svg" alt="PckTitle1"></img><span
                                    className='pk-order-date'>{po.issued}</span> <img
                                    className='pk-item' src="/icons/pck_title2.svg" alt="PckTitle2"></img><span
                                    className='pk-item-qty'>{po.lineCnt}건</span>
                                    <div className='pk-line2'></div>
                                    <img className='pk-delivery' src="/icons/pck_title3.svg" alt="PckTitle3"></img><span
                                    className='pk-delivery-date'>{po.requested}</span>
                                    <img className='pk-quantity' src="/icons/pck_title4.svg" alt="PckTitle4"></img><span
                                    className='pk-amount'>{po.totalQty}</span>
                                </>
                            )}
                        </motion.div>
                    ))}
                    {/* 빈 칸 추가 */}
                    {poList.length < 10 &&
                        Array.from({ length: 10 - poList.length }).map((_, index) => (
                            <motion.div
                                key={`empty-${index}`}
                                className='pk-empty-card bg-gray-100 rounded-2xl shadow-lg p-6'
                                initial={{ opacity: 1, y: 1200 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{
                                    type: "spring",
                                    stiffness: 100,
                                    damping: 15,
                                    delay: 0.1,
                                }}
                            >
                                <span className='alternative-text'></span>
                            </motion.div>
                        ))
                    }
                </div>)}
            {/* 카드 리스트 끝 */}
        </div>
    );
}