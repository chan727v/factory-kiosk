import Cookies from "js-cookie";
import {NextRequest, NextResponse} from "next/server";

export enum CookieToken {
    AUTH = 'auth-token',
    PRINT_HISTORY = 'print-history'
}

//쿠키 만료일
const AUTH_EXPIRE_DAY = 60;

export interface PrintHistory {
    poId: number;
    poLineId: number;
}

// 클라이언트 사이드 쿠키 유틸리티
export const clientCookies = {
    /**
     * 클라이언트에서 쿠키를 설정하는 함수
     * @param name - 쿠키 이름
     * @param value - 쿠키 값
     */
    set(name: string, value: string) {
        Cookies.set(name, value, {
            expires: AUTH_EXPIRE_DAY,
            path: '/',
            sameSite: 'lax'
        });
    },

    /**
     * 클라이언트에서 쿠키를 가져오는 함수
     */
    get(name: string) {
        return Cookies.get(name);
    },

    /**
     * 인쇄 이력을 저장합니다
     * @param poId PO ID
     * @param poLineId Line ID (optional, PO_PRINT일 경우 불필요)
     */
    setPrintHistory(poId: number, poLineId: number): void {
        const existingHistory = this.getPrintHistory() || [];
        existingHistory.push({
            poId,
            poLineId
        });
        this.set(CookieToken.PRINT_HISTORY, JSON.stringify(existingHistory));
    },

    /**
     * 인쇄 이력을 조회합니다
     * @param token 쿠키 토큰
     * @returns 인쇄 이력 객체
     */
    getPrintHistory(): PrintHistory[] {
        const history = this.get(CookieToken.PRINT_HISTORY);
        if (!history) return [];
        try {
            return JSON.parse(history);
        } catch {
            return [];
        }
    },

    // PO Line의 출력 여부 확인
    isPoLinePrinted(poLineId: number): boolean {
        const history = this.getPrintHistory();
        return history.some((h: PrintHistory) => h.poLineId === poLineId);
    },

    // PO의 출력 여부 확인 (하나라도 출력되었다면 true)
    isPoPrinted(poId: number): boolean {
        const history = this.getPrintHistory(CookieToken.PRINT_HISTORY);
        return history.some((h: PrintHistory) => h.poId === poId);
    }
};

// 서버 사이드 쿠키 유틸리티
export const serverCookies = {
    /**
     * 서버 사이드에서 쿠키를 설정하는 함수
     * @param res - Next.js Response.ts 객체
     * @param name - 쿠키 이름
     * @param value - 쿠키 값
     */
    set(res: NextResponse, name: string, value: string) {
        res.cookies.set({
            name,
            value,
            path: '/',
            secure: process.env.NODE_ENV === 'production',
            httpOnly: name === CookieToken.AUTH,
            sameSite: 'lax',
            // 일 단위로 입력받은 expires 를 Date 객체로 변환 (1일 = 24 * 60 * 60 * 1000 밀리초)
            expires: new Date(Date.now() + AUTH_EXPIRE_DAY * 24 * 60 * 60 * 1000)
        });
    },
    /**
     * 서버 사이드에서 쿠키를 가져오는 함수
     * @param req - Next.js Request 객체
     * @param name - 쿠키 이름
     * @returns 쿠키 값 또는 undefined
     */
    get(req: NextRequest, name: string) {
        return req.cookies.get(name)?.value;
    },
    /**
     * 쿠키 제거
     * @param res Next.js Response 객체
     * @param name 쿠키 이름
     */
    remove(res: NextResponse, name: string) {
        res.cookies.delete(name);
    },
    getPrintHistory(req: NextRequest, key: string): PrintHistory[] {
        const history = this.get(req, key);
        return history ? JSON.parse(history) : [];
    },

    /**
     * PO Line의 인쇄 상태를 확인
     * @param request NextRequest 객체
     * @param poId PO ID
     * @param lineId Line ID
     * @returns boolean 인쇄 여부
     */
    checkPoLinePrintStatus(request: NextRequest, poId: number, lineId: number): boolean {
        const history = this.getPrintHistory(request, CookieToken.PRINT_HISTORY);
        return history.some((h: PrintHistory) =>
            h.poId === poId && h.poLineId === lineId
        );
    },

    /**
     * PO의 인쇄 상태를 확인 (하나라도 출력되었다면 true)
     * @param request NextRequest 객체
     * @param poId PO ID
     * @returns boolean 인쇄 여부
     */
    checkPoPrintStatus(request: NextRequest, poId: number): boolean {
        const history = this.getPrintHistory(request, CookieToken.PRINT_HISTORY);
        return history.some((h: PrintHistory) => h.poId === poId);
    }
};


