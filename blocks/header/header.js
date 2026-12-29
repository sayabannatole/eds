import { getMetadata } from '../../scripts/aem.js';
import { loadFragment } from '../fragment/fragment.js';

// media query match that indicates mobile/tablet width
const isDesktop = window.matchMedia('(min-width: 900px)');

/**
 * Closes the open nav dropdown (desktop) or the nav menu (mobile) on Escape
 * @param {KeyboardEvent} e keydown event
 */
function closeOnEscape(e) {
  if (e.code === 'Escape') {
    const nav = document.getElementById('nav');
    const navSections = nav.querySelector('.nav-sections');
    if (!navSections) return;
    const navSectionExpanded = navSections.querySelector('[aria-expanded="true"]');
    if (navSectionExpanded && isDesktop.matches) {
      // eslint-disable-next-line no-use-before-define
      toggleAllNavSections(navSections);
      navSectionExpanded.focus();
    } else if (!isDesktop.matches) {
      // eslint-disable-next-line no-use-before-define
      toggleMenu(nav, navSections);
      nav.querySelector('button').focus();
    }
  }
}

/**
 * Closes the open nav dropdown (desktop) or the nav menu (mobile) when focus leaves the nav
 * @param {FocusEvent} e focusout event
 */
function closeOnFocusLost(e) {
  const nav = e.currentTarget;
  if (!nav.contains(e.relatedTarget)) {
    const navSections = nav.querySelector('.nav-sections');
    if (!navSections) return;
    const navSectionExpanded = navSections.querySelector('[aria-expanded="true"]');
    if (navSectionExpanded && isDesktop.matches) {
      // eslint-disable-next-line no-use-before-define
      toggleAllNavSections(navSections, false);
    } else if (!isDesktop.matches) {
      // eslint-disable-next-line no-use-before-define
      toggleMenu(nav, navSections, false);
    }
  }
}

/**
 * Toggles all nav sections
 * @param {Element} sections The container element
 * @param {Boolean|string} expanded Whether the element should be expanded or collapsed
 */
function toggleAllNavSections(sections, expanded = false) {
  if (!sections) return;
  sections.querySelectorAll('.nav-drop > button').forEach((button) => {
    button.setAttribute('aria-expanded', String(expanded));
  });
}

/**
 * Sets a dropdown state and collapses any nested dropdowns when closing it
 * @param {Element} button The dropdown toggle
 * @param {boolean} expanded Whether the dropdown should be expanded
 */
function setNavSectionExpanded(button, expanded) {
  button.setAttribute('aria-expanded', String(expanded));
  if (!expanded) {
    button.nextElementSibling?.querySelectorAll('.nav-drop > button').forEach((nestedButton) => {
      nestedButton.setAttribute('aria-expanded', 'false');
    });
  }
}

/**
 * Toggles the entire nav
 * @param {Element} nav The container element
 * @param {Element} navSections The nav sections within the container element
 * @param {boolean|null} forceExpanded Optional param to set the menu state
 */
function toggleMenu(nav, navSections, forceExpanded = null) {
  const expanded = forceExpanded !== null
    ? forceExpanded
    : nav.getAttribute('aria-expanded') !== 'true';
  const button = nav.querySelector('.nav-hamburger button');
  document.body.style.overflowY = expanded && !isDesktop.matches ? 'hidden' : '';
  // the desktop nav is always expanded, so aria-expanded only applies to the mobile menu
  if (isDesktop.matches) nav.removeAttribute('aria-expanded');
  else nav.setAttribute('aria-expanded', String(expanded));
  toggleAllNavSections(navSections);
  button.setAttribute('aria-label', expanded ? 'Close navigation' : 'Open navigation');

  // enable menu collapse on escape keypress
  if (expanded || isDesktop.matches) {
    // collapse menu on escape press
    window.addEventListener('keydown', closeOnEscape);
    // collapse menu on focus lost
    nav.addEventListener('focusout', closeOnFocusLost);
  } else {
    window.removeEventListener('keydown', closeOnEscape);
    nav.removeEventListener('focusout', closeOnFocusLost);
  }
}

/**
 * loads and decorates the header, mainly the nav
 * @param {Element} block The header block element
 */
