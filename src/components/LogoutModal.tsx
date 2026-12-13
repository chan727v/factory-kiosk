import React from "react";
import Modal from "./Modal";
import 'src/styles/navigation.css';
interface LogoutModalProps {
    isOpen: boolean;
    onLogout: () => void;
    onExtend: () => void;
    countDown: number;
}

export default function LogoutModal({
                                        isOpen,
                                        onLogout,
                                        onExtend,
                                        countDown
                                    }: LogoutModalProps) {
    const buttonImages = {
        confirm: {
            default: {
                icon: '/icons/logout_btn_icon1.svg',
                text: '/icons/logout_btn_text1.svg'
            },
            hover: {
                icon: '/icons/logout_btn_icon1.svg',
                text: '/icons/logout_btn_text1.svg'
            }
        },
        cancel: {
            default: {
                icon: '/icons/logout_btn_icon2.svg',
                text: '/icons/logout_btn_text2.svg'
            },
            hover: {
                icon: '/icons/logout_btn_icon2.svg',
                text: '/icons/logout_btn_text2.svg'
            }
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onExtend}
            onConfirm={onLogout}
            confirmImages={buttonImages.confirm}
            cancelImages={buttonImages.cancel}
        >
            <img className='logout-text' src="/icons/logout_text.svg" alt="logoutText"/>
            {countDown && (
                <p className="count-number text-center text-2xl my-2">{countDown}</p>
            )}
        </Modal>
    );
}