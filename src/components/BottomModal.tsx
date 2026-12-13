import React, { useEffect, useState } from 'react';

export enum ModalType {
    PRINT = 'PRINT',
    CONFIRM = 'CONFIRM',
    ERROR = 'ERROR'
}

interface BottomModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    selectedLineName: string;
    modalType: ModalType;
    errorMessage?: string;
}

export default function BottomModal({
                                        isOpen,
                                        onClose,
                                        onConfirm,
                                        selectedLineName,
                                        modalType,
                                        errorMessage = '',
                                    }: BottomModalProps) {
    const [shouldRender, setShouldRender] = useState(false);

    useEffect(() => {
        if (!isOpen) {
            setShouldRender(false);
            return;
        }

        requestAnimationFrame(() => {
            setShouldRender(true);
        });
    }, [isOpen]);

    if (!isOpen) return null;

    const handleMouseEnter = (e: React.MouseEvent<HTMLButtonElement>) => {
        const iconImg = e.currentTarget.querySelector('.print-check, .print-cancel, .error-check') as HTMLImageElement;
        const textImg = e.currentTarget.querySelector('.print-check-text, .print-cancel-text, .error-check-text') as HTMLImageElement;

        if (!iconImg || !textImg) return;

        if (e.currentTarget.classList.contains('confirm-btn')) {
            iconImg.src = '/icons/check_white.svg';
            textImg.src = '/icons/check_text_white.svg';
            return;
        }

        if (e.currentTarget.classList.contains('cancel-btn')) {
            iconImg.src = '/icons/pd_print_cancel_white.svg';
            textImg.src = '/icons/pd_print_cancel_text_white.svg';
            return;
        }

        iconImg.src = '/icons/check_white.svg';
        textImg.src = '/icons/check_text_white.svg';
    };

    const handleMouseLeave = (e: React.MouseEvent<HTMLButtonElement>) => {
        const iconImg = e.currentTarget.querySelector('.print-check, .print-cancel, .error-check') as HTMLImageElement;
        const textImg = e.currentTarget.querySelector('.print-check-text, .print-cancel-text, .error-check-text') as HTMLImageElement;

        if (!iconImg || !textImg) return;

        if (e.currentTarget.classList.contains('confirm-btn')) {
            iconImg.src = '/icons/check_black.svg';
            textImg.src = '/icons/check_text_black.svg';
            return;
        }

        if (e.currentTarget.classList.contains('cancel-btn')) {
            iconImg.src = '/icons/pd_print_cancel.svg';
            textImg.src = '/icons/pd_print_cancel_text.svg';
            return;
        }

        iconImg.src = '/icons/check_black.svg';
        textImg.src = '/icons/check_text_black.svg';
    };

    const modalContent: Record<ModalType, {
        text: string;
        buttons: React.ReactElement;
    }> = {
        [ModalType.PRINT]: {
            text: '레이블을 출력하시겠습니까?',
            buttons: (
                <div className="flex gap-40">
                    <button
                        className="print-cancel-bg w-1/2 py-2 bg-gray-200 rounded-lg hover:bg-red-600 active:bg-red-700 transition duration-400 items-center cancel-btn"
                        onMouseEnter={handleMouseEnter}
                        onMouseLeave={handleMouseLeave}
                        onClick={() => {
                            setTimeout(() => {
                                onClose();
                            }, 400);
                        }}
                    >
                        <img className='print-cancel' src="/icons/pd_print_cancel.svg" alt="PdPrintCancel"/>
                        <img className='print-cancel-text' src="/icons/pd_print_cancel_text.svg"
                             alt="PdPrintCancelText"/>
                    </button>
                    <button
                        className="print-confirm-bg w-1/2 py-2 bg-gray-200 rounded-lg hover:bg-red-600 active:bg-red-700 transition duration-400 items-center confirm-btn"
                        onMouseEnter={handleMouseEnter}
                        onMouseLeave={handleMouseLeave}
                        onClick={() => {
                            setTimeout(() => {
                                onConfirm();
                            }, 400);
                        }}
                    >
                        <img className='print-check' src="/icons/check_black.svg" alt="PdPrintCheck"/>
                        <img className='print-check-text' src="/icons/check_text_black.svg" alt="PdPrintCheckText"/>
                    </button>
                </div>
            )
        },
        [ModalType.CONFIRM]: {
            text: '레이블이 출력되었습니다.',
            buttons: (
                <div className="flex gap-40">
                    <button
                        className="print-confirm-bg w-1/2 py-2 bg-gray-200 rounded-lg hover:bg-red-600 active:bg-red-700 transition items-center confirm-btn"
                        onMouseEnter={handleMouseEnter}
                        onMouseLeave={handleMouseLeave}
                        onClick={() => {
                            setTimeout(() => {
                                onConfirm();
                            }, 400);
                        }}
                    >
                        <img className='print-check' src="/icons/check_black.svg" alt="PdPrintCheck"/>
                        <img className='print-check-text' src="/icons/check_text_black.svg" alt="PdPrintCheckText"/>
                    </button>
                </div>
            )
        },
        [ModalType.ERROR]: {
            text: errorMessage || '오류가 발생했습니다.',
            buttons: (
                <div className="flex gap-40">
                    <button
                        className="error-confirm-bg w-1/2 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 transition items-center"
                        onMouseEnter={handleMouseEnter}
                        onMouseLeave={handleMouseLeave}
                        onClick={onClose}
                    >
                        <img className='error-check' src="/icons/check_black.svg" alt="ErrorCheck"/>
                        <img className='error-check-text' src="/icons/check_text_black.svg" alt="ErrorCheckText"/>
                    </button>
                </div>
            )
        }
    };

    return (
        <div className={`fixed inset-0 flex justify-center items-end bg-black bg-opacity-50 z-40 transition-all duration-400 
        ${shouldRender ? 'opacity-100' : 'opacity-0'}`}
             onClick={(e) => {
                 if (e.target === e.currentTarget) { // 바깥 영역만 감지
                     onClose(); // 모달 닫기
                 }
             }}>
            <div
                className={`modal-frame bg-white rounded-t-lg transform transition-transform duration-500 ease-out ${
                    shouldRender ? 'translate-y-0' : 'translate-y-full'
                }`}
            >
                <div className="lb-text-area">
                    <h2 className="multiline-ellipsis selected-name text-center text-lg">{selectedLineName}</h2>
                    <p className="print-text text-center">{modalContent[modalType].text}</p>
                </div>

                {modalContent[modalType].buttons}
            </div>
        </div>
    );
}