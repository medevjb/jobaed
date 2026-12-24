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
    description: content.heroSettings.intro,
    homeLocation: { '@type': 'City', name: 'Dhaka', containedInPlace: { '@type': 'Country', name: 'Bangladesh' } },
    knowsAbout: ['Laravel', 'PHP', 'MySQL', 'React', 'API design', 'Real-time applications'],
    sameAs: content.socialLinks.map(link => link.url).filter(url => url.startsWith('https://')),
};
const site = { '@type': 'WebSite', '@id': origin + '/#website', url: origin + '/', name: author.name, publisher: { '@id': author['@id'] } };
for (const { path, markup, title, description, post } of rendered) {
    const url = origin + path;
    const image = post ? origin + post.image : author.image;
    const page = {
        '@type': post?.reading ? 'Article' : post ? 'BlogPosting' : path === '/' ? 'ProfilePage' : 'Blog',
        url, name: title, description, inLanguage: 'en', isPartOf: { '@id': site['@id'] },
        ...(post ? { headline: post.title, image, datePublished: post.date, author, mainEntityOfPage: url }
            : path === '/' ? { mainEntity: author, primaryImageOfPage: { '@type': 'ImageObject', url: author.image } } : { author, blogPost: rendered.filter(item => item.post && !item.post.reading).map(item => ({
                '@type': 'BlogPosting', headline: item.post.title, url: origin + item.path,
            })) }),
    };
    const graph = [site, page];
    if (post) graph.push({
        '@type': 'BreadcrumbList',
        itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: origin + '/' },
            { '@type': 'ListItem', position: 2, name: post.reading ? 'Projects' : 'Blog', item: origin + (post.reading ? '/#projects' : '/blog/') },
            { '@type': 'ListItem', position: 3, name: post.title, item: url },
        ],
    });
    const schema = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c');
    const head = `<title>${escape(title)}</title>
    <meta name="author" content="${escape(author.name)}">
    <meta name="description" content="${escape(description)}">
    <link rel="canonical" href="${url}">
    <meta property="og:type" content="${post ? 'article' : 'website'}">
    <meta property="og:site_name" content="${author.name}">
    <meta property="og:title" content="${escape(title)}">
    <meta property="og:description" content="${escape(description)}">
    <meta property="og:url" content="${url}">
    <meta property="og:image" content="${image}">
    <meta property="og:image:alt" content="${escape(post?.alt ?? author.name)}">
    <meta name="twitter:card" content="${post ? 'summary_large_image' : 'summary'}">
    <meta name="robots" content="max-image-preview:large">
    <link rel="alternate" type="application/rss+xml" title="Jobaed Bhuiyan – Engineering notes" href="${origin}/feed.xml">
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

const feedItems = rendered.filter(item => item.post && !item.post.reading).map(({ post, path }) => `
    <item>
        <title>${escape(post.title)}</title>
        <link>${origin}${path}</link>
        <guid>${origin}${path}</guid>
        <description>${escape(post.description)}</description>
        <pubDate>${new Date(post.date).toUTCString()}</pubDate>
    </item>`).join('');
writeFileSync('dist/feed.xml', `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
    <title>Jobaed Bhuiyan – Engineering notes</title>
    <link>${origin}/blog/</link>
    <description>Laravel, Next.js and MySQL engineering articles.</description>${feedItems}
</channel></rss>
`);

// Fail the deployment if a route loses its metadata or a local cover is missing.
for (const key of ['path', 'title', 'description']) {
    const values = rendered.map(page => page[key]);
    if (values.some(value => !value) || new Set(values).size !== values.length) {
        throw new Error('Missing or duplicate page ' + key);
    }
}
for (const { path, post } of rendered) {
    const html = readFileSync('dist' + path + 'index.html', 'utf8');
    if (html.match(/<h1\b/g)?.length !== 1 || !html.includes(`rel="canonical" href="${origin}${path}"`)) {
        throw new Error('Invalid heading or canonical URL on ' + path);
    }
    if (post && (!post.alt || !readFileSync('dist' + post.image).length)) {
        throw new Error('Missing blog cover on ' + path);
    }
}
