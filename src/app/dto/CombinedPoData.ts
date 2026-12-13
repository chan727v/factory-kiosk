import {BaseDto} from "./BaseDto";

export class CombinedPoData extends BaseDto {
    constructor(
        /** PO ID */
        public id: number,
        /** PO 번호 */
        public no: string,
        /** 발행일 */
        public issued: string,
        /** 납기요청일 */
        public requested: string,
        /** 라인 수 */
        public lineCnt: string,
        /** 총 수량 */
        public totalQty: string,
        /** 인쇄 여부 */
        public printed: boolean = false
    ) {
        super();
        this.issued = this.formatDateTime(issued);
        this.requested = this.formatDateTime(requested);
        this.lineCnt = this.formatInteger(Number(lineCnt));
        this.totalQty = this.formatInteger(Number(totalQty));
    }

    // 특정 ID의 PO printed 상태 변경
    static updatePrintedStatus(poList: CombinedPoData[], poId: number): CombinedPoData[] {
        const newPoList = [...poList];
        const targetPo = newPoList.find(po => po.id === poId);
        if (targetPo) {
            targetPo.printed = true;
        }
        return newPoList;
    }
}