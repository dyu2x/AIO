import test from 'node:test';
import assert from 'node:assert/strict';
import { diffRecords } from '../src/utils/auditDiff.mjs';

test('audit diff captures farm creation with record and field values', () => {
  assert.deepEqual(diffRecords([], [{ farm_id: 7, farm_name: 'North Farm', farm_phone: '123' }], 'farm_id'), [
    { action: 'INSERT', recordId: '7', field: 'record_id', oldValue: null, newValue: '7' },
    { action: 'INSERT', recordId: '7', field: 'farm_name', oldValue: null, newValue: 'North Farm' },
    { action: 'INSERT', recordId: '7', field: 'farm_phone', oldValue: null, newValue: '123' },
  ]);
});
test('audit diff captures changed fields only', () => {
  assert.deepEqual(diffRecords([{ id: 1, status: 'Pending', quantity: 2 }], [{ id: 1, status: 'Accepted', quantity: 2 }], 'id'), [
    { action: 'UPDATE', recordId: '1', field: 'status', oldValue: 'Pending', newValue: 'Accepted' },
  ]);
});
test('audit diff captures deletion and JSON values deterministically', () => {
  const changes = diffRecords([{ id: 4, meta: { a: 1 } }], [], 'id');
  assert.equal(changes[0].action, 'DELETE');
  assert.equal(changes[0].recordId, '4');
  assert.equal(changes[1].oldValue, '{"a":1}');
  assert.equal(changes[1].newValue, null);
});
test('audit diff rejects invalid arguments', () => {
  assert.throws(() => diffRecords({}, [], 'id'), /arrays/);
  assert.throws(() => diffRecords([], [], ''), /idField/);
});
