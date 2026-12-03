export interface QuizQuestion {
  id: string;
  topic: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface OsintFieldSpec {
  label: string;
  placeholder: string;
}

export type OsintNearMatchRule =
  | {
      kind: 'part1_exact' | 'part2_exact' | 'part1_near' | 'part2_near';
      messageB64: string;
    };

export interface OsintRound {
  id: string;
  title: string;
  difficulty: 1 | 2 | 3;
  imageSrc: string;
  imageAlt: string;
  clue: string;
  fields: [OsintFieldSpec, OsintFieldSpec];
  part1Hashes: string[];
  part2Hashes: string[];
  nearPart1Hashes?: string[];
  nearPart2Hashes?: string[];
  hintsB64: [string, string, string];
  nearMatchRules: OsintNearMatchRule[];
  answerLabelB64: string;
  revealB64: string[];
  creditB64: string;
  licenseB64: string;
  sourceUrlB64: string;
}

export interface PhishCase {
  id: string;
  senderDisplay: string;
  senderEmail: string;
  replyTo: string;
  subject: string;
  authBadge: string;
  attachment?: string;
  ctaUrl: string;
  preview: string;
  verdict: 'phish' | 'legit';
  signalSummary: string;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    topic: 'Phishing signs',
    question:
      'An urgent message tells you to reset your payroll password at "company-support-login.example". Which clue is the strongest phishing sign?',
    options: [
      'The domain does not belong to your organization\'s verified domain',
      'The email arrived on a weekday afternoon',
      'The subject line begins with a lowercase word',
      'The body includes a greeting',
    ],
    correctIndex: 0,
    explanation:
      'Attackers frequently register lookalike external domains rather than matching the organization\'s real apex domain.',
  },
  {
    id: 'q2',
    topic: 'Multi-factor authentication',
    question:
      'Why does phishing-resistant MFA (such as an authenticator app or hardware key) stop most credential-stuffing attacks?',
    options: [
      'It encrypts the entire hard drive before boot',
      'A leaked password alone cannot satisfy the second proof factor',
      'It disables HTTPS certificate checks on internal portals',
      'It forces the browser to clear cookies after each request',
    ],
    correctIndex: 1,
    explanation:
      'Even if a password is reused or exposed in a breach, login still requires an independent factor or bound cryptographic assertion.',
  },
  {
    id: 'q3',
    topic: 'Hashing vs encryption',
    question:
      'Why should backend services store user passwords as salted, slow cryptographic hashes instead of reversible encryption?',
    options: [
      'Encryption algorithms cannot handle special characters',
      'Hashes shorten passwords below eight bytes for faster sorting',
      'Login checks only verify equality, so plaintext never needs to be recovered if the database leaks',
      'Salts automatically repair weak TLS certificates',
    ],
    correctIndex: 2,
    explanation:
      'One-way password hashing (like Argon2id or bcrypt with unique salts) prevents leaked records from revealing reusable plaintext.',
  },
  {
    id: 'q4',
    topic: 'Password hygiene',
    question:
      'Which password habit protects best against automated breaches across dozens of accounts?',
    options: [
      'Appending the current year to one memorable base word everywhere',
      'Using a unique long passphrase per account saved in a password manager',
      'Replacing vowels with symbols on a single eight-character string',
      'Writing one complex string on two unrelated work portals',
    ],
    correctIndex: 1,
    explanation:
      'Unique passwords per service stop a breach on one site from compromising any other account.',
  },
  {
    id: 'q5',
    topic: 'Public Wi-Fi',
    question:
      'When connecting on untrusted public café or airport Wi-Fi, what protects credentials in transit?',
    options: [
      'Enabling browser dark mode',
      'Switching DNS to localhost only',
      'Using verified HTTPS/TLS sites and, when appropriate, a trusted VPN',
      'Clearing browser history before signing in',
    ],
    correctIndex: 2,
    explanation:
      'TLS and VPN encryption protect payloads from passive sniffing and local rogue-AP manipulation.',
  },
  {
    id: 'q6',
    topic: 'Software updates',
    question:
      'Why do defenders patch internet-facing libraries quickly after a CVE is published?',
    options: [
      'Public advisories turn into automated scanners targeting unpatched hosts rapidly',
      'Updates compress all database tables to save SSD space',
      'Patching removes the need for firewalls and backups',
      'Old versions stop compiling after 30 days',
    ],
    correctIndex: 0,
    explanation:
      'Once vulnerability details become public, automated tooling begins scanning exposed services very quickly.',
  },
  {
    id: 'q7',
    topic: 'Backups & ransomware',
    question:
      'Which backup design helps recover safely if ransomware encrypts live workstations and mapped network shares?',
    options: [
      'Copying folders into a second drive that stays mounted read-write on the same host',
      'Maintaining at least one tested, offline or immutable copy isolated from live sessions',
      'Renaming critical files to hidden dotfiles before shutdown',
      'Storing plaintext backups on a public git branch',
    ],
    correctIndex: 1,
    explanation:
      'Offline or immutable backups cannot be silently overwritten or encrypted by malware running under an active user session.',
  },
  {
    id: 'q8',
    topic: 'Social engineering',
    question:
      'A caller claiming to be IT support asks you to read back a six-digit one-time verification code from your phone. What should you do?',
    options: [
      'Share the code only if they sound hurried',
      'Refuse, hang up, and verify any real ticket through official internal channels',
      'Forward the SMS screenshot to their personal email first',
      'Disable MFA for five minutes so they can troubleshoot',
    ],
    correctIndex: 1,
    explanation:
      'Real support workflows never need your one-time codes; reading them out hands over active session authorization.',
  },
];

