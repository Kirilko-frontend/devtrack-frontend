import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

import { DEFAULT_DESCRIPTION, SITE_NAME, SITE_URL } from './config';

interface IProps {
  /** Page name; rendered as "Title · DevTrack". Omit for the plain site name. */
  title?: string;
  description?: string;
  /** Private or utility pages: keep them out of search results. */
  isNoIndex?: boolean;
}

/** Finds the head tag by `key=value` (creating it once if index.html lacks it) and sets one attribute. */
const setHeadTag = (
  tag: 'meta' | 'link',
  key: 'name' | 'property' | 'rel',
  value: string,
  attribute: 'content' | 'href',
  content: string
) => {
  let element = document.head.querySelector<HTMLElement>(`${tag}[${key}="${value}"]`);

  if (!element) {
    element = document.createElement(tag);
    element.setAttribute(key, value);
    document.head.appendChild(element);
  }

  element.setAttribute(attribute, content);
};

// Updates the tags that already live in index.html instead of rendering new ones:
// social scrapers only read the static HTML, and React 19's hoisted <title>/<meta>
// would add duplicates next to those static defaults.
function PageMeta({ title, description = DEFAULT_DESCRIPTION, isNoIndex = false }: IProps) {
  const { pathname } = useLocation();

  useEffect(() => {
    const fullTitle = title ? `${title} · ${SITE_NAME}` : SITE_NAME;
    const url = `${SITE_URL}${pathname}`;

    document.title = fullTitle;

    setHeadTag('meta', 'name', 'description', 'content', description);
    setHeadTag('meta', 'name', 'robots', 'content', isNoIndex ? 'noindex, nofollow' : 'index, follow');
    setHeadTag('link', 'rel', 'canonical', 'href', url);
    setHeadTag('meta', 'property', 'og:title', 'content', fullTitle);
    setHeadTag('meta', 'property', 'og:description', 'content', description);
    setHeadTag('meta', 'property', 'og:url', 'content', url);
  }, [title, description, isNoIndex, pathname]);

  return null;
}

export default PageMeta;
