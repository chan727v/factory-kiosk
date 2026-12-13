import Res from "@/app/utils/res";
import { NextRequest } from "next/server";
import { CookieToken } from "@/app/utils/cookies";

export async function POST(req: NextRequest) {
    try {
        const response = Res.success();
        // 모든 쿠키 토큰 제거 (CookieToken enum의 모든 값 포함)
        Object.values(CookieToken).forEach(token => {
            response.cookies.set(token, '', {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax',
                maxAge: 0
            });
        });

        return response;
    } catch (error) {
        return Res.fail(500, '로그아웃 처리 중 오류가 발생했습니다.');
    }
}