export const OSINT_ROUNDS: OsintRound[] = [
  {
    id: 'osint-r1',
    title: 'Round 1 · The Crossing',
    difficulty: 1,
    imageSrc: '/assets/games/osint-r1.webp',
    imageAlt: 'Electric passenger ferry on Kerala backwaters with gantry cranes behind it.',
    clue: "An electric ferry on Kerala's backwaters. Name the service, and one terminal it serves.",
    fields: [
      { label: 'Service', placeholder: 'Ferry service name…' },
      { label: 'One terminal', placeholder: 'Any terminal on the network…' },
    ],
    part1Hashes: [
      '8ea2fbf9251b2d49dc8da5f6d483426fb32ad98d13206f1813c993635569fd91',
      'ed851e696a3d8c67868eb15382ef9d0422d5b990f36316e4b1853e95c2998327',
    ],
    part2Hashes: [
      'edce9db47ab16dec4313e3f78c84529ed33aca47faa774fde80e72b56df45ab0',
      '487a57160cd2b473467ec0e69ac8d46d4ae62031aeaf7905ea35964a7056bf62',
      '5388704a43fa6850889a05dc8c2922ca1bc2b7a6529797fadebf090fa7c82f7d',
      '0229ed8997444cac810fadb1d34ffd56871cd66afdc80eee632bb71296a2de4a',
      '9c8c2bada5aedfb5b10c7e0cb853bde530776a97c4bba00deb95d153620fc8b7',
      'f53437b94ae25b23350b8ab34b4cda0b5ca00e277c67c1ecd9255a6800029b35',
      '58989ef357bc92490d7d4c07e951a3f16622fe17e475f5995b36e99501b73dcc',
      '882158ec8c54d59a9ae3591912ab753d0f05520f66801efaf195c6be923bd12b',
      '46f3ab3803cad84d091690d6c91f1acd69726263ec67adcc51330dd183059e14',
      '238316f8194f02441995bcbeff0e00300fd51ff03a2dd927a68ad570d4de2704',
      '132a8d9970f4028b710c2ccb87bfe4fe8f816ea02590f45d3431459e6e2c565e',
      'f772bb3ae54f2587b33d71f1320273d8b66db71c37f50d3dfc7cdf05c7499f6c',
      '428f32bbcf7aae04226eb1896072e28d018d206e16b4a66e25a90d710664ed90',
      '24260d9bd367339940cd704db857626c7cc2a04d416dd82d219a20fb9b33657c',
      '780e85df68eae6e7ba35870d3cd04f137a5e7e02670d9c68f622bd3491d33f4f',
      '50f59d372da8c2c5ba6ac4b0c49ded0998063b01cd823a0a85c56760321ab378',
    ],
    nearPart1Hashes: [
      'a7dc1ff7ee12d4b1272196aa51cb0a4fa734f67f4d6c879b2021f0350e1fe00d',
      '96285a40958da9dd4838302d1ae4d9e560d2c73624708d57d08babcd8a68c714',
    ],
    hintsB64: [
      'SXQgaXMgYW4gZWxlY3RyaWMgZmVycnkgc2VydmljZSwgdGhlIGZpcnN0IG9mIGl0cyBraW5kIGluIEluZGlhLiBUaGUgY3JhbmVzIGJlaGluZCBpdCBiZWxvbmcgdG8gYSBjb250YWluZXIgdGVybWluYWwu',
      'UmVhZCB0aGUgc21hbGwgbGV0dGVyaW5nIG9uIHRoZSBodWxsIGFuZCB0aGUgcmVnaXN0cmF0aW9uIHByZWZpeC4gVGhlbiBmaW5kIHdoaWNoIEtlcmFsYSBjaXR5IHJ1bnMgYW4gZWxlY3RyaWMgZmVycnkgbmV0d29yay4=',
      'U2VhcmNoOiBlbGVjdHJpYyBmZXJyeSBzZXJ2aWNlIEtlcmFsYSB0ZXJtaW5hbHMuIE1hdGNoIHRoZSBsaXZlcnkgY29sb3VycyB0byB0aGUgcm91dGUgbWFwLg==',
    ],
    nearMatchRules: [
      {
        kind: 'part1_exact',
        messageB64:
          'U2VydmljZSByaWdodC4gVGhhdCB0ZXJtaW5hbCBpcyBub3Qgb24gdGhpcyBuZXR3b3JrOyBjaGVjayB0aGUgcm91dGUgbWFwLg==',
      },
      {
        kind: 'part1_near',
        messageB64:
          'Q2xvc2UuIE5hbWUgdGhlIHNlcnZpY2UgcHJlY2lzZWx5LCBhbmQgYWRkIG9uZSB0ZXJtaW5hbC4=',
      },
    ],
    answerLabelB64:
      'S29jaGkgV2F0ZXIgTWV0cm8gKHRlcm1pbmFscyBlLmcuIEhpZ2ggQ291cnQsIFZ5cGVlbiwgRm9ydCBLb2NoaSwgS2Fra2FuYWQp',
    revealB64: [
      'SHVsbCAiZWxlY3RyaWMiIGxldHRlcmluZyArIEtJViBpbmxhbmQtdmVzc2VsIHByZWZpeCArIHBvcnQgY3JhbmVzIChWYWxsYXJwYWRhbSBJQ1RUKS4=',
      'TGl2ZXJ5IG1hdGNoZXMgS29jaGkgV2F0ZXIgTWV0cm8sIEluZGlh4oCZcyBmaXJzdCBpbnRlZ3JhdGVkIGVsZWN0cmljIGZlcnJ5IG5ldHdvcmsgKDIwMjMpLg==',
      'T3BlcmF0aW9uYWwgdGVybWluYWxzIGluY2x1ZGUgSGlnaCBDb3VydCwgVnlwZWVuLCBGb3J0IEtvY2hpLCBLYWtrYW5hZCwgVnl0dGlsYSwgQm9sZ2F0dHksIGFuZCBNYXR0YW5jaGVycnku',
    ],
    creditB64: 'VGhpbHNlYmF0dGk=',
    licenseB64: 'Q0MgQlktU0EgNC4w',
    sourceUrlB64: 'aHR0cHM6Ly9jb21tb25zLndpa2ltZWRpYS5vcmcvd2lraS9GaWxlOktXTV9Cb2F0LmpwZw==',
  },
  {
    id: 'osint-r2',
    title: 'Round 2 · The Name Board',
    difficulty: 2,
    imageSrc: '/assets/games/osint-r2.webp',
    imageAlt: 'Yellow railway station signboard in three scripts beside a red tiled platform edge and rail track.',
    clue: 'A station name board in three scripts. Name the station, and its district.',
    fields: [
      { label: 'Station', placeholder: 'Railway station name…' },
      { label: 'District', placeholder: 'Kerala district…' },
    ],
    part1Hashes: ['2a38eee20692bf392591dfdf7d46c28416d1d88aeb29df634a618053c11d7b22'],
    part2Hashes: ['d4cea31e1704ba42d36d907d03a9bbd3a8e94168ae4c0bfdcb38db7f4ed738b9'],
    hintsB64: [
      'U291dGhlcm4gUmFpbHdheSwgUGFsYWtrYWQgZGl2aXNpb24uIFRoaXMgbGluZSBvcGVuZWQgaW4gMTg2MSwgdGhlIGZpcnN0IHJhaWx3YXkgbGluZSBpbiBLZXJhbGEu',
      'VGhlIHRvcCBsaW5lIG9mIHRoZSBib2FyZCBpcyBNYWxheWFsYW0uIFRyYW5zbGl0ZXJhdGUgaXQsIHRoZW4gZmluZCB0aGUgc3RhdGlvbiBpbiB0aGUgUGFsYWtrYWQgZGl2aXNpb24gbGlzdC4=',
      'U2VhcmNoOiBvbGRlc3QgcmFpbHdheSBzdGF0aW9uIGluIEtlcmFsYSAxODYxLg==',
    ],
    nearMatchRules: [
      {
        kind: 'part1_exact',
        messageB64:
          'U3RhdGlvbiByaWdodC4gV2hpY2ggZGlzdHJpY3QgaXMgaXQgaW4/IENoZWNrIHRoZSBkaXZpc2lvbiBtYXAu',
      },
      {
        kind: 'part2_exact',
        messageB64:
          'RGlzdHJpY3QgcmlnaHQuIE5vdyB0aGUgc3RhdGlvbjogcmVhZCB0aGUgYm9hcmQncyB0b3AgbGluZS4=',
      },
    ],
    answerLabelB64: 'VGlydXIgUmFpbHdheSBTdGF0aW9uLCBNYWxhcHB1cmFtIGRpc3RyaWN0',
    revealB64: [
      'VG9wIE1hbGF5YWxhbSBsaW5lIHJlYWRzIOC0pOC0v+C0sOC1guC1vCAoVGlydXIpLg==',
      'UGFsYWtrYWQgZGl2aXNpb24gcmVjb3JkcyBwbGFjZSBUaXJ1ciAoY29kZSBUSVIpIGluIE1hbGFwcHVyYW0gZGlzdHJpY3Qu',
      'T3BlbmVkIDEyIE1hcmNoIDE4NjEgb24gdGhlIEJleXBvcmXigJNUaXJ1ciBsaW5lLCBLZXJhbGHigJlzIGZpcnN0IHJhaWx3YXkgY29ycmlkb3IgKE1TTCArNC4zNCBtKS4=',
    ],
    creditB64: 'R25vZWVl',
    licenseB64: 'Q0MgQlktU0EgNC4w',
    sourceUrlB64:
      'aHR0cHM6Ly9jb21tb25zLndpa2ltZWRpYS5vcmcvd2lraS9GaWxlOlRpcnVyX1JhaWx3YXlfU3RhdGlvbl9uYW1lX2JvYXJkLmpwZw==',
  },
  {
    id: 'osint-r3',
    title: 'Round 3 · The Bus Stand',
    difficulty: 3,
    imageSrc: '/assets/games/osint-r3.webp',
    imageAlt: 'Blue upper elevation and yellow entrance board showing K.S.R.T.C logo and BUS STATION lettering.',
    clue: 'A KSRTC bus station on the Kerala coast. Name the town, and its district.',
    fields: [
      { label: 'Town', placeholder: 'Town name…' },
      { label: 'District', placeholder: 'Kerala district…' },
    ],
    part1Hashes: [
      'ab85001c4c9bf7bcd98cf483139205bbabaf499368782671203ba8bd74122013',
      'b3bba842cb2b0aaf32f238ea8e570c46aaf6826e118d850c3872630233e659ca',
    ],
    part2Hashes: [
      '706bc830412c6eba836cdbbe49698606388fcd7bdba30f9cf9b0827fece3d815',
      'c6cba396735937e9cf862921a50bfb078a5845227d498f2b5801e7176034b918',
    ],
    nearPart1Hashes: [
      '706bc830412c6eba836cdbbe49698606388fcd7bdba30f9cf9b0827fece3d815',
      'c6cba396735937e9cf862921a50bfb078a5845227d498f2b5801e7176034b918',
    ],
    hintsB64: [
      'Q2VudHJhbCBLZXJhbGEgY29hc3QsIG9uIHRoZSBOSCA2NiBjb3JyaWRvciBiZXR3ZWVuIEFsYXBwdXpoYSBhbmQgS29sbGFtLg==',
      'VGhlIGNpcmN1bGFyIGVtYmxlbSBpcyBLU1JUQ+KAmXMuIFRoZSBibHVlIGZhY2FkZSBhbmQgYm9hcmQgbGF5b3V0IGFyZSBkaXN0aW5jdGl2ZTsgY29tcGFyZSBLU1JUQyBzdGF0aW9uIHBob3RvcyBhbG9uZyBOSCA2Ni4=',
      'U2VhcmNoIGltYWdlIHJlc3VsdHMgZm9yIEtTUlRDIGJ1cyBzdGF0aW9ucyBpbiBBbGFwcHV6aGEgZGlzdHJpY3QgYW5kIG1hdGNoIHRoZSBmYWNhZGUgYW5kIGJvYXJkLg==',
    ],
    nearMatchRules: [
      {
        kind: 'part2_exact',
        messageB64:
          'UmlnaHQgZGlzdHJpY3QsIHdyb25nIHRvd24uIFNtYWxsZXIsIG9uIE5IIDY2IHNvdXRoIG9mIEFsYXBwdXpoYSB0b3duLg==',
      },
      {
        kind: 'part1_near',
        messageB64:
          'UmlnaHQgZGlzdHJpY3QsIHdyb25nIHRvd24uIFNtYWxsZXIsIG9uIE5IIDY2IHNvdXRoIG9mIEFsYXBwdXpoYSB0b3duLg==',
      },
      {
        kind: 'part1_exact',
        messageB64:
          'Tm90IHRoYXQgZGlzdHJpY3QuIFN0YXkgb24gdGhlIE5IIDY2IGNvYXN0IGJldHdlZW4gQWxhcHB1emhhIGFuZCBLb2xsYW0u',
      },
    ],
    answerLabelB64: 'SGFyaXBhZCBLU1JUQyBCdXMgU3RhdGlvbiwgQWxhcHB1emhhIGRpc3RyaWN0',
    revealB64: [
      'Q2lyY3VsYXIgS2VyYWxhIFN0YXRlIFJvYWQgVHJhbnNwb3J0IENvcnBvcmF0aW9uIGVtYmxlbSBhbmQgc2lnbmJvYXJkIHNpdCBvbiB0aGUgTkggNjYgZmFjYWRlLg==',
      'Qmx1ZSBwYWludGVkIGVsZXZhdGlvbiBhbmQgeWVsbG93IGhlYWRlciBib2FyZCBtYXRjaCBIYXJpcGFkIGJ1cyBzdGF0aW9uLg==',
      'TG9jYXRlZCBzb3V0aCBvZiBBbGFwcHV6aGEgdG93biBpbiBBbGFwcHV6aGEgZGlzdHJpY3Q7IHJldmVyc2UgaW1hZ2UgbG9va3VwIGNvbmZpcm1zIHRoZSBzdGF0aW9uLg==',
    ],
    creditB64: 'U2l2YWhhcmk=',
    licenseB64: 'Q0MgQlktU0EgMy4w',
    sourceUrlB64: 'aHR0cHM6Ly9jb21tb25zLndpa2ltZWRpYS5vcmcvd2lraS9GaWxlOktzcnRjX2hhcmlwcGFkLkpQRw==',
  },
];

