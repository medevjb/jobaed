import Home from './Pages/Home';
import Blog from './Pages/Blog';
import content from './content.json';

export default function App({ page }) {
    if (!page) return <main className="container writing blog-page"><h1>Page not found</h1><a href="/">Return home</a></main>;
    return page.path === '/' ? <Home {...content} /> : <Blog post={page.post} number={page.number} />;
}
