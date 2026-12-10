import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isValidIpv4,
  validateNetworkConfig,
  analyzeSystemCompatibility,
  generateKodiPvrXml,
  generateDm800SetupScript,
  generateM3uCommands,
  generateOledBridgeScript,
  calculateBomSummary,
  calculateChecklistProgress,
  type NetworkConfig,
  type BomItem,
} from './dreambridgeLogic';

const baseConfig: NetworkConfig = {
  dm800Ip: '192.168.1.50',
  r1Ip: '192.168.1.55',
  webPort: 80,
  streamPort: 8001,
  enigmaUser: 'root',
  enigmaPassword: '',
  dm800Model: 'dm800-pvr',
  r1Model: 'r1-rk3328-2g',
  networkLink: 'ethernet-100',
  architecture: 'lan-bridge',
  enableSambaPvr: true,
  enableEpgPicons: true,
  enableOledBridge: true,
  enableHdmiCec: true,
};

test('isValidIpv4 validates standard IPv4 addresses and rejects invalid octets', () => {
  assert.equal(isValidIpv4('192.168.1.50'), true);
  assert.equal(isValidIpv4('10.0.0.1'), true);
  assert.equal(isValidIpv4('999.168.1.1'), false);
  assert.equal(isValidIpv4('192.168.01.5'), false);
  assert.equal(isValidIpv4('192.168.1'), false);
  assert.equal(isValidIpv4('not-an-ip'), false);
});

test('validateNetworkConfig flags invalid IP, duplicate IP, and invalid port', () => {
  const ok = validateNetworkConfig(baseConfig);
  assert.equal(Object.keys(ok).length, 0);

  const duplicate = validateNetworkConfig({ ...baseConfig, r1Ip: '192.168.1.50' });
  assert.ok(duplicate.r1Ip);

  const badIp = validateNetworkConfig({ ...baseConfig, dm800Ip: '300.1.1.1', webPort: 70000 });
  assert.ok(badIp.dm800Ip);
  assert.ok(badIp.webPort);
});

test('analyzeSystemCompatibility flags Wi-Fi 2.4GHz bottleneck on HD satellite stream', () => {
  const ethReport = analyzeSystemCompatibility('dm800-se', 'r1-rk3328-2g', 'ethernet-100', 'lan-bridge', 'sat-hd');
  assert.equal(ethReport.status, 'nominal');
  assert.equal(ethReport.warnings.length, 0);

  const wifiReport = analyzeSystemCompatibility('dm800-pvr', 'r1-rk3229-1g', 'wifi-24', 'lan-bridge', 'pvr-mkv');
  assert.equal(wifiReport.status, 'bottleneck');
  assert.ok(wifiReport.warnings.length >= 2);
});

test('LibreELEC on SD reduces R1 CPU overhead compared to Android LAN Bridge', () => {
  const android = analyzeSystemCompatibility('dm800-se', 'r1-rk3229-1g', 'ethernet-100', 'lan-bridge', 'streaming-4k');
  const libreelec = analyzeSystemCompatibility('dm800-se', 'r1-rk3229-1g', 'ethernet-100', 'libreelec-sd', 'streaming-4k');
  assert.ok(libreelec.r1CpuLoadPct < android.r1CpuLoadPct);
});

test('config generators embed user IP, ports, and model-specific sharing', () => {
  const custom: NetworkConfig = {
    ...baseConfig,
    dm800Ip: '192.168.1.77',
    streamPort: 8002,
    dm800Model: 'dm800-se',
  };
  const xml = generateKodiPvrXml(custom);
  assert.ok(xml.includes('<setting id="host">192.168.1.77</setting>'));
  assert.ok(xml.includes('<setting id="streamport">8002</setting>'));

  const seScript = generateDm800SetupScript(custom);
  assert.ok(seScript.includes('[DM800_PVR]'));

  const pvrScript = generateDm800SetupScript({ ...custom, dm800Model: 'dm800-pvr' });
  assert.ok(pvrScript.includes('nfs-utils'));

  const m3u = generateM3uCommands(custom);
  assert.ok(m3u.includes('http://192.168.1.77:80/web/services.m3u'));

  const oledDisabled = generateOledBridgeScript({ ...custom, enableOledBridge: false });
  assert.ok(oledDisabled.includes('disattivato'));
});

test('calculateBomSummary and calculateChecklistProgress compute accurate totals', () => {
  const items: BomItem[] = [
    { id: 'a', name: 'Cavo LAN', purpose: 'Rete', estimatedEuro: 5, requiredFor: ['lan-bridge'], oftenAlreadyOwned: true },
    { id: 'b', name: 'MicroSD 32GB', purpose: 'OS', estimatedEuro: 8, requiredFor: ['libreelec-sd'], oftenAlreadyOwned: false },
    { id: 'c', name: 'HDMI', purpose: 'Video', estimatedEuro: 7, requiredFor: ['lan-bridge', 'libreelec-sd'], oftenAlreadyOwned: true },
  ];
  const summary = calculateBomSummary(items, 'lan-bridge', new Set(['a']));
  assert.equal(summary.totalCount, 2);
  assert.equal(summary.ownedCount, 1);
  assert.equal(summary.totalEuro, 12);
  assert.equal(summary.remainingEuro, 7);

  const progress = calculateChecklistProgress(4, new Set(['s1', 's2', 'stale-id']), ['s1', 's2', 's3', 's4']);
  assert.equal(progress.completed, 2);
  assert.equal(progress.percent, 50);
});
