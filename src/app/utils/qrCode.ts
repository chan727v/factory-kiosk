import QRCode from 'qrcode';

interface QRCodeOptions {
    margin?: number;
    scale?: number;
    errorCorrectionLevel?: 'L' | 'M' | 'Q' | 'H';
    color?: {
        dark?: string;
        light?: string;
    };
}

export const generateQRCode = async (
    value: string | number, 
    options: QRCodeOptions = {}
) => {
    const defaultOptions = {
        margin: 0,
        scale: 8,
        errorCorrectionLevel: 'H' as const,
        color: {
            dark: '#000000ff',
            light: '#ffffffff'
        }
    };

    try {
        return await QRCode.toDataURL(
            value.toString(), 
            { ...defaultOptions, ...options }
        );
    } catch (err) {
        console.error('QR 코드 생성 오류:', err);
        return '';
    }
}; 