import {BaseDto} from "./BaseDto";

export class CombinedPoLineData extends BaseDto {
    constructor(
        /** 라인 ID */
        public id: number,
        /** PO ID */
        public poId: number,
        /** 제품명 */
        public name: string,
        /** 협력업체 */
        public supplierName: string,
        /** 박스 */
        public boxes: string,
        /** 수량 */
        public qty: string,
        /** 금액 */
        public amount: number | string,
        /** 시리얼이 있는지 여부 */
        public issued: boolean,
        /** 생성일 */
        public created: string,
        /** 시리얼 */
        public serial: string,
        /** 인쇄 여부 */
        public printed: boolean = false,
        /** 소모품 여부 */
        public consumable: boolean = false
        
    ) {
        super();
        this.boxes = this.formatInteger(Number(boxes));
        this.qty = this.formatInteger(Number(qty));
        this.amount = this.formatAmount(Number(amount));
        this.created = this.formatDateFormatDefault(created);
    }

    // 특정 ID의 라인 printed 상태 변경
    static updatePrintedStatus(lines: CombinedPoLineData[], lineId: number): CombinedPoLineData[] {
        const newLines = [...lines];
        const targetLine = newLines.find(line => line.id === lineId);
        if (targetLine) {
            targetLine.printed = true;
        }
        return newLines;
    }
}