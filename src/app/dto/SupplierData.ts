export class SupplierData {
    constructor(
        public id: number,
        public name: string, //이름,
        public consumable: boolean //소모품 / 외주임가공
    ) {}
}