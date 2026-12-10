export type ArchitectureId = 'lan-bridge' | 'libreelec-sd' | 'sleeper-mod';

export type Dm800ModelId = 'dm800-pvr' | 'dm800-se';

export type R1ModelId = 'r1-rk3229-1g' | 'r1-rk3328-2g' | 'r1-s905w-2g';

export type NetworkLinkType = 'ethernet-100' | 'wifi-24' | 'wifi-5';

export type WorkloadId = 'sat-hd' | 'pvr-mkv' | 'streaming-4k' | 'oled-sync';

export interface NetworkConfig {
  dm800Ip: string;
  r1Ip: string;
  webPort: number;
  streamPort: number;
  enigmaUser: string;
  enigmaPassword: string;
  dm800Model: Dm800ModelId;
  r1Model: R1ModelId;
  networkLink: NetworkLinkType;
  architecture: ArchitectureId;
  enableSambaPvr: boolean;
  enableEpgPicons: boolean;
  enableOledBridge: boolean;
  enableHdmiCec: boolean;
}

export interface SystemCompatibilityReport {
  status: 'nominal' | 'caution' | 'bottleneck';
  statusLabel: string;
  lanBandwidthMbps: number;
  requiredBitrateMbps: number;
  bandwidthUtilizationPct: number;
  dm800CpuLoadPct: number;
  r1CpuLoadPct: number;
  maxRecommendedVideo: string;
  recommendedPlayer: string;
  warnings: string[];
  tips: string[];
}

export interface BomItem {
  id: string;
  name: string;
  purpose: string;
  estimatedEuro: number;
  requiredFor: ArchitectureId[];
  oftenAlreadyOwned: boolean;
}

export interface BomSummary {
  totalEuro: number;
  remainingEuro: number;
  ownedCount: number;
  totalCount: number;
}

export function isValidIpv4(ip: string): boolean {
  const trimmed = ip.trim();
  const match = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(trimmed);
  if (!match) return false;
  for (let i = 1; i <= 4; i++) {
    const rawOctet = match[i];
    if (rawOctet.length > 1 && rawOctet.startsWith('0')) return false;
    const value = Number(rawOctet);
    if (Number.isNaN(value) || value < 0 || value > 255) return false;
  }
  return true;
}

export function isValidPort(port: number): boolean {
  return Number.isInteger(port) && port >= 1 && port <= 65535;
}

export function validateNetworkConfig(config: NetworkConfig): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!isValidIpv4(config.dm800Ip)) {
    errors.dm800Ip = 'Inserisci un indirizzo IPv4 valido per il Dreambox (es. 192.168.1.50).';
  }
  if (!isValidIpv4(config.r1Ip)) {
    errors.r1Ip = 'Inserisci un indirizzo IPv4 valido per il TV Box R1 (es. 192.168.1.55).';
  }
  if (
    isValidIpv4(config.dm800Ip) &&
    isValidIpv4(config.r1Ip) &&
    config.dm800Ip.trim() === config.r1Ip.trim()
  ) {
    errors.r1Ip = 'Il TV Box R1 e il Dreambox DM800 HD non possono avere lo stesso IP.';
  }
  if (!isValidPort(config.webPort)) {
    errors.webPort = 'Porta OpenWebif non valida (1–65535).';
  }
  if (!isValidPort(config.streamPort)) {
    errors.streamPort = 'Porta stream MPEG-TS non valida (1–65535).';
  }
  if (!config.enigmaUser.trim()) {
    errors.enigmaUser = 'Specifica un utente SSH/Enigma2 (di solito root).';
  }
  return errors;
}

