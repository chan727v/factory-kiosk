'use client';

import { CombinedPoLineData } from "@/app/dto/CombinedPoLineData";
import BottomModal, { ModalType } from "@/components/BottomModal";
import Label from '@/components/Label';
import Loading from '@/components/Loading';
import NavigationBar from "@/components/NavigationBar";
import { usePrinter } from '@/hooks/usePrinter';
import { clientCookies } from "@/app/utils/cookies";
import { motion } from "framer-motion";
import { useEffect, useState } from 'react';
import 'src/styles/poline.css';

export default function PoLinePage() {
    const [poLines, setPoLines] = useState<CombinedPoLineData[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [poId, setPoId] = useState<number | null>(null);  // poId 상태 추가
    const [poNo, setPoNo] = useState<string | null>(null);  // poNo 상태 추가
    const [selectedLineName, setSelectedLineName] = useState(''); // 클릭 한 lineName 추가
    const [mounted, setMounted] = useState(false); // 초기 로딩 상태
    const [modalType, setModalType] = useState<ModalType>(ModalType.PRINT); // 모달 타입 상태 (출력/확인/에러)
    const [isPreviewOpen, setIsPreviewOpen] = useState(false);  // 미리보기 모달 열림 상태
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedLine, setSelectedLine] = useState<CombinedPoLineData | null>(null);
    const [errorMessage, setErrorMessage] = useState<string>('');  // 에러 메시지 상태 추가
    const { print } = usePrinter();

    const SHOW_PREVIEW = false;  // 미리보기 상수로 설정

    useEffect(() => {
        initializePage();
    }, []);

    const initializePage = async () => {
        setLoading(true);
        try {
            await fetchPoLines();
        } catch (err) {
            const message = err instanceof Error ? err.message : '알 수 없는 에러가 발생했습니다.';
            setErrorMessage(message);
            setModalType(ModalType.ERROR);
            setIsModalOpen(true);
        } finally {
            setMounted(true);
            setLoading(false);
        }
    };

    // API 호출 함수 분리
    const fetchPoLines = async () => {
        try {
            const response = await fetch('/api/protected/poline', {
                credentials: 'include'  // 쿠키를 포함하여 요청
            });
            const result = await response.json();

            if (!response.ok) {
                setErrorMessage(result.message || '데이터를 불러오는데 실패했습니다.');
                setModalType(ModalType.ERROR);
                setIsModalOpen(true);
                return;
            }

            if (200 === result.status && result.data) {
                setPoLines(result.data.poLines);
                setPoId(result.data.poId);
                setPoNo(result.data.poNo);
            } else {
                setErrorMessage('데이터 형식이 올바르지 않습니다.');
                setModalType(ModalType.ERROR);
                setIsModalOpen(true);
            }
        } catch (err) {
            const message = err instanceof Error ? err.message : '알 수 없는 에러가 발생했습니다.';
            setErrorMessage(message);
            setModalType(ModalType.ERROR);
            setIsModalOpen(true);
        } finally {
            setLoading(false);
        }
    };

    // 레이블 출력 모달 열기
    const openModal = (line: CombinedPoLineData) => {
        setSelectedLine(line);
        setSelectedLineName(line.name);
        
        // 미리보기 모드가 아니면 바로 BottomModal 표시
        if (!SHOW_PREVIEW) {
            setIsModalOpen(true);
            return;
        }
        
        // 미리보기 모드면 Label 컴포넌트 표시
        setIsPreviewOpen(true);
    };

    // 레이블 출력 처리 함수
    const handlePrint = async () => {
        try {
            const labelElement = document.querySelector('#print-label') as HTMLElement;
            if (!labelElement) {
                setErrorMessage('레이블 정보를 찾을 수 없습니다.');
                setModalType(ModalType.ERROR);
                return;
            }

            const printContent = labelElement.outerHTML;
            const printResult = await print(printContent);
            
            if (printResult) {
                // 인쇄 이력 저장
                clientCookies.setPrintHistory(selectedLine.poId, selectedLine.id);
                // PoLine 상태 즉시 업데이트
                const updatedLines = CombinedPoLineData.updatePrintedStatus(poLines, selectedLine.id);
                setPoLines(updatedLines);

                setModalType(ModalType.CONFIRM);
            } else {
                setErrorMessage('프린터 출력에 실패했습니다.');
                setModalType(ModalType.ERROR);
            }
        } catch (error) {
            setErrorMessage('프린터 출력 중 오류가 발생했습니다.');
            setModalType(ModalType.ERROR);
            console.error('인쇄 중 오류:', error);
        }
    };

    // BottomModal의 확인/취소 처리
    const handleModalConfirm = async () => {
        // 출력 모드가 아니면 모달 닫기
        if (modalType !== ModalType.PRINT) {
            closeModal();
            return;
        }

        // 출력 모드면 프린트 실행
        await handlePrint();
    };

    // Label 컴포넌트의 확인/취소 처리
    const handlePreviewConfirm = () => {
        setIsPreviewOpen(false);  // 미리보기 모달 닫기
        setModalType(ModalType.PRINT);
        setIsModalOpen(true);  // BottomModal 열기
    };

    const handlePreviewCancel = () => {
        setIsPreviewOpen(false);  // 미리보기 모달 닫기
        setSelectedLine(null);
    };

    // 모달 닫기
    const closeModal = () => {
        setIsModalOpen(false);
        setModalType(ModalType.PRINT);  // 모달 타입 초기화
        setSelectedLine(null);
        setErrorMessage('');  // 에러 메시지 초기화
    };

    if (!mounted) return <Loading/>;
    if (loading) return <Loading/>;
    if (error) return <div className="flex justify-center items-center min-h-screen text-red-500">{error}</div>;

    return (
        <div className="pd-bg-style">
            {/* 상위 타이틀 바 */}
            <NavigationBar showBackButton={true} showHomeButton={true}/>

            {/* 타이틀 이미지 */}
            <div className='pd-title-rectangle'></div>
            <img className='pd-title' src="/icons/pd_title.svg" alt="PdTitle"></img>
            <p className='pd-title-number'>{poNo}</p>
            <img className='pd-title-detail' src="/icons/pd_title_detail.svg" alt="PdDetail"></img>
            <img className='pd-box' src="/icons/pd_box.svg" alt="PdBox"></img>

            {/* 카드 리스트 */}
            <div className="pd-card-container">
                {poLines.map((line, index) => (
                    <motion.div key={index}
                                onClick={line ? () => openModal(line) : undefined} // line을 전달
                                className={line ? 'pd-card group bg-white rounded-2xl shadow-lg border border-gray-100 p-6 relative' : 'pd-empty-card'
                                }
                                // 아래에서 위로 올오는 애니이션
                                initial={{opacity: 1, y: 1200}} // 초기: 아래 + 불투명
                                animate={{opacity: 1, y: 0}} // 최종: 원래 위치 + 선명
                                transition={{
                                    type: "spring",
                                    stiffness: 100, // 적절한 강도
                                    damping: 15, // 반동 감쇠
                                    delay: index * 0.1, // 순차적 지연
                                }}
                                // hover 시 약간 위로 이동
                                whileHover={{
                                    y: -15,
                                    transition: {
                                        type: "spring",
                                        stiffness: 400,
                                        damping: 15},
                                }}
                    >
                        {line && (
                            <>
                                {/* 체크 표시 */}
                                {line.printed ? (
                                    <img className='pd-printed' src="/icons/check_printed.svg" alt="Printed"/>
                                ) : (
                                    <img className='pd-not-print' src="/icons/check_not_print.svg" alt="Not Print"/>
                                )}

                                <div className='pd-number'><span className='pd-number-text'>{line.id}</span></div>
                                <span className='pd-item-name'>{line.name}</span>
                                <div className='pd-frame1'><img className='pd-layer-box' src="/icons/pd_layer_box.svg"
                                                                alt="PdLayerBox"/>{line.boxes}</div>
                                <div className='pd-frame2'><img className='pd-layer-qty' src="/icons/pd_layer_qty.svg"
                                                                alt="PdLayerQty"/>{line.qty}</div>
                                <div className='pd-frame3'><img className='pd-laeyr-amount'
                                                                src="/icons/pd_layer_amount.svg"
                                                                alt="PdLayerAmount"/>{line.amount}</div>
                                {/* 레이블 출력 */}
                                <div className="pd-label"></div>
                                <img className='pd-label-title' src="/icons/pd_label_title.svg" alt="PdLabelTitle"/>
                                <img className='pd-label-image' src="/icons/pd_label_image.svg" alt="PdLabelImage"/>

                                {/* hover 시 red 레이블이 이도록 처리 */}
                                <div className="pd-label-red hidden group-hover:block"></div>
                                <img className='pd-label-title hidden group-hover:block'
                                     src="/icons/pd_label_red_title.svg" alt="PdLabelRedTitle"/>
                                <img className='pd-label-image hidden group-hover:block'
                                     src="/icons/pd_label_red_image.svg" alt="PdLabelRedImage"/>
                            </>
                        )}
                    </motion.div>
                ))}

                {/* 빈 칸 추가 */}
                {poLines.length < 10 &&
                    Array.from({ length: 10 - poLines.length }).map((_, index) => (
                        <motion.div key={`empty-${index}`}
                                    className='pd-empty-card bg-gray-100 rounded-2xl shadow-lg p-6'
                                    initial={{ opacity: 1, y: 1200 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{
                                        type: "spring",
                                        stiffness: 100,
                                        damping: 15,
                                        delay: (poLines.length + index) * 0.1,
                                    }}
                        >
                            <span className='alternative-text'></span>
                        </motion.div>
                    ))
                }
            </div>
                
        

            {/* 프린트 미리보기 */}
            <Label
                data={selectedLine}
                isPreview={SHOW_PREVIEW}
                isOpen={isPreviewOpen}
                onConfirm={handlePreviewConfirm}
                onCancel={handlePreviewCancel}
            />

            {/* 출력 확인/완료/에러 모달 */}
            <BottomModal
                isOpen={isModalOpen}
                onClose={closeModal}
                onConfirm={handleModalConfirm}
                selectedLineName={selectedLineName}
                modalType={modalType}
                errorMessage={errorMessage}  // 에러 메시지 전달
            />
        </div>
    );
}