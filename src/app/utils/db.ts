import mysql, { PoolConnection } from 'mysql2/promise';



class DatabaseConnection {
    private static instance: DatabaseConnection;
    private pool: mysql.Pool;

    private constructor() {
        this.pool = mysql.createPool({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME,
            port: Number(process.env.DB_PORT) || 3306,
            connectionLimit: 5,
            connectTimeout: 10000
        });
    }

    // 싱글톤 인스턴스 가져오기
    public static getInstance(): DatabaseConnection {
        if (!DatabaseConnection.instance) DatabaseConnection.instance = new DatabaseConnection();
        return DatabaseConnection.instance;
    }

    // 쿼리 실행
    public async query(sql: string, params: any[] = []): Promise<any> {
        let conn: PoolConnection | null = null;
        try {
            conn = await this.pool.getConnection();
            const [rows] = await conn.query(sql, params);
            return rows;
        } catch (error) {
            console.error('Database query error:', error);
            throw error;
        } finally {
            if (conn) conn.release();
        }
    }

    // 연결 종료
    public async close(): Promise<void> {
        await this.pool.end();
    }
}
export default DatabaseConnection;

