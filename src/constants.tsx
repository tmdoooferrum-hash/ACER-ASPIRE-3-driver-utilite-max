import React from 'react';
import { 
  Cpu, 
  Monitor, 
  Volume2, 
  Wifi, 
  Network, 
  MousePointer2, 
  Bluetooth, 
  ShieldCheck,
  Terminal,
  Database
} from 'lucide-react';
import { Driver, SystemSpec } from './types';

export const SYSTEM_SPECS: SystemSpec[] = [
  { label: 'Процессор', value: 'AMD Ryzen 5 3500U (4C/8T, 2.1/3.7GHz)', icon: <Cpu className="w-4 h-4" /> },
  { label: 'Видеокарта', value: 'AMD Radeon Vega 8 / Radeon 540X 2GB', icon: <Monitor className="w-4 h-4" /> },
  { label: 'Память', value: '8GB DDR4-2400 (Max 16GB)', icon: <Database className="w-4 h-4" /> },
  { label: 'Хранение', value: '256GB NVMe SSD + 1TB SATA HDD', icon: <Database className="w-4 h-4" /> },
  { label: 'Дисплей', value: '15.6" FHD (1920x1080) Acer ComfyView', icon: <Monitor className="w-4 h-4" /> },
  { label: 'Сеть', value: 'Gigabit LAN, Wi-Fi 5 (802.11ac), BT 4.2', icon: <Wifi className="w-4 h-4" /> },
  { label: 'ОС', value: 'Windows 11 Home (23H2)', icon: <ShieldCheck className="w-4 h-4" /> },
  { label: 'Гарантия', value: 'Активна (до 15.12.2026)', icon: <ShieldCheck className="w-4 h-4 text-green-500" /> },
  { label: 'Серийный №', value: 'NX.HF9ER.00C1234567890', icon: <Terminal className="w-4 h-4" /> },
];

export const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  'Чипсет': <Cpu className="w-4 h-4" />,
  'Видеокарта': <Monitor className="w-4 h-4" />,
  'Звук': <Volume2 className="w-4 h-4" />,
  'Сеть (LAN)': <Network className="w-4 h-4" />,
  'Беспроводная сеть': <Wifi className="w-4 h-4" />,
  'Bluetooth': <Bluetooth className="w-4 h-4" />,
  'Тачпад': <MousePointer2 className="w-4 h-4" />,
  'BIOS/Firmware': <ShieldCheck className="w-4 h-4" />,
  'Card Reader': <Database className="w-4 h-4" />,
  'Storage': <Database className="w-4 h-4" />,
  'Serial IO': <Terminal className="w-4 h-4" />,
  'Fingerprint': <ShieldCheck className="w-4 h-4" />,
  'Camera': <Monitor className="w-4 h-4" />,
};

