(function () {
/**
 * Portfolio configuration & content data.
 * Edit your contact links, projects, and skills here without touching layout code.
 */

window.PORTFOLIO = window.PORTFOLIO || {};

const PROFILE = {
  name: "Sujal Salunkhe",
  firstName: "SUJAL",
  lastName: "SALUNKHE",
  tagline: "AI/ML engineer in progress, developer and aspiring founder.",
  location: "Kolhapur, Maharashtra · 16.7050° N",
  bio: "From exploring mountains to exploring the possibilities of technology. I’m a state-level cricketer from Maharashtra who likes to travel and trek, and I want to found a startup that solves real problems.",
  // Fill in any empty string to automatically show the link in the Contact section.
  links: {
    email: "sujalsalunkhe158@gmail.com",
    linkedin: "https://www.linkedin.com/in/sujal-salunkhe212121",
    instagram: "https://www.instagram.com/isujal.salunkhe/",
    github: "https://github.com/sujalsalunkhe158",
  },
  highlights: [
    { label: "Discipline", value: "B.Tech AI & ML · DYP-ATU" },
    { label: "Athletics", value: "State-Level Cricketer" },
    { label: "Leadership", value: "Founder · AWS SBG (120+)" },
  ],
};

/**
 * Animated SVG diagrams illustrating how each project works.
 * Uses CSS variables (--bg, --fg, --accent, --accent-soft) so everything stays theme-harmonious.
 */
const PROJECT_SCENES = [
  // 0: KrishiMitra AI
  `
    <path d="M25 125C25 60 75 30 140 35C140 105 95 140 25 125Z" fill="var(--fg)" opacity="0.92"/>
    <path d="M15 138L105 65" stroke="var(--bg)" stroke-width="3" stroke-linecap="round"/>
    <circle class="spot" cx="88" cy="85" r="11" fill="var(--bg)"/>
    <rect class="scan bl" x="68" y="65" width="40" height="40" rx="4"/>
    <circle class="b send" cx="90" cy="85" r="7"/>
    <g class="bub">
      <path class="b" d="M172 20h100v55h-60l-16 16v-16h-24z"/>
      <path class="l-dark" d="M188 38h68M188 55h46"/>
    </g>
    <circle cx="240" cy="115" r="15"/>
    <path d="M214 160q0-27 26-27t26 27z"/>
    <text x="70" y="164">leaf scan</text>
    <text x="160" y="125">farmer</text>
  `,
  // 1: AURION
  `
    <rect class="l" x="10" y="45" width="30" height="80" rx="6"/>
    <path class="l v" style="animation-delay:0.0s" d="M52 77v16"/>
    <path class="l v" style="animation-delay:0.08s" d="M61 67v36"/>
    <path class="l v" style="animation-delay:0.16s" d="M70 74v22"/>
    <path class="l v" style="animation-delay:0.24s" d="M79 63v44"/>
    <path class="l v" style="animation-delay:0.32s" d="M88 76v18"/>
    <path class="bl br" pathLength="1" d="M108 85C130 85 125 40 155 40S190 85 212 85"/>
    <path class="bl br" pathLength="1" d="M108 85C130 85 125 130 155 130S190 85 212 85"/>
    <circle cx="155" cy="40" r="9"/>
    <circle cx="155" cy="130" r="9"/>
    <text x="155" y="18" text-anchor="middle">fake-voice signs</text>
    <text x="155" y="158" text-anchor="middle">speaker match</text>
    <circle class="l dim" cx="252" cy="85" r="38"/>
    <circle class="bl ring" pathLength="1" cx="252" cy="85" r="38" transform-origin="252px 85px"/>
    <g class="gl">
      <path d="M232 68h5v34h-5zM243 68h5v34h-5zM254 68h5v34h-5zM265 68h5v34h-5zM230 74h42v5h-42z"/>
    </g>
    <text x="252" y="145" text-anchor="middle">risk</text>
  `,
  // 2: AegisVision
  `
    <g class="dim">
      <path d="M0 0h95l-25 75-70 20zM105 0h90l20 65-130 35zM40 170l60-35 90 35zM225 110l75-20v80h-55z"/>
    </g>
    <path class="l dim" style="stroke-width:16" d="M0 150L300 70"/>
    <g class="car">
      <rect class="b" x="0" y="138" width="30" height="15" rx="4" transform="rotate(-15 15 145)"/>
    </g>
    <g class="lock">
      <rect class="bl" x="-6" y="129" width="42" height="33" rx="3"/>
    </g>
    <g class="drone">
      <path class="l" d="M45 35l44 30M89 35L45 65"/>
      <rect x="55" y="40" width="24" height="20" rx="6"/>
      <g class="l">
        <circle cx="45" cy="35" r="11"/>
        <circle cx="89" cy="35" r="11"/>
        <circle cx="45" cy="65" r="11"/>
        <circle cx="89" cy="65" r="11"/>
      </g>
    </g>
    <rect x="222" y="10" width="68" height="55" rx="4" fill="var(--bg)" stroke="var(--fg)" stroke-opacity="0.5"/>
    <path class="l dim" d="M225 55L287 25M250 12v50"/>
    <circle class="b ping" cx="262" cy="35" r="7"/>
    <text x="222" y="80">alert on map</text>
  `,
  // 3: Question Bank Pattern Generator
  `
    <g>
      <rect class="l" x="170" y="12" width="120" height="146" rx="4"/>
      <text x="182" y="25">short</text>
      <text x="182" y="88">long</text>
      <g class="l dim" style="stroke-width:1">
        <path d="M182 43h42M234 43h42M182 66h42M182 111h90M182 132h90"/>
      </g>
    </g>
    <g class="paper">
      <rect class="l" style="fill:var(--bg)" x="170" y="12" width="120" height="146" rx="4"/>
      <text x="182" y="25">short</text>
      <text x="182" y="88">long</text>
      <g class="l dim" style="stroke-width:1">
        <path d="M182 43h42M234 43h42M182 66h42M182 111h90M182 132h90"/>
      </g>
    </g>
    <rect class="q" style="--x:162px;--y:4px;--r:-18deg" x="20" y="25" width="42" height="14" rx="3" fill="var(--fg)"/>
    <rect class="q" style="--x:107px;--y:45px;--r:14deg" x="75" y="52" width="90" height="14" rx="3" fill="var(--accent)"/>
    <rect class="q" style="--x:216px;--y:-51px;--r:25deg" x="18" y="80" width="42" height="14" rx="3" fill="var(--fg)"/>
    <rect class="q" style="--x:122px;--y:13px;--r:-9deg" x="60" y="105" width="90" height="14" rx="3" fill="var(--accent)"/>
    <rect class="q" style="--x:152px;--y:-83px;--r:11deg" x="30" y="135" width="42" height="14" rx="3" fill="var(--fg)"/>
    <text x="18" y="164">question bank</text>
  `,
  // 4: CiviSense
  `
    <g class="l dim">
      <path d="M55 90l60-10 20 40-30 40-55-15zM115 80l60 8-5 40-35-8zM175 88l65-8 10 60-55 15-25-27zM135 120l35 8 25 27-45 10-45-5z"/>
    </g>
    <path class="b ward" d="M115 80l60 8-5 40-35-8-20-40z"/>
    <g class="in" style="--x:75px">
      <path d="M45 4h46v26H65l-9 8v-8H45z"/>
    </g>
    <g class="in" style="--x:0px;animation-delay:.1s">
      <path d="M145 2q15 20 15 25a15 13 0 01-30 0q0-5 15-25z"/>
    </g>
    <g class="in" style="--x:-75px;animation-delay:.2s">
      <path d="M205 4h34v36h-34z"/>
      <path d="M211 13h22M211 22h22M211 31h14" stroke="var(--bg)" stroke-width="3"/>
    </g>
    <text x="68" y="56" text-anchor="middle">complaints</text>
    <text x="145" y="56" text-anchor="middle">rain</text>
    <text x="222" y="56" text-anchor="middle">past records</text>
    <path class="dim" d="M270 82h12v70h-12z"/>
    <path class="b lvl" d="M270 95h12v57h-12z"/>
    <text x="276" y="167" text-anchor="middle">risk</text>
  `,
];

const PROJECTS = [
  {
    id: "krishimitra",
    index: "01",
    name: "KrishiMitra AI",
    category: "AgriTech · AI Assistant",
    image: "assets/krishimitra.jpg",
    summary:
      "An AI assistant that helps farmers make decisions: chatbot, local-language voice, crop disease detection, price prediction, mandi prices, weather alerts and government schemes.",
    role: "Project development and building the AI solution.",
    status: "Working prototype. Some features and data are simulated or for demonstration.",
    tech: [],
  },
  {
    id: "aurion",
    index: "02",
    name: "AURION",
    category: "Security · Voice AI",
    image: "assets/aurion.jpg",
    summary:
      "A real-time voice-cloning defence console. The screen shows speaker enrolment, call audio analysis, a risk score, verify and block controls and an alert log.",
    role: "",
    status: "The screenshot shows the offline simulator.",
    tech: [],
  },
  {
    id: "aegisvision",
    index: "03",
    name: "AegisVision",
    category: "Computer Vision · Surveillance",
    image: "assets/aegisvision.jpg",
    summary:
      "A drone surveillance dashboard with YOLOv8 detection, showing a drone fleet, video feed, telemetry, threat alerts and a tactical map.",
    role: "",
    status: "Implementation status not yet confirmed.",
    tech: ["YOLOv8"],
  },
  {
    id: "question-bank",
    index: "04",
    name: "Question Bank Pattern Generator",
    category: "EdTech · Full-Stack Web App",
    image: "assets/question-bank.jpg",
    summary:
      "A web app that generates question banks from predefined academic patterns.",
    role: "Developed and integrated the frontend, backend and database.",
    status: "Working deployed prototype.",
    tech: ["React", "Vite", "Python", "Flask", "Supabase"],
  },
  {
    id: "civisense",
    index: "05",
    name: "CiviSense",
    category: "CivicTech · Predictive ML",
    image: "assets/civisense.jpg",
    summary:
      "Calculates sanitation risk scores for city wards from citizen complaints, rainfall and historical sanitation records.",
    role: "Backend and Database Lead.",
    status: "Prototype on demonstration data, not verified municipal data.",
    tech: [
      "Python",
      "Scikit-learn",
      "Random Forest",
      "Next.js",
      "Node.js",
      "Express",
      "PostgreSQL",
      "Supabase",
      "Leaflet",
      "Recharts",
    ],
  },
];

/**
 * Interactive Skills for the 2D Physics Chamber.
 * Categories determine subtle surface tint and magnet clustering targets.
 */
const SKILL_CATEGORIES = {
  lang: { label: "Languages", hue: "copper" },
  web: { label: "Web & Frontend", hue: "ivory" },
  backend: { label: "Backend & Data", hue: "glacial" },
  ai: { label: "AI & ML", hue: "amber" },
  tools: { label: "Tools", hue: "slate" },
};

const SKILLS = [
  { name: "Python", category: "lang", weight: 1.25 },
  { name: "JavaScript", category: "lang", weight: 1.15 },
  { name: "C++", category: "lang", weight: 1.0 },
  { name: "C", category: "lang", weight: 0.9 },
  { name: "Machine Learning", category: "ai", weight: 1.3 },
  { name: "Generative AI", category: "ai", weight: 1.25 },
  { name: "React", category: "web", weight: 1.15 },
  { name: "Next.js", category: "web", weight: 1.15 },
  { name: "HTML", category: "web", weight: 0.92 },
  { name: "CSS", category: "web", weight: 0.92 },
  { name: "Node.js", category: "backend", weight: 1.1 },
  { name: "Express", category: "backend", weight: 1.0 },
  { name: "Flask", category: "backend", weight: 1.05 },
  { name: "PostgreSQL", category: "backend", weight: 1.12 },
  { name: "Supabase", category: "backend", weight: 1.1 },
  { name: "MySQL", category: "backend", weight: 1.0 },
  { name: "Git", category: "tools", weight: 0.92 },
  { name: "GitHub", category: "tools", weight: 0.96 },
  { name: "WordPress", category: "tools", weight: 0.94 },
];

Object.assign(window.PORTFOLIO, { PROFILE, PROJECT_SCENES, PROJECTS, SKILL_CATEGORIES, SKILLS });

})();

