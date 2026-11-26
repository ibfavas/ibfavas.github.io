import { Project, Writeup, CveItem, Certification, TimelineEntry, SkillGroup, Profile } from '../types/portfolio';

export const initialProfile: Profile = {
  "name": "Mohammad Favas S",
  "role": "Security Researcher",
  "specialties": "SOC | Security Research | VAPT",
  "location": "Kollam, Kerala, India",
  "summary": "I research trust boundaries in Python libraries and build tools for application review, detection engineering, and Linux hardening.",
  "tagline": "I combine offensive security research, detection engineering, and Linux hardening.",
  "quote": "Anyone can report a vulnerability. I wanted to know if I could fix one.",
  "contact": {
    "email": "favassalam88@gmail.com",
    "github": "https://github.com/ibfavas",
    "linkedin": "https://linkedin.com/in/ibfavas",
    "x": "https://x.com/ibfavas",
    "instagram": "https://instagram.com/ibfavas",
    "tryhackme": "https://tryhackme.com/p/ibfavas"
  }
};

export const initialProjects: Project[] = [
  {
    "id": "proj-1",
    "writeupSlug": "threat-intel-pipeline",
    "title": "Threat Intelligence Pipeline & Wazuh Detection Engineering",
    "subtitle": "Blue Team CTI Automation",
    "category": "Detection Engineering",
    "description": "I built a Python and SQLite lab pipeline that collects URLhaus, Feodo Tracker, and AlienVault OTX feeds. A recorded run processed 55,445 feed records, with a scoring snapshot covering 45,024 unique indicators before exporting Wazuh CDB lists verified with wazuh-logtest.",
    "techStack": [
      "Python",
      "Wazuh SIEM",
      "SQLite",
      "Threat Intel",
      "systemd",
      "MITRE ATT&CK"
    ],
    "link": "https://github.com/ibfavas/threat-intel-pipeline",
    "image": "/assets/ui/thumb-threat-intel.webp",
    "displayOrder": 1,
    "published": true,
    "featured": true
  },
  {
    "id": "proj-2",
    "writeupSlug": "linux-hardening",
    "title": "Linux Infrastructure Hardening & SIEM Orchestration",
    "subtitle": "Arch Linux hardening lab",
    "category": "Infrastructure Hardening",
    "description": "On an Arch Linux lab endpoint, my remediation work lifted the Wazuh configuration assessment score from 26% to 83%. Recorded snapshots document changes across authentication, mount flags, and kernel settings, with a Dockerized Wazuh manager collecting audit and file-integrity telemetry.",
    "techStack": [
      "Arch Linux",
      "CIS Benchmark",
      "auditd",
      "Wazuh",
      "Docker",
      "Kernel Hardening"
    ],
    "link": "https://github.com/ibfavas/arch-linux-wazuh-detection-lab",
    "image": "/assets/ui/thumb-linux-hardening.webp",
    "displayOrder": 2,
    "published": true,
    "featured": true
  },
  {
    "id": "proj-3",
    "writeupSlug": "peelr",
    "title": "Peelr",
    "subtitle": "JavaScript Recon & Triage Scanner",
    "category": "Security Tooling",
    "description": "Peelr is a stdlib-only Go tool that inspects local and remote JavaScript files. In v3, its detectors scan real string literals instead of raw regex lines to flag candidate secrets, endpoints, and risky DOM sinks through both a CLI and a local web console with scan diffs.",
    "techStack": [
      "Go (Golang)",
      "Static Analysis",
      "JavaScript string literals",
      "Security Console",
      "CLI"
    ],
    "link": "https://github.com/ibfavas/peelr",
    "image": "/assets/ui/thumb-peelr.webp",
    "displayOrder": 3,
    "published": true,
    "featured": true
  },
  {
    "id": "proj-4",
    "writeupSlug": "siteguard",
    "title": "SiteGuard",
    "subtitle": "Website Security Monitoring",
    "category": "Web Security",
    "description": "SiteGuard runs 17 scheduled security checks and 30-minute uptime probes with Flask, SQLite, and APScheduler. It stores historical diffs across scans and raises an alert after two consecutive failed probes.",
    "techStack": [
      "Python",
      "Flask",
      "SQLite",
      "Security Monitoring",
      "Uptime"
    ],
    "link": "https://github.com/ibfavas/siteguard",
    "image": "/assets/ui/thumb-siteguard.webp",
    "displayOrder": 4,
    "published": true,
    "featured": false
  },
  {
    "id": "proj-5",
    "writeupSlug": "netpulse",
    "title": "NetPulse",
    "subtitle": "Real-Time Network Telemetry HUD",
    "category": "Network Diagnostics",
    "description": "NetPulse is a Linux network diagnostics dashboard written in Go with Bubble Tea. Concurrent goroutines track gateway latency, DNS resolution timing, packet loss, and interface throughput inside one terminal window.",
    "techStack": [
      "Go",
      "Bubble Tea TUI",
      "ICMP Sockets",
      "Concurrency",
      "Linux Networking"
    ],
    "link": "https://github.com/ibfavas/netpulse",
    "image": "/assets/ui/thumb-netpulse.webp",
    "displayOrder": 5,
    "published": true,
    "featured": false
  },
  {
    "id": "proj-6",
    "title": "The Palm-Leaf Curse",
    "subtitle": "Local Security & Forensics CTF",
    "category": "Security Labs & CTF",
    "description": "A seven-chapter, single-player CTF packaged with Docker Compose across four local Flask containers. Set in a fictional Kerala archive, the case combines web recon, LSB steganography, SQL injection, IDOR, Vigenere cipher decryption, stored XSS against a headless Chromium admin bot, and deleted-file recovery from an ext2 disk image.",
    "techStack": [
      "Python",
      "Flask",
      "Docker Compose",
      "SQLite",
      "Headless Chromium",
      "Forensics CTF"
    ],
    "link": "https://github.com/ibfavas/The-Palm-Leaf-Curse",
    "image": "/assets/ui/thumb-palm-leaf-curse.webp",
    "displayOrder": 6,
    "published": true,
    "featured": false
  }
];

export const initialCves: CveItem[] = [
  {
    "id": "cve-1",
    "cveId": "CVE-2026-12261",
    "title": "Cross-Package Resource and Model Poisoning in NLTK Downloader",
    "weakness": "CWE-284 · Improper Access Control",
    "affected": "NLTK downloader through 3.9.4",
    "status": "NLTK 3.10.0 includes PR #3625, authored by ibfavas and merged on 26 June 2026.",
    "summary": "Installing a malicious or tampered data package could overwrite resources belonging to another package in the same NLTK data directory. Later calls could load the altered models or corpora, even after an interpreter restart.",
    "contribution": "Authored merged NLTK PR #3625",
    "prLink": "https://github.com/nltk/nltk/pull/3625",
    "advisoryLink": "https://nvd.nist.gov/vuln/detail/CVE-2026-12261",
    "rating": "NVD CVSS 3.1 · 6.5 Medium"
  },
  {
    "id": "cve-2",
    "cveId": "CVE-2026-81723",
    "title": "Quadratic CPU Exhaustion in NLTK XML Corpus Reader",
    "weakness": "CWE-400 · Uncontrolled Resource Consumption",
    "affected": "NLTK XMLCorpusView before 3.10.3",
    "status": "Fixed in NLTK 3.10.3. The advisory credits ibfavas as reporter and commit 7808692 lists ibfavas as a co-author.",
    "summary": "An application that reads an untrusted XML corpus through an affected reader spends quadratic CPU time rescanning an unfinished fragment. The impact is denial of service.",
    "advisoryLink": "https://nvd.nist.gov/vuln/detail/CVE-2026-81723",
    "rating": "VulnCheck CVSS 3.1 · 3.7 Low",
    "contribution": "Co-authored NLTK fix 7808692",
    "prLink": "https://github.com/nltk/nltk/commit/7808692"
  }
];

