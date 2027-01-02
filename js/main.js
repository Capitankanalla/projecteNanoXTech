'use strict';

//constant per saber l'arrel del projecte i carregar la ruta correcte

const ROOT_URL = document.currentScript
    ? new URL('../', document.currentScript.src).href
    : './';
const CONTENT_URL = document.currentScript
    ? new URL('./json/textosEs.json', document.currentScript.src).href
    : './js/json/textosEs.json';

function getByPath(obj, path) {
    return path.split('.').reduce((acc, part) => {
        if (acc === null || acc === undefined) {
            return undefined;
        }
        return acc[part];
    }, obj);
}

async function applyPageContent(url = CONTENT_URL) {
    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`No s'ha pogut carregar ${url} (${response.status})`);
        }

        const content = await response.json();

        document.querySelectorAll('[data-text]').forEach((el) => {
            const value = getByPath(content, el.dataset.text);
            if (typeof value === 'string') {
                el.textContent = value;
            }
        });

        document.querySelectorAll('[data-html]').forEach((el) => {
            const value = getByPath(content, el.dataset.html);
            if (typeof value === 'string') {
                el.innerHTML = value.replaceAll('src="data/', `src="${ROOT_URL}data/`);
            }
        });

        document.querySelectorAll('[data-attr]').forEach((el) => {
            const mappings = el.dataset.attr
                .split(',')
                .map((item) => item.trim())
                .filter(Boolean);

            mappings.forEach((pair) => {
                const colonIndex = pair.indexOf(':');
                if (colonIndex === -1) {
                    return;
                }
                const attrName = pair.slice(0, colonIndex).trim();
                const keyPath = pair.slice(colonIndex + 1).trim();
                const value = getByPath(content, keyPath);
                if (typeof value === 'string') {
                    el.setAttribute(attrName, value);
                }
            });
        });

        return content;
    } catch (error) {
        console.error('Error en la injecció de contingut:', error);
        return {};
    }
}

document.addEventListener('DOMContentLoaded', async () => {
    const content = await applyPageContent();
    if (window.location.hash) {
        const targetSection = document.querySelector(window.location.hash);
        if (targetSection) {
            targetSection.scrollIntoView({ behavior: 'smooth' });
        }
    }

    const openMenuLabel =
        getByPath(content, 'nav.menuToggleAriaLabel') || 'Abrir menú';
    const closeMenuLabel =
        getByPath(content, 'nav.menuCloseAriaLabel') || 'Cerrar menú';

    const currentYear = document.querySelector('#currentYear');
    const menuToggle = document.querySelector('.menu-toggle');
    const mainNav = document.querySelector('.main-nav');
    const navLinks = document.querySelectorAll('.main-nav a');

    if (currentYear) {
        currentYear.textContent = new Date().getFullYear();
    }

    function closeMenu() {
        if (!menuToggle || !mainNav) {
            return;
        }

        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.setAttribute('aria-label', openMenuLabel);
        mainNav.classList.remove('is-open');
        document.body.classList.remove('menu-open');
    }

    if (menuToggle && mainNav) {
        menuToggle.addEventListener('click', () => {
            const isExpanded =
                menuToggle.getAttribute('aria-expanded') === 'true';

            menuToggle.setAttribute('aria-expanded', String(!isExpanded));
            menuToggle.setAttribute(
                'aria-label',
                isExpanded ? openMenuLabel : closeMenuLabel
            );

            mainNav.classList.toggle('is-open', !isExpanded);
            document.body.classList.toggle('menu-open', !isExpanded);
        });

        navLinks.forEach((link) => {
            link.addEventListener('click', closeMenu);
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') {
                closeMenu();
            }
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth > 800) {
                closeMenu();
            }
        });
    }

    const sections = document.querySelectorAll('main section[id]');

    if (sections.length > 0 && navLinks.length > 0) {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) {
                        return;
                    }

                    navLinks.forEach((link) => {
                        const isCurrent =
                            link.getAttribute('href') === `#${entry.target.id}`;

                        if (isCurrent) {
                            link.classList.add('active');
                            link.setAttribute('aria-current', 'location');
                        } else {
                            link.classList.remove('active');
                            link.removeAttribute('aria-current');
                        }
                    });
                });
            },
            {
                rootMargin: '-20% 0px -65% 0px'
            }
        );

        sections.forEach((section) => observer.observe(section));
    }
    // const toggleForm = (showCallback) => {
    //     const standard = document.querySelector('#contact-form');
    //     const callback = document.querySelector('#callback-form');
    //     if (!standard || !callback) return;
    //     standard.hidden = showCallback;
    //     callback.hidden = !showCallback;
    // };

    // document.querySelector('#btn-callback-mode')?.addEventListener('click', () => toggleForm(true));
    // document.querySelector('#btn-standard-mode')?.addEventListener('click', () => toggleForm(false));
});