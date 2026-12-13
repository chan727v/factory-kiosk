export interface BluetoothDevice {
  id: string;
  name: string;
  connected: boolean;
  gatt?: {
    connect(): Promise<any>;
    connected: boolean;
    disconnect(): void;
  };
}

export interface ScannerDevice extends BluetoothDevice {
  scanData?: string;
}

export interface PrinterDevice extends BluetoothDevice {
  status: 'idle' | 'printing' | 'complete' | 'error';
}

export interface BluetoothLEScanFilter {
  services?: string[];
  name?: string;
  namePrefix?: string;
  manufacturerId?: number;
  serviceDataUUID?: string;
}

export interface Bluetooth {
  getDevices(): Promise<BluetoothDevice[]>;
  requestDevice(options?: BluetoothRequestDeviceOptions): Promise<BluetoothDevice>;
}

export {};

// Bluetooth 관련 타입 정의
interface BluetoothAPI {
  // ... Bluetooth 관련 타입들
}

export interface BluetoothRequestDeviceOptions {
    filters?: BluetoothLEScanFilter[];
    optionalServices?: string[];
    acceptAllDevices?: boolean;
} 