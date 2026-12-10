import type { ArchitectureId, BomItem, WorkloadId } from '../utils/dreambridgeLogic';

export interface ArchitectureBlueprint {
  id: ArchitectureId;
  shortName: string;
  title: string;
  subtitle: string;
  difficulty: string;
  estimatedTime: string;
  estimatedCostLabel: string;
  imageUrl?: string;
  imageAlt?: string;
  summary: string;
  dm800Role: string;
  r1Role: string;
  pros: string[];
  tradeoffs: string[];
  bestFor: string;
}

export interface BlueprintNode {
  id: 'dish' | 'dm800' | 'router' | 'r1' | 'tv' | 'mobile';
  label: string;
  sublabel: string;
  x: number;
  y: number;
  ports: string[];
  roleByArch: Record<ArchitectureId, string>;
  cables: Record<ArchitectureId, string>;
}

export interface ChecklistStep {
  id: string;
  phase: string;
  title: string;
  detail: string;
  architectures: ArchitectureId[];
}

export interface TroubleshootingItem {
  id: string;
  symptom: string;
  cause: string;
  solution: string;
  affectedModels: string;
}

export const ASSET_IMAGES = {
  hero: '/src/assets/images/hero_dreambridge_setup_1796923546470.jpg',
  lanBridge: '/src/assets/images/arch_lan_bridge_1796923547405.jpg',
  sleeperMod: '/src/assets/images/arch_sleeper_mod_1796923549919.jpg',
};