export function analyzeSystemCompatibility(
  dm800Model: Dm800ModelId,
  r1Model: R1ModelId,
  networkLink: NetworkLinkType,
  architecture: ArchitectureId,
  workload: WorkloadId
): SystemCompatibilityReport {
  const warnings: string[] = [];
  const tips: string[] = [];

  // Realistic throughput caps (DM800 NIC is 100Mbps Fast Ethernet => ~85 Mbps effective TCP)
  const effectiveLinkMbps =
    architecture === 'sleeper-mod'
      ? 280 // USB 2.0 to SATA internal link
      : networkLink === 'ethernet-100'
        ? 85
        : networkLink === 'wifi-5'
          ? 75
          : 24; // Old R1 2.4GHz single-band Wi-Fi real-world throughput

  const workloadBitrates: Record<WorkloadId, number> = {
    'sat-hd': 14.5, // 1080i H.264/MPEG-4 DVB-S2 high-bitrate satellite channel
    'pvr-mkv': 26.0, // Local Blu-ray rip / recorded TS over Samba/NFS
    'streaming-4k': 22.0, // SmartTube / Jellyfin HEVC/VP9 stream
    'oled-sync': 0.8, // Lightweight WebIf JSON/HTTP telemetry
  };

  const requiredBitrateMbps = workloadBitrates[workload];
  const bandwidthUtilizationPct = Math.min(
    100,
    Math.round((requiredBitrateMbps / effectiveLinkMbps) * 100)
  );

  // DM800 CPU load: BCM7401 (300MHz single-core) vs BCM7405 (400MHz dual-thread)
  let dm800CpuLoadPct = 12;
  if (architecture === 'sleeper-mod') {
    dm800CpuLoadPct = 0; // DM800 board replaced or bypassed; only chassis/SATA/PSU reused
  } else if (workload === 'sat-hd') {
    dm800CpuLoadPct = dm800Model === 'dm800-pvr' ? 42 : 24;
  } else if (workload === 'pvr-mkv') {
    dm800CpuLoadPct = dm800Model === 'dm800-pvr' ? 68 : 44;
  } else if (workload === 'streaming-4k') {
    dm800CpuLoadPct = 8; // DM800 is idle in standby while R1 streams from internet
  } else {
    dm800CpuLoadPct = dm800Model === 'dm800-pvr' ? 18 : 11;
  }

  // R1 CPU load based on SoC & OS overhead
  const osOverhead = architecture === 'libreelec-sd' ? -14 : 0;
  let baseR1Load = 28;
  if (workload === 'sat-hd') {
    baseR1Load = r1Model === 'r1-rk3229-1g' ? 58 : 34;
  } else if (workload === 'pvr-mkv') {
    baseR1Load = r1Model === 'r1-rk3229-1g' ? 52 : 30;
  } else if (workload === 'streaming-4k') {
    baseR1Load = r1Model === 'r1-rk3229-1g' ? 78 : r1Model === 'r1-s905w-2g' ? 48 : 42;
  } else {
    baseR1Load = 15;
  }
  const r1CpuLoadPct = Math.max(8, Math.min(98, baseR1Load + osOverhead));

  if (networkLink === 'wifi-24' && architecture !== 'sleeper-mod' && requiredBitrateMbps >= 14) {
    warnings.push(
      'Il Wi-Fi 2.4 GHz del TV Box R1 satura facilmente sui flussi MPEG-TS satellitari HD (14+ Mbps) causando squadrettamenti. Usa cavo Ethernet.'
    );
  }

  if (dm800Model === 'dm800-pvr' && workload === 'pvr-mkv' && architecture !== 'sleeper-mod') {
    warnings.push(
      'Sul DM800 HD PVR (300 MHz) Samba consuma molta CPU: preferisci NFS invece di SMB per leggere film ad alto bitrate dal disco SATA.'
    );
  }

  if (r1Model === 'r1-rk3229-1g' && architecture === 'lan-bridge') {
    warnings.push(
      'Con 1 GB di RAM su Android, Kodi + servizi Google in background possono chiudersi. Valuta l’architettura LibreELEC su microSD o DreamPlayer + launcher leggero.'
    );
  }

  if (architecture === 'sleeper-mod') {
    tips.push(
      'Usa un convertitore DC-DC Buck da 12V a 5V (3A) collegato all’alimentatore originale del DM800 per alimentare R1, ventola 5V e SSD SATA con un solo cavo.'
    );
  } else {
    tips.push(
      'Lascia il DM800 HD in modalità Standby (Idle): il tuner DVB-S2 rimane libero per lo streaming verso l’R1 senza conflitti di transponder.'
    );
  }

  if (workload === 'sat-hd') {
    tips.push(
      'Abilita il deinterlacing hardware in Kodi/TiviMate: i canali satellitari 1080i risultano fluidi solo con accelerazione MediaCodec o V4L2 attiva.'
    );
  }

  const maxRecommendedVideo =
    r1Model === 'r1-rk3229-1g'
      ? '1080p60 H.264 / HEVC 8-bit'
      : r1Model === 'r1-s905w-2g'
        ? '4K30 HEVC 10-bit / 1080p60'
        : '4K60 HEVC 10-bit / VP9';

  const recommendedPlayer =
    architecture === 'libreelec-sd'
      ? 'Kodi (LibreELEC) + PVR VU+/Enigma2'
      : r1Model === 'r1-rk3229-1g'
        ? 'dreamPlayer TV / TiviMate (leggero su 1GB RAM)'
        : 'Kodi 21 + PVR Enigma2 + SmartTube';

  let status: 'nominal' | 'caution' | 'bottleneck' = 'nominal';
  let statusLabel = 'Ottimale';

  if (bandwidthUtilizationPct >= 85 || r1CpuLoadPct >= 82) {
    status = 'bottleneck';
    statusLabel = 'Collo di bottiglia';
  } else if (warnings.length > 0 || bandwidthUtilizationPct >= 55 || dm800CpuLoadPct >= 65) {
    status = 'caution';
    statusLabel = 'Richiede ottimizzazione';
  }

  return {
    status,
    statusLabel,
    lanBandwidthMbps: effectiveLinkMbps,
    requiredBitrateMbps,
    bandwidthUtilizationPct,
    dm800CpuLoadPct,
    r1CpuLoadPct,
    maxRecommendedVideo,
    recommendedPlayer,
    warnings,
    tips,
  };
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function generateKodiPvrXml(config: NetworkConfig): string {
  const host = escapeXml(config.dm800Ip.trim());
  const user = escapeXml(config.enigmaUser.trim());
  const pass = escapeXml(config.enigmaPassword);
  const fetchPicons = config.enableEpgPicons ? 'true' : 'false';
  const readTimeout = config.dm800Model === 'dm800-pvr' ? 15 : 10;

  return `<!-- Percorso su Android R1: /Android/data/org.xbmc.kodi/files/.kodi/userdata/addon_data/pvr.vuplus/settings.xml -->
<!-- Percorso su LibreELEC:  /storage/.kodi/userdata/addon_data/pvr.vuplus/settings.xml -->
<settings version="2">
  <setting id="host">${host}</setting>
  <setting id="webport">${config.webPort}</setting>
  <setting id="streamport">${config.streamPort}</setting>
  <setting id="use_secure">false</setting>
  <setting id="user">${user}</setting>
  <setting id="pass">${pass}</setting>
  <setting id="zap">true</setting>
  <setting id="onlinepicons">${fetchPicons}</setting>
  <setting id="onlycurrent">false</setting>
  <setting id="readtimeout">${readTimeout}</setting>
  <setting id="keepfolders">true</setting>
  <setting id="enabletimeshift">true</setting>
  <setting id="streamreadchunksize">64</setting>
</settings>`;
}

export function generateDm800SetupScript(config: NetworkConfig): string {
  const dmIp = config.dm800Ip.trim();
  const r1Ip = config.r1Ip.trim();
  const user = config.enigmaUser.trim();
  const isPvr = config.dm800Model === 'dm800-pvr';
  const shareBlock = config.enableSambaPvr
    ? isPvr
      ? `# 2. Consigliato per DM800 PVR (300MHz): NFS leggero al posto di Samba
opkg update && opkg install nfs-utils
grep -q "/media/hdd/movie" /etc/exports || echo "/media/hdd/movie ${r1Ip}(rw,async,no_subtree_check,no_root_squash)" >> /etc/exports
/etc/init.d/nfsserver restart`
      : `# 2. Condivisione registrazioni SATA via Samba su DM800 SE
cat << 'EOF' >> /etc/samba/smb.conf

[DM800_PVR]
  comment = Registrazioni Dreambox DM800
  path = /media/hdd/movie
  read only = no
  guest ok = yes
EOF
/etc/init.d/samba restart`
    : `# 2. Condivisione disco SATA disattivata (solo streaming tuner Live TV)`;

  return `#!/bin/sh
# Script di preparazione Dreambox DM800 HD come Headend Satellitare
# Eseguire via SSH: ssh ${user}@${dmIp}

# 1. Verifica servizio OpenWebif e porta stream ${config.streamPort}
opkg list-installed | grep -i openwebif || opkg install enigma2-plugin-extensions-openwebif
netstat -tuln | grep -E ':(${config.webPort}|${config.streamPort})'

${shareBlock}

# 3. Metti il Dreambox in Standby (Idle) così il tuner DVB-S2 resta libero per l'R1
wget -qO- "http://127.0.0.1:${config.webPort}/web/powerstate?newstate=5" >/dev/null
echo "DM800 HD (${dmIp}) pronto come tuner server per TV Box R1 (${r1Ip})."`;
}

export function generateM3uCommands(config: NetworkConfig): string {
  const dmIp = config.dm800Ip.trim();
  const authPrefix =
    config.enigmaPassword.trim().length > 0
      ? `${encodeURIComponent(config.enigmaUser.trim())}:${encodeURIComponent(config.enigmaPassword)}@`
      : '';
  const baseUrl = `http://${authPrefix}${dmIp}:${config.webPort}`;

  return `# 1. Scarica l'elenco dei Bouquet (preferiti) dal Dreambox DM800 HD:
curl -s "${baseUrl}/web/getservices"

# 2. URL Playlist M3U8 pronta per TiviMate / VLC / Kodi IPTV Simple sul TV Box R1:
# (Sostituisci il parametro bRef con il riferimento del tuo bouquet preferito)
${baseUrl}/web/services.m3u?bRef=1%3A7%3A1%3A0%3A0%3A0%3A0%3A0%3A0%3A0%3AFROM%20BOUQUET%20%22userbouquet.favourites.tv%22%20ORDER%20BY%20bouquet

# 3. URL EPG XMLTV (se usi plugin EPGExport su Enigma2):
${baseUrl}/epg.xml

# 4. Test rapido streaming diretto di un canale (porta ${config.streamPort}):
# Apri in VLC sull'R1: http://${dmIp}:${config.streamPort}/<SERVICE_REFERENCE>`;
}

export function generateOledBridgeScript(config: NetworkConfig): string {
  const dmIp = config.dm800Ip.trim();
  const baseUrl = `http://${dmIp}:${config.webPort}`;

  if (!config.enableOledBridge) {
    return `# Ponte Display OLED disattivato nelle opzioni.
# Attiva "Invia stato al display OLED del DM800" per generare lo script di notifica.`;
  }

  return `#!/bin/sh
# Trucco "OLED Bridge": mostra sul display frontale del Dreambox DM800
# cosa stai guardando sul TV Box R1 (es. da Kodi, Tasker o Termux)

TITOLO="\${1:-Kodi R1: Riproduzione attiva}"
DURATA="\${2:-6}"

# Invia messaggio temporaneo via OpenWebif API (type=2 = Info)
wget -qO- "${baseUrl}/web/message?text=$(printf '%s' "$TITOLO" | sed 's/ /%20/g')&type=2&timeout=\${DURATA}" >/dev/null

# Suggerimento avanzato: installa il plugin 'enigma2-plugin-extensions-lcd4linux'
# sul DM800 per trasformare l'OLED frontale in orologio + meteo + titolo Kodi fisso!`;
}

export function calculateBomSummary(
  items: BomItem[],
  architecture: ArchitectureId,
  ownedIds: Set<string>
): BomSummary {
  const relevant = items.filter((item) => item.requiredFor.includes(architecture));
  let totalEuro = 0;
  let remainingEuro = 0;
  let ownedCount = 0;

  for (const item of relevant) {
    totalEuro += item.estimatedEuro;
    if (ownedIds.has(item.id)) {
      ownedCount += 1;
    } else {
      remainingEuro += item.estimatedEuro;
    }
  }

  return {
    totalEuro,
    remainingEuro,
    ownedCount,
    totalCount: relevant.length,
  };
}

export function calculateChecklistProgress(totalSteps: number, completedIds: Set<string>, validStepIds: string[]): {
  completed: number;
  total: number;
  percent: number;
} {
  const validSet = new Set(validStepIds);
  let completed = 0;
  for (const id of completedIds) {
    if (validSet.has(id)) completed += 1;
  }
  const total = Math.max(0, totalSteps);
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
  return { completed, total, percent };
}
