# Mesina Farms CRM v2.08.27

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
