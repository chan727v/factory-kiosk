import React, { useState, useEffect } from "react";
import 'src/styles/navigation.css';
import 'src/styles/logout_modal.css';

interface ButtonImages {
    default: {
        icon: string;
        text: string;
    };
    hover: {
        icon: string;
        text: string;
    };
}

interface ModalProps {
    isOpen: boolean;
    onClose?: () => void;
    onConfirm: () => void;
    children: React.ReactNode;
    singleButton?: boolean;
    confirmImages: ButtonImages;
    cancelImages?: ButtonImages;
}

export default function Modal({
    isOpen,
    onClose,
    onConfirm,
    children,
    singleButton = false,
    confirmImages,
    cancelImages
}: ModalProps) {

    const [shouldRender, setShouldRender] = useState(false);

    useEffect(() => {
        if (isOpen) {
            // 모달이 DOM에 마운트된 직후 opacity 변경
            requestAnimationFrame(() => {
                setShouldRender(true);
            });
        } else {
            setShouldRender(false);
        }
    }, [isOpen]);


    // 이미지 상태 변경을 위한 공통 함수 추출
    const updateButtonImages = (
        element: HTMLButtonElement,
        imageType: 'default' | 'hover'
    ) => {
        const iconImg = element.querySelector('.btn-icon') as HTMLImageElement;
        const textImg = element.querySelector('.btn-text') as HTMLImageElement;
        const images = element.dataset.type === 'confirm' ? confirmImages : cancelImages;

        if (iconImg && textImg && images) {
            iconImg.src = images[imageType].icon;
            textImg.src = images[imageType].text;
        }
    };

    const handleMouseEnter = (e: React.MouseEvent<HTMLButtonElement>) => {
        updateButtonImages(e.currentTarget, 'hover');

    };

    const handleMouseLeave = (e: React.MouseEvent<HTMLButtonElement>) => {
        updateButtonImages(e.currentTarget, 'default');
    };

    const handleClose = () => {
        if(onClose) {
            handleDelayedAction(onClose);
            return;
        }
    }
    
    const handleDelayedAction = (action: () => void) => {
        setTimeout(() => {
            action();
        }, 400); // 1초 지연
    };

    if (!isOpen) return null;

    return (
        <div className={`logout-modal-main fixed inset-0 bg-black bg-opacity-50 z-50 transition-all duration-400 ${shouldRender ? 'opacity-100' : 'opacity-0'}`}
             onClick={(e) => {
                 if (e.target === e.currentTarget) { // 바깥 영역만 감지
                     onClose(); // 모달 닫기
                 }
             }}>
            <div className="modal-content">
                <img className='logout-frame' src="/icons/logout_frame.svg" alt="logoutFrame" />
                {children}

                    {!singleButton && cancelImages && (
                        <button
                            // className="home-cancel-bg w-1/2 py-2 rounded-lg hover:bg-red-600 active:bg-red-700 transition transition-500 items-center"
                            className="home-cancel-bg w-1/2 py-2 rounded-lg hover:bg-red-600 active:bg-red-700 transition transition-all duration-400 items-center"
                            // onClick={() => handleDelayedAction(onClose)}
                            onClick={handleClose}
                            onMouseEnter={handleMouseEnter}
                            onMouseLeave={handleMouseLeave}
                            data-type="cancel"
                        >
                            <img className='btn-icon' src={cancelImages.default.icon} alt="Cancel" />
                            <img className='btn-text' src={cancelImages.default.text} alt="CancelText" />
                        </button>
                    )}
                    <button
                        className={`home-confirm-bg ${singleButton ? 'w-full' : 'w-1/2'} py-2 rounded-lg hover:bg-red-600 active:bg-red-700 transition-all duration-400 transition items-center`}
                        onClick={() => handleDelayedAction(onConfirm)}
                        // onClick={onConfirm}
                        onMouseEnter={handleMouseEnter}
                        onMouseLeave={handleMouseLeave}
                        data-type="confirm"
                    >
                        <img className='btn-icon' src={confirmImages.default.icon} alt="Confirm" />
                        <img className='btn-text' src={confirmImages.default.text} alt="ConfirmText" />
                    </button>
            </div>
        </div>
    );
}