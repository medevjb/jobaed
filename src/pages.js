import { studies } from './studies';
import content from './content.json';
import { posts, pageSize, blogPath } from './posts.js';

export const pages = [
    { path: '/', ...content.siteSettings.meta },
    {
        path: '/blog/', number: 1,
        title: 'Laravel, MySQL and API Design Blog | Jobaed Bhuiyan',
        description: 'Backend engineering notes by Jobaed Bhuiyan, with Laravel and MySQL examples for live auctions, booking systems and activity feeds.',
    },
    ...Array.from({ length: Math.ceil(posts.length / pageSize) - 1 }, (_, index) => ({
        number: index + 2, path: blogPath(index + 2),
        title: `Engineering notes – Page ${index + 2} | Jobaed Bhuiyan`,
        description: `Page ${index + 2} of Jobaed Bhuiyan’s blog. Browse older articles on Laravel, API design and MySQL with practical examples.`,
    })),
    ...[...studies, ...posts].map(post => ({
        path: post.path, post, title: post.title + ' | Jobaed Bhuiyan', description: post.description,
    })),
];