// Add each new event at the top of this list. "tall" is the portrait photo; "photos" are the wide ones.
window.PORTFOLIO.EVENTS = [
  {
    name: "AWS Student Community Day – Kolhapur",
    tag: "Cloud · Community",
    summary: "Attended with my team, Team Sora, for a day of cloud technology, networking and learning.",
    when: "1 November 2026",
    city: "Kolhapur",
    collage: true,
    story: [
      "Had an amazing experience attending AWS Student Community Day – Kolhapur along with my team, Team Sora!",
      "An inspiring day filled with cloud technology insights, networking, learning, and connecting with passionate student developers from the tech community.",
      "<strong>Learning Together. Growing Together. Building the Future. 🚀</strong>",
    ],
    photos: ["assets/awsklp-1.jpg", "assets/awsklp-2.jpg", "assets/awsklp-3.jpg"],
  },
  {
    name: "Smart India Hackathon 2026",
    tag: "Innovation · Hackathon",
    summary: "Participated with my teammates in the university’s internal round of SIH 2026.",
    when: "1 September 2026",
    city: "Internal round · DYP-ATU, Kolhapur",
    collage: true,
    story: [
      "Participated in SIH 2026 with my amazing teammates Gaurii, Snehal, Sanjeet, Mahek, and Prathamesh, collaborating to explore real-world challenges and develop innovative, technology-driven solutions.",
      "The journey strengthened our teamwork, problem-solving, creativity, and ability to turn ideas into meaningful solutions.",
      "<strong>Great ideas. Amazing teammates. One innovation journey.</strong>",
    ],
    photos: ["assets/sih-1.jpg", "assets/sih-2.jpg", "assets/sih-3.jpg", "assets/sih-4.jpg"],
  },
  {
    name: "WordCamp Asia 2026",
    tag: "WordPress · Open source",
    summary: "Asia’s flagship WordPress and open-source web conference.",
    when: "9–11 April 2026",
    city: "Mumbai, India",
    collage: true,
    story: [
      "Attended WordCamp Asia 2026, Asia's flagship WordPress and open-source web conference. An incredible opportunity to connect with developers, creators, and technology enthusiasts, explore the evolving web ecosystem, exchange ideas, and gain inspiration from the global tech community.",
      "<strong>A global community. Endless ideas. New possibilities.</strong>",
    ],
    photos: [1, 2, 3, 4, 5, 6].map((n) => `assets/wcasia-${n}.jpg`),
  },
  {
    name: "AWS Student Community Day Pune",
    tag: "Cloud · Community",
    summary: "Explored cloud technologies and the AWS ecosystem with fellow developers.",
    when: "4 & 5 April 2026",
    city: "PICT, Pune",
    row: true,
    story: [
      "Attended AWS Student Community Day at PICT, Pune, to explore cloud technologies, gain insights into the AWS ecosystem, connect with fellow developers, and learn from the experiences of the tech community.",
      "An inspiring experience that strengthened my interest in cloud computing, innovation, and building technology-driven solutions.",
      "Learned. Connected. Inspired to Build.",
    ],
    photos: ["assets/awsday-1.jpg", "assets/awsday-2.jpg", "assets/awsday-3.jpg"],
  },
  {
    name: "WordCamp Kolhapur",
    tag: "WordPress · Community",
    summary: "Explored the WordPress ecosystem and connected with the developer community.",
    when: "31 January 2026",
    city: "Kolhapur",
    story: [
      "More than an event. An experience, memories and connections.",
      "Being part of WordCamp Kolhapur was a memorable experience that gave me the opportunity to explore the WordPress ecosystem, connect with the developer community, exchange ideas and learn beyond the classroom.",
      "What made this experience even more special was attending the event with my amazing friends, Sanjeet and Prathmesh. From learning new things to sharing unforgettable moments, it was an experience worth remembering.",
      "Special Thanks ❤️",
      "A heartfelt thank you to Makarand Mane Sir for the guidance, encouragement and support. Your contribution made this experience even more meaningful.",
      "Grateful for the experience. Thankful for the people. Inspired for what's next.",
      "📍 Kolhapur, Maharashtra | WordPress Community",
    ],
    tall: "assets/wordcamp-1.jpg",
    photos: ["assets/wordcamp-2.jpg", "assets/wordcamp-3.jpg", "assets/wordcamp-4.jpg"],
  },
];

