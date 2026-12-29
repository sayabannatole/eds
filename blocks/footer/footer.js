import { getMetadata } from '../../scripts/aem.js';
import { loadFragment } from '../fragment/fragment.js';

/**
 * loads and decorates the footer
 * @param {Element} block The footer block element
 */
export default async function decorate(block) {
  // load footer as fragment
  const footerMeta = getMetadata('footer');
  const footerPath = footerMeta ? new URL(footerMeta, window.location).pathname : '/footer';
  const fragment = await loadFragment(footerPath);
  if (!fragment) {
    // eslint-disable-next-line no-console
    console.error(`Footer fragment could not be loaded: ${footerPath}`);
    return;
  }

  // decorate footer DOM
  block.textContent = '';
  const footer = document.createElement('div');
  footer.classList.add('footer-content');
  while (fragment.firstElementChild) footer.append(fragment.firstElementChild);

  const footerLinks = [...footer.querySelectorAll('a')];
  const footerNavigation = document.createElement('nav');
  footerNavigation.classList.add('footer-navigation');
  footerNavigation.setAttribute('aria-label', 'Footer navigation');

  const makeLinkGroup = (heading, label, href, matcher) => {
    const alreadyAuthored = footerLinks.some((link) => (
      matcher.test(link.textContent) || matcher.test(link.pathname)
    ));
    if (alreadyAuthored) return;

    const group = document.createElement('div');
    group.classList.add('footer-link-group');
    const title = document.createElement('h2');
    title.textContent = heading;
    const link = document.createElement('a');
    link.href = href;
    link.textContent = label;
    group.append(title, link);
    footerNavigation.append(group);
  };

  makeLinkGroup('About us', 'About us', '/about', /about/i);
  makeLinkGroup('Contact us', 'Contact us', '/contact', /contact/i);

  let copyright = [...footer.querySelectorAll('p')].find((paragraph) => (
    /copyright|©/i.test(paragraph.textContent)
  ));
  if (!copyright) {
    copyright = document.createElement('p');
    copyright.textContent = `© ${new Date().getFullYear()} All rights reserved.`;
  }
  copyright.classList.add('footer-copyright');

  if (footerNavigation.children.length) footer.append(footerNavigation);

  const share = document.createElement('nav');
  share.classList.add('footer-social');
  share.setAttribute('aria-label', 'Share this page');
  const shareTitle = document.createElement('h2');
  shareTitle.textContent = 'Share';
  share.append(shareTitle);

  const pageUrl = window.location.href;
  const shareLinks = [
    ['Facebook', 'https://www.facebook.com/sharer/sharer.php', 'u'],
    ['LinkedIn', 'https://www.linkedin.com/sharing/share-offsite/', 'url'],
    ['X', 'https://twitter.com/intent/tweet', 'url'],
  ];
  shareLinks.forEach(([name, baseUrl, parameter]) => {
    const shareUrl = new URL(baseUrl);
    shareUrl.searchParams.set(parameter, pageUrl);
    const link = document.createElement('a');
    link.href = shareUrl.href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = name;
    link.setAttribute('aria-label', `Share this page on ${name}`);
    share.append(link);
  });

  footer.append(share);
  footer.append(copyright);
  block.append(footer);
}
