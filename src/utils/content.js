export const detectContentType = (content = '') => {
  const trimmed = content.trim();
  if (!trimmed) return 'Unknown';
  if (/^WIFI:/i.test(trimmed)) return 'Wi-Fi credentials';
  if (/^https?:\/\//i.test(trimmed)) return 'URL';
  if (/^mailto:/i.test(trimmed)) return 'Email';
  if (/^tel:/i.test(trimmed)) return 'Phone';
  if (/^SMSTO:/i.test(trimmed)) return 'SMS';
  return 'Text';
};

export const parseWifiPayload = (content = '') => {
  if (!/^WIFI:/i.test(content)) return null;
  const match = /WIFI:T:(?<type>[^;]*);S:(?<ssid>[^;]*);P:(?<pass>[^;]*);/i.exec(content);
  if (!match || !match.groups) return null;
  return {
    type: match.groups.type || 'WPA',
    ssid: match.groups.ssid || '',
    password: match.groups.pass || '',
  };
};

export const buildWifiString = ({ ssid = '', password = '', security = 'WPA' }) => `WIFI:T:${security};S:${ssid};P:${password};;`;
