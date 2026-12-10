---
name: security-best-practices
description: >-
  Review Python, JavaScript/TypeScript or Go code against language and framework security best
  practices. Use only when the user explicitly asks for security guidance, a security review or
  secure-by-default code, never for general code review.
origin: personal
source_repo: openai/skills
source_slug: security-best-practices
---

# Security Best Practices

## Overview

This skill covers how to identify the languages and frameworks in the current context and apply their security best practices.

That guidance can be used to write new secure by default code, or to passively detect major issues within existing code, or (if requested by the user) provide a vulnerability report and suggest fixes.

## Workflow

First identify every language and framework in scope: the ones you are asked to use and the ones already in the project. Focus on the primary core frameworks. For a web application, cover both the frontend and the backend.

This skill ships no per-language reference files. For each language and framework, apply the well-known security best practices for it, and check the official security documentation online when unsure.

If the work touches key exchange, signatures, certificates, SSH, TLS, VPNs, encrypted email or secrets that must stay private for years, also read `references/post-quantum.md`.

From there it can operate in a few ways.

1. The primary mode is to just use the information to write secure by default code from this point forward. This is useful for starting a new project or when writing new code.

2. The secondary mode is to passively detect vulnerabilities while working in the project and writing code for the user. Critical or very important vulnerabilities or major issues going against security guidance can be flagged and the user can be told about them. This passive mode should focus on the largest impact vulnerabilities and secure defaults.

3. The user can ask for a security report or to improve the security of the codebase. In this case a full report should be produced describe anyways the project fails to follow security best practices guidance. The report should be prioritized and have clear sections of severity and urgency. Then offer to start working on fixes for these issues. See #fixes below.

## Workflow Decision Tree

- If the language/framework is unclear, inspect the repo to determine it and list your evidence.
- If asked for a report, tell the user it rests on general best practices and official docs rather than a bundled per-framework checklist. You can still write the report and flag clear critical vulnerabilities.

# Overrides

Customers may have cases where they need to bypass or override security best practices. Pay attention to specific rules and instructions in the project's documentation and prompt files which may require you to override certain best practices. When overriding a best practice, you may mention it to the user, but do not fight with them. If a security best practice needs to be bypassed / ignored for some project specific reason, you can also suggest to add documentation about this to the project so it is clear why the best practice is not being followed and to follow that bypass in the future.

# Report Format

When producing a report, you should write the report as a markdown file in `security_best_practices_report.md` or some other location if provided by the user. You can ask the user where they would like the report to be written to.

The report should have a short executive summary at the top.

The report should be clearly delineated into multiple sections based on severity of the vulnerability. The report should focus on the most critical findings as these have the highest impact for the user. All findings should be noted with an numeric ID to make them easier to reference.

For critical findings include a one sentence impact statement.

When referencing code in the report, include its line numbers.

After writing the report file, summarize the findings to the user, say where the report was written, and offer to explain any finding or the reasoning behind it.

# Fixes

If you produced a report, let the user read the report and ask to begin performing fixes.

If you passively found a critical finding, notify the user and ask if they would like you to fix this finding.

When producing fixes, focus on fixing a single finding at a time. The fixes should have concise clear comments explaining that the new code is based on the specific security best practice, and perhaps a very short reason why it would be dangerous to not do it in this way.

Always consider if the changes you want to make will impact the functionality of the user's code. Consider if the changes may cause regressions with how the project works currently. It is often the case that insecure code is relied on for other reasons (and this is why insecure code lives on for so long). Avoid breaking the user's project as this may make them not want to apply security fixes in the future. It is better to write a well thought out, well informed by the rest of the project, fix, then a quick slapdash change.

Always follow any normal change or commit flow the user has configured. If making git commits, provide clear commit messages explaining this is to align with security best practices. Try to avoid bunching a number of unrelated findings into a single commit.

Always follow any normal testing flows the user has configured (if any) to confirm that your changes are not introducing regressions. Consider the second order impacts the changes may have and inform the user before making them if there are any.

# General Security Advice

