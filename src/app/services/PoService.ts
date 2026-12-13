import { CombinedPoData } from "@/app/dto/CombinedPoData";
import { serverCookies } from '@/app/utils/cookies';
import DatabaseConnection from '@/app/utils/db';
import { NextRequest } from 'next/server';

export class PoService {
    private db: DatabaseConnection;

    constructor() {
        this.db = DatabaseConnection.getInstance();
    }

    async findKioskPoList(supplierId: number, request: NextRequest): Promise<CombinedPoData[]> {
        const rows = await this.db.query(
            `SELECT p.id as id, p.no as no, p.issued as issued, p.expected as expected, p.line_cnt as line_cnt, p.qty as total_qty
             FROM po p
             WHERE p.supplier = ?
               AND p.status IN (
                 'ISSUED',
                 'CONFIRM',
                 'RELEASE',
                 'RECEIVED'
--                  'RECEIVED'
                 )
             ORDER BY p.id DESC LIMIT 100`,
            [supplierId]
        );

        return rows.map((row: any) => 
            new CombinedPoData(
                row.id,
                row.no,
                row.issued,
                row.expected,
                row.line_cnt || 0,
                row.total_qty || 0,
                serverCookies.checkPoPrintStatus(request, row.id)
            )
        );
    }
}

export const poService = new PoService();