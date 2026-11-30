# Mesina Farms CRM v2.08.24 — Fresh Install

This is a complete fresh-install package for a **new, empty PostgreSQL 16 database**. It contains one canonical schema file: `scripts/postgresql_crm.sql`. It is not an upgrade script and must not be run against an existing database.

## Install on Ubuntu Server

1. Copy this folder to the server.
2. Create and secure the environment file:

   ```bash
   cp .env.example .env
   nano .env
   chmod 600 .env
   ```

3. Set unique values for `POSTGRES_PASSWORD`, `JWT_SECRET`, and `ADMIN_INITIAL_PASSWORD`. Use a strong administrator password of at least 12 characters. Configure ZITADEL credentials if using OIDC.
4. Start the stack:

   ```bash
   docker compose up -d --build
   ```

5. Verify:

   ```bash
   docker compose ps
   docker compose logs -f crm_app
   curl http://127.0.0.1:3000/api/health
   ```

Docker initializes the empty database from `scripts/postgresql_crm.sql` on first startup. The initial administrator username is `admin`; its password is `ADMIN_INITIAL_PASSWORD`.

## New cash-management features

- `deposit_transactions`: date, payment method, transaction ID, amount and status.
- `payment_method_list`: editable lookup values used by the deposit payment-method dropdown.
- `is_credit_card` (`yes` / `no`) on `disbursements`, `purchases` and `extra_expenses`.
- Dashboard Petty Cash = completed deposits − paid disbursements − paid purchases − paid extra expenses. Expenses marked `is_credit_card = yes` are excluded from the deduction.
- Existing `disbursements_list` and `purchases_list` remain the category/item dropdown tables.

## Important

- This bundle contains one fresh-install SQL schema, not historical upgrade scripts.
- Do not execute the schema against an existing CRM database. Back up any existing data before replacing a database.
- Petty Cash counts only `completed` deposits and `paid` expenses. Pending, cancelled and refunded deposits are not counted; pending expenses are not deducted. Credit-card expenses are excluded. Reconcile bank and physical cash balances regularly.


## Version 2.08.24 updates

- Added a PETTY CASH permission entry under role restrictions; the dashboard petty-cash balance is shown only to Admins or roles granted PETTY CASH access.
- Moved Disbursement List, Purchase List, and Payment Method List out of the Expenses sidebar and into the Status & Lookups section selector. Their existing management screens and data remain unchanged.


## Version 2.08.24 updates

- Fixed company logo containers to preserve transparent backgrounds.
- Added centralized `uploads` storage in PostgreSQL with attachment metadata and file bytes. Attachments are linked by record type and record ID for Deliveries, Disbursements, Purchases, Extra Expenses, and Deposit Transactions.
- Added upload and view/download controls to the supported record views. Maximum individual file size is 15 MB.
- The SQL file in `scripts/postgresql_crm.sql` is the complete fresh-install schema, including the uploads table. It is not an add-on or migration script.


### Attachment backups and permissions

Files are stored in PostgreSQL `uploads.file_data` (`BYTEA`), not in a filesystem folder. Back up the PostgreSQL database using `./scripts/backup.sh` or `pg_dump`; the dump contains the uploaded files. The in-app data export does not include attachment bytes. Admin may delete existing attachments by default; other roles require the **Allow edit/delete** permission in Settings → Manage Restrictions.
