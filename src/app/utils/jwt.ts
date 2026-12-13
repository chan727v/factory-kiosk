import {JWTPayload, jwtVerify, SignJWT} from 'jose';
import type {NextRequest} from 'next/server';
import {NextResponse} from 'next/server';
import Res from "@/app/utils/res";

// 토큰 페이로드 타입 정의
interface JwtPayload extends JWTPayload {
    id: string;
    name: string;
    consumable: boolean;
    currentPoId: string | null;
    currentPoNo: string | null;
}

export class JwtService {
    private static readonly SECRET_KEY = process.env.JWT_SECRET;

    private static getSecretKey() {
        if (!this.SECRET_KEY) throw new Error('JWT_SECRET이 정의되지 않았습니다.');
        return new TextEncoder().encode(this.SECRET_KEY);
    }

    static async signToken(payload: JwtPayload): Promise<string> {
        return new SignJWT(payload)
            .setProtectedHeader({ alg: 'HS256' })
            .setIssuedAt()
            .setExpirationTime('24h')
            .sign(this.getSecretKey());
    }

    static async verifyToken(token: string): Promise<JwtPayload> {
        try {
            const { payload } = await jwtVerify(token, this.getSecretKey());
            return payload as JwtPayload;
        } catch {
            throw new Error('유효하지 않은 토큰입니다.');
        }
    }

    static async authenticateJWT(request: NextRequest) {
        const token = request.cookies.get('auth-token')?.value;

        if (!token) {
            return Res.unauthorized();
        }

        try {
            const decoded = await this.verifyToken(token);
            // 요청 객체에 사용자 정보 추가
            (request as any).supplier = decoded;
            return NextResponse.next();
        } catch (error) {
            return Res.fail(401, "유효하지 않은 토큰입니다.");
        }
    }
}