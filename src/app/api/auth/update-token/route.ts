import { NextRequest } from 'next/server';
import { JwtService } from "@/app/utils/jwt";
import { serverCookies, CookieToken } from "@/app/utils/cookies";
import Res from "@/app/utils/res";

export async function POST(req: NextRequest) {
    try {
        const { currentPoId, currentPoNo } = await req.json();
        const oldToken = serverCookies.get(req, CookieToken.AUTH);
        const decoded = await JwtService.verifyToken(oldToken);

        // 새 토큰 생성
        const newToken = await JwtService.signToken({
            ...decoded,
            currentPoId,
            currentPoNo
        });

        const response = Res.success({ token: newToken });
        serverCookies.set(response, CookieToken.AUTH, newToken);
        
        return response;
    } catch (error) {
        return Res.fail(500, '토큰 업데이트 중 오류가 발생했습니다.');
    }
} 