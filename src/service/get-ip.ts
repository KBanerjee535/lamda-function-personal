export interface IpInfo {
  ip: string;
  hostname: string;
  city: string;
  region: string;
  country: string;
  loc: string;
  org: string;
  postal: string;
  timezone: string;
}

export async function getIp(ip?: string): Promise<IpInfo | null> {
  console.log('ip', ip);
  if (ip) {
    try {
      const data = await fetch(`https://ipinfo.io/${ip}/json?token=5b4319c7c715e0`);
      console.log('ipinfo data', data);
      return data.json();
    } catch (error) {
      console.error('Error getting IP info', error);
      return null;
    }
  }
  return null;
}
