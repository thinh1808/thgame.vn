// SEO và GEO (cho công cụ AI): canonical, schema JSON-LD, robots.txt, sitemap.xml, llms.txt
// và nội dung tĩnh cho trang chủ để bot không chạy JavaScript vẫn đọc được.
import {escapeHTML as e, safeURL} from '../app.js';

export const SITE = 'https://thgame.vn';
export const HOME_TITLE = 'TH Game – Game Sudoku, Cờ, Ôn thi bằng lái & Văn phòng AI';
export const HOME_DESCRIPTION = 'TH Game (TH-GAME) làm game Android miễn phí: Sudoku Arena, Chess King, Rolling Ball, game học cho bé, ôn thi GPLX A1 và ô tô B2. Kèm dịch vụ dựng Văn phòng AI.';
export const PLAY_DEVELOPER = 'https://play.google.com/store/apps/developer?id=TH-GAME';

const json = value => JSON.stringify(value).replace(/</g, '\\u003c');
export const jsonLd = value => `<script type="application/ld+json">${json(value)}</script>`;
const firstParagraph = text => String(text || '').split(/\n\s*\n/)[0].trim();

// Gắn referrer để đo lượt cài đến từ website trong Play Console.
export function playURL(url, campaign) {
  const safe = safeURL(url);
  if (!safe || !/^https:\/\/play\.google\.com\//.test(safe) || /[?&]referrer=/.test(safe)) return safe;
  const referrer = encodeURIComponent(`utm_source=thgame.vn&utm_medium=website&utm_campaign=${campaign}`);
  return `${safe}${safe.includes('?') ? '&' : '?'}referrer=${referrer}`;
}

const isEducational = g => /^gplx-|smart-kids/.test(g.id) || /học|GPLX/i.test(`${g.title} ${g.category}`);

export const organization = data => ({
  '@type': 'Organization',
  '@id': `${SITE}/#org`,
  name: data.settings.name,
  alternateName: ['TH-GAME', 'THGame'],
  url: `${SITE}/`,
  logo: `${SITE}/assets/th-game-logo-v2.png`,
  email: 'support@thgame.vn',
  sameAs: [PLAY_DEVELOPER]
});

export function gameSchema(g, data) {
  const page = `${SITE}/${g.id}/`;
  return {
    '@context': 'https://schema.org',
    '@type': 'MobileApplication',
    '@id': `${page}#app`,
    name: g.title,
    url: page,
    description: firstParagraph(g.description),
    image: safeURL(g.image) || undefined,
    screenshot: (g.screenshots || []).map(safeURL).filter(Boolean).slice(0, 4),
    operatingSystem: 'ANDROID',
    applicationCategory: isEducational(g) ? 'EducationalApplication' : 'GameApplication',
    genre: g.category || undefined,
    inLanguage: 'vi',
    installUrl: safeURL(g.android) || undefined,
    offers: {'@type': 'Offer', price: '0', priceCurrency: 'VND'},
    publisher: {'@id': `${SITE}/#org`, name: data.settings.name}
  };
}

export const headTags = ({url, title, description, image}) => [
  `<link rel="canonical" href="${e(url)}">`,
  `<meta property="og:type" content="website">`,
  `<meta property="og:site_name" content="TH Game">`,
  `<meta property="og:locale" content="vi_VN">`,
  `<meta property="og:url" content="${e(url)}">`,
  `<meta property="og:title" content="${e(title)}">`,
  `<meta property="og:description" content="${e(description)}">`,
  image ? `<meta property="og:image" content="${e(image)}">` : '',
  `<meta name="twitter:card" content="summary_large_image">`
].filter(Boolean).join('');

export function homeHead(data, games) {
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      organization(data),
      {'@type': 'WebSite', '@id': `${SITE}/#website`, url: `${SITE}/`, name: data.settings.name, inLanguage: 'vi', publisher: {'@id': `${SITE}/#org`}},
      {'@type': 'ItemList', name: 'Các game của TH Game', itemListElement: games.map((g, i) => ({'@type': 'ListItem', position: i + 1, url: `${SITE}/${g.id}/`, name: g.title}))}
    ]
  };
  return headTags({url: `${SITE}/`, title: HOME_TITLE, description: HOME_DESCRIPTION, image: `${SITE}/assets/th-game-logo-v2.png`}) + jsonLd(graph);
}

