import { SupplierData } from '@/app/dto/SupplierData';
import DatabaseConnection from '@/app/utils/db';

export class SupplierService {
    private db: DatabaseConnection;

    constructor() {
        this.db = DatabaseConnection.getInstance();
    }

    /**
     * 특정 협력업체 조회
     */
    async find(supplierId: number): Promise<SupplierData | null> {
        const rows = await this.db.query(
            `SELECT s.id, 
                    s.name, 
                    CASE 
                        WHEN c.cate = 'SUPTYPE' AND c.value IN ('ESR', 'ASR') THEN true 
                        ELSE false 
                    END as consumable
             FROM supplier s 
             LEFT JOIN code c ON s.type = c.id 
             WHERE s.id = ?`,
            [supplierId]
        );
        
        if (rows.length === 0) return null;
        
        const row = rows[0];
        return new SupplierData(
            row.id,
            row.name,
            row.consumable
        );
    }
}

export const supplierService = new SupplierService();