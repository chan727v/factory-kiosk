import 'src/styles/navigation.css';
import Modal from "./Modal";

interface HomeModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
}

export default function HomeModal({
    isOpen,
    onClose,
    onConfirm
}: HomeModalProps) {
    const buttonImages = {
        confirm: {
            default: {
                icon: '/icons/check_black.svg',
                text: '/icons/check_text_black.svg'
            },
            hover: {
                icon: '/icons/check_white.svg',
                text: '/icons/check_text_white.svg'
            }
        },
        cancel: {
            default: {
                icon: '/icons/pd_print_cancel.svg',
                text: '/icons/pd_print_cancel_text.svg'
            },
            hover: {
                icon: '/icons/pd_print_cancel_white.svg',
                text: '/icons/pd_print_cancel_text_white.svg'
            }
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            onConfirm={onConfirm}
            confirmImages={buttonImages.confirm}
            cancelImages={buttonImages.cancel}
        >
            <img className='home-text' src="/icons/home_text.svg" alt="homeText"/>
        </Modal>
    );
}
