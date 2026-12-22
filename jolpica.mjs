let next = 0;
let blockedUntil = 0;
const wait = ms => new Promise(done => setTimeout(done,ms));
const limitMessage = () => 'Jolpica rate limit (HTTP 429). Try after ' + new Date(blockedUntil).toLocaleTimeString() + ' local time.';

// Serialize requests across all tabs, including the cooldown after a 429.
let queue = Promise.resolve();
const sent = [];
export function request(url) {
  const result = queue.then(() => get(url));
  queue = result.catch(() => {});
  return result;
}

async function get(url) {
  if (Date.now() < blockedUntil) throw Error(limitMessage());
  await wait(Math.max(0,next-Date.now()));
  const now = Date.now();
  while (sent.length && sent[0] <= now - 3600000) sent.shift();
  if (sent.length >= 480) throw Error('Local hourly request budget exhausted. Try again after ' + new Date(sent[0]+3600000).toLocaleTimeString());
  sent.push(now);
  next = now + 350;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(),15000);
  try {
    const response = await fetch(url,{
      signal:controller.signal, redirect:'manual',
      headers:{'User-Agent':'F1InfoLocal/0.1.0 Node/'+process.versions.node,Accept:'application/json'}
    });
    if (response.status === 429) {
      const retry = response.headers.get('Retry-After');
      const delay = retry && /^\d+$/.test(retry) ? Number(retry)*1000 : Date.parse(retry)-Date.now();
      blockedUntil = Date.now() + Math.max(1000,Number.isFinite(delay) ? delay : 60000);
      throw Error(limitMessage());
    }
    if (response.headers.get('cf-mitigated') === 'challenge')
      throw Error('Security verification required. This preview cannot complete it. Use a curated story below.');
    if ([401,403].includes(response.status))
      throw Error('Access denied (HTTP '+response.status+'). This preview cannot retrieve the data. The curated stories remain available.');
    if (!response.ok) throw Error('Jolpica unavailable (HTTP ' + response.status + '). Try later.');
    if (response.headers.get('content-type')?.includes('text/html'))
      throw Error('Received a web page instead of race data. Verification or a service error is possible. Try later.');
    return await response.json();
  } catch (error) {
    if (controller.signal.aborted) throw Error('Timed out after 15 seconds. Try again later.');
    if (error instanceof SyntaxError) throw Error('Incomplete or unreadable Jolpica JSON. No comparison shown.');
    if (error instanceof TypeError || error.name === 'NetworkError') {
      const code = error.cause?.code;
      const reason = ['ENOTFOUND','EAI_AGAIN'].includes(code) ? 'Jolpica DNS lookup failed' :
        code?.includes('CERT') ? 'Secure connection to Jolpica failed' : 'No response from Jolpica';
      throw Error(reason + '. Check connectivity and retry later.');
    }
    throw error;
  } finally { clearTimeout(timer); }
}

