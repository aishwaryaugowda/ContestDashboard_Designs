import { LanguageCode } from '../types';

export interface UILabels {
  navPlant: string;
  navZones: string;
  navMachines: string;
  navAlerts: string;
  navEnergy: string;
  plantTitle: string;
  plantSubtitle: string;
  zoneTitle: string;
  machineTitle: string;
  alertsTitle: string;
  energyTitle: string;
  liveLabel: string;
  pausedLabel: string;
  helpLabel: string;
  moreLabel: string;
}

export const TRANSLATIONS: Record<LanguageCode, UILabels> = {
  en: {
    navPlant: 'Plant',
    navZones: 'Zones',
    navMachines: 'Machines',
    navAlerts: 'Alerts / Andon',
    navEnergy: 'Energy',
    plantTitle: 'PT2 CNC Plant — Executive Overview',
    plantSubtitle: 'Real-time OEE, equipment health & line telemetry',
    zoneTitle: 'Zone Supervisor Console',
    machineTitle: 'Machine Operator Workstation',
    alertsTitle: 'Alerts & Andon Control Center',
    energyTitle: 'Plant Energy & Power Analytics',
    liveLabel: 'LIVE',
    pausedLabel: 'PAUSED',
    helpLabel: 'Help & Docs',
    moreLabel: 'More',
  },
  hi: {
    navPlant: 'प्लांट',
    navZones: 'ज़ोन',
    navMachines: 'मशीनें',
    navAlerts: 'अलर्ट / एंडोन',
    navEnergy: 'ऊर्जा',
    plantTitle: 'PT2 CNC प्लांट — कार्यकारी अवलोकन',
    plantSubtitle: 'रीयल-टाइम OEE, मशीन स्वास्थ्य और उत्पादन टेलीमेट्री',
    zoneTitle: 'ज़ोन पर्यवेक्षक कंसोल',
    machineTitle: 'मशीन ऑपरेटर वर्कस्टेशन',
    alertsTitle: 'अलर्ट और एंडोन नियंत्रण केंद्र',
    energyTitle: 'प्लांट ऊर्जा और बिजली विश्लेषण',
    liveLabel: 'लाइव',
    pausedLabel: 'रुका हुआ',
    helpLabel: 'सहायता',
    moreLabel: 'अधिक',
  },
  kn: {
    navPlant: 'ಪ್ಲಾಂಟ್',
    navZones: 'ವಲಯಗಳು',
    navMachines: 'ಯಂತ್ರಗಳು',
    navAlerts: 'ಎಚ್ಚರಿಕೆ / ಆಂಡಾನ್',
    navEnergy: 'ಶಕ್ತಿ',
    plantTitle: 'PT2 CNC ಪ್ಲಾಂಟ್ — ಕಾರ್ಯನಿರ್ವಾಹಕ ನೋಟ',
    plantSubtitle: 'ನೈಜ-ಸಮಯದ OEE, ಯಂತ್ರ ಆರೋಗ್ಯ ಮತ್ತು ಉತ್ಪಾದನಾ ಡೇಟಾ',
    zoneTitle: 'ವಲಯ ಮೇಲ್ವಿಚಾರಕ ಕನ್ಸೋಲ್',
    machineTitle: 'ಯಂತ್ರ ಆಪರೇಟರ್ ಕಾರ್ಯಸ್ಥಳ',
    alertsTitle: 'ಎಚ್ಚರಿಕೆ ಮತ್ತು ಆಂಡಾನ್ ಕೇಂದ್ರ',
    energyTitle: 'ಪ್ಲಾಂಟ್ ಶಕ್ತಿ ಮತ್ತು ವಿದ್ಯುತ್ ವಿಶ್ಲೇಷಣೆ',
    liveLabel: 'ಲೈವ್',
    pausedLabel: 'ವಿರಾಮ',
    helpLabel: 'ಸಹಾಯ',
    moreLabel: 'ಇನ್ನಷ್ಟು',
  },
};