export const ARCHITECTURES: ArchitectureBlueprint[] = [
  {
    id: 'lan-bridge',
    shortName: 'Ponte LAN',
    title: '01. Ponte LAN: Tuner Server + Frontend Smart',
    subtitle: 'Zero saldature · Riutilizzo al 100% di entrambi i dispositivi',
    difficulty: 'Facile',
    estimatedTime: '30–45 min',
    estimatedCostLabel: '0–8 €',
    imageUrl: ASSET_IMAGES.lanBridge,
    imageAlt: 'Schema isometrico del Ponte LAN tra Dreambox DM800 HD, router, TV Box R1 e TV',
    summary:
      'Il Dreambox DM800 HD smette di fare grafica pesante e diventa un server satellitare + mini-NAS silenzioso in Standby. Il TV Box R1 gestisce la TV via HDMI con Kodi o TiviMate unendo canali satellitari, registrazioni PVR e app moderne.',
    dm800Role: 'Headend DVB-S2 (OpenWebif porta 80/8001) + Storage SATA condiviso (NFS/SMB) + Display OLED informativo.',
    r1Role: 'Media Center HDMI principale con Kodi/TiviMate, YouTube (SmartTube), Jellyfin, Stremio e telecomando unico HDMI-CEC.',
    pros: [
      'Nessuna modifica fisica: mantieni intatto il tuner DVB-S2 e le registrazioni SATA',
      'Zapping dei canali satellitari integrato nella stessa interfaccia di streaming e film',
      'Puoi vedere i canali del DM800 anche su smartphone e tablet collegati al Wi-Fi di casa',
    ],
    tradeoffs: [
      'Con un singolo tuner sul DM800 puoi guardare/registrare un solo transponder alla volta',
      'Su TV Box R1 da 1 GB di RAM Android originale può risultare pesante (preferire app leggere)',
    ],
    bestFor: 'Chi ha ancora la parabola attiva e vuole un media center moderno in mezz’ora senza aprire nulla.',
  },
  {
    id: 'libreelec-sd',
    shortName: 'LibreELEC su SD',
    title: '02. Dual-Boot LibreELEC su microSD + Enigma2 Backend',
    subtitle: 'Prestazioni massime anche su R1 con 1 GB RAM · Android intatto',
    difficulty: 'Intermedia',
    estimatedTime: '60 min',
    estimatedCostLabel: '8–12 €',
    summary:
      'I vecchi TV Box R1 (Rockchip RK3229/RK3328 o Amlogic S905W) arrancano sotto Android datato. Avviando LibreELEC o CoreELEC da una microSD esterna, l’R1 diventa un appliance Linux ultraleggero che parte in 12 secondi direttamente in Kodi con il client PVR del DM800.',
    dm800Role: 'Tuner satellitare remoto via rete cablata 100 Mbps + archivio registrazioni montato via NFS ad alta efficienza.',
    r1Role: 'Appliance dedicata Kodi su Linux con decodifica hardware V4L2/HEVC, deinterlacing fluido 1080i e zero app Android in background.',
    pros: [
      'Riduce l’uso di RAM del 60% e ridà vita anche agli R1 da 1 GB / Android 7 obsoleto',
      'Non cancella Android nella memoria interna: togliendo la microSD torna tutto come prima',
      'Deinterlacing hardware superiore sui canali satellitari 1080i rispetto ad Android stock',
    ],
    tradeoffs: [
      'Richiede identificare il chip esatto dell’R1 (RK3229 vs RK3328 vs S905) per il file DTB corretto',
      'Niente app Android native (Netflix/Prime): tutto passa dagli add-on Kodi (YouTube, Jellyfin, RaiPlay, IPTV)',
    ],
    bestFor: 'Chi ha un R1 vecchio e lento con poca RAM e cerca fluidità da console dedicata per TV sat + film locali.',
  },
  {
    id: 'sleeper-mod',
    shortName: 'Sleeper Case Mod',
    title: '03. Sleeper Case Mod: Scheda R1 nello chassis del DM800',
    subtitle: 'Estetica Dreambox classica · Un solo cavo di alimentazione 12V',
    difficulty: 'Avanzata (DIY)',
    estimatedTime: '2–3 ore',
    estimatedCostLabel: '15–24 €',
    imageUrl: ASSET_IMAGES.sleeperMod,
    imageAlt: 'Vista dall’alto dello chassis aperto del DM800 con scheda ARM, SSD SATA, ventola 5V e modulo step-down DC-DC',
    summary:
      'Se il tuo DM800 HD ha la scheda madre guasta o non usi più la parabola, il suo telaio metallico è un guscio perfetto per la minuscola scheda madre del TV Box R1 (9×9 cm), aggiungendo dissipazione attiva 5V, SSD SATA interno via USB e alimentazione unica con step-down 12V→5V.',
    dm800Role: 'Chassis metallico ventilato, bay disco SATA 2.5", alimentatore 12V 3A originale e finestra frontale IR.',
    r1Role: 'Scheda madre montata internamente su distanziali con dissipatore maggiorato + adattatore USB-SATA verso il disco del DM800.',
    pros: [
      'Risolve il cronico surriscaldamento dei TV Box R1 grazie allo chassis ampio e alla ventola 5V',
      'Riutilizza fisicamente il disco SATA 2.5" e l’alimentatore 12V robusto del Dreambox',
      'Look pulito da salotto: un solo dispositivo e un solo cavo HDMI dietro la TV',
    ],
    tradeoffs: [
      'Sacrifica il tuner satellitare DVB-S2 integrato (a meno di usare un tuner USB esterno)',
      'Richiede cacciavite, multimetro per tarare il buck converter a 5.0V e adattamento pannello posteriore',
    ],
    bestFor: 'Chi vuole riciclare un DM800 guasto o inutilizzato costruendo un media center silenzioso e ben raffreddato.',
  },
];

export const WORKLOADS: { id: WorkloadId; label: string; description: string }[] = [
  {
    id: 'sat-hd',
    label: 'Live TV Sat HD',
    description: 'Flusso MPEG-TS 1080i dal tuner DVB-S2 via OpenWebif porta 8001 verso Kodi/TiviMate.',
  },
  {
    id: 'pvr-mkv',
    label: 'Film MKV da SATA',
    description: 'Riproduzione registrazioni .ts o film MKV dal disco interno 2.5" via NFS/Samba.',
  },
  {
    id: 'streaming-4k',
    label: 'YouTube / Jellyfin',
    description: 'Streaming moderno decodificato via hardware sul TV Box R1 (DM800 in standby).',
  },
  {
    id: 'oled-sync',
    label: 'Trucco OLED Bridge',
    description: 'Invio notifiche e titolo in riproduzione dall’R1 al display OLED frontale del DM800.',
  },
];

