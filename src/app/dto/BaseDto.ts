import moment from "moment";
import { DATE_FORMAT } from '@/constants/DateFormat';

export class BaseDto {
    protected formatInteger(value: number): string {
        return Math.floor(value).toLocaleString();
    }

    protected formatAmount(amount: number): string {
        if (amount === 0) {
            return "0";
        } else if (Number.isInteger(amount)) {
            return amount.toLocaleString();
        } else {
            return Number(amount).toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            });
        }
    }

    protected formatDateTime(date: Date | string): string {
        // console.log("date::{}", date)
        if(!date) return ""
        return moment(date).format("YYYY-MM-DD")
    }

    protected formatDateFormatDefault(date: string | null | undefined): string {
        if (!date) return '';
        return moment(date).format(DATE_FORMAT.DEFAULT);
    }
}