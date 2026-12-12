import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const login = "Bilalmesk";
const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN;
if (!token) {
  console.error("Missing GH_TOKEN / GITHUB_TOKEN");
  process.exit(1);
}

const query = /* GraphQL */ `
  query ($login: String!) {
    user(login: $login) {
      contributionsCollection {
        contributionCalendar {
          totalContributions
        }
      }
    }
  }
`;

const gql = await fetch("https://api.github.com/graphql", {
  method: "POST",
  headers: {
    Authorization: `bearer ${token}`,
    "Content-Type": "application/json",
    "User-Agent": "bilalmesk-profile-hero",
  },
  body: JSON.stringify({ query, variables: { login } }),
});

if (!gql.ok) {
  console.error(`GitHub API ${gql.status}: ${await gql.text()}`);
  process.exit(1);
}

const payload = await gql.json();
if (payload.errors) {
  console.error(JSON.stringify(payload.errors, null, 2));
  process.exit(1);
}

const contributions = payload.data.user.contributionsCollection.contributionCalendar.totalContributions;

function build(dark) {
  const sky = dark ? ['#100e20','#451632','#fc5446'] : ['#fff6df','#ffc99d','#ff7359'];
  const ink = dark ? '#fff6ed' : '#291327';
  const layers = dark ? ['#ba3645','#79213a','#401630','#190f23'] : ['#ef674d','#c33841','#78263d','#33152e'];
  let seed = 713;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const repeat = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('');
  const ridges = layers.map((fill,i) => {
    const y = x => Math.round(288+i*29 - Math.max(0,x-535)*.095 - 37*Math.cos(x/73+i*2) - 12*Math.cos(x/21+i) - 6*rand());
    const line = repeat(151,k => ' '+k*8+','+y(k*8));
    const forest = i<2 ? '' : repeat(260, k => {
      const x = Math.floor(k*4.65), h = Math.round((8+rand()*37)*(i-1));
      return '<use href="#pine" transform="translate('+x+' '+(y(x)+9)+') scale('+h/100+')"/>';
    });
    return '<g fill="'+fill+'"><path d="M0 400 L'+line+' L1200 400Z"/>'+forest+'</g>';
  }).join('\n');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 400" width="1200" height="400">
<title>Meskine Morty · @Bilalmesk</title>
<defs>
  <linearGradient id="sky" x2="0" y2="1">${sky.map((c,i)=>`<stop offset="${i/2}" stop-color="${c}"/>`).join('')}</linearGradient>
  <linearGradient id="sun" x2="0" y2="1"><stop stop-color="#fff4ac"/><stop offset="1" stop-color="#ff392c"/></linearGradient>
  <radialGradient id="glow"><stop stop-color="#ff662d"/><stop offset="1" stop-color="#ff5722" stop-opacity="0"/></radialGradient>
  <clipPath id="frame"><rect width="1200" height="400" rx="24"/></clipPath>
  <clipPath id="disc"><circle cx="954" cy="178" r="124"/></clipPath>
  <path id="pine" d="M0 -100L-11 -64L-5 -68L-17 -44L-9 -49L-23 -20L-13 -26L-28 0H28L13 -26L23 -20L9 -49L17 -44L5 -68L11 -64Z"/>
</defs>
<g clip-path="url(#frame)">
<rect width="1200" height="400" fill="url(#sky)"/>
<circle cx="954" cy="178" r="406" fill="url(#glow)"/>
${repeat(95,()=>`<circle cx="${Math.floor(rand()*1200)}" cy="${Math.floor(rand()*210)}" r="${rand()>.9?1.9:.9}" fill="white" opacity=".6"/>`)}
<g clip-path="url(#disc)" fill="url(#sun)"><path d="M820 45h270v101H820Z${repeat(10,i=>`M820 ${149+16*i}h270v${14-i}H820Z`)}"/></g>
${ridges}
<g fill="${ink}" font-family="Segoe UI,Arial,sans-serif">
<text x="62" y="86" font-family="Consolas,monospace" font-size="24" letter-spacing="3">@Bilalmesk</text>
<text x="57" y="176" font-weight="800" font-size="86" letter-spacing="-4">Meskine Morty</text>
<text x="63" y="224" font-size="26" font-weight="500">Automation · Media tools · Reverse engineering</text>
</g>
<text x="61" y="366" fill="#fff3e8" font-size="21" font-family="Consolas,monospace" letter-spacing="1">${contributions} contributions / 12 months</text>
</g></svg>`;
}

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
for (const theme of ["dark","light"]) {
  writeFileSync(join(root,"assets","banner-"+theme+".svg"), build(theme==="dark")+"\n");
}