export const BLUEPRINT_NODES: BlueprintNode[] = [
  {
    id: 'dish',
    label: 'Parabola DVB-S2',
    sublabel: 'Coassiale LNB',
    x: 90,
    y: 120,
    ports: ['LNB IN (F-Connector)'],
    roleByArch: {
      'lan-bridge': 'Fornisce il segnale satellitare Hotbird / Astra al tuner hardware del Dreambox.',
      'libreelec-sd': 'Fornisce il segnale satellitare al Dreambox che funge da server di rete per LibreELEC.',
      'sleeper-mod': 'Opzionale / Scollegata: nella mod interna lo streaming sostituisce il cavo coassiale.',
    },
    cables: {
      'lan-bridge': 'Cavo coassiale RG6 con connettore F avvitato su LNB IN del DM800.',
      'libreelec-sd': 'Cavo coassiale RG6 verso il DM800 collocato vicino alla presa sat o al router.',
      'sleeper-mod': 'Non richiesto (oppure tuner USB DVB-S2 collegato alla porta USB dell’R1).',
    },
  },
  {
    id: 'dm800',
    label: 'Dreambox DM800 HD',
    sublabel: 'Enigma2 · SATA 2.5"',
    x: 290,
    y: 120,
    ports: ['Ethernet 100M', 'SATA 2.5" interno', 'OLED frontale', 'DC 12V 3A'],
    roleByArch: {
      'lan-bridge': 'Tuner Server + Mini-NAS in Standby (Idle). Zero uscita video richiesta verso la TV.',
      'libreelec-sd': 'Backend Enigma2 puro: esporta bouquet, EPG e cartella /media/hdd/movie via NFS.',
      'sleeper-mod': 'Chassis metallico ospitante + alimentatore 12V + alloggiamento SSD/HDD 2.5".',
    },
    cables: {
      'lan-bridge': 'Solo alimentazione 12V, cavo sat LNB e patch Ethernet Cat5e verso il router.',
      'libreelec-sd': 'Solo alimentazione 12V, cavo sat LNB e patch Ethernet Cat5e verso il router.',
      'sleeper-mod': 'Alimentatore 12V DM800 → Modulo DC-DC Buck 5V 3A → scheda R1 + ventola 5V.',
    },
  },
  {
    id: 'router',
    label: 'Router / Switch LAN',
    sublabel: 'Rete Locale 100M/1G',
    x: 500,
    y: 120,
    ports: ['Porte LAN RJ45', 'DHCP statico', 'Wi-Fi locale'],
    roleByArch: {
      'lan-bridge': 'Trasporta i flussi MPEG-TS (porta 8001), API OpenWebif (80) e file PVR tra DM800 e R1.',
      'libreelec-sd': 'Garantisce latenza minima (<1 ms) per zapping rapido e mount NFS sul disco SATA.',
      'sleeper-mod': 'Fornisce accesso Internet diretto alla scheda R1 montata dentro il case DM800.',
    },
    cables: {
      'lan-bridge': 'Due cavi Ethernet Cat5e/Cat6: evita il Wi-Fi 2.4 GHz sul TV Box R1 per evitare scatti.',
      'libreelec-sd': 'Cavo Ethernet consigliato su entrambi i box + riserva IP statico via MAC address.',
      'sleeper-mod': 'Un solo cavo Ethernet Cat5e (o Wi-Fi) collegato alla porta RJ45 dell’R1.',
    },
  },
  {
    id: 'r1',
    label: 'TV Box Android R1',
    sublabel: 'ARM Quad-Core · HDMI',
    x: 700,
    y: 120,
    ports: ['HDMI 1.4/2.0 (CEC)', 'RJ45 100M', 'USB 2.0', 'Slot MicroSD'],
    roleByArch: {
      'lan-bridge': 'Cervello Media Center: decodifica H.264/HEVC in hardware, gestisce Kodi/TiviMate e app moderne.',
      'libreelec-sd': 'Boot da microSD con Linux + Kodi dedicato: zero bloatware Android, massima reattività.',
      'sleeper-mod': 'Scheda estratta dal guscio plastico e montata nel case DM800 con USB-SATA verso SSD.',
    },
    cables: {
      'lan-bridge': 'HDMI diretto alla TV + Ethernet al router + alimentatore 5V 2A.',
      'libreelec-sd': 'MicroSD Classe 10/A1 inserita + HDMI alla TV + Ethernet al router.',
      'sleeper-mod': 'Prolunga HDMI a pannello sul retro DM800 + ponte USB 2.0→SATA verso SSD interno.',
    },
  },
  {
    id: 'tv',
    label: 'TV / Monitor HDMI',
    sublabel: '1080p / 4K · HDMI-CEC',
    x: 890,
    y: 120,
    ports: ['HDMI IN (CEC)', 'Telecomando TV'],
    roleByArch: {
      'lan-bridge': 'Riceve un solo cavo HDMI dall’R1: il telecomando della TV controlla Kodi via HDMI-CEC.',
      'libreelec-sd': 'Mostra l’interfaccia Kodi 1080p/4K a 50/60 Hz con cambio refresh automatico.',
      'sleeper-mod': 'Collegata via HDMI al pannello posteriore modificato dello chassis Dreambox.',
    },
    cables: {
      'lan-bridge': 'Unico cavo HDMI High-Speed collegato alla porta HDMI-CEC (Anynet+/Simplink/Bravia Sync).',
      'libreelec-sd': 'Cavo HDMI High-Speed abilitando il controllo CEC nelle impostazioni TV e LibreELEC.',
      'sleeper-mod': 'Cavo HDMI High-Speed dal retro del case DM800 moddato.',
    },
  },
  {
    id: 'mobile',
    label: 'Smartphone / Tablet',
    sublabel: 'Client Wi-Fi Bonus',
    x: 500,
    y: 265,
    ports: ['dreamPlayer / VLC', 'OpenWebif Web'],
    roleByArch: {
      'lan-bridge': 'Bonus gratuito: guarda i canali del DM800 in giardino o in camera via Wi-Fi di casa.',
      'libreelec-sd': 'Controlla Kodi con l’app Kore/Yatse e guarda i canali satellitari da VLC.',
      'sleeper-mod': 'Usa l’app Kore o CetusPlay per inviare video e telecomando touch verso l’R1.',
    },
    cables: {
      'lan-bridge': 'Connessione Wi-Fi 5 GHz sul router di casa.',
      'libreelec-sd': 'Connessione Wi-Fi locale verso IP del DM800 o di LibreELEC.',
      'sleeper-mod': 'Connessione Wi-Fi locale verso l’IP dell’R1.',
    },
  },
];

