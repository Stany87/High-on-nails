/**
 * HIGH ON NAILS — Luxury Editorial Nail Art Studio
 * Interactive Engine: Chroma-Key Hero Video, Service Filters, Lightbox, Modals, Booking Engine
 */

(function () {
    'use strict';

    // ─── 01 LOADER & INITIALIZATION ───
    const loader = document.getElementById('loader');
    const loaderStartTime = Date.now();
    const MIN_LOADER_DURATION = 1500; // 1.5s intentional luxury brand entrance

    function hideLoader() {
        const elapsed = Date.now() - loaderStartTime;
        const remaining = Math.max(0, MIN_LOADER_DURATION - elapsed);

        setTimeout(() => {
            if (loader && !loader.classList.contains('done')) {
                loader.classList.add('done');
                initChromaVideo();
                initParticles();
            }
        }, remaining);
    }

    if (document.readyState === 'complete') {
        hideLoader();
    } else {
        window.addEventListener('load', hideLoader);
    }
    setTimeout(hideLoader, 3500); // Safety fallback

    // ─── 02 CHROMA KEY HERO VIDEO ENGINE ───
    const video = document.getElementById('video');
    const chromaCanvas = document.getElementById('chromaCanvas');
    let chromaCtx = null;
    let chromaRAF = null;

    function isCyan(r, g, b) {
        // Turquoise/cyan chroma background removal
        const cyanScore = (g + b) / 2 - r;
        const redRatio = r / (g + b + 1);
        return cyanScore > 130 && redRatio < 0.60 && g > 110 && b > 110;
    }

    function resizeCanvas() {
        if (!chromaCanvas) return;
        const rect = chromaCanvas.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        chromaCanvas.width = rect.width * dpr;
        chromaCanvas.height = rect.height * dpr;
    }

    function renderChromaFrame() {
        if (!video || !chromaCtx || !chromaCanvas) {
            chromaRAF = requestAnimationFrame(renderChromaFrame);
            return;
        }

        const cw = chromaCanvas.width;
        const ch = chromaCanvas.height;

        if (cw === 0 || ch === 0) {
            chromaRAF = requestAnimationFrame(renderChromaFrame);
            return;
        }

        const vw = video.videoWidth;
        const vh = video.videoHeight;
        if (!vw || !vh) {
            chromaRAF = requestAnimationFrame(renderChromaFrame);
            return;
        }

        // Scale and position video so entire palm & fingers are 30% larger
        const videoScale = (ch / vh) * 0.94;
        const dw = vw * videoScale;
        const dh = vh * videoScale;
        const circleCenterX = cw * 0.50;
        const circleCenterY = ch * 0.50;
        // Offset to bring the hand to perfect focal center
        const dx = circleCenterX - (dw / 2) - (dw * 0.14);
        const dy = circleCenterY - (dh / 2) + (dh * 0.02);

        chromaCtx.clearRect(0, 0, cw, ch);
        chromaCtx.drawImage(video, dx, dy, dw, dh);

        // Remove turquoise background in real-time
        try {
            const imageData = chromaCtx.getImageData(0, 0, cw, ch);
            const data = imageData.data;

            for (let i = 0; i < data.length; i += 4) {
                const r = data[i];
                const g = data[i + 1];
                const b = data[i + 2];

                if (isCyan(r, g, b)) {
                    data[i + 3] = 0; // Transparent
                } else {
                    // Soften edges and reduce spill
                    const cyanExcess = ((g + b) / 2) - r;
                    if (cyanExcess > 40 && g > 90 && b > 90) {
                        const alpha = Math.max(0, 255 - cyanExcess * 2.8);
                        data[i + 3] = alpha;
                        data[i + 1] = Math.min(g, r + (cyanExcess * 0.15));
                        data[i + 2] = Math.min(b, r + (cyanExcess * 0.15));
                    }
                }
            }

            chromaCtx.putImageData(imageData, 0, 0);
        } catch (e) {
            // Fallback if image data is restricted
        }

        chromaRAF = requestAnimationFrame(renderChromaFrame);
    }

    function initChromaVideo() {
        if (!chromaCanvas || !video) return;
        chromaCtx = chromaCanvas.getContext('2d', { willReadFrequently: true });
        resizeCanvas();

        // Autoplay the hero video in loop continuously
        video.muted = true;
        video.loop = true;
        const playPromise = video.play();
        if (playPromise !== undefined) {
            playPromise.catch(() => {
                // Autoplay blocked: play on first user interaction
                document.addEventListener('click', () => video.play(), { once: true });
                document.addEventListener('touchstart', () => video.play(), { once: true });
            });
        }

        window.addEventListener('resize', resizeCanvas);
        chromaRAF = requestAnimationFrame(renderChromaFrame);
    }

    // ─── 03 CUSTOM CURSOR ───
    const cursor = document.getElementById('cursor');
    const cursorDot = cursor ? cursor.querySelector('.cursor__dot') : null;
    const cursorRing = cursor ? cursor.querySelector('.cursor__ring') : null;

    if (cursor && cursorDot && cursorRing) {
        let mouseX = window.innerWidth / 2;
        let mouseY = window.innerHeight / 2;
        let ringX = mouseX;
        let ringY = mouseY;

        document.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            cursorDot.style.left = mouseX + 'px';
            cursorDot.style.top = mouseY + 'px';
        });

        function animateCursor() {
            ringX += (mouseX - ringX) * 0.18;
            ringY += (mouseY - ringY) * 0.18;
            cursorRing.style.left = ringX + 'px';
            cursorRing.style.top = ringY + 'px';
            requestAnimationFrame(animateCursor);
        }
        animateCursor();

        // Hover effect for clickable elements
        const hoverables = document.querySelectorAll('a, button, input, select, textarea, .work-card, .service-card');
        hoverables.forEach((el) => {
            el.addEventListener('mouseenter', () => cursor.classList.add('cursor--hover'));
            el.addEventListener('mouseleave', () => cursor.classList.remove('cursor--hover'));
        });
    }

    // ─── 04 AMBIENT DUSTY PINK PARTICLES ───
    function initParticles() {
        const pCanvas = document.getElementById('particleCanvas') || document.getElementById('ambientCanvas');
        if (!pCanvas) return;
        const pCtx = pCanvas.getContext('2d');
        let width = pCanvas.width = window.innerWidth;
        let height = pCanvas.height = window.innerHeight;

        window.addEventListener('resize', () => {
            width = pCanvas.width = window.innerWidth;
            height = pCanvas.height = window.innerHeight;
        });

        const particles = [];
        const count = 30;

        for (let i = 0; i < count; i++) {
            particles.push({
                x: Math.random() * width,
                y: Math.random() * height,
                radius: Math.random() * 2.5 + 1,
                speedX: (Math.random() - 0.5) * 0.3,
                speedY: (Math.random() - 0.5) * 0.3,
                opacity: Math.random() * 0.5 + 0.2
            });
        }

        function drawParticles() {
            pCtx.clearRect(0, 0, width, height);
            pCtx.fillStyle = '#D4838B';

            for (let i = 0; i < count; i++) {
                const p = particles[i];
                p.x += p.speedX;
                p.y += p.speedY;

                if (p.x < 0) p.x = width;
                if (p.x > width) p.x = 0;
                if (p.y < 0) p.y = height;
                if (p.y > height) p.y = 0;

                pCtx.globalAlpha = p.opacity;
                pCtx.beginPath();
                pCtx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
                pCtx.fill();
            }

            requestAnimationFrame(drawParticles);
        }
        drawParticles();
    }

    // ─── 05 MOBILE NAVIGATION DRAWER ───
    const mobileNavToggle = document.getElementById('mobileNavToggle') || document.getElementById('mobileToggle');
    const mobileDrawer = document.getElementById('mobileDrawer');
    const mobileDrawerClose = document.getElementById('mobileDrawerClose');

    if (mobileNavToggle && mobileDrawer) {
        mobileNavToggle.addEventListener('click', () => {
            mobileDrawer.classList.add('open');
            document.body.style.overflow = 'hidden';
        });

        const closeDrawer = () => {
            mobileDrawer.classList.remove('open');
            document.body.style.overflow = '';
        };

        if (mobileDrawerClose) mobileDrawerClose.addEventListener('click', closeDrawer);

        document.querySelectorAll('.mobile-nav-item, .mobile-nav-cta').forEach((link) => {
            link.addEventListener('click', closeDrawer);
        });
    }

    // ─── 06 SERVICE CATEGORY TABS FILTER ───
    const categoryButtons = document.querySelectorAll('.category-btn');
    const serviceCards = document.querySelectorAll('.service-card');

    categoryButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            categoryButtons.forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');

            const selectedCat = btn.dataset.category;

            serviceCards.forEach((card) => {
                const cardCat = card.dataset.cat;
                if (selectedCat === 'all' || cardCat === selectedCat) {
                    card.style.display = 'block';
                    setTimeout(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'scale(1)';
                    }, 10);
                } else {
                    card.style.opacity = '0';
                    card.style.transform = 'scale(0.95)';
                    setTimeout(() => {
                        card.style.display = 'none';
                    }, 200);
                }
            });
        });
    });

    // ─── 07 PORTFOLIO GALLERY FILTER & LIGHTBOX ───
    const allFilterPills = document.querySelectorAll('.pill-btn, .gallery-filter-pill');
    const allGalleryCards = document.querySelectorAll('.work-card, .gallery-card');

    allFilterPills.forEach((btn) => {
        btn.addEventListener('click', () => {
            const parent = btn.parentElement;
            if (parent) {
                parent.querySelectorAll('.pill-btn, .gallery-filter-pill').forEach((b) => b.classList.remove('active'));
            }
            btn.classList.add('active');

            const filter = btn.dataset.filter;

            allGalleryCards.forEach((card) => {
                const tag = card.dataset.tag || card.dataset.category || '';
                if (filter === 'all' || tag.includes(filter)) {
                    card.style.display = 'block';
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });

    // Lightbox Modal
    const lightboxModal = document.getElementById('lightboxModal') || document.getElementById('galleryLightbox');
    const lightboxImg = document.getElementById('lightboxImg');
    const lightboxCaption = document.getElementById('lightboxCaption');
    const lightboxClose = document.getElementById('lightboxClose');
    const lightboxBackdrop = document.getElementById('lightboxBackdrop') || document.getElementById('lightboxOverlay');

    function openLightbox(imgSrc, captionText) {
        if (!lightboxModal || !lightboxImg) return;
        lightboxImg.src = imgSrc || '';
        if (lightboxCaption) lightboxCaption.textContent = captionText || '';
        lightboxModal.classList.add('open');
        document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
        if (!lightboxModal) return;
        lightboxModal.classList.remove('open');
        document.body.style.overflow = '';
    }

    // Attach to work cards and gallery cards
    document.querySelectorAll('.work-card, .gallery-card').forEach((card) => {
        card.addEventListener('click', () => {
            const imgSrc = card.dataset.img || card.dataset.src;
            const caption = card.dataset.caption;
            openLightbox(imgSrc, caption);
        });
    });

    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    if (lightboxBackdrop) lightboxBackdrop.addEventListener('click', closeLightbox);



    // ─── 09 MODALS: MENU & ACADEMY ───
    const menuModal = document.getElementById('menuModal');
    const openMenuModalBtn = document.getElementById('openMenuModalBtn');
    const menuModalClose = document.getElementById('menuModalClose');
    const menuModalBackdrop = document.getElementById('menuModalBackdrop');
    const menuBookBtn = document.getElementById('menuBookBtn');

    function openMenu() {
        if (!menuModal) return;
        menuModal.classList.add('open');
        document.body.style.overflow = 'hidden';
    }
    function closeMenu() {
        if (!menuModal) return;
        menuModal.classList.remove('open');
        document.body.style.overflow = '';
    }

    if (openMenuModalBtn) openMenuModalBtn.addEventListener('click', openMenu);
    if (menuModalClose) menuModalClose.addEventListener('click', closeMenu);
    if (menuModalBackdrop) menuModalBackdrop.addEventListener('click', closeMenu);
    if (menuBookBtn) menuBookBtn.addEventListener('click', () => { closeMenu(); });

    document.querySelectorAll('.open-menu-modal').forEach(link => {
        link.addEventListener('click', (e) => { 
            if (menuModal) {
                e.preventDefault(); 
                openMenu(); 
            }
        });
    });

    // Academy Modal
    const academyModal = document.getElementById('academyModal');
    const openAcademyModalBtn = document.getElementById('openAcademyModalBtn');
    const academyModalClose = document.getElementById('academyModalClose');
    const academyModalBackdrop = document.getElementById('academyModalBackdrop');

    function openAcademy() {
        if (!academyModal) return;
        academyModal.classList.add('open');
        document.body.style.overflow = 'hidden';
    }
    function closeAcademy() {
        if (!academyModal) return;
        academyModal.classList.remove('open');
        document.body.style.overflow = '';
    }

    if (openAcademyModalBtn) openAcademyModalBtn.addEventListener('click', openAcademy);
    if (academyModalClose) academyModalClose.addEventListener('click', closeAcademy);
    if (academyModalBackdrop) academyModalBackdrop.addEventListener('click', closeAcademy);

    // Studio Triggers
    document.querySelectorAll('.studio-modal-trigger').forEach(btn => {
        btn.addEventListener('click', () => {
            const studio = btn.dataset.studio;
            const studioName = studio === 'racecourse' ? 'Race Course Road Flagship' : 'Alkapuri Boutique Lounge';
            alert(`High on Nails — ${studioName}\n\n• Address: ${studio === 'racecourse' ? 'Race Course Road, Near Inox, Vadodara' : 'Old Padra Road, Alkapuri, Vadodara'}\n• Hours: 10:00 AM – 8:00 PM (Tue–Sun)\n• Policy: 100% Appointment-Led\n• Phone: +91 97378 88872\n\nClick 'Book appointment' to reserve your session!`);
        });
    });

    // Global ESC key listener to close open modals
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeMenu();
            closeAcademy();
            closeLightbox();
        }
    });

    // ─── 10 INTERACTIVE BOOKING PLANNER & WHATSAPP GENERATOR ───
    const bookService = document.getElementById('bookService');
    const bookStudio = document.getElementById('bookStudio');
    const bookTime = document.getElementById('bookTime');
    const bookName = document.getElementById('bookName');
    const bookPhone = document.getElementById('bookPhone');
    const bookNotes = document.getElementById('bookNotes');
    const whatsappSubmitBtn = document.getElementById('whatsappSubmitBtn');

    function updateWhatsAppLink() {
        if (!whatsappSubmitBtn) return;

        const service = bookService ? bookService.value : 'Gel nail extensions';
        const studio = bookStudio ? bookStudio.value : 'Race Course Road (Flagship)';
        const time = bookTime ? bookTime.value : 'I am flexible';
        const name = bookName && bookName.value.trim() ? bookName.value.trim() : 'Guest';
        const phone = bookPhone && bookPhone.value.trim() ? bookPhone.value.trim() : 'Not provided';
        const notes = bookNotes && bookNotes.value.trim() ? bookNotes.value.trim() : 'None';

        let msg = `Hi High on Nails, I would like to book an appointment.\n\n`;
        msg += `• Service: ${service}\n`;
        msg += `• Studio: ${studio}\n`;
        msg += `• Preferred Time: ${time}\n`;
        msg += `• Name: ${name}\n`;
        if (phone !== 'Not provided') msg += `• Phone: ${phone}\n`;
        if (notes !== 'None') msg += `• Notes / Nail Art Ideas: ${notes}\n`;

        const encodedMsg = encodeURIComponent(msg);
        whatsappSubmitBtn.href = `https://wa.me/919737888872?text=${encodedMsg}`;
    }

    const bookingInputs = [bookService, bookStudio, bookTime, bookName, bookPhone, bookNotes];
    bookingInputs.forEach(input => {
        if (input) {
            input.addEventListener('input', updateWhatsAppLink);
            input.addEventListener('change', updateWhatsAppLink);
        }
    });
    updateWhatsAppLink();

    // ─── 11 ACADEMY MASTERCLASS ENROLLMENT FORM ───
    const academyEnrollForm = document.getElementById('academyEnrollForm');
    if (academyEnrollForm) {
        academyEnrollForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('studentName') ? document.getElementById('studentName').value.trim() : 'Aspiring Nail Artist';
            const phone = document.getElementById('studentPhone') ? document.getElementById('studentPhone').value.trim() : '';
            const batch = document.getElementById('batchMonth') ? document.getElementById('batchMonth').value : 'Next Upcoming Batch (15th)';
            const exp = document.getElementById('studentExp') ? document.getElementById('studentExp').value : 'Beginner';
            const questions = document.getElementById('studentQuestions') && document.getElementById('studentQuestions').value.trim() ? document.getElementById('studentQuestions').value.trim() : 'None';

            let msg = `Hi High on Nails Academy! I want to enroll in the 12-Day Nail Art Masterclass.\n\n`;
            msg += `• Name: ${name}\n`;
            msg += `• Phone: ${phone}\n`;
            msg += `• Preferred Batch: ${batch}\n`;
            msg += `• Experience Level: ${exp}\n`;
            if (questions !== 'None') msg += `• Goal / Question: ${questions}\n`;
            msg += `• Special Offer: ₹35,000 Early Bird (Save ₹15,000) + Free Pro Kit\n\n`;
            msg += `Please guide me on the ₹5,000 token advance to confirm my seat!`;

            const url = `https://wa.me/919737888872?text=${encodeURIComponent(msg)}`;
            window.open(url, '_blank');
        });
    }

    // ─── 12 SUBPAGE GALLERY & LIGHTBOX ───
    const subpageGalleryCards = document.querySelectorAll('.gallery-card');
    subpageGalleryCards.forEach(card => {
        card.addEventListener('click', () => {
            const src = card.getAttribute('data-src');
            const caption = card.getAttribute('data-caption');
            if (src && lightboxImg) {
                lightboxImg.src = src;
                if (lightboxCaption) lightboxCaption.textContent = caption || '';
                if (galleryLightbox) {
                    galleryLightbox.classList.add('active');
                    galleryLightbox.setAttribute('aria-hidden', 'false');
                    document.body.style.overflow = 'hidden';
                }
            }
        });
    });

    const subpageFilters = document.querySelectorAll('.gallery-filter-pill');
    subpageFilters.forEach(pill => {
        pill.addEventListener('click', () => {
            subpageFilters.forEach(p => p.classList.remove('active'));
            pill.classList.add('active');
            const filter = pill.getAttribute('data-filter');

            subpageGalleryCards.forEach(card => {
                const cats = card.getAttribute('data-category') || '';
                if (filter === 'all' || cats.includes(filter)) {
                    card.style.display = 'block';
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });

})();