export const initialWriteups: Writeup[] = [
  {
    "id": "writeup-1",
    "slug": "cve-2026-12261",
    "title": "CVE-2026-12261: How NLTK's Downloader Let One Package Poison Another's Models",
    "date": "2026-09-29",
    "summary": "Installing a malicious or tampered data package could overwrite resources belonging to another package in the same NLTK data directory. Later calls could load the altered models or corpora, even after an interpreter restart.",
    "body": "## At a glance\n\n| | |\n|---|---|\n| CVE | CVE-2026-12261 |\n| Component | `nltk.downloader` (`nltk/downloader.py`) |\n| Affected | nltk <= 3.9.4 |\n| Weakness | CWE-284 (Improper Access Control), per the assigning authority |\n| Upstream fix | PR [nltk/nltk#3625](https://github.com/nltk/nltk/pull/3625), merged 26 Jun 2026 |\n| Disclosed | 7 Aug 2026 |\n\n## Summary\n\nNLTK's data downloader had two flaws in its package installation path. When extracting a package archive, it dropped files into shared namespace folders like `corpora/` and `taggers/` without checking whether archive members belonged to the package being installed. It also verified the archive's size and SHA-256 checksum only after writing and extracting the files.\n\nTogether, those bugs let a malicious package overwrite another package's trusted models or corpora before any checksum error appeared. Once written, the modified files stayed on disk across interpreter restarts and loaded through ordinary NLTK API calls, with no path traversal tricks and no warnings.\n\nI found the issue, reported it to the NLTK maintainers, and wrote the fix merged upstream.\n\n## Background: how `nltk.download()` works\n\nWhen you run `nltk.download('punkt')` or a similar call, the downloader fetches a zip archive for the requested package and extracts it into a subdirectory of your NLTK data folder. Each package declares a `subdir`, so tagger models go under `taggers/`, corpora under `corpora/`, and so on.\n\nThose subdirectories are shared namespaces. Every package declaring `subdir='taggers'` unpacks into the same `taggers/` folder, so isolation relies on each archive containing only its own directory. Nothing enforced that rule.\n\n## The bug\n\nTwo issues combined in the download-and-install path:\n\n1. No ownership check during extraction.\n\n`_unzip_iter()` extracted archive members into the shared `subdir` namespace based purely on the package's declared `subdir`. It never checked that a member's top-level path component matched the installing package ID.\n\n2. Integrity validated after extraction.\n\n`_pkg_status()` compared the downloaded file's size and SHA-256 checksum only after the archive had already been extracted into place. Even when the checksum failed and raised an error, the extracted files were already sitting inside the shared directory. Checking a hash after the files are live on disk only reports tampering after the fact.\n\n## Impact\n\nThis affects several common setups:\n\n- ML pipelines and research environments: an overwritten tagger or corpus changes model outputs quietly, corrupting downstream evaluations without raising errors.\n- Shared and multi-user machines: NLTK data directories are often shared across users, so one download affects every process pointing at that directory.\n- Supply chain exposure: installing a tampered archive or a typosquatted package from an untrusted mirror alters existing resources in the same data directory.\n\nThere is no direct code execution from the overwrite itself, unless a consumer later loads an overwritten pickle-serialized model under normal NLTK usage. Either way, an attacker gains persistent control over the data and models that downstream pipelines trust.\n\nNVD scores this issue 6.5 Medium under CVSS 3.1. The assigning authority scores it 5.3 Medium under CVSS 3.0.\n\n## The fix\n\nUpstream merged PR #3625 (\"fix: enforce package ownership during ZIP extraction\") on 26 Jun 2026. The patch makes the following changes:\n\n- `_unzip_iter()` accepts a new `expected_root` parameter. Both validation phases reject any archive member whose top-level path component does not match the owning package's ID, blocking cross-package overwrites before any files are written.\n- Size and SHA-256 checksums are verified on the `.tmp` archive before `os.replace()` commits it. If verification fails, installation aborts and removes the temporary file.\n- Legacy MD5 checksums are also verified before extraction.\n- The on-disk directory layout (`zipdir = download_dir/subdir/`) stays unchanged, so `_pkg_status()` and existing data loaders continue working as expected.\n- Regression tests were added in `test_downloader.py` and `test_downloader_atomic.py`. All 5 existing downloader tests pass alongside new checks for blocked cross-package overwrites, pre-extraction checksum failures, normal installs, and untouched victim package state.\n\nAt initial public disclosure, Snyk noted no fixed release tag yet; the patch sat on `develop` from late June 2026 and shipped in NLTK 3.10.0.\n\n## Timeline\n\n| Date | Event |\n|---|---|\n| 26 Jun 2026 | Upstream fix merged (PR nltk/nltk#3625) |\n| 7 Aug 2026 | CVE-2026-12261 record published, public disclosure |\n\n## What I took away from this\n\nDownloader plumbing gets far less security review than parsers or web handlers, even though it unpacks untrusted archives into folders trusted by the rest of the application. Two practical lessons came out of this report:\n\n1. Checksums have to gate installation. Verifying SHA-256 after extraction fails open because the tampered files are already on disk when the check runs.\n2. Shared directories need ownership checks. Whenever multiple packages unpack into one parent folder, the extractor has to verify which top-level entries the installing package owns.\n\n## References\n\n- [CVE-2026-12261 record](https://www.cve.org/CVERecord?id=CVE-2026-12261) (cve.org)\n- [Fix PR: enforce package ownership during ZIP extraction](https://github.com/nltk/nltk/pull/3625) (nltk/nltk#3625)\n- [Fix commit](https://github.com/nltk/nltk/commit/7a5740af89feeb739193db766e11e85dfe78339c) (`7a5740af`)\n- [Snyk entry: SNYK-PYTHON-NLTK-18592338](https://security.snyk.io/vuln/SNYK-PYTHON-NLTK-18592338)",
    "tags": [
      "CVE",
      "Vulnerability Research",
      "NLTK",
      "Python",
      "Upstream Fix"
    ],
    "readingTime": 6,
    "displayOrder": 1,
    "published": true
  },
  {
    "id": "writeup-2",
    "slug": "cve-2026-81723",
    "title": "CVE-2026-81723: Quadratic CPU Exhaustion in NLTK's XML Corpus Reader",
    "date": "2026-09-29",
    "summary": "An application that reads an untrusted XML corpus through an affected reader can spend quadratic CPU time rescanning an unfinished fragment. The impact is denial of service.",
    "body": "## At a glance\n\n| | |\n|---|---|\n| CVE | CVE-2026-81723 ([GHSA-vp2x-qp44-57v7](https://github.com/nltk/nltk/security/advisories/GHSA-vp2x-qp44-57v7)) |\n| Component | `XMLCorpusView._read_xml_fragment()` in `nltk/corpus/reader/xmldocs.py` |\n| Affected | Verified in 3.9.4, 3.10.0, and `develop`. Fixed in 3.10.3 |\n| Weakness | CWE-400 (Uncontrolled Resource Consumption); NLTK also lists CWE-407 (Inefficient Algorithmic Complexity) |\n| CVSS 4.0 | 6.3 Medium (VulnCheck) · CVSS 3.1 score 3.7 Low |\n| Published | 27 Aug 2026 (NVD) |\n\n## Summary\n\nI found this while re-testing an earlier fix in NLTK's XML corpus reader. Upstream had patched a regex denial-of-service bug (commit `c9c332284`, CWE-1333) so that each regex call ran in linear time. When I tested the loop around that regex, however, it still scaled quadratically: it read the file in 1 KiB blocks, appended each block to a growing buffer, and ran `_VALID_XML_RE.match()` over the whole accumulated buffer on every iteration.\n\nThrough the public `BNCCorpusReader.words()` API, an 8 MiB malformed XML file burned roughly 48 CPU-seconds on my test machine. Triggering it needed only a bad input file and a standard API call, against loop logic that had been in `XMLCorpusView` since 2007.\n\n## Background: what the code does\n\n`XMLCorpusView` handles fragment reading for several of NLTK's XML corpus readers. When a caller iterates over words from a corpus, `_read_xml_fragment()` reads the stream in 1 KiB blocks, appends each block to a `fragment` string, and checks whether `fragment` holds a complete XML fragment using a compiled regex, `_VALID_XML_RE`.\n\nReaders built on `XMLCorpusView` include `BNCCorpusReader`, `NPSChatCorpusReader`, `SemcorCorpusReader`, `MTECorpusReader`, `NKJPCorpusReader`, `FrameNetCorpusReader`, and `VerbNetCorpusReader`. (`XMLCorpusReader.xml()` goes through `defusedxml.safe_parse()` and is unaffected.)\n\n## The bug\n\nFixing the earlier ReDoS bug made every single `match()` call linear in buffer length, while leaving the enclosing `while` loop quadratic overall. The loop ran `match()` once per 1 KiB read over a growing buffer, so an N-byte input caused roughly `N / 1024` calls with an average input length of `N / 2`, resulting in O(n^2) total scanning work.\n\nI verified this directly by logging every call to `_VALID_XML_RE.match()`. For a 256 KiB malformed XML file, the regex ran 257 times on buffers of length 1024, 2048, 3072, up to 262144 bytes, including a final scan after reaching EOF.\n\n## Measured CPU time\n\nAs expected for quadratic complexity, runtime grew roughly 4x each time the malformed input size doubled, reaching about 48 CPU-seconds for an 8 MiB file on my test system. Exact wall times depend on hardware, while the 4x growth ratio shows the O(n^2) scaling.\n\n## Impact\n\nThis is a CPU denial-of-service issue. Exploitation needs no credentials or elevated privileges, only write access or control over an XML file passed into an affected reader. A multi-tenant service or shared NLP pipeline ingesting untrusted XML through those readers can have worker CPU tied up by a file of only a few megabytes.\n\nConfidentiality and integrity are unaffected; no data leaks or arbitrary code execution occur. The CVSS 4.0 vector published by VulnCheck (`AV:N/AC:H/AT:P/PR:N/UI:N/VC:N/VI:N/VA:L/...`) reflects network reachability with high attack complexity and low availability impact, alongside a 6.3 Medium CVSS 4.0 score (and 3.7 Low under CVSS 3.1). Environments that only read trusted local corpora are unaffected.\n\n## The fix\n\nUpstream resolved the quadratic loop in commit `7808692`, shipped in NLTK 3.10.3. The fix avoids rescanning the accumulated prefix from offset zero on every 1 KiB read, tracking tag state incrementally across block arrivals and paired with a timeout regression test in `BNCCorpusReader.words()` against a 2 MiB malformed file. (Earlier security tests in `test_xmldocs_security.py` only checked the previous ReDoS cases and missed this loop behavior.)\n\nIf you process untrusted XML through NLTK, upgrade to NLTK 3.10.3 or newer.\n\n## Timeline\n\n| Date | Event |\n|---|---|\n| 2026 | Found while re-testing commit `c9c332284`; reported privately to NLTK maintainers |\n| 27 Aug 2026 | CVE-2026-81723 published (NVD) |\n| 24 Sep 2026 | NVD record last modified |\n| 2026 | NLTK 3.10.3 released with the fix (commit `7808692`) |\n\n## What I took away from this\n\nLooking back at commit `c9c332284`, the diff looked clean on paper, yet timing the reader with malformed inputs exposed the quadratic loop around the regex. Two points stood out:\n\n1. Cost the loop alongside the helper: making a regex linear per call still leaves O(n^2) behavior if a loop feeds it a growing prefix every iteration.\n2. Re-test patches dynamically: measuring runtime against scaled test inputs caught a bottleneck that reading the diff missed.\n\n## References\n\n- [GHSA-vp2x-qp44-57v7](https://github.com/nltk/nltk/security/advisories/GHSA-vp2x-qp44-57v7) (upstream advisory)\n- [CVE-2026-81723 on NVD](https://nvd.nist.gov/vuln/detail/CVE-2026-81723)\n- [VulnCheck advisory: NLTK before 3.10.3](https://www.vulncheck.com/advisories/nltk-before-3.10.3-quadratic-cpu-exhaustion-via-xmlcorpusview)\n- [Fix commit `7808692`](https://github.com/nltk/nltk/commit/7808692) / [NLTK v3.10.3](https://github.com/nltk/nltk/releases/tag/v3.10.3)",
    "tags": [
      "CVE",
      "Algorithmic Complexity",
      "Denial of Service",
      "NLTK",
      "Python"
    ],
    "readingTime": 6,
    "displayOrder": 2,
    "published": true
  },
  {
    "id": "writeup-3",
    "slug": "linux-hardening",
    "title": "Linux Infrastructure Hardening & SIEM Orchestration",
    "date": "2026-04-24",
    "summary": "On an Arch Linux lab endpoint, the Wazuh configuration assessment rose from 26% to 83%. The snapshots document changes to authentication, mounts and kernel settings. A Docker-based Wazuh manager collects audit and file-integrity events.",
    "body": "# Linux Infrastructure Hardening and SIEM Orchestration\n\n**Compliance status:** `83%`  \n**Starting baseline:** `26%`  \n**Framework:** CIS Arch Linux Benchmark  \n**Environment:** Arch Linux security lab with Wazuh-based monitoring\n\n## 1. Executive Summary\n\nThis lab project documents hardening a fresh Arch Linux endpoint against CIS-aligned controls with centralized telemetry in Wazuh. Alongside raising the benchmark score, I wanted a host where privilege changes, kernel activity, and file modifications were observable in real time.\n\nAcross three remediation sprints, I resolved over 100 configuration gaps covering identity controls, filesystem mounts, kernel sysctl settings, and exposed network services. The Wazuh Security Configuration Assessment (SCA) score moved from `26%` to `83%`, backed by live `auditd` rules, file integrity monitoring, and service confinement.\n\n## 2. Technical Stack\n\n- Operating system: Arch Linux\n- Monitoring platform: Wazuh `4.14.4` running in Docker\n- Instrumentation: `auditd`, `libpwquality`\n- Hardening controls: `pam_pwquality`, `systemd`, `sysctl`, `visudo`, `ip6tables`\n- Scripting: Fish shell scripts for repeatable configuration passes\n\n## 3. The Monitoring Dashboard\n\nWazuh acted as the central console for the lab, bringing together SCA pass/fail checks, agent health, vulnerability reports, and MITRE ATT&CK detections so I could check each change against telemetry.\n\n![Wazuh Dashboard](/assets/writeups/linux-hardening/dashboard-wazuh.png)\n*Figure 1. Wazuh dashboard showing the monitored Arch Linux endpoint and active security telemetry.*\n\n## 4. Implementation Phases\n\n### Phase 1: Instrumentation & Baseline\n\nFirst, I deployed the Wazuh manager container and enrolled the Arch Linux host as an agent. The initial SCA run scored `26%`, with most failures grouped around authentication policy, unneeded services, mount options, and audit rules.\n\n![Baseline Scan](/assets/writeups/linux-hardening/CIS-26.png)\n*Figure 2. Initial CIS assessment showing a 26% baseline score across host protections.*\n\n### Phase 2: Remediation Sprints\n\nTo verify changes cleanly, I grouped the fixes by control family and re-ran SCA scans between passes.\n\n#### Sprint A: Identity and Access Management\n\n- Sudo hardening: enabled `use_pty` and added a dedicated sudo log file for command auditing.\n- Privilege restriction: limited `su` access to members of the `wheel` group using `pam_wheel.so`.\n- Password policy: configured password aging and complexity rules through `login.defs` and `pam_pwquality`.\n\n#### Sprint B: Filesystem and Kernel Hardening\n\n- Mount restrictions: applied `noexec`, `nosuid`, and `nodev` on `/tmp`, `/var/tmp`, and `/dev/shm`.\n- Kernel module policy: added `modprobe` blacklist rules to disable unused legacy filesystems and restrict unauthorized USB mass storage.\n\n![Mid-Project Progress](/assets/writeups/linux-hardening/CIS-55.png)\n*Figure 3. Mid-project SCA result at 55% after initial filesystem, kernel, and service changes.*\n\n#### Sprint C: Network Surface Reduction\n\n- Service masking: disabled and masked legacy protocols such as FTP, Telnet, SNMP, and unused HTTP listeners.\n- Kernel network settings: adjusted `sysctl` parameters to disable IP forwarding and reject unsafe ICMP redirects.\n\n### Phase 3: Deep Telemetry & Auditing\n\nTo cover the remaining CIS audit requirements, I loaded more than `22,000` `auditd` rules built from the Neo23x0 baseline, capturing syscall events including:\n\n- `-k modules` for kernel module loads and unloads\n- `-k scope` for edits to `sudoers` and privilege files\n- `-k file_creation` for suspicious writes in restricted directories\n\n## 5. Key Results\n\n- Compliance lift: raised the Wazuh SCA score from `26%` to `83%` (+57 percentage points).\n- Reduced local exposure: tightened mount boundaries, kernel parameters, and listening services.\n- Host visibility: captured live host-level syscall and integrity events inside Wazuh.\n\n![Final Hardened State](/assets/writeups/linux-hardening/CIS-83.png)\n*Figure 4. Final CIS assessment at 83% after completing auditd expansion and service lockdowns.*\n\n## 6. Lessons Learned\n\nMinimal Linux installations ship with small footprints, yet they still need explicit mount flags, PAM rules, and sysctl defaults to pass CIS checks. Pairing SCA scores with `auditd` telemetry proved more useful than chasing numbers alone, because I could immediately see whether a change actually fired alerts or broke normal tools. Keeping changes inside shell scripts also stopped configuration drift across test runs.\n\n## 7. Project Completion Checklist\n\n- [x] Deploy Wazuh SIEM\n- [x] Agent Instrumentation\n- [x] Kernel Hardening\n- [x] Telemetry Enrichment\n- [x] CIS Benchmark Compliance (80%+)",
    "coverImage": "/assets/writeups/linux-hardening/dashboard-wazuh.png",
    "tags": [
      "Arch Linux",
      "CIS Benchmark",
      "Wazuh",
      "auditd",
      "Hardening"
    ],
    "readingTime": 4,
    "displayOrder": 3,
    "published": true
  },
  {
    "id": "writeup-4",
    "slug": "threat-intel-pipeline",
    "title": "Threat Intel Aggregation & IOC Enrichment Pipeline",
    "date": "2026-05-01",
    "summary": "A Python and SQLite lab pipeline collects URLhaus, Feodo Tracker and AlienVault OTX feeds. A recorded run processed 55,445 feed records. A scoring snapshot covers 45,024 unique indicators. The lab exports Wazuh CDB lists and validates matches with wazuh-logtest.",
    "body": "# Threat Intel Aggregation & IOC Enrichment Pipeline\n\n## Executive Summary\n\nThis lab project turns raw open-source threat feeds into Wazuh detection lists. A Python pipeline ingests indicators of compromise from URLhaus, Feodo Tracker, and AlienVault OTX, normalizes them into one SQLite schema, deduplicates repeated entries, scores each indicator, enriches high-confidence records with AbuseIPDB and VirusTotal, and writes IP and domain CDB lookup files for Wazuh.\n\nRaw CSV feeds and API dumps sit idle unless they are filtered and wired into SIEM rules. The goal here was to handle parsing, scoring, rate-limited enrichment, and rule matching end to end inside a local Wazuh lab.\n\n## Problem Statement\n\nPublic CTI feeds share overlapping indicators under different field names and quality levels. Dumping every feed entry straight into SIEM lookup tables wastes free-tier API quota and floods analysts with stale or noisy matches.\n\nTo manage that in the pipeline:\n\n- Normalize every feed into a single IOC table.\n- Deduplicate repeated entries by `value` and `type`.\n- Count how many independent sources reported an indicator via `hit_count`.\n- Score indicators before spending API enrichment quota.\n- Enrich only indicators meeting the confidence threshold.\n- Export matching IPs and domains into Wazuh CDB lists.\n- Schedule refreshes on a 6-hour systemd user timer.\n\n## Architecture Overview\n\n![Pipeline architecture](/assets/writeups/threat-intel-pipeline/01-architecture-diagram.png)\n\nThe pipeline separates each stage:\n\n1. Feed ingestion pulls raw records from external CTI sources.\n2. Normalization maps each feed's format into the shared IOC schema.\n3. SQLite storage deduplicates records and tracks sightings.\n4. Confidence scoring ranks indicators by recency, source reputation, and corroboration.\n5. Enrichment attaches AbuseIPDB, VirusTotal, WHOIS, and ASN fields.\n6. Wazuh export writes high-confidence IP and domain CDB list files.\n7. Custom Wazuh rules inspect decoded log fields against those lists.\n\nKeeping each step modular means updating one feed parser never alters scoring logic, and adding an enrichment source requires no database migrations because extra context sits in a JSON column.\n\n## IOC Data Model\n\nAll feeds normalize into the same columns:\n\n| Field | Purpose |\n|---|---|\n| `value` | IOC value such as an IP, domain, URL, or hash |\n| `type` | IOC type: `ip`, `domain`, `url`, or `hash` |\n| `source` | Feed source such as `urlhaus`, `feodo`, or `otx` |\n| `first_seen` | Earliest known timestamp |\n| `last_seen` | Most recent observation timestamp |\n| `confidence_score` | Pipeline-calculated score from 0 to 100 |\n| `hit_count` | Number of unique feed sources that observed the IOC |\n| `enrichment` | JSON blob containing API enrichment results |\n| `tags` | Malware family, campaign, pulse tag, or feed label metadata |\n\nDeduplication depends on a composite constraint:\n\n```sql\nUNIQUE(value, type)\n```\n\nWhen a known indicator appears in a second feed, the ingestor keeps `first_seen`, refreshes `last_seen`, merges `tags` and `source`, and increments `hit_count`.\n\n## Feed Ingestion\n\n![Feed ingestion output](/assets/writeups/threat-intel-pipeline/02-feed-ingestion-all-feeds.png)\n\nThe pipeline currently pulls from three sources:\n\n| Feed | Indicator Types | Notes |\n|---|---|---|\n| URLhaus | URLs, domains, IPs | Recent malicious URLs and derived host indicators |\n| Feodo Tracker | IPs | Curated C2 IP blocklist |\n| AlienVault OTX | IPs, domains, URLs, hashes | Community pulse indicators |\n\nEach feed uses its own ingestor class because providers occasionally change CSV headers or JSON fields. Isolating each parser keeps fixes confined to one file.\n\nURLhaus comments out its CSV header line with a leading `#`. The ingestor strips that prefix, extracts the header columns, saves the full URL, and extracts the hostname: numeric IPs are saved as `type=ip`, while hostnames go in as `type=domain`.\n\nOTX pagination can be capped from the CLI during testing:\n\n```bash\npython cli.py ingest --otx-limit 100 --otx-max-page 5\n```\n\nSmaller limits keep manual test runs fast, while higher bounds handle deeper scheduled pulls.\n\n## Storage and Feed Health\n\n![SQLite stats and feed health](/assets/writeups/threat-intel-pipeline/03-sqlite-stats-feed-health.png)\n\nSQLite keeps deployment self-contained on a workstation or lab server without running an extra database daemon.\n\nAlongside IOC rows, the database logs feed run outcomes. Partial failures happen often in CTI jobs when one upstream API rate-limits or times out while the rest succeed. Running `cli.py stats` prints total indicators, counts by type and source, and recent feed run results. Busy timeouts and WAL mode reduce locking errors when manual CLI runs overlap with the systemd timer.\n\n## Deduplication and Corroboration\n\n![SQLite deduplication query](/assets/writeups/threat-intel-pipeline/04-sqlite-dedup-hit-count.png)\n\nMerging duplicate rows feeds directly into confidence scoring, since an indicator observed in two separate feeds carries stronger evidence than a single sighting.\n\nFor instance:\n\n- Initial ingestion records `source=urlhaus`, `hit_count=1`.\n- A later OTX pulse matches the same indicator, updating the row to `source=otx,urlhaus` and `hit_count=2` while preserving tags from both feeds.\n\nThe scoring pass reads `hit_count` and `source` directly from the merged table.\n\n## Confidence Scoring\n\n![Scoring report](/assets/writeups/threat-intel-pipeline/05-scoring-report.png)\n\nConfidence scores run from 0 to 100 across three weighted inputs:\n\n| Factor | Max Points | Reason |\n|---|---:|---|\n| Recency | 40 | Recent infrastructure is more actionable |\n| Source reputation | 35 | Curated feeds carry higher baseline trust |\n| Cross-feed corroboration | 25 | Multi-source sightings provide stronger signal |\n\nSource weights:\n\n| Source | Weight |\n|---|---:|\n| Feodo Tracker | 35 |\n| URLhaus | 30 |\n| OTX | 20 |\n\nBy default, only indicators scoring `60` or above move on to external API enrichment and Wazuh export. Keeping the weights transparent makes it easy to inspect why an indicator passed or failed the cutoff.\n\n## Enrichment Strategy\n\n![API enrichment and DB query](/assets/writeups/threat-intel-pipeline/06-api-enrichment-and-db.png)\n\nBecause free-tier APIs enforce strict daily quotas, the enrichment command skips low-scoring entries.\n\nEnrichment providers used:\n\n| Provider | IOC Types | Data Added |\n|---|---|---|\n| AbuseIPDB | IP | abuse score, country, ISP, usage type |\n| VirusTotal | IP, domain, URL, hash | malicious/suspicious counts, reputation |\n| ipwhois / RDAP | IP | ASN, organization, country, network |\n| python-whois | Domain | registrar and registration metadata |\n\nResults are stored as JSON in the `enrichment` column so upstream API changes do not break table columns.\n\nVerbose mode prints concise status lines during operator runs:\n\n```text\n[+] Enriched 115.55.229.86: abuse_score=4 vt_malicious=1 country=CN\n```\n\n## Wazuh CDB Export\n\n![Wazuh CDB export](/assets/writeups/threat-intel-pipeline/07-wazuh-cdb-export-local.png)\n\nWazuh CDB lookup lists store colon-delimited key/value lines:\n\n```text\n1.2.3.4:malware-c2\nevil.example:botnet\n```\n\nThe exporter reads high-scoring IPs and domains and writes two files: `threat-intel-ips` and `threat-intel-domains`.\n\nWhen Wazuh runs inside Docker, exporting locally avoids assuming `/var/ossec` sits on the host filesystem:\n\n```bash\npython cli.py export --wazuh \\\n  --ip-list exports/threat-intel-ips \\\n  --domain-list exports/threat-intel-domains\n```\n\nThe exporter also re-checks IP formatting at export time so IP strings misclassified as domains in older rows still land in the IP list.\n\n## Wazuh Rule Logic\n\n![Wazuh custom rule](/assets/writeups/threat-intel-pipeline/08-wazuh-custom-rule.png)\n\nCustom rules compare decoded event fields against the CDB lists. For SSH events, the rule runs only after Wazuh's SSH decoders extract `srcip`:\n\n```xml\n<if_sid>5710,5716</if_sid>\n```\n\nWithout those parent rule IDs, Wazuh may inspect the event before `srcip` exists. Matching events trigger alert rule `100500`:\n\n```text\nrule.id: 100500\nrule.level: 12\ndescription: Source IP matched threat intelligence CDB list: $(srcip)\n```\n\n## Docker-Based Wazuh Deployment\n\n![Docker Wazuh deployment](/assets/writeups/threat-intel-pipeline/09-wazuh-docker-deploy-restart.png)\n\nBecause the Wazuh manager runs in a container, deploying updated lists and rules requires copying files into `/var/ossec/etc/`, declaring the CDB list paths in `/var/ossec/etc/ossec.conf`, and restarting the manager:\n\n```bash\ndocker cp exports/threat-intel-ips single-node-wazuh.manager-1:/var/ossec/etc/lists/threat-intel-ips\ndocker cp exports/threat-intel-domains single-node-wazuh.manager-1:/var/ossec/etc/lists/threat-intel-domains\ndocker cp wazuh/threat_intel_rules.xml single-node-wazuh.manager-1:/var/ossec/etc/rules/threat_intel_rules.xml\ndocker exec single-node-wazuh.manager-1 /var/ossec/bin/wazuh-control restart\n```\n\nEarly in testing, Wazuh logged warnings until I explicitly added the list entries under `ossec.conf`'s ruleset block. Copying the list files alone is not enough; Wazuh needs the config reference to compile them into CDB lookup tables.\n\n## Detection Validation\n\n![Wazuh logtest alert](/assets/writeups/threat-intel-pipeline/10-wazuh-logtest-alert.png)\n\nI verified rule firing using `wazuh-logtest` against a synthetic failed SSH login containing a real exported IP:\n\n```bash\nIOC=$(cut -d: -f1 exports/threat-intel-ips | head -1)\nprintf \"May  1 09:30:00 arch sshd[12345]: Failed password for invalid user admin from %s port 55222 ssh2\\n\" \"$IOC\" | docker exec -i single-node-wazuh.manager-1 /var/ossec/bin/wazuh-logtest\n```\n\nWazuh decoded `srcip`, matched it against `threat-intel-ips`, and fired rule `100500`:\n\n```text\nid: '100500'\nlevel: '12'\ndescription: 'Source IP matched threat intelligence CDB list: 1.22.174.37'\n```\n\nRunning that synthetic log check confirmed that the exported list format compiled cleanly and matched decoded SSH events.\n\n## Dashboard Evidence\n\n![Wazuh dashboard alert](/assets/writeups/threat-intel-pipeline/11-wazuh-dashboard-alert.png)\n\nTriggered alerts appear in Wazuh Discover with the matched indicator, rule ID, rule level, decoded fields, manager hostname, and description. Analysts can filter directly on `rule.id: 100500` when triaging matched traffic.\n\n## Automation\n\n![systemd timer status](/assets/writeups/threat-intel-pipeline/13-systemd-timer-status.png)\n\nA user-level systemd timer triggers updates every six hours. Using systemd units instead of cron gives native journal logging and failure visibility on Arch Linux.\n\n![systemd service journal](/assets/writeups/threat-intel-pipeline/12-systemd-journal-run.png)\n\nJournal logs record each scheduled pass across ingestion, scoring, sample enrichment, and CDB export.\n\n## CLI Workflow\n\nEvery stage also runs manually via `cli.py` for ad-hoc checks or debugging:\n\n```bash\npython cli.py ingest --otx-limit 100 --otx-max-page 5\npython cli.py score --verbose --top 5\npython cli.py enrich --type ip --limit 5 --verbose\npython cli.py export --wazuh --ip-list exports/threat-intel-ips --domain-list exports/threat-intel-domains\npython cli.py report --top 20\npython cli.py stats\n```\n\n## What This Project Demonstrates\n\n- CTI feed parsing and normalization into SQLite\n- Deduplication and multi-source corroboration scoring\n- Quota-aware AbuseIPDB, VirusTotal, WHOIS, and RDAP enrichment\n- Wazuh CDB export, `ossec.conf` list registration, and custom rule matching\n- Docker container deployment, `wazuh-logtest` verification, and systemd automation\n\nEnd-to-end flow:\n\n```text\nRaw CTI feed -> normalized IOC -> scored IOC -> enriched IOC -> Wazuh CDB list -> custom Wazuh rule -> visible SIEM alert\n```\n\n## Limitations\n\nThis is a single-node lab pipeline. Known constraints include:\n\n- No distributed task queue or multi-worker scheduler.\n- API responses are stored in the `enrichment` JSON column without TTL-based expiry checks.\n- Basic retry and backoff handling on upstream HTTP errors.\n- Rule-based heuristic weights rather than statistical risk scoring.\n- Container copy and restart commands remain separate from `cli.py`.\n- Throughput bounded by free-tier API rate limits.\n\n## Future Improvements\n\n- Unit tests for feed parsers, deduplication merges, and confidence scoring.\n- Structured JSON logging in place of plain stdout prints.\n- Exponential backoff and explicit HTTP retry policies.\n- A `deploy-wazuh-docker` CLI subcommand to sync files and trigger container reload.\n- Enrichment TTL caching to avoid re-querying recently enriched IOCs.\n- Additional feed parsers for MalwareBazaar, OpenPhish, and ThreatFox.\n- Extra Wazuh rules covering DNS queries, web proxy logs, firewall traffic, and Windows Sysmon events.\n- Exportable HTML summaries for enriched indicator reports.\n\n## Conclusion\n\nStarting from raw public threat feeds, the pipeline normalizes, deduplicates, scores, enriches, and exports indicators into compiled Wazuh CDB lists, verified end to end with `wazuh-logtest` and live dashboard alerts.",
    "coverImage": "/assets/writeups/threat-intel-pipeline/01-architecture-diagram.png",
    "tags": [
      "CTI",
      "Wazuh",
      "Python",
      "Threat Intelligence",
      "Automation"
    ],
    "readingTime": 12,
    "displayOrder": 4,
    "published": true
  },
  {
    "id": "writeup-5",
    "slug": "peelr",
    "title": "Peelr: JavaScript Recon and Triage",
    "date": "2026-04-01",
    "summary": "Peelr is a stdlib-only Go tool for JavaScript recon and triage. It inspects local or remote `.js` files, flags candidate secrets, endpoints, risky DOM sinks, and paths, and ships with a CLI, a local web console, and scan diffing.",
    "body": "## Why Peelr\n\nOnce you have a list of JavaScript URLs from a target, the slow part is reading through large bundles to see what needs closer inspection.\n\nFrontend bundles frequently contain:\n\n- exposed API keys and tokens\n- risky DOM sinks\n- internal API routes\n- sensitive parameter names\n- hardcoded filesystem or backend paths\n- developer comments mentioning unfinished checks or internal notes\n\nPeelr starts right after URL collection. It scans local or remote JavaScript files and ranks candidate findings so you know which files to read first.\n\n## What It Finds\n\nIn v3, Peelr inspects parsed JavaScript string literals instead of running regexes over raw source lines. That eliminates common noise classes such as DOM sink names inside comments or UI strings, words like `keyboard` matching `key`, and division slashes mistaken for URL paths. Placeholder values, dummy passwords, template expressions, and example domains are filtered or downgraded, and function parameters are flagged only when their names look sensitive.\n\nFindings fall into seven categories:\n\n- API keys and tokens matching AWS, Google, GitHub, Stripe, Slack, Firebase, JWT, PayPal, and SendGrid formats\n- Credentials including hardcoded passwords, bearer tokens, Basic auth headers, database connection URIs, and private key blocks\n- DOM XSS sinks such as `innerHTML`, `outerHTML`, `document.write()`, `eval()`, `new Function()`, `insertAdjacentHTML`, `srcdoc`, and `dangerouslySetInnerHTML`\n- Endpoints and request paths inside `fetch()`, `axios`, XHR, jQuery AJAX calls, and literal routes\n- Parameters using sensitive names like `token`, `secret`, `key`, `password`, and `email`\n- Emails, filesystem paths, relative paths, and S3 bucket references\n- Developer comments containing `TODO`, `FIXME`, `HACK`, and security notes\n\nEvery scanned file receives a severity and confidence breakdown, a `0-100` risk score, and an overall risk label.\n\n## Core Workflows\n\n### CLI triage\n\nFrom the terminal, Peelr scans single remote URLs, URL list files, local `.js` files, or directories:\n\n```bash\n./peelr --url https://target.com/app.js\n./peelr --file js_urls.txt\n./peelr --js-file ./sample-test.js\n./peelr --js-file ./dist\n```\n\nSupported modes cover remote JS URLs, individual `.js` files, directories, comma-separated local file paths, and JSON or plain-text output.\n\n### Local web UI\n\nRunning `./peelr` with no scan flags launches a local web interface on `http://127.0.0.1:8080`:\n\n```bash\n./peelr\n./peelr --listen 0.0.0.0 --port 9000\n```\n\nThe web UI handles direct URL pasting, uploaded URL lists, live job progress per file, summary counts (files, findings, secrets, critical/high counts), category tabs, severity filtering, debounced search, finding dismissal with restore, JSON/CSV export, and a scan history drawer.\n\n![Peelr input view](/assets/writeups/peelr/peelr-web-input.png)\n\n![Peelr results view](/assets/writeups/peelr/peelr-web-console.png)\n\n### Repeat scans and change tracking\n\nPeelr saves scan snapshots locally under `~/.peelr/history/` so you can inspect changes across deployments:\n\n```bash\n./peelr --history\n./peelr --url https://target.com/app.js --diff\n./peelr --clear-history\n```\n\n## Installation\n\nRequires `Go 1.21+`:\n\n```bash\ngit clone https://github.com/ibfavas/peelr.git\ncd peelr\ngo build -o peelr ./cmd/peelr\n```\n\nPeelr uses only the Go standard library with zero third-party runtime dependencies.\n\n## CLI Flags\n\n| Flag | Default | Description |\n|---|---|---|\n| `--listen` | `127.0.0.1` | Web UI listen address |\n| `--port` | `8080` | Web UI port |\n| `--url` | - | Single JavaScript URL to analyze |\n| `--file` | - | File with one JavaScript URL per line |\n| `--js-file` | - | Local JavaScript file, directory, or comma-separated file paths |\n| `--format` | `table` | Output: `table`, `json`, `plain` |\n| `--min-severity` | - | Minimum severity for table/plain output: `critical`, `high`, `medium`, `low`, `info` |\n| `--diff` | `false` | Compare results with the last stored scan |\n| `--history` | `false` | List stored scan history |\n| `--clear-history` | `false` | Delete saved history |\n| `--workers` | `4` | Concurrent workers for URL mode |\n| `--silent` | `false` | Suppress banner and progress output |\n| `--version` | `false` | Print version and exit |\n\nPeelr exits with code `1` when a scan fails or flags `high` or `critical` severity items, which lets CI or wrapper scripts branch on exit status.\n\n## HTTP Endpoints\n\nThe local web server exposes a small JSON API:\n\n```bash\ncurl -X POST http://127.0.0.1:8080/api/jobs\ncurl http://127.0.0.1:8080/api/jobs/JOB_ID\ncurl http://127.0.0.1:8080/api/history\n```\n\nWeb jobs accept up to `250` JavaScript URLs per submission.\n\n## Project Layout\n\n```text\npeelr/\n├── cmd/peelr/main.go\n├── internal/analyzer/analyzer.go\n├── internal/history/history.go\n├── internal/server/server.go\n├── web/templates/index.html\n├── web/static/app.css\n└── web/static/app.js\n```\n\n`internal/analyzer` runs the detection rules and scoring, `internal/history` handles saved results and diffs, `internal/server` manages async scan jobs and the UI, and `cmd/peelr` wires together the CLI and web server.\n\n## Practical Limits\n\n| Limit | Value |\n|---|---|\n| Maximum JavaScript source size | `20 MB` |\n| Maximum JavaScript URLs per web job | `250` |\n| Default URL worker count | `4` |\n| HTTP timeout per remote fetch | `20s` |\n\n## Takeaway\n\nPeelr fits into the triage step after collecting JavaScript asset URLs, letting you sort bundles locally without external dependencies while keeping scan history for follow-up checks. Only run it against targets you own or have permission to test.",
    "coverImage": "/assets/writeups/peelr/peelr-web-console.png",
    "tags": [
      "Go",
      "Static Analysis",
      "JavaScript",
      "Recon",
      "CLI"
    ],
    "readingTime": 5,
    "displayOrder": 5,
    "published": true
  },
  {
    "id": "writeup-6",
    "slug": "siteguard",
    "title": "SiteGuard: Website Security Monitoring for Small Businesses",
    "date": "2026-09-29",
    "summary": "SiteGuard runs 17 scheduled security checks and 30-minute uptime probes with Flask, SQLite, and APScheduler. It stores scan diffs over time and raises an alert after two consecutive failed probes.",
    "body": "## Why SiteGuard\n\nMany small businesses run WordPress sites, contact forms, and payment pages with no ongoing monitoring for certificate expiry, missing security headers, or exposed files. Commercial platforms are priced for larger teams, while manual re-checks take too much time to repeat weekly across multiple clients.\n\nSiteGuard automates those checks in one lightweight Flask application. You register a domain, schedule recurring checks, view plain-language findings, and compare diffs across scan history. The codebase is MIT-licensed and runs locally or on a small VPS.\n\nImportant: only scan websites you own or have written authorization to test.\n\n![SiteGuard dashboard](/assets/writeups/siteguard/dashboard.png)\n\n## What Gets Checked\n\nEvery full scan runs 17 checks:\n\n| # | Check | What it does |\n|---|---|---|\n| 1 | SSL certificate | Validity, days to expiry, issuer |\n| 2 | Security headers | HSTS, CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy |\n| 3 | Exposed admin panels | Probes `/wp-admin`, `/admin`, `/login`, `/phpmyadmin`, `/.git/HEAD`, `/.env`, ... |\n| 4 | WordPress | Detects WP, reads version, compares against wordpress.org latest |\n| 5 | Directory listing | Looks for `Index of /` on common paths |\n| 6 | Email DNS | SPF, DMARC, DKIM strength: permissive `+all`/`?all`, `p=none`, missing `rua` |\n| 7 | Server banners | Flags version numbers in `Server` / `X-Powered-By` headers |\n| 8 | Change detection | Text + DOM-structure fingerprints with an adaptive per-site baseline |\n| 9 | Cookie flags | Every cookie checked for missing `HttpOnly` / `Secure` / `SameSite` |\n| 10 | CORS | Tests whether the site reflects an untrusted `Origin` with credentials |\n| 11 | HTTP methods | Flags risky methods advertised via `OPTIONS` |\n| 12 | security.txt | Checks for `/.well-known/security.txt` (informational) |\n| 13 | Mixed content | Parses real subresource URLs on HTTPS pages |\n| 14 | Sensitive files | Backup/config/debug paths with soft-404 filtering |\n| 15 | JS libraries | Outdated jQuery/Bootstrap/AngularJS/Lodash/Moment via URL versions and SHA-256 fingerprints |\n| 16 | Subdomain takeover | Certificate-transparency subdomains pointing at dead services |\n| 17 | Zone transfer | Attempts DNS AXFR (HIGH severity if zone transfer succeeds) |\n\n### Uptime monitoring\n\nAlongside weekly full scans, SiteGuard runs lightweight HTTP reachability probes every 30 minutes for each active domain, tracking 24-hour uptime percentage in the dashboard. Alerts fire only after 2 consecutive failed probes so brief network blips do not generate noise.\n\n## Grades & Plain-Language Reports\n\nScans compute an A to F grade starting from 100, subtracting 25 per high, 10 per medium, and 3 per low finding. Each finding explains what the issue means and how to remediate it in plain language aimed at site owners alongside engineers. Stored scan history lets you inspect changes between consecutive runs.\n\n### Honesty rule\n\nIf a check cannot complete due to DNS failures, firewall blocks, or unreachable hosts, SiteGuard records it explicitly as \"Check could not run\" instead of marking it clean. Hiding failed checks behind green badges leaves blind spots unresolved.\n\n## Under the Hood\n\nSiteGuard is built on Flask, SQLite, APScheduler, and plain CSS with no frontend build step. APScheduler drives weekly full scans and 30-minute uptime probes, SMTP email alerts trigger on new high-severity findings (while degrading quietly when SMTP is unconfigured; WhatsApp notifications are stubbed), and adaptive change detection alerts only when DOM or text changes cross a site's baseline variance (with a 15% floor). Settings can be overridden with `SITEGUARD_*` environment variables.\n\n## Quick Start\n\n```bash\ngit clone https://github.com/ibfavas/siteguard.git\ncd siteguard\npython3 -m venv venv\n./venv/bin/pip install -r requirements.txt\n./venv/bin/python app.py\n```\n\nThen open `http://127.0.0.1:5000`.\n\n## Takeaway\n\nSiteGuard packages my recurring VAPT checks into a scheduled monitor with readable reports, historical diffs, and explicit incomplete-check states.",
    "coverImage": "/assets/writeups/siteguard/dashboard.png",
    "tags": [
      "Python",
      "Flask",
      "Security Monitoring",
      "VAPT"
    ],
    "readingTime": 4,
    "displayOrder": 6,
    "published": true
  },
  {
    "id": "writeup-7",
    "slug": "netpulse",
    "title": "NetPulse: Real-Time Network Telemetry HUD",
    "date": "2026-09-28",
    "summary": "NetPulse is a Linux network diagnostics dashboard written in Go with Bubble Tea. Concurrent goroutines display gateway latency, DNS timing, packet loss, and interface throughput inside one terminal.",
    "body": "## Why NetPulse\n\nDiagnosing slow links on Linux often turns into keeping four or five terminal panes open: `ping` for gateway latency, `mtr` for intermediate hops, `dig` for DNS timing, and `nload` for throughput.\n\nNetPulse puts those views inside one terminal dashboard built in Go with Charmbracelet Bubble Tea. Every collector runs in its own non-blocking goroutine so stalled resolvers or dropped packets never freeze keyboard navigation.\n\n![NetPulse terminal HUD demo](/assets/ui/netpulse_demo.gif)\n\n## Interface Modules\n\n### MODULE: GATEWAY_CORE\n\nDetects the local default gateway from system routing tables and plots live Braille latency sparklines, falling back to unprivileged sockets when run without raw ICMP permissions.\n\n### SUBSYSTEM: DNS_MATRIX\n\nBenchmarks DNS response latency across system resolvers, Cloudflare, Google, Quad9, and OpenDNS in parallel. You can add custom resolvers on the fly and watch lookups race side by side.\n\n### SENSOR: LOCAL_HARDWARE & NODE: WAN_TELEMETRY\n\nReads Linux network interface counters for live `RX`/`TX` delta throughput alongside public WAN IP lookup, BGP ASN mapping, and ISP identification.\n\n### SYSTEM: EXTERNAL_TRANSIT\n\nTracks current, min, max, and average RTT, packet loss, and jitter across external targets concurrently, with an interactive full-screen MTR view to inspect individual hops.\n\n### SUBSYSTEM: TELEMETRY_EVENT_LOG\n\nDisplays a scrolling ring buffer of threshold alerts, connection drops, and user actions.\n\n## Keyboard Matrix\n\n| Key | Action |\n|---|---|\n| `Tab` | Cycle module focus |\n| `A` | Add host (DNS server or WAN target, context-aware) |\n| `X` | Delete host |\n| `R` | Rename host |\n| `Enter` / `T` | Full-screen MTR mode |\n| `+` / `-` | Scale tick rate (`250ms` to `5s`) |\n| `Esc` | Freeze viewport on an anomaly |\n| `Q` / `Ctrl+C` | Clean shutdown |\n\n## Design Notes\n\nEach collector runs in its own goroutine so slow DNS timeouts never block gateway ping loops or UI rendering. Raw ICMP sockets are used when privileges exist, dropping cleanly to unprivileged mode otherwise, and the compiled Go binary ships with zero external runtime dependencies or config files.\n\n## Installation\n\nRequires `Go 1.21+`:\n\n```bash\ngit clone https://github.com/ibfavas/netpulse.git\ncd netpulse\ngo build -o netpulse .\n./netpulse\n```\n\n## Takeaway\n\nI built NetPulse for moments when a connection feels sluggish and I want gateway latency, DNS timing, interface throughput, and hop loss visible together in one binary.",
    "coverImage": "/assets/ui/netpulse_demo.gif",
    "tags": [
      "Go",
      "TUI",
      "Networking",
      "ICMP",
      "Telemetry"
    ],
    "readingTime": 3,
    "displayOrder": 7,
    "published": true
  }
];