export default async function decorate(block) {
  // load nav as fragment
  const navMeta = getMetadata('nav');
  const navPath = navMeta ? new URL(navMeta, window.location).pathname : '/nav';
  const fragment = await loadFragment(navPath);
  if (!fragment) {
    // eslint-disable-next-line no-console
    console.error(`Navigation fragment could not be loaded: ${navPath}`);
    return;
  }

  // decorate nav DOM
  block.textContent = '';
  const nav = document.createElement('nav');
  nav.id = 'nav';
  nav.setAttribute('aria-label', 'Main navigation');
  while (fragment.firstElementChild) nav.append(fragment.firstElementChild);

  const classes = ['brand', 'sections', 'tools'];
  classes.forEach((c, i) => {
    const section = nav.children[i];
    if (section) section.classList.add(`nav-${c}`);
  });

  const navBrand = nav.querySelector('.nav-brand');
  const brandLink = navBrand?.querySelector('.button');
  if (brandLink) {
    brandLink.className = '';
    brandLink.closest('.button-container')?.classList.remove('button-container');
  }

  const navSections = nav.querySelector('.nav-sections');
  if (navSections) {
    navSections.querySelectorAll('li').forEach((navItem, index) => {
      const subList = [...navItem.children].find((child) => child.tagName === 'UL');
      if (!subList) return;
      navItem.classList.add('nav-drop');

      const submenuId = `nav-submenu-${index + 1}`;
      subList.id = submenuId;
      subList.classList.add('nav-submenu');
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-expanded', 'false');
      button.setAttribute('aria-controls', submenuId);

      const existingLink = [...navItem.querySelectorAll(':scope > p a, :scope > a')]
        .find((link) => !subList.contains(link));
      if (existingLink) {
        button.setAttribute('aria-label', `Toggle submenu for ${existingLink.textContent.trim()}`);
        navItem.insertBefore(button, subList);
      } else {
        while (navItem.firstChild && navItem.firstChild !== subList) {
          const node = navItem.firstChild;
          if (node.nodeType === Node.ELEMENT_NODE && ['P', 'DIV'].includes(node.tagName)) {
            while (node.firstChild) button.append(node.firstChild);
            node.remove();
          } else {
            button.append(node);
          }
        }
        navItem.insertBefore(button, subList);
      }

      button.addEventListener('click', () => {
        const expanded = button.getAttribute('aria-expanded') === 'true';
        if (isDesktop.matches) {
          const siblingButtons = navItem.parentElement.querySelectorAll(':scope > li > button[aria-expanded="true"]');
          siblingButtons.forEach((sibling) => {
            if (sibling !== button) setNavSectionExpanded(sibling, false);
          });
        }
        setNavSectionExpanded(button, !expanded);
      });
    });
  }

  let navTools = nav.querySelector('.nav-tools');
  if (!navTools) {
    navTools = document.createElement('div');
    navTools.classList.add('nav-tools');
    nav.append(navTools);
  }

  const searchIcon = navTools.querySelector('.icon-search');
  if (searchIcon) {
    const iconParagraph = searchIcon.closest('p');
    if (iconParagraph && iconParagraph.children.length === 1 && !iconParagraph.textContent.trim()) {
      iconParagraph.remove();
    } else {
      searchIcon.remove();
    }
  }

  if (!navTools.querySelector('form[role="search"]')) {
    const searchForm = document.createElement('form');
    searchForm.classList.add('nav-search');
    searchForm.setAttribute('role', 'search');
    searchForm.action = '/search';
    searchForm.method = 'get';

    const searchInput = document.createElement('input');
    searchInput.type = 'search';
    searchInput.name = 'q';
    searchInput.id = 'nav-search-input';
    searchInput.setAttribute('aria-label', 'Search');
    searchInput.placeholder = 'Search';

    const searchButton = document.createElement('button');
    searchButton.type = 'submit';
    searchButton.textContent = 'Search';

    searchForm.append(searchInput, searchButton);
    navTools.prepend(searchForm);
  }

  const loginLink = [...navTools.querySelectorAll('a')].find((link) => (
    /^login$/i.test(link.textContent.trim()) || /\/login\/?$/i.test(link.pathname)
  ));
  if (!loginLink) {
    const login = document.createElement('a');
    login.classList.add('nav-login');
    login.href = '/login';
    login.textContent = 'Login';
    navTools.append(login);
  }

  // hamburger for mobile
  const hamburger = document.createElement('div');
  hamburger.classList.add('nav-hamburger');
  hamburger.innerHTML = `<button type="button" aria-controls="nav" aria-label="Open navigation">
      <span class="nav-hamburger-icon"></span>
    </button>`;
  hamburger.addEventListener('click', () => toggleMenu(nav, navSections));
  nav.prepend(hamburger);
  nav.setAttribute('aria-expanded', 'false');
  // prevent mobile nav behavior on window resize
  toggleMenu(nav, navSections, isDesktop.matches);
  isDesktop.addEventListener('change', () => toggleMenu(nav, navSections, isDesktop.matches));

  const navWrapper = document.createElement('div');
  navWrapper.className = 'nav-wrapper';
  navWrapper.append(nav);
  block.append(navWrapper);
}
