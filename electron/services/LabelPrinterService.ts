import { BrowserWindow, nativeImage, PrinterInfo, WebContentsPrintOptions } from 'electron';
import { PRINTER_CONFIG } from '../constants/PrinterConfig';

// 프린터 목록 조회
export async function getPrinter(mainWindow: BrowserWindow) {
    if (!mainWindow) throw new Error('창이 초기화되지 않았습니다');
    
    const printers = await mainWindow.webContents.getPrintersAsync();
    const targetPrinter = printers.find((p: PrinterInfo) => p.name === PRINTER_CONFIG.NAME);
    
    if (!targetPrinter) {
        throw new Error('ZP401 프린터를 찾을 수 없습니다.');
    }

    return targetPrinter;
}

// HTML 내용을 프린터로 출력
export async function printContent(mainWindow: BrowserWindow, htmlContent: string) {
    if (!mainWindow) throw new Error('창이 초기화되지 않았습니다');

    const printers = await mainWindow.webContents.getPrintersAsync();
    const targetPrinter = printers.find(p => p.name === PRINTER_CONFIG.NAME);
    
    // 프린터가 없거나 상태가 0인 경우 에러 처리
    // if (!targetPrinter || targetPrinter.status === 0) {
    if (!targetPrinter) {
        throw new Error('ZP401 프린터를 찾을 수 없습니다. 프린터 연결을 확인해주세요.');
    }

    const printWindow = createPrintWindow();
    const processedContent = processBase64Images(htmlContent);
    await printWindow.loadURL(
        `data:text/html;charset=utf-8,${encodeURIComponent(getWrappedContent(processedContent))}`
    );

    try {
        await executePrint(printWindow, targetPrinter);
        return true;
    } finally {
        printWindow.close();
    }
}

// 프린트 윈도우 생성
function createPrintWindow() {
    return new BrowserWindow({
        width: PRINTER_CONFIG.PAGE_WIDTH,
        height: PRINTER_CONFIG.PAGE_HEIGHT,
        show: false,
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true
        }
    });
}

// base64 이미지 처리
function processBase64Images(htmlContent: string) {
    const base64Data = htmlContent.match(/src="data:image\/png;base64,([^"]+)"/);
    if (!base64Data) return htmlContent;

    const img = nativeImage.createFromDataURL(`data:image/png;base64,${base64Data[1]}`);
    return htmlContent.replace(/src="data:image\/png;base64,[^"]+"/,
        `src="${img.toDataURL()}"`);
}

// 프린트 실행
function executePrint(printWindow: BrowserWindow, targetPrinter: PrinterInfo): Promise<boolean> {
    console.log("프린트 실행 targetPrinter::{}", targetPrinter);
    const printOptions: WebContentsPrintOptions = {
        silent: true,
        deviceName: targetPrinter.name,
        printBackground: true,
        pageSize: {
            width: PRINTER_CONFIG.PAGE_WIDTH,
            height: PRINTER_CONFIG.PAGE_HEIGHT
        },
        margins: { marginType: 'none' },
        copies: 1,
        landscape: false,
        scaleFactor: 100,
        pagesPerSheet: 1,
        collate: false,
        pageRanges: [{ from: 0, to: 0 }]
    };

    return new Promise((resolve, reject) => {
        printWindow.webContents.print(printOptions, (success, errorType) => {
            success ? resolve(true) : reject(new Error(`인쇄 실패: ${errorType}`));
        });
    });
}

// 프린트용 HTML 래핑
function getWrappedContent(htmlContent: string) {
    return `
        <html>
            <head>
                <style>
                    @page {
                        size: ${PRINTER_CONFIG.PAGE_WIDTH / 1000}mm ${PRINTER_CONFIG.PAGE_HEIGHT / 1000}mm;
                        margin: 0;
                    }
                    body {
                        margin: 0;
                        padding: 0;
                    }
                    * {
                        box-sizing: border-box;
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }
                </style>
            </head>
            <body>${htmlContent}</body>
        </html>
    `;
} 