import {CombinedPoLineData} from '@/app/dto/CombinedPoLineData';
import {serverCookies, CookieToken} from "@/app/utils/cookies";
import DatabaseConnection from '@/app/utils/db';
import {NextRequest} from 'next/server';

export class PoLineService {
    private db: DatabaseConnection;

    constructor() {
        this.db = DatabaseConnection.getInstance();
    }

    /**
     * 일반 PO에 해당하는 라인 목록 조회 (인쇄 상태 포함)
     * @param poId 선택한 PO ID
     * @param request NextRequest 객체
     */
    async findKioskListByPo(poId: number, request: NextRequest): Promise<CombinedPoLineData[]> {
        const rows = await this.db.query(
            `SELECT pl.id      as id,
                    pl.po      as poId,
                    i.name     as name,
                    s.name     as supplierName,
                    pl.boxes   as boxes,
                    pl.qty     as qty,
                    pl.amount  as amount,
                    false      as consumable,
                    CASE
                        WHEN EXISTS (SELECT 1
                                     FROM item_box ib
                                     WHERE ib.po = pl.po
                                       AND ib.po_line = pl.id)
                            AND NOT EXISTS (SELECT 1
                                            FROM item_box ib
                                            WHERE ib.po = pl.po
                                              AND ib.po_line = pl.id
                                              AND (ib.serial IS NULL OR ib.serial = ''))
                            THEN true
                        ELSE false
                        END    as has_serial,
                    pl.created as created,
                    ib.serial  as serial
             FROM po_line pl
                      JOIN item i ON pl.item = i.id
                      LEFT JOIN item_box ib ON ib.po = pl.po
                      JOIN supplier s ON i.supplier = s.id
                 AND ib.po_line = pl.id
                 AND ib.serial IS NOT NULL
             WHERE pl.po = ?
             ORDER BY pl.id DESC LIMIT 100`,
            [poId]
        );

        return rows.map((row: any) => 
            new CombinedPoLineData(
                row.id,
                row.poId,
                row.name,
                row.supplierName,
                row.boxes,
                row.qty,
                row.amount,
                Boolean(row.has_serial),
                row.created,
                row.serial,
                serverCookies.checkPoLinePrintStatus(request, row.poId, row.id),
                false // consumable 은 항상 false
            )
        );
    }
}

export const poLineService = new PoLineService();
