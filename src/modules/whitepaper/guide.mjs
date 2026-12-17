import { createElement as h } from 'react';
import { UI, GROWTH_UI } from '../../i18n/ui.ts';

export const GUIDE_PATH = '/resources/semantic-layer-whitepaper/';
export const guideCover = locale => '/whitepaper/cover-' + locale + '.png';

export function resourceLinks(locale) {
  const { nav, guide } = UI[locale];
  return [
    { label: nav.blog, href: '/blog/', description: guide.blogDesc },
    { label: GROWTH_UI[locale].templatesNav, href: '/templates/', description: guide.examplesDesc },
  ];
}

// Shared with the static blog. The caller localizes the landing page URL.
export function GuideCard({ locale, href, placement, topic = 'architecture' }) {
  const t = UI[locale].guide;
  const menu = placement === 'menu';
  return h('a', {
    href,
    className: 'field-guide field-guide--' + placement,
    role: menu ? 'menuitem' : undefined,
  },
    h('span', { className: 'field-guide__book', 'aria-hidden': true },
      h('img', { src: guideCover(locale), width: 653, height: 924, loading: 'lazy', decoding: 'async', alt: '' })),
    h('span', { className: 'field-guide__copy' },
      h('span', { className: 'field-guide__label' }, placement === 'menu' || placement === 'mobile' ? t.downloads : t.label),
      h('span', { className: 'field-guide__title' }, t.title),
      placement === 'inline' && h('span', { className: 'field-guide__summary' }, t[topic]),
    ),
    h('span', { className: 'field-guide__action' }, t.cta, h('span', { 'aria-hidden': true }, ' →')),
  );
}
