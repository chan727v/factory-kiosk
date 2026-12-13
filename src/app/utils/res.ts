import {NextResponse} from "next/server";

/**
 * API 응답을 표준화하는 클래스
 */
export default class Res {
    public status: number;
    public message: string;
    public data?: any;


    public static OK = 200;
    /**
     * 응답을 초기화하는 생성자
     * @param status - 응답의 HTTP 상태 코드.
     * @param message - 응답에 포함할 메시지.
     * @param data - 응답의 데이터, 모든 유형이 가능.
     */
    constructor(status: number, message: string, data: any) {
        this.status = status;
        this.message = message;
        this.data = data;
    }

    /**
     * 성공 응답을 생성하는 정적 메서드.
     * @param data - 응답의 데이터, 기본값은 null.
     * @returns 성공 응답을 나타내는 JSON 객체.
     */
    public static success(data: any = null) {
        const res = new Res(200, "성공", data);
        return NextResponse.json(res.toJson(), { status: res.status });
    }

    /**
     * 실패 응답을 생성하는 정적 메서드.
     * @param status - 응답의 HTTP 상태 코드.
     * @param message - 오류 메시지.
     * @param data - 응답의 데이터, 기본값은 null.
     * @returns 실패 응답을 나타내는 JSON 객체.
     */
    public static fail(status: number, message: string, data: any = null) {
        const res = new Res(status, message, data);
        return NextResponse.json(res.toJson(), { status: res.status });
    }

    /**
     * 쿠키가 존재하지 않거나 인증되지 않는 요청 처리
     */
    public static unauthorized() {
        const res = new Res(401, "인증되지 않은 요청입니다.", null);
        return NextResponse.json(res.toJson(), {status: res.status})
    }

    /**
     * 응답 객체를 JSON 형식으로 변환합니다.
     * @returns status, message, data 필드를 포함하는 JSON 객체.
     */
    public toJson() {
        return {
            status: this.status,
            message: this.message,
            data: this.data,
        };
    }
}
