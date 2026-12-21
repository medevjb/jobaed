import { readFileSync, writeFileSync } from 'node:fs';
import { markup } from './.ssr/render.js';
import content from './src/content.json' with { type: 'json' };

const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const { title, description } = content.siteSettings.meta;
const html = readFileSync('dist/index.html', 'utf8')
    .replace('<title>Portfolio</title>', () => `<title>${escape(title)}</title>
    <meta name="description" content="${escape(description)}">`)
    .replace('<div id="root"></div>', () => `<div id="root">${markup}</div>`);
writeFileSync('dist/index.html', html);
