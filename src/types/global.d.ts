import type { ElectronAPI } from '@/types/electron';
import type { Bluetooth} from "@/types/bluetooth";

declare global {
    interface Window {
        electron: ElectronAPI;
    }

    interface Navigator {
        bluetooth: Bluetooth;
    }
}

export {}; 