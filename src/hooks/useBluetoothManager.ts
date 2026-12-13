// 'use client';

// import { useCallback, useEffect, useState } from 'react';

// interface BluetoothDevice {
//   id: string;
//   name: string;
//   deviceId?: string;
//   gatt?: any;
//   watchingAdvertisements?: boolean;
// }

// export function useBluetoothManager() {
//   const [isConnected, setIsConnected] = useState(false);
//   const [isScanning, setIsScanning] = useState(false);
//   const [devices, setDevices] = useState<BluetoothDevice[]>([]);
//   const [error, setError] = useState<string | null>(null);

//   // 연결된 블루투스 장치 확인
//   const checkConnectedDevices = useCallback(() => {
//     try {
//       // 현재 저장된 장치들의 연결 상태만 확인
//       setDevices(prevDevices => {
//         const connectedDevices = prevDevices.filter(device => device.gatt?.connected);
//         console.log('현재 연결된 블루투스 장치들:', connectedDevices);
        
//         connectedDevices.forEach(device => {
//           console.log('장치 상세 정보:', {
//             이름: device.name,
//             ID: device.id,
//             연결상태: device.gatt?.connected ? '연결됨' : '연결안됨',
//             GATT서버: device.gatt,
//           });
//         });

//         setIsConnected(connectedDevices.length > 0);
//         return connectedDevices;
//       });
//     } catch (err) {
//       console.error('블루투스 장치 확인 중 오류:', err);
//       setError('블루투스 장치 확인 실패');
//     }
//   }, []);

//   // 스캐너 활성화
//   const enable = useCallback(async () => {
//     try {
//       setIsScanning(true);
//       const device = await navigator.bluetooth.requestDevice({
//         // HID 서비스 UUID (정확한 형식으로 수정)
//         filters: [{ services: ['00001812-0000-1000-8000-00805f9b34fb'] }]
//       });

//       console.log('새로 감지된 HID 장치 상세 정보:', {
//         이름: device.name,
//         ID: device.id,
//         연결상태: device.gatt?.connected ? '연결됨' : '연결안됨',
//         GATT서버: device.gatt,
//       });

//       // 장치 연결
//       const server = await device.gatt?.connect();
//       console.log('GATT 서버 연결 성공:', server);
      
//       setIsConnected(true);
//       await checkConnectedDevices();
      
//       return true;
//     } catch (err) {
//       console.error('스캐너 활성화 중 오류:', err);
//       setError('스캐너 활성화 실패');
//       return false;
//     } finally {
//       setIsScanning(false);
//     }
//   }, [checkConnectedDevices]);

//   // 스캐너 비활성화
//   const disable = useCallback(async () => {
//     try {
//       // 모든 연결된 장치 연결 해제
//       devices.forEach(device => {
//         if (device.gatt?.connected) {
//           device.gatt.disconnect();
//         }
//       });
      
//       setIsConnected(false);
//       setDevices([]);
//       return true;
//     } catch (err) {
//       console.error('스캐너 비활성화 중 오류:', err);
//       setError('스캐너 비활성화 실패');
//       return false;
//     }
//   }, [devices]);

//   // 장치 스캔
//   const scanForDevices = useCallback(async () => {
//     try {
//       setIsScanning(true);
//       const device = await navigator.bluetooth.requestDevice({
//         acceptAllDevices: true,
//         optionalServices: ['00001812-0000-1000-8000-00805f9b34fb']
//       });

//       console.log('감지된 블루투스 장치:', {
//         이름: device.name,
//         ID: device.id,
//         연결상태: device.gatt?.connected ? '연결됨' : '연결안됨'
//       });

//       // 새 장치를 목록에 추가
//       setDevices(prev => [...prev, {
//         id: device.id,
//         name: device.name || '알 수 없는 장치',
//         deviceId: device.id,
//         gatt: device.gatt
//       }]);

//       return device;
//     } catch (err) {
//       console.error('장치 스캔 중 오류:', err);
//       setError('장치 스캔 실패');
//       return null;
//     } finally {
//       setIsScanning(false);
//     }
//   }, []);

//   // 초기 연결된 장치 확인
//   useEffect(() => {
//     checkConnectedDevices();
//   }, [checkConnectedDevices]);

//   return {
//     isConnected,
//     isScanning,
//     devices,
//     error,
//     enable,
//     disable,
//     checkConnectedDevices,
//     scanForDevices
//   };
// }