export const BOM_ITEMS: BomItem[] = [
  {
    id: 'bom-eth',
    name: '2× Cavi Ethernet Cat5e / Cat6',
    purpose: 'Collegamento stabile a 100 Mbps tra Dreambox, Router e TV Box R1',
    estimatedEuro: 6,
    requiredFor: ['lan-bridge', 'libreelec-sd'],
    oftenAlreadyOwned: true,
  },
  {
    id: 'bom-hdmi',
    name: 'Cavo HDMI High-Speed (con supporto CEC)',
    purpose: 'Uscita video/audio digitale dall’R1 alla TV con controllo telecomando unico',
    estimatedEuro: 7,
    requiredFor: ['lan-bridge', 'libreelec-sd', 'sleeper-mod'],
    oftenAlreadyOwned: true,
  },
  {
    id: 'bom-microsd',
    name: 'MicroSD 16–32 GB Classe 10 / A1',
    purpose: 'Ospita il sistema Linux LibreELEC / CoreELEC senza toccare Android interno',
    estimatedEuro: 8,
    requiredFor: ['libreelec-sd'],
    oftenAlreadyOwned: false,
  },
  {
    id: 'bom-buck',
    name: 'Modulo DC-DC Step-Down Buck (12V → 5V 3A)',
    purpose: 'Alimentazione unica: ricava 5V puliti per l’R1 dall’alimentatore 12V del DM800',
    estimatedEuro: 4,
    requiredFor: ['sleeper-mod'],
    oftenAlreadyOwned: false,
  },
  {
    id: 'bom-usbsata',
    name: 'Adattatore USB 2.0/3.0 → SATA 2.5"',
    purpose: 'Collega il disco SATA del Dreambox direttamente alla porta USB della scheda R1',
    estimatedEuro: 7,
    requiredFor: ['sleeper-mod'],
    oftenAlreadyOwned: false,
  },
  {
    id: 'bom-fan',
    name: 'Ventola silenziosa 40×40mm 5V + dissipatore',
    purpose: 'Mantiene il SoC dell’R1 sotto i 55 °C dentro lo chassis metallico',
    estimatedEuro: 6,
    requiredFor: ['sleeper-mod'],
    oftenAlreadyOwned: false,
  },
  {
    id: 'bom-remote',
    name: 'Mini tastiera / Air Mouse USB 2.4GHz (opzionale)',
    purpose: 'Utile se la TV non supporta HDMI-CEC o il telecomando dell’R1 è scomodo',
    estimatedEuro: 12,
    requiredFor: ['lan-bridge', 'libreelec-sd', 'sleeper-mod'],
    oftenAlreadyOwned: false,
  },
];

