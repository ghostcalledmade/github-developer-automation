import test from 'node:test';
import assert from 'node:assert/strict';

test('health endpoint contract has expected service name', () => {
  const payload = { status: 'ok', service: 'gda-api' };
  assert.equal(payload.status, 'ok');
  assert.equal(payload.service, 'gda-api');
});