// Add each new certificate at the top of this list
window.PORTFOLIO.CERTIFICATES = [
  {
    name: "AWS Student Community Day – Kolhapur 2026 (Participation)",
    issuer: "AWS Student Builder Group, Government College of Engineering, Kolhapur",
    when: "1 November 2026",
    image: "assets/cert-8.jpg",
  },
  {
    name: "TECHVISION 2026 – SDG Prototype Presentation (Participation)",
    issuer: "D.K.T.E. Textile and Engineering Institute, Ichalkaranji",
    when: "17 October 2026",
    image: "assets/cert-6.jpg",
  },
  {
    name: "StartupX Hackathon 2026 (Participation)",
    issuer: "Gamnexis",
    when: "September 2026",
    image: "assets/cert-9.jpg",
  },
  {
    name: "Smart India Hackathon 2026 – Internal Hackathon (Participation)",
    issuer: "D. Y. Patil Agriculture & Technical University, Talsande",
    when: "1 September 2026",
    image: "assets/cert-5.jpg",
  },
  {
    name: "Artificial Intelligence Professional Certificate",
    issuer: "Unified Mentor",
    when: "7 August 2026",
    image: "assets/cert-4.jpg",
  },
  {
    name: "JavaScript",
    issuer: "Information Technology Specialist · Pearson VUE",
    when: "8 July 2026",
    image: "assets/cert-3.jpg",
  },
  {
    name: "ADCET Hackathon Season 3 – Team CODE MONKS (Participation)",
    issuer: "Annasaheb Dange College of Engineering and Technology, Ashta · via Unstop",
    when: "March 2026",
    image: "assets/cert-7.jpg",
  },
  {
    name: "Building E-commerce Websites with WordPress",
    issuer: "Workshop participation · WordCamp Kolhapur 2026",
    when: "31 January 2026",
    image: "assets/cert-2.jpg",
  },
  {
    name: "HTML and CSS",
    issuer: "Information Technology Specialist · Pearson VUE",
    when: "1 January 2026",
    image: "assets/cert-1.jpg",
  },
];
