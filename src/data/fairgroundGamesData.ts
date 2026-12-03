export interface QuizQuestion {
  id: string;
  topic: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface OsintRound {
  id: string;
  title: string;
  imageSrc: string;
  imageAlt: string;
  photoCredit: string;
  photoLicense: string;
  photoSourceUrl: string;
  clue: string;
  prompt: string;
  acceptedAnswers: string[];
  hints: [string, string];
  answerLabel: string;
  takeaway: string;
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
    id: 'osint-nets',
    title: 'Round 01 · Canal Tidewaters',
    imageSrc: '/assets/games/osint-nets.webp',
    imageAlt: 'Cantilevered wooden shore fishing frames over calm Kerala backwater.',
    photoCredit: 'Amolnaik3k',
    photoLicense: 'CC0 (Public Domain)',
    photoSourceUrl: 'https://commons.wikimedia.org/wiki/File:Chinese_Fishing_Nets_Cherai.JPG',
    clue: 'Fixed wooden-and-bamboo cantilevered frames weighted with stones along Cherai and Fort Kochi.',
    prompt: 'Find the name of the structure used to catch fish beside this shore.',
    acceptedAnswers: [
      'chinese fishing net',
      'chinese fishing nets',
      'cheena vala',
      'cheenavala',
      'cantilever fishing net',
      'cantilevered fishing net',
      'kochi fishing net',
      'kochi fishing nets',
      'cherai fishing net',
      'cherai fishing nets',
    ],
    hints: [
      'Hint 1: Locally known in Malayalam as "Cheena vala".',
      'Hint 2: Named in English after historic traders on the Kochi coast ("Chinese fishing nets").',
    ],
    answerLabel: 'Chinese fishing nets (Cheena vala)',
    takeaway:
      'Fixed shore-operated lift nets using stone counterweights, iconic along Kochi and Cherai.',
  },
  {
    id: 'osint-lighthouse',
    title: 'Round 02 · Southern Promontory',
    imageSrc: '/assets/games/osint-lighthouse.webp',
    imageAlt: 'Red and white striped coastal lighthouse above palms and rocky waves in southern Kerala.',
    photoCredit: 'Amitbalani',
    photoLicense: 'CC0 (Public Domain)',
    photoSourceUrl: 'https://commons.wikimedia.org/wiki/File:Lighthouse_at_Kovalam_Beach,_Thiruvananthapuram.jpg',
    clue: 'Red-and-white horizontally banded tower rising over rocky headlands and palms south of Thiruvananthapuram.',
    prompt: 'Identify this famous southern Kerala coastal lighthouse or beach.',
    acceptedAnswers: [
      'kovalam lighthouse',
      'vizhinjam lighthouse',
      'kovalam',
      'vizhinjam',
      'kovalam beach',
      'kovalam beach lighthouse',
      'thiruvananthapuram lighthouse',
    ],
    hints: [
      'Hint 1: Sits on Kurumkal hill beside Thiruvananthapuram\'s famous crescent beach.',
      'Hint 2: Widely referred to as either Vizhinjam Lighthouse or Kovalam Lighthouse.',
    ],
    answerLabel: 'Vizhinjam / Kovalam Lighthouse',
    takeaway:
      'Distinctive red-and-white coastal beacon overlooking Lighthouse Beach in Kovalam, Kerala.',
  },
  {
    id: 'osint-houseboat',
    title: 'Round 03 · Backwater Channel',
    imageSrc: '/assets/games/osint-houseboat.webp',
    imageAlt: 'Traditional woven-roof wooden Kerala houseboat cruising calm palm-fringed backwaters.',
    photoCredit: 'Varghesepunnamada',
    photoLicense: 'CC BY 4.0',
    photoSourceUrl: 'https://commons.wikimedia.org/wiki/File:Houseboat_on_Punnamada_Backwaters_-Kerala.jpg',
    clue: 'Coir-lashed wooden hull with an arched woven canopy gliding across Punnamada Lake in Alappuzha.',
    prompt: 'Name this traditional Kerala backwater vessel (English or Malayalam).',
    acceptedAnswers: [
      'houseboat',
      'house boat',
      'kettuvallam',
      'kettuvallom',
      'kerala houseboat',
      'alleppey houseboat',
      'alappuzha houseboat',
      'rice barge',
      'rice boat',
    ],
    hints: [
      'Hint 1: Originally a grain-carrying barge whose planks were tied with coconut coir rope instead of iron nails.',
      'Hint 2: Called a "kettuvallam" in Malayalam, or simply a backwater houseboat.',
    ],
    answerLabel: 'Kettuvallam / Houseboat',
    takeaway:
      'Coir-lashed plank boats (“kettu” = tied, “vallam” = boat) adapted into moored and cruising Kerala houseboats.',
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

export function normalizeOsintInput(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[-_]+/g, ' ')
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, ' ');
}

export function isOsintAnswerCorrect(round: OsintRound, userInput: string): boolean {
  const norm = normalizeOsintInput(userInput);
  if (!norm) return false;
  return round.acceptedAnswers.some((ans) => normalizeOsintInput(ans) === norm);
}
