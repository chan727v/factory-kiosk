import path from 'path';
import dotenv from 'dotenv';
import { app, BrowserWindow, ipcMain, globalShortcut } from 'electron';
import { getPrinter, printContent } from './services/LabelPrinterService';

// 기본 경로를 process.cwd()로 통일
const basePath = process.cwd();

// 환경 변수와 아이콘 파일 경로 설정
let envPath = path.join(basePath, '.env');
let iconPath = path.join(basePath, 'build/icon.png');

const resourceEnvPath = path.join(process.resourcesPath, '.env');
const resourceIconPath = path.join(process.resourcesPath, 'build/icon.png');

if (require('fs').existsSync(resourceEnvPath)) envPath = resourceEnvPath;
if (require('fs').existsSync(resourceIconPath)) iconPath = resourceIconPath;

dotenv.config({ path: envPath });

// 환경 설정
const isDev = process.env.NODE_ENV === 'development';
const isProd = process.env.NODE_ENV === 'production';
const DEFAULT_DEV_URL = 'http://localhost:3000';
const SERVER_URL = process.env.SERVER_URL;

// SERVER_URL 체크
if (!SERVER_URL) {
    console.error('Error: SERVER_URL is not defined in .env file');
    app.quit();
    process.exit(1);  // 강제 종료
}

// 디버그용 로그
console.log('환경 설정 정보:');
console.log('NODE_ENV:', process.env.NODE_ENV);
console.log('SERVER_URL:', SERVER_URL);

let mainWindow: BrowserWindow | null = null;

// 메인 창 생성
function createWindow() {
    console.log('메인 창 생성 중...');
    console.log("isDev: ", process.env.NODE_ENV);
    mainWindow = new BrowserWindow({
        webPreferences: {
            nodeIntegration: false,    // 보안을 위해 비활성화
            contextIsolation: true,    // 컨텍스트 격리 활성화
            webSecurity: false,        // 개발 환경에서 CORS 허용
            preload: path.join(__dirname, 'preload.js')
        },
        autoHideMenuBar: true,
        frame: false,
        fullscreen: true,
        kiosk: true,
        icon: iconPath
    });
    
    // CSS로 커서 숨기기
    if(isProd) mainWindow.webContents.insertCSS('* { cursor: none !important; }');

    // Alt + F4 단축키 등록
    globalShortcut.register('Alt+F4', () => {
        if (mainWindow) {
            console.log('키오스크 종료 (Alt + F4)');
            mainWindow.close();
            app.quit();
        }
    });

    // CSP(Content Security Policy) 헤더 설정
    mainWindow.webContents.session.webRequest.onHeadersReceived((details, callback) => {
        console.log('CSP 헤더 설정...');
        
        // 모든 환경에서 공통으로 허용할 리소스 설정
        // - 'self': 같은 출처의 리소스 허용
        // - 'unsafe-inline': 인라인 스크립트/스타일 허용
        // - 'unsafe-eval': eval() 같은 동적 코드 실행 허용
        // - data: Data URI 허용 (이미지 등)
        // - blob: Blob URL 허용 (파일 다운로드 등)
        const commonCsp = [
            "'self'",
            "'unsafe-inline'",
            "'unsafe-eval'",
            "data:",
            "blob:"
        ];
        
        // 환경별 URL 접근 설정
        // - 개발: localhost HTTP/WebSocket 허용 (HMR용)
        // - 운영: SERVER_URL의 origin + 모든 포트 허용
        const urlSource = isDev 
            ? ["http://localhost:*", "ws://localhost:*"]  // 개발환경
            : [SERVER_URL ? `${new URL(SERVER_URL).origin}:*` : '']; // 운영환경: 모든 포트 허용
        
        // 모든 CSP 설정을 하나의 문자열로 결합
        const cspSources = [...commonCsp, ...urlSource].filter(Boolean).join(' ');

        callback({
            responseHeaders: {
                ...details.responseHeaders,
                'Content-Security-Policy': `default-src ${cspSources}`
            }
        });
    });

    // 앱 로드
    console.log(`앱 로드 중... (${SERVER_URL})`);
    mainWindow.loadURL(SERVER_URL || DEFAULT_DEV_URL);

    // 개발 도구 설정
    if (isDev) {
        console.log('개발 모드: DevTools 활성화');
        mainWindow.webContents.openDevTools();
    }

    mainWindow.on('closed', () => {
        globalShortcut.unregisterAll();
        console.log('메인 창 종료');
        mainWindow = null;
    });
}


// 앱 이벤트 핸들러
app.whenReady().then(() => {
    console.log('Electron 앱 시작...');
    createWindow();
});

app.on('window-all-closed', () => {
    console.log('모든 창 종료됨');
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

app.on('activate', () => {
    console.log('앱 활성화');
    if (mainWindow === null) {
        createWindow();
    }
});

// IPC(프로세스 간 통신) 핸들러
ipcMain.handle('printer:list', async () => {
    console.log('프린터 목록 요청 수신');
    if (!mainWindow) throw new Error('창이 초기화되지 않았습니다');
    return getPrinter(mainWindow);
});

ipcMain.handle('printer:print', async (_, htmlContent) => {
    console.log('프린트 요청 수신');
    if (!mainWindow) throw new Error('창이 초기화되지 않았습니다');
    return printContent(mainWindow, htmlContent);
});
