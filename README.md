# Mesina Farms CRM v2.08.30

Complete Ubuntu Server deployment using Docker Compose and PostgreSQL 16.

See [FRESH-INSTALL.md](FRESH-INSTALL.md) for clean installation instructions. The sole database initialization script is `scripts/postgresql_crm.sql`.

## Requirements

- Ubuntu Server 22.04 or 24.04 LTS
- Docker Engine and Docker Compose plugin
- PostgreSQL 16 (provided by Docker Compose)

## Cash management

The Expenses workspace includes Deposit Transactions and Payment Method List. The Dashboard includes a Petty Cash calculation that subtracts non-credit-card disbursements, purchases and extra expenses from recorded deposits. See the fresh-install guide for the calculation's status-handling limitation.

## Security

Keep `.env` private and never commit it. Use unique secrets and expose the CRM only through a trusted HTTPS reverse proxy or tunnel. Keep the PostgreSQL port bound to localhost unless you have a specific secured remote-access requirement.


## Attachment storage and backups

Uploaded files for Deliveries, Disbursements, Purchases, Extra Expenses, and Deposit Transactions are stored as binary data (`BYTEA`) in the PostgreSQL `uploads` table—not in an application uploads folder. A PostgreSQL database backup (`pg_dump`) includes these file bytes. Use `./scripts/backup.sh` (or your normal full PostgreSQL backup) and retain the resulting SQL dump alongside your deployment configuration. The in-app CRM data export is not a substitute for a full PostgreSQL backup and does not include attachment bytes.

## Existing attachment permissions

Admin can always remove existing attachments. Other roles are denied by default and can be granted **Allow edit/delete** under Settings → Manage Restrictions. This permission applies to existing files; uploading a new file is still governed by access to the associated record/table.