export const CHECKLIST_STEPS: ChecklistStep[] = [
  {
    id: 'step-static-ip',
    phase: 'Rete',
    title: 'Assegna IP statico nel router a DM800 e R1',
    detail: 'Entra nel router e blocca gli indirizzi IP (DHCP Reservation) così Kodi non perde mai la connessione dopo un riavvio.',
    architectures: ['lan-bridge', 'libreelec-sd'],
  },
  {
    id: 'step-openwebif',
    phase: 'Dreambox',
    title: 'Verifica OpenWebif e disattiva il blocco HTTPS locale',
    detail: 'Sul DM800 (OpenPLi / OpenATV / Nemesis), assicurati che OpenWebif risponda sulla porta 80 e che la porta stream 8001 sia accessibile in LAN.',
    architectures: ['lan-bridge', 'libreelec-sd'],
  },
  {
    id: 'step-dm800-standby',
    phase: 'Dreambox',
    title: 'Imposta il Dreambox in Standby (Idle) permanente',
    detail: 'Con un singolo tuner DVB-S2, il DM800 deve restare in Standby (non Deep Standby) per cedere il controllo del sintonizzatore al TV Box R1.',
    architectures: ['lan-bridge', 'libreelec-sd'],
  },
  {
    id: 'step-share-sata',
    phase: 'Storage',
    title: 'Esporta /media/hdd/movie via NFS o Samba',
    detail: 'Usa lo script generato sopra: NFS su DM800 PVR (meno CPU) oppure Samba su DM800 SE per sfogliare registrazioni e film dal divano.',
    architectures: ['lan-bridge', 'libreelec-sd'],
  },
  {
    id: 'step-r1-debloat',
    phase: 'TV Box R1',
    title: 'Alleggerisci Android e installa Kodi + SmartTube',
    detail: 'Disattiva app inutili, installa Projectivy Launcher (interfaccia stile Google TV senza pubblicità), SmartTube (YouTube senza lag) e Kodi o dreamPlayer.',
    architectures: ['lan-bridge'],
  },
  {
    id: 'step-kodi-pvr',
    phase: 'TV Box R1',
    title: 'Configura l’add-on PVR VU+ / Enigma2 Client',
    detail: 'Installa l’add-on dal repository ufficiale Kodi, importa il file settings.xml generato nel configuratore e attiva il deinterlacing hardware.',
    architectures: ['lan-bridge', 'libreelec-sd'],
  },
  {
    id: 'step-sd-flash',
    phase: 'MicroSD',
    title: 'Identifica il SoC dell’R1 e scrivi LibreELEC su microSD',
    detail: 'Controlla il chip (RK3229, RK3328 o S905W) con AIDA64 su Android, scrivi l’immagine dedicata con BalenaEtcher e seleziona il file .dtb corrispondente.',
    architectures: ['libreelec-sd'],
  },
  {
    id: 'step-sd-boot',
    phase: 'MicroSD',
    title: 'Avvia da microSD con il tasto Reset (stuzzicadenti)',
    detail: 'Inserisci la microSD, premi il micro-tasto nascosto nel foro AV mentre colleghi la corrente finché compare il logo LibreELEC (poi si avvierà sempre da solo).',
    architectures: ['libreelec-sd'],
  },
  {
    id: 'step-disassemble',
    phase: 'Hardware Mod',
    title: 'Svuota lo chassis DM800 ed estrai la scheda R1',
    detail: 'Rimuovi la scheda madre guasta del DM800 conservando i distanziali in ottone, il supporto disco 2.5" e il connettore DC 12V posteriore.',
    architectures: ['sleeper-mod'],
  },
  {
    id: 'step-buck-calibrate',
    phase: 'Alimentazione',
    title: 'Tara il modulo DC-DC Buck a esattamente 5.05 V a vuoto',
    detail: 'Prima di collegare la scheda R1, misura l’uscita con un multimetro girando il trimmer finché leggi 5.05 V (evita di bruciare il SoC a 12V!).',
    architectures: ['sleeper-mod'],
  },
  {
    id: 'step-thermal-sata',
    phase: 'Assemblaggio',
    title: 'Monta ventola 5V, SSD USB-SATA e finestra IR',
    detail: 'Allinea il ricevitore infrarossi dell’R1 dietro il frontale fumé del Dreambox, fissa il disco 2.5" nel bay originale e porta fuori la porta HDMI sul retro.',
    architectures: ['sleeper-mod'],
  },
  {
    id: 'step-cec-test',
    phase: 'Collaudo',
    title: 'Attiva HDMI-CEC e testa lo zapping da un solo telecomando',
    detail: 'Abilita CEC sulla TV e sull’R1: freccia su/giù per i canali satellitari, OK per l’EPG e tasto Home per passare subito a YouTube o Jellyfin.',
    architectures: ['lan-bridge', 'libreelec-sd', 'sleeper-mod'],
  },
];

