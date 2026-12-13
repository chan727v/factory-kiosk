import DatabaseConnection from '@/app/utils/db';
import {CombinedPoData} from '@/app/dto/CombinedPoData';
import {NextRequest} from 'next/server';
import {serverCookies} from "@/app/utils/cookies";

export class ConsumablePoService {
    private db: DatabaseConnection;

    constructor() {
        this.db = DatabaseConnection.getInstance();
    }

    /**
     * 키오스크용 소모품 발주 목록 조회
     */
    async findKioskPoList(supplierId: number, request: NextRequest): Promise<CombinedPoData[]> {
        // 발주 기본 정보 조회
        const rows = await this.db.query(
            `SELECT c.id as id,
                    c.no as no, c.issued as issued, c.requested as requested, 
                    (SELECT COUNT(*) FROM consumable_po_line WHERE consumable_po = c.id) as line_cnt,
                    (SELECT SUM(qty) FROM consumable_po_line WHERE consumable_po = c.id) as total_qty
             FROM consumable_po c
             WHERE c.supplier = ?
               AND c.consumable_po_status IN (
                 'ISSUED',
                 'RELEASE',
--                  'RECEIVED'
                 'RECEIVED'
                 )
             ORDER BY c.id DESC LIMIT 100`,
            [supplierId]
        );

        return rows.map((row: any) =>
            new CombinedPoData(
                row.id,
                row.no,
                row.issued,
                row.requested,
                row.line_cnt || 0,
                row.total_qty || 0,
                serverCookies.checkPoPrintStatus(request, row.id)
            )
        );
    }
}

export const consumablePoService = new ConsumablePoService();