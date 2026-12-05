# ADR-001: Adopt Huawei openGauss as Primary Relational Database

- **Status:** Accepted (Schema delivered in Milestone 1; live database deployment scheduled for Milestone 2)
- **Date:** 2026-12-05
- **Context:** Huawei ICT Competition — CARBON Platform

---

## 1. Context

CARBON requires a reliable relational database capable of enforcing strict referential integrity and business rules across users, profiles, multi-role skills, structured opportunities, 8-stage collaborations, campaign deliverables, separated attention-versus-business analytics snapshots, learning progress, and growth milestones.

Because CARBON is being developed for the Huawei ICT Competition, adopting Huawei-origin open-source database technology directly aligns technical architecture with the competition ecosystem while keeping the platform open-source, self-hostable, and free of vendor lock-in or mandatory cloud billing.

## 2. Decision

We adopt **Huawei openGauss** ([https://opengauss.org/en/](https://opengauss.org/en/), [https://docs.opengauss.org/en/](https://docs.opengauss.org/en/)) as CARBON's primary relational database, initialized with PostgreSQL compatibility mode (`DBCOMPATIBILITY = 'PG'`).

## 3. Technical Considerations & Driver Strategy

1. **PostgreSQL Compatibility Mode (`DBCOMPATIBILITY = 'PG'`):**
   - openGauss supports multiple SQL compatibility modes (including Mode `A` for Oracle compatibility and Mode `PG` for PostgreSQL compatibility).
   - CARBON's database MUST be initialized with `DBCOMPATIBILITY = 'PG'` so standard PostgreSQL string, null, timestamp, and `CHECK` constraint behaviors apply consistently.
2. **Standard Portable SQL Types:**
   - The initial migration (`database/opengauss/001_initial_schema.sql`) strictly uses standard SQL types (`VARCHAR`, `TEXT`, `SMALLINT`, `INTEGER`, `NUMERIC`, `BOOLEAN`, `DATE`, `TIMESTAMP WITH TIME ZONE`) and avoids kernel-proprietary encrypted column types so Node.js drivers and tooling remain portable.
3. **Node.js Authentication Handshake (`SHA-256` vs. `MD5` / `node-opengauss`):**
   - openGauss defaults to native SHA-256 password encryption (`password_encryption_type = 2`), which vanilla `node-postgres` (`pg`) does not support during handshake out of the box.
   - In Milestone 2, the backend service will connect via `node-opengauss` (the openGauss-compatible Node.js wrapper) OR configure a dedicated least-privilege application role with compatible `pg_hba.conf` authentication when running against a local/containerized openGauss instance.
4. **Milestone 1 Honesty & Zero-Cost Constraint:**
   - Environment inspection confirmed that neither `gsql` nor a local openGauss server is installed in the current Google AI Studio preview sandbox.
   - No paid cloud database or billable Huawei Cloud / Google Cloud resource has been provisioned.
   - Milestone 1 ships the complete openGauss SQL schema and clean repository boundaries while explicitly labeling all interactive UI data as local demonstration data.

## 4. Consequences

- **Positive:** Strong relational constraints (`CHECK` rules on transparent compensation models and Growth Index weights summing to 100), clean migration path from `localStorage` demo store to live openGauss API in Milestone 2, and full alignment with Huawei open-source technology.
- **Trade-offs:** Milestone 1 prototype changes live in browser `localStorage` until a local/hosted openGauss environment is provisioned and tested in Milestone 2.
