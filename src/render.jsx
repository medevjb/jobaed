import { renderToString } from 'react-dom/server';
import App from './App';
import { pages } from './pages';

export const rendered = pages.map(page => ({ ...page, markup: renderToString(<App page={page} />) }));
