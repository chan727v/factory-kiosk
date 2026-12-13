import { PrinterInfo } from 'electron';

// Electron 기본 타입 확장
declare module 'electron' {
    interface WebContentsPrintOptions {
        pageSize?: 'A4' | 'A5' | 'Letter' | 'Legal' | 'custom';
        customSize?: {
            width: number;
            height: number;
        };
    }
}

// Electron API 타입
interface ElectronAPI {
    printer: {
        getPrinter: () => Promise<any[]>;
        print: (content: string) => Promise<boolean>;
    };
    ipcRenderer: {
        invoke: (channel: string, ...args: any[]) => Promise<any>;
    };
}

// 서비스 모듈 타입
declare module 'electron/services/LabelPrinterService' {
    export const PRINTER_CONFIG: PrinterConfig;
}

export { ElectronAPI }; 