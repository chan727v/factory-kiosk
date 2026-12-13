import type {NextRequest} from 'next/server';
import {NextResponse} from 'next/server';
import {JwtService} from '@/app/utils/jwt';

// 인증이 필요없는 공개 경로들
const PUBLIC_PATHS = [
    '/',
    '/login',
    '/api/auth/login',
    '/icons',
    '/images'
];

// 미들웨어 함수 정의
export async function middleware(request: NextRequest) {
    // 현재 요청 경로
    const path = request.nextUrl.pathname;

    // 공개 경로 체크
    if (PUBLIC_PATHS.includes(path)) {
        return NextResponse.next();
    }

    try {
        // JWT 인증 시도
        const authResult = await JwtService.authenticateJWT(request);

        // 인증 실패 처리
        if (!authResult.ok) {
            return NextResponse.redirect(new URL('/', request.url));
        }

        return authResult;
    } catch (error) {
        // 에러 발생시 로그인 페이지로 리다이렉트
        return NextResponse.redirect(new URL('/login', request.url));
    }
}

// 미들웨어를 적용할 경로 설정
export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * - icons (public icons folder)
         * - images (public images folder)
         */
        '/((?!_next/static|_next/image|favicon.ico|icons/|images/).*)',
    ],
};
