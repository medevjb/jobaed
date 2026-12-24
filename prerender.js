import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { rendered } from './.ssr/render.js';
import content from './src/content.json' with { type: 'json' };

const origin = 'https://jobaed.vercel.app';
const template = readFileSync('dist/index.html', 'utf8');
const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const author = {
    '@type': 'Person', '@id': origin + '/#person', name: content.siteSettings.meta.copyright_name,
    url: origin + '/', jobTitle: 'Senior Backend Engineer',
    image: origin + content.heroSettings.portrait_image,
    sameAs: content.socialLinks.map(link => link.url).filter(url => url.startsWith('https://')),
};
const site = { '@type': 'WebSite', '@id': origin + '/#website', url: origin + '/', name: author.name };
for (const { path, markup, title, description, post } of rendered) {
    const url = origin + path;
    const page = {
        '@type': post ? 'BlogPosting' : path === '/' ? 'ProfilePage' : 'Blog',
        url, name: title, description, isPartOf: { '@id': site['@id'] },
        ...(post ? { headline: post.title, datePublished: post.date, author, mainEntityOfPage: url }
            : path === '/' ? { mainEntity: author } : { author, blogPost: rendered.filter(item => item.post).map(item => ({
                '@type': 'BlogPosting', headline: item.post.title, url: origin + item.path,
            })) }),
    };
    const schema = JSON.stringify({ '@context': 'https://schema.org', '@graph': [site, page] }).replaceAll('<', '\\u003c');
    const head = `<title>${escape(title)}</title>
    <meta name="description" content="${escape(description)}">
    <link rel="canonical" href="${url}">
    <meta property="og:type" content="${post ? 'article' : 'website'}">
    <meta property="og:site_name" content="${author.name}">
    <meta property="og:title" content="${escape(title)}">
    <meta property="og:description" content="${escape(description)}">
    <meta property="og:url" content="${url}">
    <meta property="og:image" content="${author.image}">
    <meta name="twitter:card" content="summary">
    <script type="application/ld+json">${schema}</script>`;
    const html = template.replace('<title>Portfolio</title>', () => head)
        .replace('<div id="root"></div>', () => `<div id="root">${markup}</div>`);
    mkdirSync('dist' + path, { recursive: true });
    writeFileSync('dist' + path + 'index.html', html);
}
const urls = rendered.map(({ path }) => `  <url><loc>${origin}${path}</loc></url>`).join('\n');
writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`);