export const TROUBLESHOOTING_ITEMS: TroubleshootingItem[] = [
  {
    id: 'ts-tuner-busy',
    symptom: 'Su Kodi appare "Tuner occupato" o schermo nero quando cambio canale sat',
    cause: 'Il Dreambox DM800 HD ha un solo tuner DVB-S2 e resta sintonizzato su un altro transponder mentre è acceso.',
    solution:
      'Metti il DM800 in Standby (Idle) e imposta <setting id="zap">true</setting> nel client PVR Enigma2 così il cambio canale libera automaticamente il tuner.',
    affectedModels: 'DM800 HD PVR / SE',
  },
  {
    id: 'ts-1080i-stutter',
    symptom: 'I canali satellitari HD 1080i vanno a scatti o mostrano righe orizzontali',
    cause: 'Wi-Fi 2.4 GHz saturo sul TV Box R1 oppure deinterlacing software sulla CPU.',
    solution:
      'Collega entrambi i box via cavo Ethernet e attiva l’accelerazione hardware (MediaCodec Surface su Android o V4L2/DRM Prime su LibreELEC).',
    affectedModels: 'Tutti i TV Box R1',
  },
  {
    id: 'ts-kodi-crash',
    symptom: 'Kodi si chiude da solo o il TV Box R1 si blocca dopo 10 minuti',
    cause: 'Solo 1 GB di RAM con Google Play Services attivi + surriscaldamento del SoC Rockchip senza ventola.',
    solution:
      'Passa a LibreELEC su microSD (o usa dreamPlayer invece di Kodi) e aggiungi un piccolo dissipatore/pad termico sulla CPU dell’R1.',
    affectedModels: 'R1 RK3229 1GB RAM',
  },
  {
    id: 'ts-smb-slow',
    symptom: 'I film salvati sul disco SATA del Dreambox si bloccano in buffering',
    cause: 'Il processore MIPS 300 MHz del DM800 PVR satura al 100% gestendo il protocollo Samba SMB.',
    solution:
      'Usa NFS (generato automaticamente nel configuratore quando selezioni DM800 PVR): consuma un terzo della CPU e sostiene facilmente 40+ Mbps.',
    affectedModels: 'DM800 HD PVR (300 MHz)',
  },
];
