import MainLayout from '../Layouts/MainLayout';
import content from '../content.json';
import { posts } from '../posts';

function PostList({ items }) {
    return <ul className="post-list">
        {items.map(post => <li key={post.slug}>
            <a href={post.path}>
                <span className="post-topic">{post.topic}</span>
                <h3>{post.title} <span aria-hidden="true">↗</span></h3>
                <p>{post.description}</p>
            </a>
        </li>)}
    </ul>;
}

export function BlogPreview() {
    return <section className="container writing" aria-labelledby="writing-heading">
        <h2 className="section-title" id="writing-heading">From the <a href="/blog/">blog</a></h2>
        <PostList items={posts.slice(0, 3)} />
    </section>;
}

export default function Blog({ post }) {
    return <MainLayout {...content} blog>
        <div className="container writing blog-page" id="top">
            {post ? <>
                <article>
                    <a href="/blog/">← All articles</a>
                    <h1>{post.title}</h1>
                    <div className="byline"><a href="/#about">Jobaed Bhuiyan</a> · <time dateTime={post.date}>{post.date}</time> · {post.topic}</div>
                    <p>{post.intro}</p>
                    {post.sections.map(([heading, first, second, code]) => <section key={heading}>
                        <h2>{heading}</h2>
                        <p>{first}</p><p>{second}</p>
                        {code && <pre><code>{code}</code></pre>}
                    </section>)}
                    <p><a href="/#projects">Explore my projects</a> · <a href="/#contact">Discuss a project</a></p>
                </article>
                <h2>More from the blog</h2>
                <PostList items={posts.filter(item => item !== post)} />
            </> : <>
                <span className="post-topic">Jobaed Bhuiyan / Blog</span>
                <h1>Backend engineering notes</h1>
                <p>Practical walkthroughs of the decisions behind Laravel APIs, MySQL queries and real-time applications.</p>
                <PostList items={posts} />
            </>}
        </div>
    </MainLayout>;
}