export const PHISH_CASES: PhishCase[] = [
  {
    id: 'phish-1',
    senderDisplay: 'Payroll Desk',
    senderEmail: 'hr@payr0ll-portal.example',
    replyTo: 'hr@payr0ll-portal.example',
    subject: 'URGENT: Salary transfer suspended — re-verify within 2 hours',
    authBadge: 'SPF: softfail · DKIM: none',
    ctaUrl: 'https://payr0ll-portal.example/reauth',
    preview:
      'Your direct deposit details failed nightly batch validation. Sign in immediately to prevent disbursement delay.',
    verdict: 'phish',
    signalSummary:
      'Lookalike digit-zero domain ("payr0ll"), softfail authentication, and artificial 2-hour threat.',
  },
  {
    id: 'legit-1',
    senderDisplay: 'GitHub',
    senderEmail: 'noreply@github.com',
    replyTo: 'noreply@github.com',
    subject: '[GitHub] Sudo mode entered on your account',
    authBadge: 'SPF: pass (github.com) · DKIM: pass',
    ctaUrl: 'https://github.com/settings/security-log',
    preview:
      'Someone entered sudo mode from a signed-in browser session. If this was not you, review your Security Log directly from Account Settings.',
    verdict: 'legit',
    signalSummary:
      'SPF/DKIM aligned to official github.com, informational security alert, directs user to navigate via known settings rather than a credential form.',
  },
  {
    id: 'phish-2',
    senderDisplay: 'IT Helpdesk',
    senderEmail: 'support@corp-auth.example',
    replyTo: 'desk-reset99@freemail.example',
    subject: 'Action Required: Sync MFA token before midnight',
    authBadge: 'SPF: neutral · Return-Path mismatch',
    ctaUrl: 'http://198.51.100.42/mfa-sync',
    preview:
      'Re-register your authenticator seed on the linked portal or lose VPN access at 00:00.',
    verdict: 'phish',
    signalSummary:
      'Unrelated freemail Reply-To header plus raw unencrypted HTTP IP URL ("198.51.100.42").',
  },
  {
    id: 'phish-3',
    senderDisplay: 'DocuVault Notice',
    senderEmail: 'alerts@doc-transfer.example',
    replyTo: 'alerts@doc-transfer.example',
    subject: 'Encrypted Remittance Statement Attached',
    authBadge: 'SPF: fail · Unknown sender IP',
    attachment: 'Invoice_Statement_PDF.html',
    ctaUrl: 'Open local attachment',
    preview:
      'Please download and open the attached document in your browser to unlock the protected statement.',
    verdict: 'phish',
    signalSummary:
      'HTML attachment disguised with "_PDF.html" suffix — classic offline credential-harvest lure.',
  },
  {
    id: 'legit-2',
    senderDisplay: "Let's Encrypt Expiry Bot",
    senderEmail: 'expiry@letsencrypt.org',
    replyTo: 'expiry@letsencrypt.org',
    subject: "Let's Encrypt certificate expiration notice",
    authBadge: 'SPF: pass (letsencrypt.org) · DKIM: pass',
    ctaUrl: 'https://letsencrypt.org/docs/expiration-emails/',
    preview:
      'Automated reminder that a TLS certificate is nearing expiry unless already renewed by your ACME client. No password or token is ever requested.',
    verdict: 'legit',
    signalSummary:
      'Aligned official domain, informational status reminder, and asks for zero credentials or action links.',
  },
  {
    id: 'phish-4',
    senderDisplay: 'Bank Card Watch',
    senderEmail: 'alert@card-notice.example',
    replyTo: 'alert@card-notice.example',
    subject: 'Unrecognized ATM attempt — verify PIN now',
    authBadge: 'SPF: none · Redirect bounce',
    ctaUrl: 'https://portal-news.example/redirect?to=https://harvest.example/pin',
    preview:
      'Tap the verification link below and enter your 4-digit PIN plus OTP to release your card.',
    verdict: 'phish',
    signalSummary:
      'Requests ATM PIN/OTP directly (banks never do) and bounces through an open-redirect query URL.',
  },
];

