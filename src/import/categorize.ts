/** Turning bank narrations into a merchant name and a starter category. Runs on the phone. */

const RULES: Array<[RegExp, string, boolean?]> = [
  // bills (kept aside as fixed costs)
  [/\brent\b|landlord|nobroker/i, 'bills', true],
  [/netflix|spotify|hotstar|disney|prime\s*video|youtube\s*premium|sonyliv|zee5|apple\.com|google\s*play|icloud/i, 'bills', true],
  [/\bjio\b|airtel|\bvi\b|vodafone|\bbsnl\b|act\s*fibernet|hathway|tata\s*play|broadband|recharge/i, 'bills', true],
  [/electricity|bescom|msedcl|tata\s*power|adani\s*electric|\bbill\s*pay|water\s*bill|gas\s*bill|indane|bharat\s*gas|hp\s*gas/i, 'bills', true],
  [/\bemi\b|loan|insurance|\blic\b|policy|premium|sip\b|mutual\s*fund|cult\.?fit|gym/i, 'bills', true],
  // everyday
  [/swiggy(?!\s*instamart)|zomato|domino|pizza|mcdonald|\bkfc\b|burger|subway|biryani|restaurant|cafe(?!\s*coffee)|eatsure|faasos|box8|dhaba|kitchen/i, 'eating'],
  [/instamart|zepto|blinkit|bigbasket|\bbb\s*now|dmart|more\s*retail|reliance\s*fresh|jiomart|grocer|kirana|supermarket|nature'?s\s*basket|milk|dairy/i, 'groceries'],
  [/\buber\b|\bola\b|rapido|metro|irctc|redbus|makemytrip|goibibo|indigo|air\s*india|vistara|akasa|fastag|petrol|\bfuel\b|\bhpcl\b|\bbpcl\b|indian\s*oil|parking|namma\s*yatri|blusmart/i, 'transport'],
  [/amazon|flipkart|myntra|ajio|nykaa|meesho|tata\s*cliq|decathlon|ikea|croma|reliance\s*digital|lifestyle|westside|zara|h\s*&\s*m|uniqlo|shoppers\s*stop/i, 'shopping'],
  [/bookmyshow|pvr|inox|cinepolis|district|steam|playstation|xbox|concert|event/i, 'fun'],
  [/pharm|apollo|medplus|netmeds|1mg|pharmeasy|hospital|clinic|diagnostic|dr\.?\s|doctor|practo|lab/i, 'health'],
  [/starbucks|chai|coffee|third\s*wave|blue\s*tokai|ccd|tea\b|chaayos/i, 'coffee'],
  [/gift|ferns|igp|archies|flower/i, 'gifts'],
  [/urban\s*company|housejoy|pepperfry|furniture|hardware|plumber|electrician|laundry|maid/i, 'home'],
];

const KNOWN = ['Swiggy Instamart', 'Swiggy', 'Zomato', 'Zepto', 'Blinkit', 'BigBasket', 'Amazon', 'Flipkart', 'Myntra', 'Ajio', 'Nykaa', 'Uber', 'Ola', 'IRCTC',
  'Netflix', 'Spotify', 'Hotstar', 'ACT Fibernet', 'Hathway', 'Tata Play', 'Jio', 'Airtel', 'Cult.fit', 'Urban Company', 'Rapido', 'BookMyShow', 'PVR', 'Starbucks', 'Chaayos', 'Apollo', 'MedPlus', 'DMart', 'JioMart', 'Dominos', "McDonald's", 'KFC'];
const title = (s: string) => s.toLowerCase().replace(/\b[a-z]/g, (c) => c.toUpperCase());

/** "UPI-SWIGGY-SWIGGY8@YBL-123" → "Swiggy"; "UPI/DR/4123/RAMESH KUMAR/SBIN/..." → "Ramesh Kumar". Plain text you typed is kept. */
export function merchantOf(desc: string): string {
  const d = desc.trim();
  const low = d.toLowerCase();
  const known = KNOWN.find((k) => low.includes(k.toLowerCase().replace(/[^a-z ]/g, '').trim()));
  if (known) return known;
  if (!/^(upi|pos|imps|neft|rtgs|ach|nach|ecom|atm|bil|mmt|vps|ipay)\b/i.test(d) && !/[@/]/.test(d)) return d;
  const parts = d.split(/[-/|]+/).map((p) => p.trim()).filter(Boolean);
  const name = parts.find((p) =>
    /[a-z]{3,}/i.test(p) && !/@/.test(p) && !/^(upi|dr|cr|pos|imps|neft|rtgs|ach|nach|payment|paytmqr\w*|ybl|okaxis|oksbi|okhdfcbank|okicici|sbin|hdfc|icic|utib|ecom|bil|onl)$/i.test(p) && !/^\d+$/.test(p),
  );
  return name ? title(name.replace(/\b\d{4,}\w*\b/g, '').replace(/\s+/g, ' ').trim()) || d : d;
}

/** Best-guess category for a narration; anything unknown is "other" (you can change it before importing). */
export function categorize(desc: string): { categoryId: string; isBill: boolean } {
  for (const [rx, categoryId, bill] of RULES) if (rx.test(desc)) return { categoryId, isBill: !!bill };
  return { categoryId: 'other', isBill: false };
}
