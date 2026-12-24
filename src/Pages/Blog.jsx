import { useState } from 'react';
import { pages } from '../pages';
import MainLayout from '../Layouts/MainLayout';
import content from '../content.json';
import { posts, pageSize, blogPath } from '../posts';

const topics = ['All', 'Laravel', 'Next.js', 'AI', 'MySQL', 'API design', 'Queues'];
const formatDate = date => new Date(date).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC',
});

function PostList({ items, heading: Heading = 'h3', eager = false }) {
    return <ul className="post-list">
        {items.map((post, i) => <li key={post.slug}>
            <a href={post.path}>
                <img src={post.image} alt="" width="1672" height="941" loading={eager && i < 3 ? 'eager' : 'lazy'} />
                <div className="post-body">
                    <span className="post-topic">{post.topic}</span>
                    <Heading>{post.title}</Heading>
                    <p>{post.description}</p>
                    <div className="post-meta"><time dateTime={post.date}>{formatDate(post.date)}</time><span>Read article ↗</span></div>
                </div>
            </a>
        </li>)}
    </ul>;
}

export function BlogPreview() {
    return <section className="container writing" aria-labelledby="writing-heading">
        <div className="writing-heading">
            <h2 className="section-title" id="writing-heading">Latest <span className="gradient-text">articles</span></h2>
            <a href="/blog/">All articles →</a>
        </div>
        <PostList items={posts.slice(0, 3)} />
    </section>;
}

function Pagination({ current, total, onPage }) {
    if (total < 2) return null;
    function control(number, label, rel) {
        const active = current === number;
        const props = {
            'aria-label': rel ? (rel === 'prev' ? 'Previous page' : 'Next page') : 'Page ' + number,
            'aria-current': active ? 'page' : undefined,
            children: label,
        };
        if (number < 1 || number > total) return <span aria-disabled="true">{label}</span>;
        if (onPage) return <button {...props} onClick={() => onPage(number)} />;
        return <a {...props} rel={rel} href={blogPath(number)} />;
    }
    return <nav className="post-pages" aria-label="Article pages">
        {control(current - 1, '← Prev', 'prev')}
        {Array.from({ length: total }, (_, i) => <div key={i}>{control(i + 1, i + 1)}</div>)}
        {control(current + 1, 'Next →', 'next')}
    </nav>;
}

function BlogIndex({ number }) {
    const [current, setCurrent] = useState(number);
    function firstPage() {
        if (location.pathname !== '/blog/') {
            const index = pages.find(page => page.path === '/blog/');
            history.replaceState(null, '', index.path);
            document.title = index.title;
            const canonical = document.querySelector('link[rel="canonical"]');
            if (canonical) canonical.href = index.path;
        }
        setCurrent(1);
    }
    const [query, setQuery] = useState('');
    const [topic, setTopic] = useState('All');
    const terms = query.toLowerCase().trim().split(/\s+/);
    const items = posts.filter(post => {
        const text = [post.title, post.topic, post.description, post.intro, ...post.sections.flat()].join(' ').toLowerCase();
        return (topic === 'All' || post.topic.split(' · ').includes(topic)) && terms.every(term => term === 'ai' ? /\bai\b/.test(text) : text.includes(term));
    });
    const reset = () => { firstPage(); setQuery(''); setTopic('All'); };
    const start = (current - 1) * pageSize;
    const filtered = query.trim() || topic !== 'All';
    function changeFilteredPage(next) {
        setCurrent(next);
        document.getElementById('results').focus();
    }
    return <>
        <div className="blog-intro">
            <span className="section-subtitle-badge">Jobaed Bhuiyan / Blog</span>
            <h1>Engineering <span className="gradient-text">notes</span></h1>
            <p>Practical lessons from building Laravel APIs, real-time apps and MySQL-backed products.</p>
            <label className="post-search">
                <i className="fas fa-search" aria-hidden="true" />
                <input type="search" aria-label="Search articles" placeholder="Search articles, tools or code…" value={query} onChange={event => { firstPage(); setQuery(event.target.value); }} />
            </label>
            <div className="post-filters" role="group" aria-label="Filter by topic">
                {topics.map(name => <button key={name} aria-pressed={name === topic} onClick={() => { firstPage(); setTopic(name); }}>{name}</button>)}
            </div>
        </div>
        <div className="writing-heading">
            <span role="status" id="results" tabIndex={-1}>{items.length > pageSize && `${start + 1}–${Math.min(start + pageSize, items.length)} of `}{items.length} {items.length === 1 ? 'article' : 'articles'}</span>
            <a href="/feed.xml"><i className="fas fa-rss" aria-hidden="true" /> RSS feed</a>
        </div>
        {items.length ? <PostList items={items.slice(start, start + pageSize)} heading="h2" eager /> :
            <div className="post-empty"><p>No articles match this search and topic.</p><button onClick={reset}>Show all articles</button></div>}
        <Pagination current={current} total={Math.ceil(items.length / pageSize)}
            onPage={filtered ? changeFilteredPage : undefined} />
    </>;
}

function Article({ post }) {
    const sections = post.sections.map(([title, first, second, code], index) => ({
        id: `section-${index + 1}`, title, first, second, code,
    }));
    return <>
        <article className="article">
            <nav className="article-crumbs" aria-label="Breadcrumb">
                <a href="/">Home</a> / {post.reading ? <a href="/#projects">Projects</a> : <a href="/blog/">Blog</a>} / <span>{post.topic}</span>
            </nav>
            <header className="article-hero">
                <div>
                    <h1>{post.title}</h1>
                    <div className="byline">
                        <a href="/" rel="author">{content.siteSettings.meta.copyright_name}</a>
                        <time dateTime={post.date}>{formatDate(post.date)}</time>
                    </div>
                </div>
                <img style={post.reading ? {objectFit: 'cover', objectPosition: 'top', aspectRatio: '16/9', height: 'auto'} : undefined} src={post.image} alt={post.alt} width="1672" height="941" fetchPriority="high" />
            </header>
            <div className="article-layout">
                <nav className="article-index" aria-label="On this page">
                    <strong>On this page</strong>
                    <ol>{sections.map(section => <li key={section.id}>
                        <a href={`#${section.id}`}>{section.title}</a>
                    </li>)}</ol>
                </nav>
                <div className="article-copy">
                    <p>{post.intro}</p>
                    {sections.map(({ id, title, first, second, code }) => <section id={id} key={id}>
                        <h2>{title}</h2>
                        <p>{first}</p><p>{second}</p>
                        {code && <pre tabIndex={0}><code>{code}</code></pre>}
                    </section>)}
                    {post.references && <div className="article-references">
                        <h2>Further reading</h2>
                        {post.references.map(([name, url]) => <a key={url} href={url}>{name} ↗</a>)}
                    </div>}
                    <div className="article-actions">
                        <a className="btn btn-primary" href="/#contact">Discuss a project</a>
                        <a href="/#projects">View projects →</a>
                    </div>
                </div>
            </div>
        </article>
        <div className="writing-heading">
            <h2 className="section-title">More <span className="gradient-text">articles</span></h2>
            <a href="/blog/">All articles →</a>
        </div>
        <PostList items={posts.filter(item => item !== post).slice(0, 3)} />
    </>;
}

export default function Blog({ post, number }) {
    return <MainLayout {...content} blog>
        <div className="blog-page" id="top">
            <div className="container writing">{post ? <Article post={post} /> : <BlogIndex number={number} />}</div>
        </div>
    </MainLayout>;
}
