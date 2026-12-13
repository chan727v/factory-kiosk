import { NextRequest } from 'next/server';
import { serverCookies } from "../utils/cookies";
import DatabaseConnection from '../utils/db';
import { CombinedPoLineData } from '../dto/CombinedPoLineData';

export class ConsumablePoLineService {
    private db: DatabaseConnection;

    constructor() {
        this.db = DatabaseConnection.getInstance();
    }

    /**
     * PO에 해당하는 소모품 PoLine 목록을 조회합니다.
     * @param poId 선택한 CONSUMABLE PO ID
     * @param request NextRequest 객체
     */
    async findKioskListByPo(poId: number, request: NextRequest): Promise<CombinedPoLineData[]> {
        const rows = await this.db.query(
            `SELECT cpl.id      as id,
                    cpl.consumable_po as poId,
                    c.name      as name,
                    s.name      as supplierName,
                    cpl.qty     as qty,
                    cpl.amount  as amount,
                    cpl.serial  as serial,
                    cpl.created as created
             FROM consumable_po_line cpl
                      JOIN consumable c ON cpl.consumable = c.id
                      JOIN supplier s ON c.supplier = s.id
             WHERE cpl.consumable_po = ?
             ORDER BY cpl.id DESC`,
            [poId]
        );

        return rows.map((row: any) =>
            new CombinedPoLineData(
                row.id,
                row.poId,
                row.name,
                row.supplierName,
                "1",  // 소모품은 항상 box 1
                row.qty,
                row.amount,
                Boolean(row.serial && row.serial.length > 0),  // serial 이 존재하는지 확인
                row.created,
                row.serial,
                serverCookies.checkPoLinePrintStatus(request, row.poId, row.id),
                true // consumable 은 항상 true
            )
        );
    }
}

export const consumablePoLineService = new ConsumablePoLineService();