import content from './content.json';
import { posts } from './posts.js';

export const pages = [
    { path: '/', ...content.siteSettings.meta },
    {
        path: '/blog/',
        title: 'Laravel, MySQL and API Design Blog | Jobaed Bhuiyan',
        description: 'Backend engineering notes by Jobaed Bhuiyan, with Laravel and MySQL examples for live auctions, booking systems and activity feeds.',
    },
    ...posts.map(post => ({
        path: post.path, post, title: post.title + ' | Jobaed Bhuiyan', description: post.description,
    })),
];
