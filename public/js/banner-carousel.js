(function () {
    const carousel = document.querySelector('[data-hero-carousel]');
    if (!carousel) return;

    const slides = [...carousel.querySelectorAll('[data-hero-slide]')];
    const dots = [...carousel.querySelectorAll('[data-hero-dot]')];
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    slides.forEach(slide => {
        const useFallback = () => {
        const fallback = slide.dataset.fallback;
        if (fallback && !slide.dataset.fallbackAttempted) {
            slide.dataset.fallbackAttempted = 'true';
            slide.src = fallback;
        }
        };
        slide.addEventListener('error', useFallback);
        if (slide.complete && slide.naturalWidth === 0) useFallback();
    });
    if (slides.length < 2) return;

    let activeIndex = Math.max(0, slides.findIndex(slide => slide.classList.contains('is-active')));
    let timer;
    let isPlaying = !reducedMotion.matches;
    const progress = carousel.querySelector('[data-hero-progress]');
    const content = carousel.querySelector('.hero-content');
    const promoStamp = carousel.querySelector('.hero-campaign-stamp');
    const homeCopy = {
        eyebrow: carousel.querySelector('[data-banner-eyebrow]') || carousel.querySelector('[data-hero-copy-eyebrow]'),
        title: carousel.querySelector('[data-banner-title]') || carousel.querySelector('[data-hero-copy-title]'),
        description: carousel.querySelector('[data-banner-subtitle]') || carousel.querySelector('[data-hero-copy-description]'),
        cta: carousel.querySelector('[data-banner-link]') || carousel.querySelector('[data-hero-copy-cta]')
    };

    function animateTitle(titleText) {
        if (!homeCopy.title) return;
        let formattedTitle = titleText.replace(/\\n/g, '\n');
        if (!formattedTitle.includes('\n')) {
            const sentences = formattedTitle.match(/^(.+?[.!?])\s+(.+)$/);
            if (sentences) formattedTitle = `${sentences[1]}\n${sentences[2]}`;
            else if (formattedTitle.length > 24) {
                const linesToWrap = [];
                let line = '';
                formattedTitle.split(/\s+/).forEach(word => {
                    if (line && `${line} ${word}`.length > 24) {
                        linesToWrap.push(line);
                        line = word;
                    } else {
                        line = line ? `${line} ${word}` : word;
                    }
                });
                if (line) linesToWrap.push(line);
                formattedTitle = linesToWrap.join('\n');
            }
        }
        const lines = formattedTitle.split('\n');
        let wordIndex = 0;
        homeCopy.title.replaceChildren();
        lines.forEach((line, lineIndex) => {
            if (lineIndex) homeCopy.title.append(document.createElement('br'));
            line.trim().split(/\s+/).filter(Boolean).forEach(wordText => {
                const word = document.createElement('span');
                word.className = 'hero-title-word';
                word.textContent = wordText;
                word.style.animationDelay = `${0.08 + wordIndex * 0.12}s`;
                wordIndex += 1;
                homeCopy.title.append(word, document.createTextNode(' '));
            });
        });
    }

    function syncCopy(slide) {
        const { heroEyebrow, heroTitle, heroDescription, heroCta, heroUrl } = slide.dataset;
        if (homeCopy.eyebrow && heroEyebrow) homeCopy.eyebrow.textContent = heroEyebrow;
        if (homeCopy.title && heroTitle) animateTitle(heroTitle);
        if (homeCopy.description && heroDescription) homeCopy.description.textContent = heroDescription;
        if (homeCopy.cta && heroCta) {
            homeCopy.cta.textContent = heroCta;
            const arrow = document.createElement('span');
            arrow.setAttribute('aria-hidden', 'true');
            arrow.textContent = '→';
            homeCopy.cta.append(' ', arrow);
            homeCopy.cta.href = heroUrl && heroUrl.startsWith('/') && !heroUrl.startsWith('//') ? heroUrl : '/products';
        }
    }

    function syncPromoStamp() {
        if (!promoStamp || !window.SportStore) return;
        const value = promoStamp.querySelector('[data-hero-promo-value]');
        const label = promoStamp.querySelector('[data-hero-promo-label]');
        const promotions = SportStore.readPromotions().filter(SportStore.isPromotionAvailable);
        const sale = promotions.find(item => item.type === 'Flash Sale');
        const voucher = promotions.find(item => item.type !== 'Flash Sale' && item.code);
        promoStamp.dataset.kind = sale ? 'sale' : voucher ? 'voucher' : 'brand';
        if (sale) {
            value.textContent = `-${Number(sale.discount)}%`;
            label.textContent = `${sale.name} · ÁP DỤNG TỰ ĐỘNG`;
        } else if (voucher) {
            value.textContent = String(voucher.code).toUpperCase();
            label.textContent = `GIẢM ${Number(voucher.discount)}% · NHẬP MÃ KHI THANH TOÁN`;
        } else {
            value.innerHTML = 'READY<br>TO PLAY';
            label.textContent = 'CHỌN MÔN · CHƠI HẾT CHẤT';
        }
    }

    function replayAnimation(element, className) {
        if (!element) return;
        element.classList.remove(className);
        void element.offsetWidth;
        const onAnimationEnd = event => {
            if (element.children.length && event.target !== element.lastElementChild) return;
            element.classList.remove(className);
            element.removeEventListener('animationend', onAnimationEnd);
        };
        element.addEventListener('animationend', onAnimationEnd);
        element.classList.add(className);
    }

    function resetProgress() {
        if (!progress) return;
        progress.style.animation = 'none';
        void progress.offsetWidth;
        if (canAutoplay()) progress.style.animation = 'hero-progress-fill 5600ms linear forwards';
    }

    function showSlide(index) {
        activeIndex = (index + slides.length) % slides.length;
        slides.forEach((slide, position) => {
            const active = position === activeIndex;
            slide.classList.toggle('is-active', active);
            slide.setAttribute('aria-hidden', String(!active));
        });
        dots.forEach((dot, position) => {
            const active = position === activeIndex;
            dot.classList.toggle('is-active', active);
            dot.setAttribute('aria-pressed', String(active));
        });
        syncCopy(slides[activeIndex]);
        replayAnimation(content, 'is-animating');
        replayAnimation(promoStamp, 'is-entering');
        resetProgress();
    }

    function canAutoplay() {
        return isPlaying && !document.hidden;
    }

    function startAutoplay() {
        window.clearInterval(timer);
        if (canAutoplay()) timer = window.setInterval(() => showSlide(activeIndex + 1), 5600);
        resetProgress();
    }

    carousel.querySelector('[data-hero-prev]')?.addEventListener('click', () => {
        showSlide(activeIndex - 1);
        startAutoplay();
    });
    carousel.querySelector('[data-hero-next]')?.addEventListener('click', () => {
        showSlide(activeIndex + 1);
        startAutoplay();
    });
    dots.forEach((dot, index) => dot.addEventListener('click', () => {
        showSlide(index);
        startAutoplay();
    }));
    document.addEventListener('visibilitychange', startAutoplay);
    reducedMotion.addEventListener?.('change', () => {
        isPlaying = !reducedMotion.matches;
        startAutoplay();
    });
    window.addEventListener('sportstore:banner-updated', () => showSlide(activeIndex));
    window.addEventListener('sportstore:banner-promo-update', syncPromoStamp);

    showSlide(activeIndex);
    syncPromoStamp();
    startAutoplay();
}());