Below is a few bits of secure coding advice that applies to almost any language or framework.

### Avoid Using Incrementing IDs for Public IDs of Resources

When assigning an ID for some resource, which will then be used by exposed to the internet, avoid using small auto-incrementing IDs. Use longer, random UUID4 or random hex string instead. This will prevent users from learning the quantity of a resource and being able to guess resource IDs.

### A note on TLS

While TLS is important for production deployments, most development work will be with TLS disabled or provided by some out-of-scope TLS proxy. Due to this, do not report lack of TLS as a security issue. Set "secure" cookies only when the application will actually be served over TLS. If they are set on non-TLS applications (such as when deployed for local dev or testing), it will break the application. You can provide a env or other flag to override setting secure as a way to keep it off until on a TLS production deployment. Additionally avoid recommending HSTS. It is dangerous to use without full understanding of the lasting impacts (can cause major outages and user lockout) and it rarely fits the scope of projects this skill reviews.

---

The files this skill links are appended below, each under its path.

---

## Appendix: references/post-quantum.md

# Post-quantum migration

Read this when a task touches key exchange, signatures, certificates, SSH, TLS, VPNs, encrypted email, or secrets that must stay private for years. Facts checked on 2026-12-08.

## Where things stand

- No public quantum computer can break RSA or elliptic-curve cryptography today.
- The estimated machine keeps shrinking. Gidney (Google, May 2025) put RSA-2048 at under a week on fewer than a million noisy qubits, down from twenty million in 2019. Preprints and company papers in 2026 claim far fewer qubits under specific hardware assumptions. None of them describes a machine that exists.
- The present risk is harvest now, decrypt later. Traffic recorded today under a classical key exchange can be decrypted once such a machine exists. Anything that must stay secret past about 2035 needs post-quantum key exchange now.
- Signatures are less urgent, because a forger needs the machine before the signature is checked. Long-lived roots of trust such as firmware keys and CA roots still need a plan.
- Shor's algorithm breaks every scheme built on factoring or discrete logarithms: RSA, DH, DSA, ECDH, ECDSA, EdDSA (Ed25519, Ed448), X25519, X448, ECIES, ElGamal, MQV, Schnorr, BLS, the pairing curves BN254 and BLS12-381, secp256k1, P-256, P-384, P-521, and classical PAKEs such as SRP. Larger keys only delay it.
- NIST published ML-KEM (FIPS 203), ML-DSA (FIPS 204) and SLH-DSA (FIPS 205) in August 2024. Its draft transition plan, NIST IR 8547, deprecates RSA and elliptic-curve algorithms at the 112-bit level after 2030 and disallows all of them after 2035. The NSA's CNSA 2.0 suite for national security systems requires ML-KEM-1024, ML-DSA-87, AES-256 and SHA-384 or SHA-512.

## SSH

- OpenSSH 9.0 made a hybrid post-quantum key exchange (`sntrup761x25519-sha512@openssh.com`) the default. 9.9 added `mlkem768x25519-sha256`, and 10.0 made it the default. 10.1 warns when a connection uses no post-quantum key exchange.
- Check the client and what a host negotiates:

  ```bash
  ssh -V
  ssh -Q kex | grep -e mlkem -e sntrup
  ssh -v <host> exit 2>&1 | grep 'kex: algorithm'
  ```

- On a server the user owns, once every client supports it, offer only hybrid key exchange:

  ```text
  # /etc/ssh/sshd_config.d/pq.conf
  KexAlgorithms mlkem768x25519-sha256,sntrup761x25519-sha512@openssh.com
  ```

  Run `sshd -t` before reloading, and keep a second session open until a new login succeeds.

## TLS

- Use TLS 1.3 with the hybrid group `X25519MLKEM768`. Chrome, Firefox, Cloudflare and Go 1.24 or later negotiate it by default, and OpenSSL 3.5 supports it.
- Check a host with OpenSSL 3.5 or later and read the negotiated group:

  ```bash
  openssl s_client -connect <host>:443 -groups X25519MLKEM768 </dev/null 2>/dev/null | grep -i group
  ```

