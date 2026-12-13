import {NextRequest} from 'next/server';
import {JwtService} from "@/app/utils/jwt";
import {supplierService} from "@/app/services/SupplierService";
import {consumablePoService} from "@/app/services/ConsumablePoService";
import {poService} from "@/app/services/PoService";
import Res from "@/app/utils/res";
import {CookieToken, serverCookies} from "@/app/utils/cookies";

export async function GET(request: NextRequest) {
    try {
        const token = serverCookies.get(request, CookieToken.AUTH);
        if (!token) return Res.unauthorized();

        // 토큰 검증 및 디코드
        const supplierData = await JwtService.verifyToken(token);
        // 협력사 정보 조회
        const supplier = await supplierService.find(Number(supplierData.id));
        if (!supplier) return Res.fail(404, '협력사 정보를 찾을 수 없습니다.');

        // 협력사 타입에 따라 적절한 서비스 호출
        const poList = supplier.consumable
            ? await consumablePoService.findKioskPoList(Number(supplierData.id), request)
            : await poService.findKioskPoList(Number(supplierData.id), request);

        return Res.success({supplier, poList});
    } catch (error) {
        console.error('Error in PO API:', error);
        return Res.fail(500, '데이터를 가져오는 중 오류가 발생했습니다.');
    }
}