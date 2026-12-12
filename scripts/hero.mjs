import { writeFileSync } from "node:fs";
const login = "Bilalmesk";
const query = `query ($login: String!) {
  user(login: $login) {
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { contributionCount } }
      }
    }
    repositories(first: 100, privacy: PUBLIC, isFork: false, ownerAffiliations: OWNER) {
      nodes { name stargazerCount primaryLanguage { name } }
    }
  }
}`;
const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
if (!token) throw Error("Missing GitHub token");
const [res, portrait] = await Promise.all([
  fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: "Bearer " + token, "Content-Type":"application/json" },
    body: JSON.stringify({query, variables:{login}})
  }),
  fetch("https://github.com/Bilalmesk.png?size=460")
]);
if (!res.ok || !portrait.ok) throw Error("Profile download failed");
const {data, errors} = await res.json();
if (errors) throw Error(JSON.stringify(errors));
const avatar = "data:"+portrait.headers.get("content-type")+";base64,"+Buffer.from(await portrait.arrayBuffer()).toString("base64");
const user = data.user;
const calendar = user.contributionsCollection.contributionCalendar;
const days = calendar.weeks.flatMap(w => w.contributionDays).slice(-30);
const peak = Math.max(1, ...days.map(d => d.contributionCount));
const repeat = (n,f)=>Array.from({length:n},(_,i)=>f(i)).join("\n");
const save = (name,svg)=>writeFileSync(new URL("../assets/"+name+".svg",import.meta.url),svg+"\n");
const mono = "Consolas,Menlo,monospace";
function banner(light) {
  const bg=light?"#fffafa":"#08080d", fg=light?"#151017":"#fffafa";
  const red=light?"#bd0030":"#ff3154", muted=light?"#604950":"#d6cbd3";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="480" viewBox="0 0 1280 480" font-family="Segoe UI,Arial,sans-serif" fill="${fg}">
<title>Meskine Morty — ${calendar.totalContributions} contributions in the last year</title>
<defs>
<clipPath id="frame"><rect width="1280" height="480" rx="26"/></clipPath>
<clipPath id="portrait"><circle r="136"/></clipPath>
<radialGradient id="glow"><stop stop-color="#ff003d" stop-opacity="${light ? .32 : .65}"/><stop offset="1" stop-color="#ff003d" stop-opacity="0"/></radialGradient>
<linearGradient id="wave"><stop stop-color="${red}" stop-opacity="0"/><stop offset=".5" stop-color="${red}"/><stop offset="1" stop-color="#ff0035"/></linearGradient>
<linearGradient id="bars" x2="0" y2="1"><stop stop-color="#ff6372"/><stop offset="1" stop-color="#bd0030"/></linearGradient>
<pattern id="grid" width="36" height="36" patternUnits="userSpaceOnUse"><path d="M0 36V0H36" fill="none" stroke="${red}" opacity=".16"/></pattern>
<style>
@media (prefers-reduced-motion:no-preference){
.orbit{animation:turn 12s linear infinite}
.cursor{animation:blink 1.2s steps(1,end) infinite}
.bar{transform-box:fill-box;transform-origin:bottom;animation:rise .85s ease-out backwards,shimmer 4s ease-in-out infinite}
}
@keyframes turn{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
@keyframes blink{50%{opacity:0}}
@keyframes shimmer{0%,40%,100%{opacity:1}20%{opacity:.55}}
@keyframes rise{from{transform:scaleY(.05)}}
</style>
</defs>
<g clip-path="url(#frame)">
<rect width="1280" height="480" fill="${bg}"/>
<rect x="570" width="710" height="480" fill="url(#grid)"/>
<ellipse cx="1030" cy="260" rx="370" ry="325" fill="url(#glow)"/>
<g stroke="url(#wave)" fill="none" opacity=".48">${repeat(36,i=>`<path d="M490 ${410+i*3} C780 ${450-i*5} 809 ${30+i*8} 1010 ${126+i*6} S1260 ${260-i*5} 1360 ${50+i*8}"/>`)}</g>
<path d="M0 56H1280" stroke="${muted}" opacity=".18"/>
<circle cx="40" cy="28" r="7" fill="#ff3859"/><circle cx="65" cy="28" r="7" fill="#ffba47"/><circle cx="90" cy="28" r="7" fill="#31ca83"/>
<g font-family="${mono}" font-size="19" fill="${muted}">
<text x="128" y="35">bilal@morty <tspan fill="${red}">~/profile</tspan></text>
<text x="1235" y="35" text-anchor="end">github.com/Bilalmesk</text>
<text x="59" y="128"><tspan fill="${red}" font-size="28" font-weight="700">❯ </tspan>whoami</text>
</g>
<text x="52" y="224" font-size="94" font-weight="800" letter-spacing="-4">Meskine Morty<tspan class="cursor" fill="${red}" dx="7">_</tspan></text>
<text x="59" y="277" font-size="28" fill="${muted}">Automation <tspan fill="${red}">/</tspan> Reverse engineering <tspan fill="${red}">/</tspan> Media tools</text>
<path d="M59 323H720" stroke="${muted}" opacity=".22"/>
<text x="57" y="392" font-size="52" font-weight="700">${calendar.totalContributions}</text>
<text x="59" y="425" font-size="17" font-family="${mono}" fill="${muted}" letter-spacing="1">CONTRIBUTIONS · 12 MO</text>
<text x="315" y="352" font-size="15" font-family="Consolas,monospace" fill="${muted}">ACTIVITY / 30 DAYS</text>
<g fill="url(#bars)">${repeat(days.length,i=>{
 const h=4+Math.round(65*days[i].contributionCount/peak);
 return `<rect class="bar" style="animation-delay:${i*18}ms" x="${315+i*14}" y="${425-h}" width="9" height="${h}" rx="2"/>`;
})}</g>
<g transform="translate(1027 267)">
<circle r="188" fill="${bg}" fill-opacity=".72" stroke="${red}" stroke-opacity=".55"/>
<g fill="none" stroke="${red}" class="orbit">
<circle r="177" stroke-dasharray="1.8 7.47" stroke-width="10"/>
<circle r="161" stroke-width="4" stroke-dasharray="195 43 6 9" />
<circle r="195" stroke-width="3" stroke-dasharray="84 222" />
<circle cx="195" r="6" fill="${red}"/><circle cx="-195" r="6" fill="${red}"/>
</g>
<circle r="144" fill="${bg}" stroke="${red}" stroke-width="2"/>
<image href="${avatar}" x="-136" y="-136" width="272" height="272" clip-path="url(#portrait)" preserveAspectRatio="xMidYMid slice"/>
</g>
</g>
<rect x="1" y="1" width="1278" height="478" rx="25" fill="none" stroke="${red}" stroke-opacity=".4" stroke-width="2"/>
</svg>`;
}
save("banner-light",banner(true));
save("banner-dark",banner(false));

const projects = [
  { slug: "session-recovery", title: "Session Recovery", description: "Restore your Windows workspace",
    icon: '<rect x="-50" y="-36" width="100" height="67" rx="8"/><path d="M-50 -17H50M-35 -26h1M-23 -26h1M-26 48h52M0 31v17M18 7a18 18 0 1 1-12-16M18 -12V7H0"/>' },
  { slug: "sonicsticker", title: "SonicSticker", description: "Sound stickers for WhatsApp",
    icon: '<path d="M-55 -7v14"/><path d="M-44 -19v38"/><path d="M-33 -32v64"/><path d="M-22 -16v32"/><path d="M-11 -28v56"/><path d="M0 -51v102"/><path d="M11 -35v70"/><path d="M22 -13v26"/><path d="M33 -25v50"/><path d="M44 -19v38"/><path d="M55 -6v12"/>' },
  { slug: "oncf-stop-tracker", title: "ONCF Live Map", description: "Live departures across Morocco",
    icon: '<rect x="-37" y="-51" width="74" height="83" rx="16"/><path d="M-37 -32H37M-37 1H37M0 -32V1M-20 16h3M17 16h3M-23 32l-15 20M23 32l15 20M-27 45h54"/>' },
  { slug: "shotforge", title: "shotforge", description: "Localized app store screenshots",
    icon: '<g transform="rotate(-12)"><rect x="-44" y="-48" width="59" height="94" rx="10"/><rect x="-14" y="-37" width="59" height="94" rx="10" fill="#121115"/><path d="M-1 32l13-21 10 13 8-8 6 16ZM11 45h9"/><circle cx="25" cy="-11" r="5"/></g>' },
];
for (const {slug, title, description, icon} of projects) {
  const repo = user.repositories.nodes.find(r => r.name === slug);
  if (!repo) throw Error("Missing public project: " + slug);
  const language = (repo.primaryLanguage?.name ?? "Code").replaceAll("&","&amp;").replaceAll("<","&lt;");
  save(slug, `<svg xmlns="http://www.w3.org/2000/svg" width="580" height="232" viewBox="0 0 580 232" font-family="Segoe UI,Arial,sans-serif" fill="#fffafd">
<title>${title} — ${description}</title>
<rect x="1" y="1" width="578" height="230" rx="14" fill="#121115" stroke="#41232e" stroke-width="2"/>
<g transform="translate(490 101)" stroke="#ff3558" fill="none">
<path d="M-58 -37v-19h19M39 -56h19v19M58 37v19H39M-39 56h-19V37" stroke-width="3"/>
<g transform="scale(.78)" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">${icon}</g>
</g>
<text x="28" y="45" font-family="${mono}" font-size="20" fill="#ff4564">❯ ~/${slug}</text>
<text x="27" y="104" font-size="39" font-weight="700" letter-spacing="-1">${title}</text>
<text x="29" y="145" font-size="23" fill="#cec4cb">${description}</text>
<circle cx="36" cy="196" r="6" fill="#ff3558"/>
<text x="52" y="203" font-family="${mono}" font-size="19" fill="#cec4cb">${language} · ★ ${repo.stargazerCount}</text>
<text x="525" y="204" font-size="28" fill="#ff3558">↗</text>
</svg>`);
}
