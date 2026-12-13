import { CombinedPoLineData } from '@/app/dto/CombinedPoLineData';
import React, { useEffect } from 'react';
import { PREVIEW_CONFIG } from "../constants/PreviewConfig";
import { generateQRCode } from '../app/utils/qrCode';

interface LabelProps {
    data: CombinedPoLineData | null;
    isPreview: boolean;
    isOpen: boolean;
    onConfirm?: () => void;
    onCancel?: () => void;
}

const LOGO_BASE64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAWkAAAAsCAYAAACnmUklAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAVUSURBVHhe7ZqNbhwxCIRzef93buMkTreOf8AMXuydT7KqNrfAAJ47XfP688EbIYSQkHya9Ov1+v6rjZrfo2In+H5CCHka799/mmkZKNJYkYZPCCE7kFzP7KISI+YnakII0WP+JC01TH6iJoQQPSaT1hovjZoQQnRMm3SErxxo1ISQ05n6Ttpq0GhzjfCGQfpIZ46a5ep8BItkftFnh9rBFEWldPUlkuI9MFS9ljpHNWhiI/vfy2vJM9Or2XzSXK34lrmiWLEfnn2anV2iFbcXU6JF+7yHBtXXHRJRUpCxEpbmjEDG9qzzLlqarFq1z1vynTiXksgaV++KB14axCaNNtWER8wdmBmm5JkIi5pB1SLVjciHinMHu9adQNVei9PzmFHe3s/LuJ4aRCbtaabI2KhGrWCnWrWcrI1gQe/KCbtXahia9G6fdp9uEDvoTzt1PSN6mjz0nrxDO2rT7EqN3nOIfkhiWDR0TXq2KVpmi2+xyyKeYgaa2dVe67lnebfKM+KU2exMbVaS+Xkbr2R/MggNTZPWFBKRVZcsN7x1EKw0jJqG0ZHSe60mTmbUF3S+qKzcj1Wg54OKh6xLGqtq0nctMDpvhOUdaTrtgln0rL4Ad+05sdObnXaud97BVq3Xf/9l0ncvLjr/DkbdY6b+nY0/9ap2NGhf3+KEPtbYQZekxqyxPC16P7uyuj9l/WWd/5l0+cO7QNex82VrURtmdNIcos1itx6WnLjbmRN2BbHzPyYdbVnR9Zy8zEisfZLMLS/u9WiZeYb8Y5f+XXckHwut/cxxrfFbXOvX5niPZs5XItemBanlGsujR+VCjQ4CdDzyxUl3KOO1K7146D5qNHx+ko48SGRt0qZEwVLrTjpL8px21rCCE/pjvd8RdgWpoaaj+tsdhFh48htrBCJ/6PJEuiva/qzuZ6mBJk1ceKpR7ESUN78TdiVpQOq4zuZxJr3LQrQuUK3+lqa7L6HX0pLz+pF2BbUvkt5Ic2lrQu58BmrSHovDy7k3+fLlQ9azU99P2JdSw6yO7H2hP0mjDXq2WQh2erMpF2x0NFifJ3p2/qAzuy8SzdJYCEoNmtwwk0YvwkkGrQWpXRvrjj5plzax0zxXk2Z+PT20+xGBmX2ZwTuHND7EpKMP+pQL3dNxgsaRBo8929Gkote8U0/vvjeS/GaTjn5xIpjXjkYwS9LaOxaks7TmyUTYnWigepu57kZ5RkSZT632fBCYTBpVxBVkzB0MuqzRo6dPRNJH9vqLu/pgzbvD/EY1SjS8PkxiyslawS3GiG46yqQ9l0Fj0hI90rlI8kh1a2InWjpmnvPKlZjJp6FVWw9k/itlLR59nennTJ6MtL+tWNbnM704kmenTLoXeCLcJ5Kma5itowa6tkytxlYuqR7p8579jtAvK61+I/NJZ3pllV6PPBHmV6NVgzSGl4ZEqkH9dYdHQciYSZRmQGQPWjP1mPWO+5P3fnRalHew91ryP169ynFVJr2DQe9CrVaP/mY8Y5esnsNOc7ewcoYJZF9bsTxmd8I+XDWITZoGjUNb6wlLZ2Gl/qf3ugTRj1EMZM/vmp9nXpFJP92gUfFTnF1qtYLSKo1hzYeqNzozGq19lYDo/d3zS/mtNdRiDP/jUGumkiLRpi/JiSDV7ZmrFn825+g5lBZpnPQ6DdbapPk8etvD+mzC2pvEtQ5N3PzaEZYapTkyHv2wxkRq6Jq0NlFiJG4mZg9rMwkhJDLNrzvQZpqgQRNCiI6qSdOgCSEkBr9MmgZNCCFx+DHpZKQ0aEIIiYXoV/CkeBsoDZoQ8jRgJk2DJoQQNG9vfwE331XA8+v/vgAAAABJRU5ErkJggg==';

const labelTitleStyle = {
    fontSize: '2.5mm',
    marginBottom: '0.5mm',
    fontWeight: 'bold'
};

const labelDataStyle = {
    borderBottom: '0.2mm solid #000',
    fontSize: '2.5mm',
    paddingBottom: '0.5mm',
    fontWeight: 'bold'
};

// 상수 정의
const LABEL_FIELDS = {
    CONSUMABLE: {
        SERIAL: {
            title: 'Consumable Serial (소모품 발주 시리얼)',
        },
        SUPPLIER: {
            title: 'Supplier (협력업체)',
        },
        DATE: {
            title: 'R.Date/Time (발주일시)',
        },
        DESCRIPTION: {
            title: 'Consumable Description (품명)',
        },
        QTY: {
            title: 'Qty (수량)',
        }
    },
    ITEM: {
        SERIAL: {
            title: 'Box Serial No (원자재 발주 시리얼)',
        },
        SUPPLIER: {
            title: 'Supplier (협력업체)',
        },
        DATE: {
            title: 'R.Date/Time (발주일시)',
        },
        DESCRIPTION: {
            title: 'Material Description (품명)',
        },
        QTY: {
            title: 'Qty (수량)',
        }
    }
};

