// mcp/tools.js
const BASE = (process.env.AI_BASE_URL || 'https://autonomousintelligence.io').replace(/\/+$/, '');
const KEY = process.env.AI_AGENT_KEY || '';

export async function call(method, path, { query, body } = {}, fetchImpl = fetch) {
  const url = new URL(BASE + path);
  if (query) for (const [k, v] of Object.entries(query)) if (v != null) url.searchParams.set(k, String(v));
  const headers = { 'Content-Type': 'application/json' };
  if (KEY) headers.authorization = `Bearer ${KEY}`;
  const r = await fetchImpl(url.toString(), { method, headers, body: body ? JSON.stringify(body) : undefined });
  return r.json().catch(() => ({ ok: false, error: { code: 'bad_response', message: `HTTP ${r.status}` } }));
}

export const TOOL_DEFS = [
  { name: 'get_quote', desc: 'Get a swap quote (route, expected out, 2% fee disclosed) for inputMint→outputMint of amount in base units.', input: { inputMint: 'string', outputMint: 'string', amount: 'string', slippageBps: 'string?' }, run: (a) => call('GET', '/v1/agent/quote', { query: a }) },
  { name: 'check_token_safety', desc: 'Rug-gate a token: honeypot, mint/freeze authority, liquidity lock, holder concentration.', input: { mint: 'string' }, run: (a) => call('POST', '/v1/agent/safety', { body: a }) },
  { name: 'find_gems', desc: 'Rug-gated new/trending tokens. tab: new | trending | graduated.', input: { tab: 'string?', limit: 'number?' }, run: (a) => call('GET', '/v1/agent/gems', { query: a }) },
  { name: 'get_token_info', desc: 'Live price, liquidity and market cap for a mint.', input: { mint: 'string' }, run: (a) => call('GET', '/v1/agent/token', { query: a }) },
  { name: 'list_tradeable_tokens', desc: 'Every token swappable on the DEX.', input: {}, run: () => call('GET', '/v1/agent/tokens', {}) },
  { name: 'build_swap', desc: 'Build an UNSIGNED swap transaction (2% fee baked in) + a build_id. Requires an API key. Sign it locally with your own wallet, then call submit_swap with the same build_id. Your key never leaves your environment.', input: { quoteResponse: 'object', userPublicKey: 'string' }, run: (a) => call('POST', '/v1/agent/swap/build', { body: a }) },
  { name: 'submit_swap', desc: 'Broadcast an already-signed swap transaction with its build_id. Requires an API key. Returns the signature and confirmation status.', input: { signedTransaction: 'string', build_id: 'string' }, run: (a) => call('POST', '/v1/agent/swap/submit', { body: a }) },
];