export const initialCertifications: Certification[] = [
  {
    "id": "cert-1",
    "title": "Certified SOC Analyst (CSA)",
    "issuer": "EC-Council",
    "date": "Apr 2026",
    "image": "/assets/ui/cert-csa-1.png",
    "evidence": "Credential ECC3194250687"
  },
  {
    "id": "cert-2",
    "title": "Docker Foundations Professional Certificate",
    "issuer": "LinkedIn Learning and Docker",
    "date": "May 2026",
    "image": "/assets/ui/cert-docker-1.png",
    "evidence": "Learning path completed"
  },
  {
    "id": "cert-3",
    "title": "CC Course Conclusion & Final Assessment",
    "issuer": "ISC2",
    "date": "Feb 2026",
    "image": "/assets/ui/cert-isc2-1.png",
    "evidence": "Course completion"
  },
  {
    "id": "cert-4",
    "title": "Certified IT Infrastructure & Cyber SOC Analyst",
    "issuer": "RedTeam Hacker Academy",
    "date": "2025 - 2026",
    "image": "/assets/ui/cert-redteam-1.png",
    "evidence": "Academy certification program completed"
  }
];

export const initialTimeline: TimelineEntry[] = [
  {
    "id": "time-1",
    "period": "2026 - Present",
    "title": "VAPT Consultant (Freelance)",
    "role": "Offensive Security",
    "description": "Project-based web and API assessments for a Dubai-based consultancy. I scope the assessment, document observed impact with reproduction steps, and retest fixes alongside the engineering team.",
    "category": "experience"
  },
  {
    "id": "time-2",
    "period": "Apr 2024 - Sep 2025",
    "title": "Freelance Software Developer",
    "role": "Software & Security Engineering",
    "description": "Built and deployed web applications with attention to input validation, session handling, API boundaries, and basic monitoring. Reviewed and tested code prior to release to cut exposure without slowing delivery.",
    "category": "experience"
  },
  {
    "id": "time-3",
    "period": "2025 - 2026",
    "title": "IT Infrastructure & Cyber SOC Analyst",
    "role": "RedTeam Hacker Academy",
    "description": "Hands-on training covering SIEM operations, alert triage, incident handling, and Linux defense.",
    "category": "education"
  },
  {
    "id": "time-4",
    "period": "2021 - 2025",
    "title": "B.Tech in Computer Science & Engineering",
    "role": "Vidya Academy of Science & Technology",
    "description": "Undergraduate degree focused on systems engineering, computer networks, and software security. Graduated with a 7.56/10 CGPA.",
    "category": "education"
  }
];

