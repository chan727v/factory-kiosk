import {NextRequest} from "next/server";
import {poLineService} from "@/app/services/PoLineService";
import Res from "@/app/utils/res";
import {JwtService} from "@/app/utils/jwt";
import {CookieToken, serverCookies} from "@/app/utils/cookies";
import {consumablePoLineService} from "@/app/services/ConsumablePoLineService";

export async function GET(req: NextRequest) {
    try {
        const tokenData = await JwtService.verifyToken(serverCookies.get(req, CookieToken.AUTH));

        if (!tokenData) return Res.unauthorized();

        if (!tokenData.currentPoId) {
            return Res.fail(403, '잘못된 접근입니다.');
        }

        const poLines = tokenData.consumable
            ? await consumablePoLineService.findKioskListByPo(Number(tokenData.currentPoId), req)
            : await poLineService.findKioskListByPo(Number(tokenData.currentPoId), req);

        return Res.success({
            poId: Number(tokenData.currentPoId),
            poNo: tokenData.currentPoNo,
            poLines
        });
    } catch (error: any) {
        console.error('Internal Server Error', error);
        return Res.fail(500, error.message)
    }
}