export function decodeOsintText(b64: string): string {
  const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function normalizeOsintInput(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[-_.,'"/]+/g, ' ')
    .replace(/[^\p{L}\p{N}\s]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

async function sha256Hex(normalized: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(normalized));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

export interface OsintEvaluationResult {
  status: 'solved' | 'near' | 'wrong';
  feedback?: string;
}

export async function evaluateOsintRound(
  round: OsintRound,
  part1Raw: string,
  part2Raw: string,
): Promise<OsintEvaluationResult> {
  const n1 = normalizeOsintInput(part1Raw);
  const n2 = normalizeOsintInput(part2Raw);
  if (!n1 || !n2) {
    return { status: 'wrong', feedback: 'Both answer fields are required.' };
  }

  const [h1, h2] = await Promise.all([sha256Hex(n1), sha256Hex(n2)]);
  const part1Ok = round.part1Hashes.includes(h1);
  const part2Ok = round.part2Hashes.includes(h2);

  if (part1Ok && part2Ok) {
    return { status: 'solved' };
  }

  const near1Ok = round.nearPart1Hashes?.includes(h1) ?? false;
  const near2Ok = round.nearPart2Hashes?.includes(h2) ?? false;

  for (const rule of round.nearMatchRules) {
    const matched =
      (rule.kind === 'part1_exact' && part1Ok) ||
      (rule.kind === 'part2_exact' && part2Ok) ||
      (rule.kind === 'part1_near' && near1Ok) ||
      (rule.kind === 'part2_near' && near2Ok);
    if (matched) {
      return { status: 'near', feedback: decodeOsintText(rule.messageB64) };
    }
  }

  return {
    status: 'wrong',
    feedback: 'Not matched. Re-examine visual details in the frame or use a scored methodology hint.',
  };
}
