import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App';
import { pages } from './pages';

const path = location.pathname.replace(/\/?$/, '/');
const page = pages.find(item => item.path === path);
document.title = page?.title ?? 'Page not found';
const root = document.getElementById('root');
if (root.hasChildNodes()) {
    hydrateRoot(root, <App page={page} />);
} else {
    createRoot(root).render(<App page={page} />);
}
