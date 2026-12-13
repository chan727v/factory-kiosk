import { SupplierService } from "@/app/services/SupplierService";
import { CookieToken, serverCookies } from "@/app/utils/cookies";
import { JwtService } from "@/app/utils/jwt";
import Res from "@/app/utils/res";
import { NextRequest } from 'next/server';

export async function POST(req: NextRequest) {
    try {
        const { id } = await req.json();

        const supplierService = new SupplierService();
        const supplier = await supplierService.find(id);

        if (!supplier) {
            return Res.fail(404, '알 수 없는 오류가 발생했습니다. \n관리자에게 문의하세요');
        }

        // JWT 토큰 생성
        const token = await JwtService.signToken({
            id: String(supplier.id),
            name: supplier.name,
            consumable: supplier.consumable,
            currentPoId: null,
            currentPoNo: null
        });
        
        const response = Res.success({ supplier, token });

        // 인증 토큰 설정
        serverCookies.set(response, CookieToken.AUTH, token);
        // PRINT_HISTORY 초기화
        serverCookies.set(response, CookieToken.PRINT_HISTORY, '');
        return response;
    } catch (error) {
        return Res.fail(500, '알 수 없는 오류가 발생했습니다. \n관리자에게 문의하세요.');
    }
}