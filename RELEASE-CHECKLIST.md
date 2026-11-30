# Mesina Farms CRM release checklist

Complete and record each item before publishing a release. A skipped or failed item must be documented; do not mark the release verified.

## Automated checks
- [ ] Install dependencies from the committed lockfile in a clean environment.
- [ ] `npm run lint` passes.
- [ ] `npm test` passes, including core farm/order/delivery/expense/attachment workflow tests.
- [ ] `npm run build` passes.
- [ ] SQL fresh-install schema executes against the supported PostgreSQL version.
- [ ] Upgrade/migration checks pass against a copy of the previous release database.

## Data integrity and audit
- [ ] Create, edit, and delete farm/contact, order, delivery, expense, and attachment records.
- [ ] Confirm audit records include record identity, actor, timestamp, action, and changed fields.
- [ ] Confirm required fields, uniqueness rules, and foreign-key relationships reject invalid data.
- [ ] Confirm role restrictions still apply to CRUD, attachment access, and exports.

## Backup and restore
- [ ] Create a full database backup including attachment bytes.
- [ ] Verify the backup checksum and non-empty dump.
- [ ] Restore into a separate disposable database/environment.
- [ ] Verify login, key record counts, sample records, and attachment retrieval.
- [ ] Confirm backup retention removes only backups beyond the configured retention window.

## Manual smoke test and release record
- [ ] Login as Admin and a restricted role.
- [ ] Create/edit a farm, order, delivery, expense, and attachment; verify audit history.
- [ ] Check critical reports and filtered exports.
- [ ] Record version, commit/package hash, test outputs, tester, date, known issues, and rollback plan.