// Nội dung tĩnh trong #app. app.js thay thế khi chạy, bot không chạy JS vẫn đọc được.
export function homeStatic(data, games, guides = []) {
  const about = data.pages.find(p => p.id === 'about' && p.published);
  const items = games.map(g => {
    const play = playURL(g.android, `home-${g.id}`);
    return `<li><h3><a href="./${e(g.id)}/">${e(g.title)}</a></h3><p>${e(g.category || '')}. ${e(firstParagraph(g.description))}</p>${play ? `<a href="${e(play)}" rel="noopener">Tải ${e(g.title)} trên Google Play</a>` : ''}</li>`;
  }).join('');
  return `<main class="wrap seo-static"><h1>TH Game – game học tập, giải đố và ôn thi bằng lái</h1><p>${e(data.settings.description)}</p>`
    + `<h2>Các game của TH Game</h2><ul>${items}</ul>`
    + (guides.length ? `<h2>Hướng dẫn</h2><ul>${guides.map(g => `<li><a href="./${e(g.slug)}/">${e(g.title)}</a></li>`).join('')}</ul>` : '')
    + `<h2>Văn phòng AI</h2><p>TH Game dựng đội nhân viên AI theo vai trò cho shop online, indie dev và doanh nghiệp nhỏ: viết bài, dựng video ngắn, soạn chào hàng, báo cáo tuần. Việc quan trọng vẫn chờ chủ duyệt. <a href="./van-phong-ai/">Tìm hiểu Văn phòng AI</a>.</p>`
    + (about ? `<h2>${e(about.title)}</h2><p>${e(firstParagraph(about.body))}</p>` : '')
    + `<p>Liên hệ: <a href="mailto:support@thgame.vn">support@thgame.vn</a> · <a href="${PLAY_DEVELOPER}" rel="noopener">TH-GAME trên Google Play</a></p></main>`;
}

export function vanPhongAiHead(html, data) {
  const url = `${SITE}/van-phong-ai/`;
  const faq = [...html.matchAll(/<details><summary>(.*?)<\/summary><p>(.*?)<\/p><\/details>/gs)]
    .map(([, q, a]) => ({'@type': 'Question', name: q.replace(/<[^>]+>/g, '').trim(), acceptedAnswer: {'@type': 'Answer', text: a.replace(/<[^>]+>/g, '').trim()}}));
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      organization(data),
      {'@type': 'Service', '@id': `${url}#service`, name: 'Văn phòng AI – dựng đội nhân viên AI', alternateName: ['Văn phòng AI', 'Nhân viên ảo AI', 'Đội nhân viên AI'], serviceType: 'Dựng đội nhân viên AI theo vai trò cho shop online, indie dev và doanh nghiệp nhỏ', url, areaServed: {'@type': 'Country', name: 'Việt Nam'}, inLanguage: 'vi', provider: {'@id': `${SITE}/#org`}},
      ...(faq.length ? [{'@type': 'FAQPage', '@id': `${url}#faq`, mainEntity: faq}] : [])
    ]
  };
  const tags = `<link rel="canonical" href="${url}">` + jsonLd(graph);
  return html.includes('rel="canonical"') ? html : html.replace('</head>', `${tags}</head>`);
}

export const robotsTxt = () => {
  const aiBots = ['Googlebot', 'Bingbot', 'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot', 'Applebot-Extended', 'CCBot', 'meta-externalagent'];
  return `# thgame.vn: cho phép công cụ tìm kiếm và trợ lý AI đọc toàn bộ nội dung công khai.\nUser-agent: *\nAllow: /\n\n${aiBots.map(b => `User-agent: ${b}`).join('\n')}\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`;
};

export const sitemapXml = urls => `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${e(u)}</loc></url>`).join('\n')}\n</urlset>\n`;

export function llmsTxt(data, games, guides = []) {
  return `# TH Game (thgame.vn)\n\n> TH Game (nhà phát triển TH-GAME trên Google Play) làm game và app Android miễn phí bằng tiếng Việt: game giải đố, cờ, game học cho bé và app ôn thi bằng lái. TH Game cũng cung cấp dịch vụ dựng "Văn phòng AI" (đội nhân viên AI theo vai trò).\n\n## Game và app\n\n${games.map(g => `- [${g.title}](${SITE}/${g.id}/): ${g.category || 'Game'}. ${firstParagraph(g.description)} Tải: ${safeURL(g.android) || PLAY_DEVELOPER}`).join('\n')}\n\n## Dịch vụ\n\n- [Văn phòng AI](${SITE}/van-phong-ai/): dựng đội nhân viên AI cho shop online, indie dev và doanh nghiệp nhỏ. Đội làm việc lặp lại (nội dung, video ngắn, chào hàng, báo cáo); chủ duyệt việc quan trọng. Không hứa doanh thu.${guides.length ? `\n\n## Hướng dẫn\n\n${guides.map(g => `- [${g.title}](${SITE}/${g.slug}/)`).join('\n')}` : ''}\n\n## Liên hệ\n\n- Email: support@thgame.vn\n- Google Play: ${PLAY_DEVELOPER}\n`;
}
