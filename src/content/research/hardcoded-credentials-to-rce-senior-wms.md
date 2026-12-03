---
title: "Hardcoded Credentials to Pre-Auth RCE in Senior WMS"
description: "Four vulnerabilities in Senior Logística WMS — from hardcoded authentication bypass tokens to a full pre-authentication remote code execution chain — found through static and dynamic analysis of a public Docker image."
pubDate: 2026-12-03
severity: "Critical"
tags: ["CVE", "Hardcoded Credentials", "RCE", "Java", "Responsible Disclosure"]
---

## Overview

Senior Logística WMS is a warehouse management system developed by [Senior Sistemas](https://www.senior.com.br/), one of Brazil's largest enterprise software companies. During analysis of a publicly available Docker image (`seniorlogistica/wms-backend`), I identified four vulnerabilities that, chained together, allow an unauthenticated remote attacker to achieve full system compromise.

All four were confirmed by the vendor and patched in versions **8.12.8.340** and **8.12.8.341**. CVE IDs are pending assignment via MITRE.

| ID | Vulnerability | CWE | CVSS 4.0 |
|----|--------------|-----|----------|
| CAN-2026-2039781 | Hardcoded Authentication Bypass Tokens | CWE-798 | 9.3 Critical |
| CAN-2026-2039334 | Pre-Auth RCE via Update Subsystem | CWE-306 | 10.0 Critical |
| CAN-2026-2039780 | MQTT Broker Hardcoded Master Credential | CWE-798 | 8.8 High |
| CAN-2026-2039335 | Weak Cryptography with Hardcoded Key | CWE-327 | 8.5 High |

## Discovery

The entire attack surface was mapped through static and dynamic analysis of a public Docker image. No production system was accessed or tested at any point. The image shipped the full Java backend (WAR files, JARs, configuration), which allowed source-level review of the authentication layer, cryptographic routines, messaging subsystem, and update mechanism.

## 1. Hardcoded Authentication Bypass Tokens

**CVSS 4.0 — 9.3 Critical · CWE-798**

The REST API authentication filter (`JerseyAuthenticationFilter.validateToken()`) contains a code path that accepts two hardcoded Base64-encoded strings as valid bearer tokens, short-circuiting all session validation before any real check runs.

When either token is sent in the `Authorization` header, the filter returns early and the request is served as if authenticated. The strings decode to static client-type identifiers (a handheld collector device and the web interface).

**Impact:** Approximately **2,483 REST endpoints** become reachable without credentials — user administration, invoice and shipment tracking, tenant data, and the database update orchestration endpoints used later in this chain.

## 2. Pre-Auth Remote Code Execution via Update Subsystem

**CVSS 4.0 — 10.0 Critical · CWE-306**

The update subsystem (`wms-atualizador`) combines three flaws into unauthenticated RCE:

1. **No authentication** — the `AtualizacaoServiceJerseyHandler` REST endpoints are annotated `@RestNoAuthentication`.
2. **Hardcoded encryption key** — the update-file key is hardcoded in `AtualizacaoServiceImpl.java`, so an attacker can forge a validly encrypted update package.
3. **Unsanitized execution** — `UpdateExecutor.executeOnDB()` passes the decrypted package content straight to `Statement.executeUpdate()`.

```
Attacker → unauthenticated REST endpoint
         → forged update file (hardcoded key)
         → decrypt → raw SQL execution
         → Oracle DB (DBA privileges)
         → CREATE JAVA SOURCE + Runtime.exec()
         → OS shell as the oracle user
```

I confirmed the full chain end-to-end in a lab, executing `id` and `env` through the forged update file. The process runs as the `oracle` user (uid=54321, member of the `dba` group), and the environment dump leaks further credentials.

## 3. MQTT Broker Hardcoded Master Credential

**CVSS 4.0 — 8.8 High · CWE-798**

The embedded MQTT broker (`wms-print-messaging-server`) authenticates its `serverMainClient` master account against a hardcoded ciphertext in `MQTTServerAuthenticationWrapper.checkValid()`. The broker's authorization policy grants that client unrestricted read and write access to **all** topics — there is no topic-level access control.

**Impact:** An unauthenticated attacker can intercept all print-job traffic (invoices, shipping labels, warehouse metadata) and inject forged messages. In multi-tenant deployments, this crosses tenant boundaries.

## 4. Weak Cryptography with Hardcoded Key

**CVSS 4.0 — 8.5 High · CWE-327**

The utility `br.com.senior.core.util.Encriptador` protects stored secrets — most importantly database connection passwords — using:

- **Algorithm:** `PBEWithMD5AndDES`, deprecated and cryptographically broken
- **Password:** a hardcoded 76-character string embedded in the class
- **Salt:** a hardcoded 8-byte array
- **Iterations:** only 20

Because the key material is identical across every installation and ships inside the publicly distributed JAR, any value encrypted by this utility can be decrypted offline. Recovering the database credentials requires access to the encrypted blob on the host, which is why this is rated High rather than Critical.

## The Pattern

While each issue is independently exploitable, together they reveal a systemic problem: **stacked hardcoded secrets**. The same plaintext value is reused as both the MQTT master credential and the update-file encryption key — a single leaked constant crossing unrelated security boundaries. Any one of these entry points leads to serious compromise, and the update-subsystem RCE needs no prerequisites at all.

## Disclosure Timeline

| Date | Event |
|------|-------|
| 2026-10-31 | Vulnerabilities discovered via analysis of the public Docker image |
| 2026-10-31 | Private disclosure to the vendor with full details and PoCs |
| 2026-11-13 | Follow-up after 13 days without response |
| 2026-11-16 | Escalation to the vendor DPO |
| 2026-11-30 | Vendor confirmed all four vulnerabilities |
| 2026-12-02 | Vendor published fixes and credit in the release notes (8.12.8.340 / 8.12.8.341) |
| 2026-12-03 | CVE IDs submitted to MITRE; public disclosure |

## Remediation

Upgrade to Senior Logística WMS **8.12.8.340** or later (8.12.8.341 for the cryptography fix). Rotate any database credentials that were protected by the legacy `Encriptador` utility.

## Takeaway

If your Docker images are public, your source code is public. Container registries are part of your attack surface — treat anything shipped in them as readable by anyone.

---

*Responsibly disclosed by Guilherme Mury (kilserv). Senior Sistemas acknowledged the contribution in their official release notes.*
