// Live links are either a real website or a demo that visitors can try.
// Demos are recognized by "demo" in the host name, such as pos-demo.example.com.
export function liveLink(url) {
  if (!url) return null;
  let isDemo = false;
  try {
    isDemo = new URL(url).hostname.includes('demo');
  } catch {
    // Not a full URL: treat it as a normal website link.
  }
  return isDemo
    ? { url, badge: 'Live demo', action: 'Try the demo ↗' }
    : { url, badge: 'Live website', action: 'Visit Website ↗' };
}