export const INITIAL_DRIVERS: Driver[] = [
  { id: 'bios', name: 'BIOS v1.11 (Improve system stability)', category: 'BIOS/Firmware', version: '1.11', installedVersion: '1.09', size: '12.4 МБ', date: '2020/06/15', status: 'pending', selected: true, downloadUrl: 'https://global-download.acer.com/GDFiles/BIOS/BIOS_Acer_1.11_A_A.zip', fileName: 'BIOS_v1.11.exe' },
  { id: 'chipset', name: 'AMD Chipset Driver', category: 'Чипсет', version: '1.0.0.12', installedVersion: '1.0.0.10', size: '54.2 МБ', date: '2020/05/12', status: 'pending', selected: true, downloadUrl: 'https://global-download.acer.com/GDFiles/Driver/Chipset/Chipset_AMD_1.0.0.12_W10x64_A.zip', fileName: 'Chipset_AMD_1.0.0.12.exe' },
  { id: 'vga', name: 'AMD VGA Driver', category: 'Видеокарта', version: '26.20.11010.8', installedVersion: '26.20.11001.5', size: '482.1 МБ', date: '2019/12/25', status: 'pending', selected: true, downloadUrl: 'https://global-download.acer.com/GDFiles/Driver/VGA/VGA_AMD_26.20.11010.8_W10x64_A.zip', fileName: 'VGA_AMD_Setup.exe' },
  { id: 'audio', name: 'Realtek Audio Driver', category: 'Звук', version: '6.0.8858.1', installedVersion: '6.0.8800.1', size: '22.4 МБ', date: '2020/01/15', status: 'pending', selected: true, downloadUrl: 'https://global-download.acer.com/GDFiles/Driver/Audio/Audio_Realtek_6.0.8858.1_W10x64_A.zip', fileName: 'Realtek_Audio_v6.exe' },
  { id: 'lan', name: 'Realtek LAN Driver', category: 'Сеть (LAN)', version: '10.035.0510.2019', installedVersion: '10.030.0101.2019', size: '10.2 МБ', date: '2019/08/20', status: 'pending', selected: true, downloadUrl: 'https://global-download.acer.com/GDFiles/Driver/Lan/Lan_Realtek_10.035.0510.2019_W10x64_A.zip', fileName: 'LAN_Realtek_Setup.exe' },
  { id: 'wifi', name: 'Atheros Wireless LAN Driver', category: 'Беспроводная сеть', version: '12.0.0.916', installedVersion: '12.0.0.800', size: '45.8 МБ', date: '2019/11/05', status: 'pending', selected: true, downloadUrl: 'https://global-download.acer.com/GDFiles/Driver/Wireless%20LAN/Wireless%20LAN_Atheros_12.0.0.916_W10x64_A.zip', fileName: 'WLAN_Atheros_v12.exe' },
  { id: 'bt', name: 'Atheros Bluetooth Driver', category: 'Bluetooth', version: '10.0.0.916', installedVersion: '10.0.0.850', size: '32.1 МБ', date: '2019/11/05', status: 'pending', selected: true, downloadUrl: 'https://global-download.acer.com/GDFiles/Driver/Bluetooth/Bluetooth_Atheros_10.0.0.916_W10x64_A.zip', fileName: 'BT_Atheros_v10.exe' },
  { id: 'touchpad', name: 'ELANTECH Touchpad Driver', category: 'Тачпад', version: '13.6.11.2', installedVersion: '13.6.10.1', size: '8.4 МБ', date: '2019/07/10', status: 'pending', selected: true, downloadUrl: 'https://global-download.acer.com/GDFiles/Driver/TouchPad/TouchPad_ELANTECH_13.6.11.2_W10x64_A.zip', fileName: 'Touchpad_ELAN_Setup.exe' },
  { id: 'cardreader', name: 'Realtek Card Reader Driver', category: 'Card Reader', version: '10.0.18362.21317', installedVersion: '10.0.17763.21310', size: '15.6 МБ', date: '2019/06/20', status: 'pending', selected: true, downloadUrl: 'https://global-download.acer.com/GDFiles/Driver/CardReader/CardReader_Realtek_10.0.18362.21317_W10x64_A.zip', fileName: 'CardReader_Realtek.exe' },
  { id: 'storage', name: 'SATA AHCI Driver', category: 'Storage', version: '1.2.1.402', installedVersion: '1.2.1.350', size: '5.2 МБ', date: '2019/05/15', status: 'pending', selected: true, downloadUrl: 'https://global-download.acer.com/GDFiles/Driver/SATA/SATA_AMD_1.2.1.402_W10x64_A.zip', fileName: 'SATA_AMD_Setup.exe' },
  { id: 'serialio', name: 'AMD Serial IO Driver', category: 'Serial IO', version: '3.0.0.0', installedVersion: '2.0.0.0', size: '2.4 МБ', date: '2019/04/10', status: 'pending', selected: true, downloadUrl: 'https://global-download.acer.com/GDFiles/Driver/Serial%20IO/Serial%20IO_AMD_3.0.0.0_W10x64_A.zip', fileName: 'SerialIO_AMD.exe' },
  { id: 'fingerprint', name: 'Egis Fingerprint Driver', category: 'Fingerprint', version: '3.1.25.1', installedVersion: '3.1.20.0', size: '11.2 МБ', date: '2019/08/30', status: 'pending', selected: true, downloadUrl: 'https://global-download.acer.com/GDFiles/Driver/Fingerprint/Fingerprint_Egis_3.1.25.1_W10x64_A.zip', fileName: 'Fingerprint_Egis.exe' },
  { id: 'camera', name: 'HD Camera Driver', category: 'Camera', version: '10.0.18362.20065', installedVersion: '10.0.17763.20050', size: '4.8 МБ', date: '2019/09/12', status: 'pending', selected: true, downloadUrl: 'https://global-download.acer.com/GDFiles/Driver/Camera/Camera_Sunplus_10.0.18362.20065_W10x64_A.zip', fileName: 'Camera_Setup.exe' },
];