const Label = ({ data, isPreview, isOpen, onConfirm, onCancel }: LabelProps) => {
    const [qrCode, setQrCode] = React.useState<string>('');

    useEffect(() => {
        // serial이 없으면 QR코드를 생성하지 않음
        if (!data?.serial) return;
        
        generateQRCode(data.serial)
            .then(setQrCode);
    }, [data?.serial]);

    // 데이터나 QR코드가 없으면 렌더링하지 않음
    if (!data || !qrCode) return null;

    const renderLabelContent = () => {
        const fields = data.consumable ? LABEL_FIELDS.CONSUMABLE : LABEL_FIELDS.ITEM;
        
        return (
            <div id="print-label" style={{
                width: '101.6mm',  // 4인치
                height: '50.8mm',  // 2인치
                position: 'relative',
                fontFamily: 'Arial, sans-serif',
                backgroundColor: 'white',
                boxSizing: 'border-box',
                padding: '2mm',
                margin: 0
            }}>
                {/* 로고 영역 */}
                <img src={LOGO_BASE64}
                    style={{
                        position: 'absolute',
                        top: '3mm',
                        right: '4mm',
                        width: '25mm',
                        height: 'auto'
                    }}
                    alt="Logo" />

                {/* QR 코드 - 로고 아래에 위치 */}
                <img src={qrCode}
                    style={{
                        position: 'absolute',
                        top: '10mm',  // 로고 아래로 위치 조정
                        right: '4mm',
                        width: '25mm',
                        height: '25mm',
                        objectFit: 'contain'
                    }}
                    alt="QR Code" />

                {/* 나머지 코드는 동일 */}
                <div style={{
                    top: '1mm',
                    position: 'relative',
                    width: '65mm',
                    fontSize: '2.5mm',
                    lineHeight: '1.2',
                    marginBottom: '1mm'
                }}>
                    {/* Serial */}
                    <div style={{ marginBottom: '2mm' }}>
                        <div style={{...labelTitleStyle, fontSize: '2.5mm'}}>{fields.SERIAL.title}</div>
                        <div style={{...labelDataStyle, fontSize: '2.5mm'}}>{data.serial}</div>
                    </div>

                    {/* Supplier */}
                    <div style={{ marginBottom: '2mm' }}>
                        <div style={{...labelTitleStyle, fontSize: '2.5mm'}}>{fields.SUPPLIER.title}</div>
                        <div style={{...labelDataStyle, fontSize: '2.5mm'}}>{data.supplierName}</div>
                    </div>

                    {/* Date/Time */}
                    <div style={{ marginBottom: '2mm' }}>
                        <div style={{...labelTitleStyle, fontSize: '2.5mm'}}>{fields.DATE.title}</div>
                        <div style={{...labelDataStyle, fontSize: '2.5mm'}}>{data.created}</div>
                    </div>

                    {/* Description */}
                    <div style={{ marginBottom: '2mm' }}>
                        <div style={{...labelTitleStyle, fontSize: '2.5mm'}}>{fields.DESCRIPTION.title}</div>
                        <div style={{...labelDataStyle, fontSize: '2.5mm'}}>{data.name}</div>
                    </div>

                    {/* Qty */}
                    <div>
                        <div style={{...labelTitleStyle, fontSize: '2.5mm'}}>{fields.QTY.title}</div>
                        <div style={{...labelDataStyle, fontSize: '2.5mm'}}>{data.qty}</div>
                    </div>
                </div>
            </div>
        );
    };

    // 미리보기 모드가 아니거나 모달이 닫혀있으면 숨겨진 레이블 내용만 반환
    if (!isPreview || !isOpen) {
        return (
            <div style={{ display: 'none' }}>
                {renderLabelContent()}
            </div>
        );
    }

    // 미리보기 모드이고 모달이 열려있으면 미리보기 UI 표시
    return (
        <div style={{ 
            position: 'fixed',
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
            zIndex: 40,
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(0, 0, 0, 0.5)'
        }}>
            <div className="bg-white rounded-lg p-12" style={{ width: '1200px', height: '800px' }}>
                <div className="flex flex-col items-center h-full justify-between">
                    <h1 className="text-3xl font-bold mb-12">{data.name}</h1>
                    <div className="flex-1 flex items-center justify-center">
                        <div className="border-[10px] border-gray-900 rounded-lg bg-white" 
                            style={{ 
                                width: `${PREVIEW_CONFIG.WIDTH}px`,
                                height: `${PREVIEW_CONFIG.HEIGHT}px`,
                                padding: '24px',  // 원본 패딩의 2배
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                boxShadow: '0 0 10px rgba(0, 0, 0, 0.1)'  // 선택적: 약간의 그림자 효과 추가
                            }}
                        >
                            <div style={{ 
                                transform: 'scale(2)',  // 2배 확대
                                transformOrigin: 'center',
                            }}>
                                {renderLabelContent()}
                            </div>
                        </div>
                    </div>
                    <div className="flex justify-center gap-10 mt-12">
                        <button 
                            className="px-12 py-5 bg-gray-200 rounded-full hover:bg-gray-300 text-xl font-medium"
                            onClick={onCancel}
                        >
                            취소
                        </button>
                        <button 
                            className="px-12 py-5 bg-blue-500 text-white rounded-full hover:bg-blue-600 text-xl font-medium"
                            onClick={onConfirm}
                        >
                            확인
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Label;