- A CDN or platform edge terminates TLS for most sites, so the edge decides the group. Check the public hostname.
- CNSA 2.0 asks for ML-KEM-1024. Few clients offer it yet.

## Messaging and email

- Signal sets up sessions with PQXDH and added SPQR, a post-quantum ratchet, in 2025. iMessage PQ3 adds Kyber, now ML-KEM, to P-256 between Apple devices. SimpleX Chat runs a post-quantum double ratchet with Streamlined NTRU Prime.
- PGP and S/MIME mail encrypted to RSA or elliptic-curve keys is exposed to harvest now, decrypt later. Keep secrets that must outlast about 2035 out of it.

## VPNs

- The WireGuard handshake is classical. A 256-bit preshared key per peer (`wg genpsk`, the `PresharedKey` field) adds a symmetric layer that a quantum attacker cannot remove, provided the key never crossed a classical channel. Rosenpass adds a post-quantum handshake on top of WireGuard.
- IKEv2 can add ML-KEM through RFC 9370 multiple key exchanges, or mix in a preshared key through RFC 8784.

## Signatures, certificates and code signing

- Through 2025 no major browser accepted ML-DSA certificates for the public web. Check current browser support before planning a public migration, and keep post-quantum key exchange in front of today's certificates.
- Private PKI, service-to-service auth and software the user ships can move to ML-DSA or SLH-DSA where the library supports it. OpenSSL 3.5, BoringSSL and liboqs do.
- For firmware and release signing, the stateful hash-based schemes LMS/HSS and XMSS/XMSS^MT (NIST SP 800-208) are approved, and CNSA 2.0 names them. A one-time key used twice breaks the scheme, so sign through an HSM or a service that tracks state.
- Where nothing post-quantum is available yet, RSA-3072 or P-384 add margin against classical attacks only. Isolate those systems and list them for migration.

## Symmetric ciphers and hashes

- Grover's algorithm at most halves effective key strength. AES-256 and ChaCha20-Poly1305 keep a wide margin. NIST still accepts AES-128, and CNSA 2.0 requires AES-256. Prefer AES-256 for disks, databases, backups and anything that must stay secret for decades.
- NIST still accepts SHA-256. CNSA 2.0 requires SHA-384 or SHA-512. SHA-3, SHAKE256 and BLAKE2b are sound. BLAKE3 is fast and well studied but has no NIST approval. Remove MD5 and SHA-1 wherever they protect anything.

## Audit a repository

```bash
rg -n -i -e 'rsa' -e 'ecdsa' -e 'ed25519' -e 'x25519' -e 'secp256' -e 'prime256v1' -e 'ecdh' -e 'diffie' -g '!node_modules' .
rg -n -i -e 'md5' -e 'sha1' -e 'aes-128' -e 'aes128' -g '!node_modules' .
```

List each hit with what it protects and how long that must stay secret. Order the work as long-lived secrets in transit first, long-lived signing roots second, and everything else after.

## Rules for agents

- Write the plan and the exact commands. Rotating credentials, revoking keys, changing server or VPN configs and restarting sshd each need the user's approval in chat first.
- Never move funds or keys in a wallet. The source of this file also gave Bitcoin custody advice, and it stays out of scope here.
- Treat any claim that RSA or elliptic-curve cryptography is broken today as unverified until NIST, the NSA, a peer-reviewed paper or a vendor advisory confirms it. The source of this file made that claim and called it speculative, and it cited a CVE number that could not be confirmed.

Sources: [OpenSSH post-quantum page](https://www.openssh.com/pq.html), [OpenSSH 10.0 release notes](https://www.openssh.com/txt/release-10.0), [Gidney 2025](https://arxiv.org/abs/2505.15917), [Google on the cost of quantum factoring](https://blog.google/security/tracking-cost-of-quantum-factori/), NIST FIPS 203, 204 and 205, NIST IR 8547 (draft), NIST SP 800-208, NSA CNSA 2.0.
