/** Build field-level audit changes from two state snapshots. Records are keyed by their stable ID. */
export function diffRecords(beforeRows = [], afterRows = [], idField) {
  if (!Array.isArray(beforeRows) || !Array.isArray(afterRows) || !idField) throw new TypeError('Rows must be arrays and idField is required');
  const before = new Map(beforeRows.filter(row => row && row[idField] != null).map(row => [String(row[idField]), row]));
  const after = new Map(afterRows.filter(row => row && row[idField] != null).map(row => [String(row[idField]), row]));
  const changes = [];
  for (const [id, row] of after) {
    const old = before.get(id);
    if (!old) {
      changes.push({ action: 'INSERT', recordId: id, field: 'record_id', oldValue: null, newValue: id });
      for (const [field, value] of Object.entries(row)) {
        if (field === idField) continue;
        changes.push({ action: 'INSERT', recordId: id, field, oldValue: null, newValue: auditValue(value) });
      }
      continue;
    }
    const fields = new Set([...Object.keys(old), ...Object.keys(row)]);
    for (const field of fields) {
      if (field === idField) continue;
      const oldValue = auditValue(old[field]);
      const newValue = auditValue(row[field]);
      if (oldValue !== newValue) changes.push({ action: 'UPDATE', recordId: id, field, oldValue, newValue });
    }
  }
  for (const [id, row] of before) {
    if (after.has(id)) continue;
    changes.push({ action: 'DELETE', recordId: id, field: 'record_id', oldValue: id, newValue: null });
    for (const [field, value] of Object.entries(row)) {
      if (field === idField) continue;
      changes.push({ action: 'DELETE', recordId: id, field, oldValue: auditValue(value), newValue: null });
    }
  }
  return changes;
}
function auditValue(value) {
  if (value == null) return null;
  return typeof value === 'string' ? value : JSON.stringify(value);
}