export const initialSkills: SkillGroup[] = [
  {
    "id": "skill-1",
    "title": "Application Security & VAPT",
    "items": [
      "Web Application VAPT",
      "OWASP Top 10",
      "API Penetration Testing",
      "Secure Code Review",
      "Burp Suite",
      "Postman",
      "Metasploit",
      "Exploit Replication"
    ]
  },
  {
    "id": "skill-2",
    "title": "Detection Engineering (SOC & SIEM)",
    "items": [
      "Wazuh",
      "Alert Triage",
      "Log Correlation",
      "MITRE ATT&CK",
      "auditd",
      "FIM",
      "SCA",
      "SIEM Tuning",
      "IOC Analysis"
    ]
  },
  {
    "id": "skill-3",
    "title": "Linux & Infrastructure",
    "items": [
      "Arch Linux",
      "Debian",
      "Ubuntu",
      "Kernel Hardening",
      "systemd",
      "PAM",
      "CIS Benchmarks",
      "SSH Hardening",
      "UFW",
      "Apache",
      "Nginx"
    ]
  },
  {
    "id": "skill-4",
    "title": "Threat Intelligence & CTI",
    "items": [
      "IOC Enrichment",
      "Wazuh CDB Lists",
      "AbuseIPDB",
      "VirusTotal",
      "MITRE ATT&CK Mapping",
      "Threat Correlation"
    ]
  },
  {
    "id": "skill-5",
    "title": "Scripting & Tooling",
    "items": [
      "Go (Golang)",
      "Python",
      "Bash",
      "SQLite",
      "Docker",
      "Git",
      "Regex",
      "Concurrent Automation"
    ]
  }
];
