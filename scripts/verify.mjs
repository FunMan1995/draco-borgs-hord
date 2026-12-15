import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const data = JSON.parse(readFileSync(join(root, "data", "links.json"), "utf8"));
const html = readFileSync(join(root, "index.html"), "utf8");
const css = readFileSync(join(root, "css", "styles.css"), "utf8");
const failures = [];

function fail(message) {
  failures.push(message);
}

const expected = [
  ["Dr.🐲Draco☯Borg's⚠spot.fund💸", "https://spot.fund/MusicJourneyForward"],
  ["Dr.🐲Draco☯Borg's⚠TickTok⏱️", "https://www.tiktok.com/@doctordracoborg"],
  ["Dr.🐲Draco☯Borg's⚠Voice🔊", "https://www.youtube.com/@dr.dracoborgsvoice"],
  ["Dr.🐲Draco☯Borg's⚠Games🕹️", "https://www.youtube.com/@dr.dracoborggames"],
  ["Dr.🐲Drena☯Borg⚠youtube", "https://www.youtube.com/@Dr_Drena_Borg"],
  ["Draco_Borg_X", "https://x.com/Draco_Borg"],
];

const flat = data.sections.flatMap((section) => section.links.map((link) => [link.label, link.href]));
if (JSON.stringify(flat) !== JSON.stringify(expected)) {
  fail("data/links.json does not match the six official labels and URLs, in order");
}

const channelIds = {
  "https://www.youtube.com/@dr.dracoborgsvoice": "UCKyIk5pziSHjPnjiHP1U4PQ",
  "https://www.youtube.com/@dr.dracoborggames": "UC74wNFrwrd9NqKRq5jrTjag",
  "https://www.youtube.com/@Dr_Drena_Borg": "UCwXsbr9HCq_0bYUjya3nmlA",
};

const youtube = data.sections.find((section) => section.id === "youtube");
if (!youtube || youtube.links.length !== 3 || !youtube.links.every((link) => link.platform === "youtube")) {
  fail("YouTube links are not grouped in one section of three");
}

for (const link of youtube?.links ?? []) {
  const expectedId = channelIds[link.href];
  if (link.channelId !== expectedId) {
    fail(`${link.href} channelId is ${link.channelId}, expected ${expectedId}`);
  }
  const playlist = `UU${expectedId.slice(2)}`;
  const embed = `https://www.youtube-nocookie.com/embed/videoseries?list=${playlist}`;
  if (!html.includes(`data-src="${embed}"`)) {
    fail(`Missing latest-uploads embed for ${playlist}`);
  }
  if (new RegExp(`<iframe[^>]*\\ssrc="${embed.replaceAll("/", "\\/")}"`).test(html)) {
    fail(`Latest uploads for ${playlist} loads before it is opened`);
  }
}

if (!html.includes('<script src="/js/latest.js"></script>')) {
  fail("latest.js is not included");
}
if ((html.match(/<details class="latest">/g) ?? []).length !== 3) {
  fail("Expected three Latest uploads controls");
}

const nav = html.split('<nav id="links"')[1]?.split("</nav>")[0] ?? "";
if (!nav) fail("index.html is missing the links nav");

const labels = [...nav.matchAll(/<span class="label">([^<]*)<\/span>/g)].map((match) => match[1]);
const hrefs = [...nav.matchAll(/<a class="card" href="([^"]+)"/g)].map((match) => match[1]);
if (JSON.stringify(labels) !== JSON.stringify(expected.map((pair) => pair[0]))) {
  fail(`Rendered labels differ:\n${labels.join("\n")}`);
}
if (JSON.stringify(hrefs) !== JSON.stringify(expected.map((pair) => pair[1]))) {
  fail(`Rendered hrefs differ:\n${hrefs.join("\n")}`);
}

if (!html.includes(data.profile.displayName)) fail("Stylized display name is missing");
if (!html.includes(data.profile.plainName)) fail("Plain name is missing");
if (!html.includes('rel="canonical" href="https://draco-borgs-hord.net/"')) fail("Canonical URL is missing");
if (!html.includes('property="og:image" content="https://draco-borgs-hord.net/assets/og.jpg"')) {
  fail("Open Graph image URL is missing");
}
if (!html.includes('name="twitter:card" content="summary_large_image"')) fail("Twitter card is missing");

const banned = ["googletagmanager", "google-analytics", "gtag(", "fbq(", "facebook.net", "doubleclick", "plausible", "umami", "hotjar"];
const bundle = `${html}\n${css}`;
for (const needle of banned) {
  if (bundle.toLowerCase().includes(needle)) fail(`Tracking snippet found: ${needle}`);
}

const localRefs = [...html.matchAll(/(?:src|href)="(\/[^"]+)"/g)].map((match) => match[1].split("?")[0]);
for (const ref of localRefs) {
  if (ref.startsWith("/#")) continue;
  const file = join(root, ref);
  if (!existsSync(file)) fail(`Missing file for ${ref}`);
}

const cname = readFileSync(join(root, "CNAME"), "utf8").trim();
if (cname !== "draco-borgs-hord.net") fail(`CNAME is ${JSON.stringify(cname)}`);

if (!existsSync(join(root, ".github", "workflows", "pages.yml"))) fail("GitHub Pages workflow is missing");

if (failures.length) {
  console.error(failures.map((item) => `- ${item}`).join("\n"));
  process.exit(1);
}

console.log("Verified 6 links, 3 latest-upload embeds, metadata, assets, CNAME, and no tracking snippets.");
