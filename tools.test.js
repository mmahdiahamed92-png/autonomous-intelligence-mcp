// mcp/tools.test.js
import { test } from 'node:test'; import assert from 'node:assert/strict';
import { call, TOOL_DEFS } from './tools.js';
test('TOOL_DEFS exposes the 7 tools', () => {
  const names = TOOL_DEFS.map(t => t.name).sort();
  assert.deepEqual(names, ['build_swap','check_token_safety','find_gems','get_quote','get_token_info','list_tradeable_tokens','submit_swap'].sort());
});
test('call builds a GET with query, no body', async () => {
  let seen = null; const fake = async (u, o) => { seen = { u, o }; return { json: async () => ({ ok: true }) }; };
  await call('GET', '/v1/agent/quote', { query: { inputMint: 'A', outputMint: 'B', amount: '1' } }, fake);
  assert.match(seen.u, /\/v1\/agent\/quote\?/); assert.match(seen.u, /inputMint=A/); assert.equal(seen.o.method, 'GET'); assert.equal(seen.o.body, undefined);
});
test('call builds a POST with JSON body', async () => {
  let seen = null; const fake = async (u, o) => { seen = { u, o }; return { json: async () => ({ ok: true }) }; };
  await call('POST', '/v1/agent/safety', { body: { mint: 'M' } }, fake);
  assert.equal(seen.o.method, 'POST'); assert.equal(seen.o.body, JSON.stringify({ mint: 'M' }));
});
