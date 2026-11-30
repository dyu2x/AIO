# Introducing Mesina Farms CRM

**Package version: 2.08.33**

## 1. Overview

Mesina Farms CRM is a customer and operations management system built to
support the day-to-day activities of Mesina Farms. It brings farm and
contact records, orders, delivery activity, financial records, and
administrative controls into one application.

The system is designed for use by authorized team members, with
role-based access and a central database so records can be managed
consistently.

## 2. What the system supports

### Farm and contact management

-   Maintain farm records and the people associated with each farm.
-   Identify point persons and associate records with the responsible
    agent where applicable.

### Orders and opportunities

-   Record and track customer orders.
-   Support opportunity tracking for orders that have not yet been
    accepted.
-   Use order statuses to follow progress through the workflow.

### Deliveries

-   Track delivery activity and related order information.
-   Associate delivery records with the relevant farm and order.

### Financial and operational records

-   Manage disbursements, purchases, extra expenses, and deposit
    transactions.
-   Keep supporting attachments with applicable records.
-   Track market prices, including per-piece and per-kilo pricing where
    configured.

### History and audit trail

-   Provide a history of recorded changes to support operational review
    and accountability.
-   The audit trail is intended to help administrators and authorized
    users understand activity in the system.

### Administration and access control

-   Provide administrative settings for users, roles, restrictions, and
    company branding.
-   Allow access to features to be controlled by role, with
    administrator privileges.

## 3. Deployment and data

The CRM is a self-hosted application built around Docker and PostgreSQL.
Its deployment can be managed on an Ubuntu/Proxmox environment, with
network access controlled through the farm's chosen private-network or
tunnel setup.

The application's PostgreSQL database stores the system's operational
data. In the documented package, uploaded record attachments are stored
in the database as binary data. A full database backup therefore
includes those attachments; filtered exports from the application should
not be treated as full backups.

Operational deployment details---including hostnames, credentials,
network configuration, and backup locations---should be maintained
separately and shared only with authorized administrators.

## 4. Benefits

-   **Centralized records:** Farm, contact, order, delivery, and
    financial information is maintained in one system.
-   **Workflow visibility:** Teams can follow records through their
    operational stages.
-   **Accountability:** History and audit features provide a record of
    system activity.
-   **Controlled access:** Role-based restrictions help limit sensitive
    actions and data exports.
-   **Self-hosting:** The organization retains control over its
    application environment and database.

## 5. Recommended improvements for the next version

The following items are recommendations for planning. They should not be
interpreted as features already implemented.

### Priority 1 --- Reliability and data integrity

1.  **Automated regression tests:** Add tests for critical workflows,
    including creating and editing farms, orders, deliveries, expenses,
    and attachments.
2.  **Audit coverage review:** Verify that every important create,
    update, and delete action is recorded with the relevant record,
    actor, timestamp, and changed fields.
3.  **Database constraints and validation:** Add appropriate
    required-field checks, uniqueness rules, and relationship validation
    to prevent incomplete or inconsistent records.
4.  **Backup and restore verification:** Automate scheduled backups,
    retention, and integrity checks; regularly test restoring a backup
    to a separate environment.
5.  **Release checklist:** Require a clean build, automated tests,
    migration checks, and a documented manual smoke test before
    publishing each release.

### Priority 2 --- Reporting and everyday usability

1.  **Saved filters and views:** Let users save frequently used searches
    and table configurations.
2.  **Improved dashboards:** Add role-appropriate summaries for orders,
    deliveries, outstanding payments, expenses, and follow-up tasks.
3.  **Consistent exports:** Ensure CSV, PDF, and XLSX exports reflect
    the active filters and permissions, and include clear generation
    timestamps.
4.  **Workflow alerts:** Add configurable reminders for pending
    opportunities, upcoming deliveries, overdue follow-ups, and
    incomplete payment or receipt details.
5.  **Bulk operations:** Consider permission-controlled bulk updates for
    common administrative tasks, with confirmation and audit logging.

### Priority 3 --- Security and administration

1.  **Access review tools:** Provide administrators with a clear view of
    users, roles, permissions, and last activity.
2.  **Session controls:** Add configurable session expiry and a way to
    revoke active sessions when needed.
3.  **Security hardening:** Review authentication, password policy,
    secret handling, rate limiting, and administrative actions.
4.  **Audit retention and search:** Make audit records searchable and
    define a retention policy appropriate to business needs.
5.  **Operational monitoring:** Add structured logs, service health
    checks, and alerts for application or database failures.

### Priority 4 --- Integrations and future growth

1.  **Document generation:** Improve invoice, receipt, delivery, and
    other business-document templates.
2.  **Messaging integration:** Consider approved email or messaging
    notifications for customer and internal workflows.
3.  **Mobile-friendly workflows:** Optimize common tasks for phones and
    tablets, especially delivery and field updates.
4.  **API documentation:** Document stable endpoints and authentication
    for future integrations.
5.  **Data portability:** Provide a documented full backup/restore
    process and controlled exports for migration or reporting.

## 6. Suggested next-version sequence

A practical order of work is:

1.  Establish a repeatable test and release process.
2.  Verify audit coverage and database integrity across core workflows.
3.  Confirm backup restoration and attachment recovery.
4.  Improve the most-used reports, filters, and dashboards.
5.  Add carefully scoped reminders and mobile workflow improvements.
6.  Review security and integrations after the core workflows are
    stable.

## 7. Version and scope note

This introduction describes the CRM's intended purpose and the
capabilities documented for the current project. Exact features and
behavior can vary by installed package and configuration. The
improvement items above are proposals for future work, not commitments
or claims that they are already available.

Before distributing this document externally, review it for any internal
deployment details that should remain confidential.


## 8. v2.08.32 reliability work

## v2.08.33 fresh-install startup fix

- Fixed the runtime image to include `src/utils/auditDiff.mjs`, which is imported by `server.mjs` and was missing from the v2.08.32 Docker image. Without this file, the Node process exits during startup and the reverse proxy may return HTTP 502.
- Updated the health endpoint version to 2.08.33.

- Added field-level audit diff generation for core state-managed farm, contact, opportunity, order, follow-up, invoice, delivery, and revenue records.
- Added unit tests for audit create/update/delete diff behavior.
- This release does not claim complete workflow integration coverage, automated backup scheduling/retention, or a verified restore drill; those remain release gates for subsequent work.
