import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const data = JSON.parse(readFileSync(join(root, "data", "links.json"), "utf8"));
const template = readFileSync(join(root, "src", "index.template.html"), "utf8");

const TIKTOK =
  "M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z";

const X_PATH =
  "M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z";

function escapeText(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function escapeAttr(value) {
  return escapeText(value).replaceAll('"', "&quot;");
}

function httpsUrl(value, what) {
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`${what} is not a URL: ${value}`);
  }
  if (url.protocol !== "https:") {
    throw new Error(`${what} must be https: ${value}`);
  }
  return url.href;
}

function icon(platform) {
  if (platform === "youtube") {
    return `<svg viewBox="0 0 48 34" aria-hidden="true"><rect width="48" height="34" rx="8" fill="#ff0033"/><path d="M19 9.5v15l13-7.5-13-7.5z" fill="#fff"/></svg>`;
  }
  if (platform === "play") {
    return `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#ff2a2a"/><path d="M10.1 8.2v7.6l6.3-3.8-6.3-3.8z" fill="#fff"/></svg>`;
  }
  if (platform === "tiktok") {
    return `<svg viewBox="-1 -1 26 26" aria-hidden="true"><path fill="#25F4EE" transform="translate(-0.5 0.45)" d="${TIKTOK}"/><path fill="#FE2C55" transform="translate(0.5 -0.35)" d="${TIKTOK}"/><path fill="#fff" d="${TIKTOK}"/></svg>`;
  }
  if (platform === "x") {
    return `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="${X_PATH}"/></svg>`;
  }
  if (platform === "spotfund") {
    return `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.2" fill="none" stroke="currentColor" stroke-width="1.7"/><path fill="currentColor" d="M12 6.15 13.15 10.2 17.25 11.15 13.15 12.1 12 16.15 10.85 12.1 6.75 11.15 10.85 10.2Z"/></svg>`;
  }
  throw new Error(`Unknown platform: ${platform}`);
}

const chevron = `<span class="go" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span>`;

function card(link, { play = false } = {}) {
  const href = httpsUrl(link.href, link.label || "link");
  const platform = link.platform;
  const chip = play ? "play" : platform;
  const label = escapeText(link.label);
  return `<a class="card" href="${escapeAttr(href)}" rel="me"><span class="chip chip-${escapeAttr(chip)}" aria-hidden="true">${icon(chip)}</span><span class="label">${label}</span>${chevron}</a>`;
}

function latest(link) {
  const id = link.channelId;
  if (!id) return "";
  if (!/^UC[\w-]{20,}$/.test(id)) {
    throw new Error(`channelId must look like a YouTube channel id: ${id}`);
  }
  const playlist = `UU${id.slice(2)}`;
  const src = `https://www.youtube-nocookie.com/embed/videoseries?list=${playlist}`;
  const title = escapeAttr(`Latest uploads from ${link.label}`);
  return `<details class="latest"><summary>Latest uploads</summary><div class="frame"><iframe title="${title}" data-src="${src}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe></div></details>`;
}

function barcode() {
  const bars = [2, 1, 3, 1, 1, 4, 1, 2, 1, 3, 2, 1, 1, 2, 4, 1, 3, 1, 2, 1, 1, 3, 2, 1];
  let x = 0;
  const rects = [];
  bars.forEach((width, index) => {
    if (index % 2 === 0) {
      rects.push(`<rect x="${x.toFixed(1)}" y="0" width="${width}" height="28"/>`);
    }
    x += width + 1.4;
  });
  return `<svg class="barcode" viewBox="0 0 ${x.toFixed(1)} 28" aria-hidden="true" fill="currentColor">${rects.join("")}</svg>`;
}

function profile(profile) {
  const handleHref = httpsUrl(profile.handleHref, "handle");
  return `<p class="eyebrow">${escapeText(profile.siteName)}</p>
        <div class="avatar-frame">
          <img src="${escapeAttr(profile.avatar)}" width="512" height="512" alt="Neon geometric mark for Dr. Draco Borg, with triangles, a barcode, and the words Draco Borg." fetchpriority="high">
        </div>
        <h1 translate="no">
          <span class="stylized" aria-hidden="true">${escapeText(profile.displayName)}</span>
          <span class="plain">${escapeText(profile.plainName)}</span>
        </h1>
        <p class="handle"><a href="${escapeAttr(handleHref)}" rel="me">${escapeText(profile.handle)}</a></p>
        ${barcode()}
        <p class="tagline">${escapeText(profile.tagline)}</p>`;
}

let wantsLatest = false;

function section(section) {
  const id = escapeAttr(section.id);
  const title = escapeText(section.title);
  const items = section.links.map((link) => {
    const play = section.id === "youtube";
    const extra = latest(link);
    if (extra) wantsLatest = true;
    return `<li>${card(link, { play })}${extra}</li>`;
  });
  if (section.id === "youtube") {
    return `<section class="panel" aria-labelledby="${id}-title">
        <div class="panel-head">
          <h2 id="${id}-title"><span class="chip chip-youtube" aria-hidden="true">${icon("youtube")}</span> ${title}</h2>
        </div>
        <ul>
          ${items.join("\n          ")}
        </ul>
      </section>`;
  }
  return `<section class="block" aria-labelledby="${id}-title">
        <h2 id="${id}-title">${title}</h2>
        <ul>
          ${items.join("\n          ")}
        </ul>
      </section>`;
}

const profileData = data.profile;
const canonical = httpsUrl(profileData.url, "profile.url");
const title = `${profileData.plainName} · ${profileData.siteName}`;
const description = profileData.description;
const image = `${canonical.replace(/\/$/, "")}/assets/og.jpg`;
const imageAlt = "Dr. Draco Borg, Draco Borg's Hord";

const sameAs = [];
for (const sectionData of data.sections) {
  for (const link of sectionData.links) {
    sameAs.push(httpsUrl(link.href, link.label));
  }
}

const jsonld = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "Person",
  name: profileData.plainName,
  alternateName: ["Drena Borg", profileData.displayName],
  url: canonical,
  image: `${canonical.replace(/\/$/, "")}/assets/avatar.jpg`,
  description,
  sameAs,
}).replaceAll("<", "\\u003c");

const linksHtml = data.sections.map(section).join("\n      ");
const extra = wantsLatest ? `<script src="/js/latest.js"></script>` : "";

const html = template
  .replaceAll("__TITLE__", escapeText(title))
  .replaceAll("__DESCRIPTION__", escapeAttr(description))
  .replaceAll("__CANONICAL__", escapeAttr(canonical))
  .replaceAll("__OG_IMAGE__", escapeAttr(image))
  .replaceAll("__OG_ALT__", escapeAttr(imageAlt))
  .replaceAll("__PROFILE__", profile(profileData))
  .replaceAll("__LINKS__", linksHtml)
  .replaceAll("__JSONLD__", jsonld)
  .replaceAll("__EXTRA__", extra);

writeFileSync(join(root, "index.html"), html);
console.log(`Wrote index.html (${html.length} bytes)${wantsLatest ? " with latest-upload embeds" : ""}`);
