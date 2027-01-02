'use strict';

document.addEventListener('DOMContentLoaded', () => {
    const standardForm = document.querySelector('#contact-form');
    const callbackForm = document.querySelector('#callback-form');
    const btnCallback = document.querySelector('#btn-callback-mode');
    const btnStandard = document.querySelector('#btn-standard-mode');

    const t = (key) => {
        const i18n = window.siteI18n;
        return i18n ? i18n.getByPath(i18n.content, `contactPage.form.messages.${key}`) : '';
    };

    const toggleForm = (showCallback) => {
        if (!standardForm || !callbackForm) return;
        standardForm.hidden = showCallback;
        callbackForm.hidden = !showCallback;
    };

    btnCallback?.addEventListener('click', () => toggleForm(true));
    btnStandard?.addEventListener('click', () => toggleForm(false));

    let toastTimer;
    const showBanner = (text, isError = true) => {
        let banner = document.querySelector('.form-banner');
        if (!banner) {
            banner = document.createElement('div');
            banner.className = 'form-banner';
            banner.setAttribute('role', 'alert');
            document.body.appendChild(banner);
        }
        banner.textContent = text;
        banner.classList.toggle('is-error', isError);
        banner.classList.toggle('is-success', !isError);
        banner.classList.add('is-visible');

        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => banner.classList.remove('is-visible'), 4500);
    };

    const fail = (field, messageKey) => {
        const err = new Error(t(messageKey) || t('genericError'));
        err.field = field;
        throw err;
    };

    const validateForm = (form) => {
        form.querySelectorAll('.is-error').forEach((el) => el.classList.remove('is-error'));

        for (const field of form.elements) {
            if (!field.name || field.disabled) continue;
            const val = field.value.trim();

            if (field.required && !val) fail(field, 'required');
            if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) fail(field, 'invalidEmail');
            if (field.type === 'tel' && val.replace(/\D/g, '').length < 9) fail(field, 'invalidPhone');
            if (field.type === 'datetime-local' && new Date(val) <= new Date()) fail(field, 'pastDate');
        }
    };

    [standardForm, callbackForm].forEach((form) => {
        if (!form) return;

        form.addEventListener('input', (e) => e.target.classList.remove('is-error'));

        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const submitBtn = form.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;

            try {
                validateForm(form);

                submitBtn.disabled = true;
                submitBtn.classList.add('is-loading');
                submitBtn.textContent = t('sending');

                // Simulació d'enviament fins a connectar el servei real
                await new Promise((resolve) => setTimeout(resolve, 800));

                form.reset();
                showBanner(t('success'), false);
            } catch (error) {
                if (error.field) {
                    error.field.classList.add('is-error');
                    error.field.focus();
                }
                showBanner(error.message || t('genericError'), true);
            } finally {
                submitBtn.disabled = false;
                submitBtn.classList.remove('is-loading');
                submitBtn.textContent = originalText;
            }
        });
    });
});
