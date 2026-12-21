import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App';
import content from './content.json';

document.title = content.siteSettings.meta.title;
const root = document.getElementById('root');
if (root.hasChildNodes()) {
    hydrateRoot(root, <App />);
} else {
    createRoot(root).render(<App />);
}
