interface BrowserProfile {
  userAgent: string;
  secChUa?: string;
  secChUaPlatform?: string;
  acceptLanguage: string;
}

const BROWSER_PROFILES: BrowserProfile[] = [
  {
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36',
    secChUa: '"Chromium";v="134", "Not:A-Brand";v="24", "Google Chrome";v="134"',
    secChUaPlatform: '"Windows"',
    acceptLanguage: 'en-US,en;q=0.9,es;q=0.8',
  },
  {
    userAgent:
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/133.0.0.0 Safari/537.36',
    secChUa: '"Not(A:Brand";v="99", "Google Chrome";v="133", "Chromium";v="133"',
    secChUaPlatform: '"macOS"',
    acceptLanguage: 'en-US,en;q=0.9',
  },
  {
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36 Edg/134.0.0.0',
    secChUa: '"Chromium";v="134", "Not:A-Brand";v="24", "Microsoft Edge";v="134"',
    secChUaPlatform: '"Windows"',
    acceptLanguage: 'en-US,en;q=0.9,es-ES;q=0.8',
  },
  {
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:136.0) Gecko/20100101 Firefox/136.0',
    acceptLanguage: 'en-US,en;q=0.8,es;q=0.5',
  },
  {
    userAgent:
      'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/133.0.0.0 Safari/537.36',
    secChUa: '"Not(A:Brand";v="99", "Google Chrome";v="133", "Chromium";v="133"',
    secChUaPlatform: '"Linux"',
    acceptLanguage: 'en-US,en;q=0.9',
  },
  {
    userAgent:
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_7_2) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Safari/605.1.15',
    acceptLanguage: 'en-US,en;q=0.9',
  },
];

let profileCursor = Math.floor(Math.random() * BROWSER_PROFILES.length);

export function buildBrowserHeaders(referer = 'https://www.gsmarena.com/'): Record<string, string> {
  const profile = BROWSER_PROFILES[profileCursor % BROWSER_PROFILES.length];
  profileCursor = (profileCursor + 1) % BROWSER_PROFILES.length;

  const headers: Record<string, string> = {
    'User-Agent': profile.userAgent,
    Accept:
      'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
    'Accept-Language': profile.acceptLanguage,
    'Accept-Encoding': 'gzip, deflate, br',
    'Cache-Control': 'no-cache',
    Pragma: 'no-cache',
    Referer: referer,
    'Upgrade-Insecure-Requests': '1',
    'Sec-Fetch-Dest': 'document',
    'Sec-Fetch-Mode': 'navigate',
    'Sec-Fetch-Site': 'same-origin',
    'Sec-Fetch-User': '?1',
    DNT: '1',
  };

  if (profile.secChUa) {
    headers['Sec-CH-UA'] = profile.secChUa;
    headers['Sec-CH-UA-Mobile'] = '?0';
  }
  if (profile.secChUaPlatform) {
    headers['Sec-CH-UA-Platform'] = profile.secChUaPlatform;
  }

  return headers;
}
