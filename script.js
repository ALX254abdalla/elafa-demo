// ============================================
// UTILITY: Debounce
// ============================================
function debounce(fn, ms) {
    let timer;
    return (...args) => {
        clearTimeout(timer);
        timer = setTimeout(() => fn.apply(this, args), ms);
    };
}

// ============================================
// UTILITY: Prefers Reduced Motion
// ============================================
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ============================================
// SMOOTH SCROLLING
// ============================================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            e.preventDefault();
            target.scrollIntoView({ 
                behavior: prefersReducedMotion ? 'auto' : 'smooth', 
                block: 'start' 
            });
        }
    });
});

// ============================================
// ACCESSIBILITY WIDGET
// ============================================
class AccessibilityWidget {
    constructor() {
        this.widget = document.getElementById('accessibilityWidget');
        this.toggle = document.getElementById('accessibilityToggle');
        this.panel = document.getElementById('accessibilityPanel');
        this.closeBtn = document.getElementById('closeAccessibilityPanel');
        this.body = document.body;
        
        this.fontSizes = ['small', 'medium', 'large', 'xlarge'];
        this.currentFontIndex = 1;
        
        this.init();
        this.loadSettings();
    }
    
    init() {
        this.toggle.addEventListener('click', () => this.togglePanel());
        this.closeBtn.addEventListener('click', () => this.closePanel());
        
        document.addEventListener('click', (e) => {
            if (!this.widget.contains(e.target) && this.panel.classList.contains('active')) {
                this.closePanel();
            }
        });
        
        document.querySelectorAll('[data-action]').forEach(btn => {
            btn.addEventListener('click', () => {
                this.handleAction(btn.dataset.action, btn);
            });
        });
        
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.panel.classList.contains('active')) {
                this.closePanel();
            }
        });
    }
    
    togglePanel() {
        this.panel.classList.toggle('active');
        this.toggle.setAttribute('aria-expanded', this.panel.classList.contains('active'));
    }
    
    closePanel() {
        this.panel.classList.remove('active');
        this.toggle.setAttribute('aria-expanded', 'false');
    }
    
    handleAction(action, btn) {
        switch(action) {
            case 'increase-font': this.increaseFontSize(); break;
            case 'decrease-font': this.decreaseFontSize(); break;
            case 'reset-font': this.resetFontSize(); break;
            case 'high-contrast': this.toggleClass('high-contrast', btn); break;
            case 'grayscale': this.toggleClass('grayscale', btn); break;
            case 'underline-links': this.toggleClass('underline-links', btn); break;
            case 'readable-font': this.toggleClass('readable-font', btn); break;
            case 'focus-outline': this.toggleClass('focus-outline', btn); break;
            case 'reset-all': this.resetAllSettings(); break;
        }
        this.saveSettings();
    }
    
    increaseFontSize() {
        if (this.currentFontIndex < this.fontSizes.length - 1) {
            this.currentFontIndex++;
            this.applyFontSize();
        }
    }
    
    decreaseFontSize() {
        if (this.currentFontIndex > 0) {
            this.currentFontIndex--;
            this.applyFontSize();
        }
    }
    
    resetFontSize() {
        this.currentFontIndex = 1;
        this.applyFontSize();
    }
    
    applyFontSize() {
        this.fontSizes.forEach(size => this.body.classList.remove(`font-${size}`));
        this.body.classList.add(`font-${this.fontSizes[this.currentFontIndex]}`);
    }
    
    toggleClass(className, btn) {
        this.body.classList.toggle(className);
        btn.classList.toggle('active', this.body.classList.contains(className));
    }
    
    resetAllSettings() {
        const classesToRemove = [
            'high-contrast', 'grayscale', 'underline-links', 
            'readable-font', 'focus-outline'
        ];
        classesToRemove.forEach(cls => this.body.classList.remove(cls));
        
        this.currentFontIndex = 1;
        this.fontSizes.forEach(size => this.body.classList.remove(`font-${size}`));
        this.body.classList.add('font-medium');
        
        document.querySelectorAll('[data-action]').forEach(btn => btn.classList.remove('active'));
        this.saveSettings();
        this.announceToScreenReader('All accessibility settings have been reset');
    }
    
    saveSettings() {
        const settings = {
            fontSize: this.currentFontIndex,
            classes: []
        };
        const classSettings = ['high-contrast', 'grayscale', 'underline-links', 'readable-font', 'focus-outline'];
        classSettings.forEach(cls => {
            if (this.body.classList.contains(cls)) settings.classes.push(cls);
        });
        localStorage.setItem('elafaAccessibility', JSON.stringify(settings));
    }
    
    loadSettings() {
        const saved = localStorage.getItem('elafaAccessibility');
        if (!saved) return;
        try {
            const settings = JSON.parse(saved);
            if (settings.fontSize !== undefined) {
                this.currentFontIndex = settings.fontSize;
                this.fontSizes.forEach(size => this.body.classList.remove(`font-${size}`));
                this.body.classList.add(`font-${this.fontSizes[this.currentFontIndex]}`);
            }
            if (settings.classes) {
                settings.classes.forEach(cls => {
                    this.body.classList.add(cls);
                    const btn = document.querySelector(`[data-action="${cls}"]`);
                    if (btn) btn.classList.add('active');
                });
            }
        } catch (e) {
            console.error('Failed to load accessibility settings', e);
        }
    }
    
    announceToScreenReader(message) {
        const announcement = document.createElement('div');
        announcement.setAttribute('aria-live', 'polite');
        announcement.setAttribute('aria-atomic', 'true');
        announcement.classList.add('sr-only');
        announcement.textContent = message;
        document.body.appendChild(announcement);
        setTimeout(() => announcement.remove(), 1000);
    }
}

// ============================================
// MOBILE MENU
// ============================================
function initMobileMenu() {
    const menuBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');
    if (!menuBtn || !navLinks) return;
    
    menuBtn.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        const icon = menuBtn.querySelector('i');
        const isOpen = navLinks.classList.contains('active');
        icon.className = isOpen ? 'fas fa-times' : 'fas fa-bars';
        menuBtn.setAttribute('aria-expanded', isOpen);
    });
    
    // Close menu when clicking a link
    navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
            menuBtn.querySelector('i').className = 'fas fa-bars';
            menuBtn.setAttribute('aria-expanded', 'false');
        });
    });
}

// ============================================
// BACK TO TOP
// ============================================
function initBackToTop() {
    const btn = document.getElementById('backToTop');
    if (!btn) return;
    
    const toggleVisibility = debounce(() => {
        if (window.scrollY > 400) {
            btn.classList.add('visible');
        } else {
            btn.classList.remove('visible');
        }
    }, 100);
    
    window.addEventListener('scroll', toggleVisibility);
    
    btn.addEventListener('click', () => {
        window.scrollTo({ 
            top: 0, 
            behavior: prefersReducedMotion ? 'auto' : 'smooth' 
        });
    });
}

// ============================================
// IMPACT STATS ANIMATION
// ============================================
function initStatsAnimation() {
    const statsSection = document.querySelector('.impact-section');
    const statNumbers = document.querySelectorAll('.stat-number');
    let animated = false;
    
    function animateNumbers() {
        if (animated) return;
        statNumbers.forEach(stat => {
            const target = parseInt(stat.getAttribute('data-target'));
            if (isNaN(target)) return;
            
            let current = 0;
            const increment = target / 50;
            const updateCounter = () => {
                current += increment;
                if (current < target) {
                    stat.textContent = Math.floor(current).toLocaleString();
                    requestAnimationFrame(updateCounter);
                } else {
                    stat.textContent = target.toLocaleString();
                }
            };
            updateCounter();
        });
        animated = true;
    }
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateNumbers();
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.3 });
    
    if (statsSection) observer.observe(statsSection);
}

// ============================================
// CONTACT FORM
// ============================================
function initContactForm() {
    const form = document.querySelector('.contact-form');
    if (!form) return;
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const name = document.getElementById('contactName')?.value.trim();
        const email = document.getElementById('contactEmail')?.value.trim();
        const message = document.getElementById('contactMessage')?.value.trim();
        
        if (!name || !email || !message) {
            alert('Please fill in all fields before sending your message.');
            return;
        }
        
        if (!email.includes('@') || !email.includes('.')) {
            alert('Please enter a valid email address.');
            return;
        }
        
        alert(`Thank you ${name}! Your message has been received. We'll get back to you soon.`);
        
        document.getElementById('contactName').value = '';
        document.getElementById('contactEmail').value = '';
        document.getElementById('contactMessage').value = '';
    });
}

// ============================================
// PROGRAM EXPANSION
// ============================================
function toggleProgramExpand(button) {
    const card = button.closest('.program-card');
    
    if (card.classList.contains('expanded')) {
        card.classList.remove('expanded');
        button.querySelector('.btn-text').textContent = 'Learn More';
    } else {
        document.querySelectorAll('.program-card.expanded').forEach(expandedCard => {
            expandedCard.classList.remove('expanded');
            const otherButton = expandedCard.querySelector('.btn-learn-more');
            if (otherButton) otherButton.querySelector('.btn-text').textContent = 'Learn More';
        });
        
        card.classList.add('expanded');
        button.querySelector('.btn-text').textContent = 'Show Less';
    }
}

// ============================================
// PROGRAM CAROUSELS
// ============================================
class ProgramCarousel {
    constructor(containerId, dotsId, imagesCount) {
        this.container = document.getElementById(containerId);
        this.track = this.container?.querySelector('.carousel-track');
        this.dotsContainer = document.getElementById(dotsId);
        this.currentIndex = 0;
        this.imagesCount = imagesCount;
        this.slideWidth = 0;
        
        if (this.track && this.dotsContainer) {
            this.init();
        }
    }
    
    init() {
        this.createDots();
        this.calculateDimensions();
        this.updateCarousel();
        window.addEventListener('resize', debounce(() => this.calculateDimensions(), 150));
    }
    
    calculateDimensions() {
        const slide = this.track.querySelector('.carousel-slide');
        if (slide) this.slideWidth = slide.offsetWidth;
    }
    
    createDots() {
        this.dotsContainer.innerHTML = '';
        for (let i = 0; i < this.imagesCount; i++) {
            const dot = document.createElement('span');
            dot.className = 'carousel-dot';
            dot.addEventListener('click', () => this.goToSlide(i));
            this.dotsContainer.appendChild(dot);
        }
        this.dots = this.dotsContainer.querySelectorAll('.carousel-dot');
    }
    
    updateCarousel() {
        if (!this.track) return;
        const transformValue = -this.currentIndex * this.slideWidth;
        this.track.style.transform = `translateX(${transformValue}px)`;
        
        if (this.dots) {
            this.dots.forEach((dot, index) => {
                dot.classList.toggle('active', index === this.currentIndex);
            });
        }
    }
    
    nextSlide() {
        if (this.currentIndex < this.imagesCount - 1) {
            this.currentIndex++;
            this.updateCarousel();
        }
    }
    
    prevSlide() {
        if (this.currentIndex > 0) {
            this.currentIndex--;
            this.updateCarousel();
        }
    }
    
    goToSlide(index) {
        this.currentIndex = index;
        this.updateCarousel();
    }
}

const carousels = [
    new ProgramCarousel('carousel-1', 'dots-carousel-1', 3),
    new ProgramCarousel('carousel-2', 'dots-carousel-2', 3),
    new ProgramCarousel('carousel-3', 'dots-carousel-3', 3),
    new ProgramCarousel('carousel-4', 'dots-carousel-4', 3)
];

function scrollCarousel(carouselId, direction) {
    const indexMap = { 'carousel-1': 0, 'carousel-2': 1, 'carousel-3': 2, 'carousel-4': 3 };
    const carousel = carousels[indexMap[carouselId]];
    if (!carousel) return;
    
    if (direction === 1) carousel.nextSlide();
    else if (direction === -1) carousel.prevSlide();
}

// ============================================
// PROGRAM LIGHTBOX
// ============================================
function openProgramLightbox(src, title, description) {
    const modal = document.getElementById('lightboxModal');
    const img = document.getElementById('lightboxImage');
    const titleEl = document.getElementById('lightboxTitle');
    const dateEl = document.getElementById('lightboxDate');
    const locationEl = document.getElementById('lightboxLocation');
    const storyEl = document.getElementById('lightboxStory');
    
    if (!modal) return;
    
    img.src = src;
    img.alt = title;
    titleEl.textContent = title;
    dateEl.textContent = '';
    locationEl.textContent = '';
    storyEl.textContent = description;
    
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

// ============================================
// GALLERY LIGHTBOX
// ============================================
const galleryData = [
    { title: "Green Coast, Clean Oceans", date: "March 2025", location: "Mombasa & Kilifi Coastline", story: "Inclusive teams led by persons with disabilities organized mangrove planting and ocean cleanups. Over 5,000 mangroves were restored and 20+ cleanups conducted." },
    { title: "STEM Workshop for Inclusive Education", date: "February 2025", location: "Mombasa County", story: "Youth with disabilities engaged in robotics, coding, and creative arts workshops. The program nurtured talent and confidence, inspiring over 120 learners." },
    { title: "Inclusive Leadership Forum", date: "January 2025", location: "Mombasa, Kenya", story: "Women, youth, and persons with disabilities participated in leadership and advocacy training. 85 leaders graduated." },
    { title: "Entrepreneurship & Blue Economy Bootcamp", date: "December 2024", location: "Kilifi County", story: "Young entrepreneurs received training in financial literacy and business planning. 45 businesses were launched." },
    { title: "Inclusive Education Drive", date: "January 2025", location: "Coast Region Schools", story: "School supplies and mentorship were provided to 500 learners with disabilities." },
    { title: "Mental Health & Disability Inclusion Forum", date: "February 2025", location: "Mombasa County", story: "Community leaders engaged in sessions on mental health and disability inclusion. 200 participants joined." }
];

let currentImageIndex = 0;

function openLightbox(index) {
    currentImageIndex = index;
    const modal = document.getElementById('lightboxModal');
    const img = document.getElementById('lightboxImage');
    const title = document.getElementById('lightboxTitle');
    const date = document.getElementById('lightboxDate');
    const location = document.getElementById('lightboxLocation');
    const story = document.getElementById('lightboxStory');
    
    const imageSrc = document.querySelectorAll('.gallery-img')[index]?.src || `https://placehold.co/800x500/0f5c3f/white?text=${encodeURIComponent(galleryData[index].title)}`;
    
    img.src = imageSrc;
    title.textContent = galleryData[index].title;
    date.textContent = galleryData[index].date;
    location.textContent = galleryData[index].location;
    story.textContent = galleryData[index].story;
    
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

function closeLightbox() {
    document.getElementById('lightboxModal').style.display = 'none';
    document.body.style.overflow = 'auto';
}

function changeImage(direction) {
    const newIndex = currentImageIndex + direction;
    if (newIndex >= 0 && newIndex < galleryData.length) {
        openLightbox(newIndex);
    }
}

document.getElementById('lightboxModal')?.addEventListener('click', function(e) {
    if (e.target === this) closeLightbox();
});

document.addEventListener('keydown', function(e) {
    const modal = document.getElementById('lightboxModal');
    if (modal && modal.style.display === 'block') {
        if (e.key === 'ArrowLeft') changeImage(-1);
        else if (e.key === 'ArrowRight') changeImage(1);
        else if (e.key === 'Escape') closeLightbox();
    }
});

// ============================================
// PARTNERS CAROUSEL
// ============================================
class PartnersCarousel {
    constructor() {
        this.track = document.getElementById('partnersTrack');
        this.prevBtn = document.getElementById('prevBtn');
        this.nextBtn = document.getElementById('nextBtn');
        this.dots = document.querySelectorAll('#carouselDots .dot');
        this.slides = Array.from(document.querySelectorAll('.partner-slide'));
        this.slideWidth = 0;
        this.currentIndex = 0;
        this.totalSlides = 5;
        this.autoPlayInterval = null;
        
        if (this.track && this.slides.length) {
            this.init();
        }
    }
    
    init() {
        this.calculateDimensions();
        this.updateCarousel();
        this.setupEventListeners();
        if (!prefersReducedMotion) {
            this.startAutoPlay();
        }
    }
    
    calculateDimensions() {
        const slide = this.slides[0];
        if (slide) {
            const styles = getComputedStyle(this.track);
            const gap = parseInt(styles.gap) || 30;
            this.slideWidth = slide.offsetWidth + gap;
        }
    }
    
    updateCarousel() {
        const transformValue = -this.currentIndex * this.slideWidth;
        this.track.style.transform = `translateX(${transformValue}px)`;
        this.updateDots();
    }
    
    updateDots() {
        const activeIndex = this.currentIndex % this.totalSlides;
        this.dots.forEach((dot, index) => {
            dot.classList.toggle('active', index === activeIndex);
        });
    }
    
    nextSlide() {
        this.currentIndex++;
        if (this.currentIndex >= this.totalSlides) {
            this.currentIndex = 0;
        }
        this.updateCarousel();
        this.resetAutoPlay();
    }
    
    prevSlide() {
        this.currentIndex--;
        if (this.currentIndex < 0) {
            this.currentIndex = this.totalSlides - 1;
        }
        this.updateCarousel();
        this.resetAutoPlay();
    }
    
    goToSlide(index) {
        this.currentIndex = index;
        this.updateCarousel();
        this.resetAutoPlay();
    }
    
    setupEventListeners() {
        this.prevBtn?.addEventListener('click', () => this.prevSlide());
        this.nextBtn?.addEventListener('click', () => this.nextSlide());
        this.dots.forEach((dot, index) => dot.addEventListener('click', () => this.goToSlide(index)));
        
        const container = document.querySelector('.partners-carousel-container');
        if (container && !prefersReducedMotion) {
            container.addEventListener('mouseenter', () => this.stopAutoPlay());
            container.addEventListener('mouseleave', () => this.startAutoPlay());
        }
        
        window.addEventListener('resize', debounce(() => {
            this.calculateDimensions();
            this.updateCarousel();
        }, 250));
    }
    
    startAutoPlay() {
        if (prefersReducedMotion) return;
        this.stopAutoPlay();
        this.autoPlayInterval = setInterval(() => this.nextSlide(), 4000);
    }
    
    stopAutoPlay() {
        if (this.autoPlayInterval) clearInterval(this.autoPlayInterval);
    }
    
    resetAutoPlay() {
        if (prefersReducedMotion) return;
        this.stopAutoPlay();
        this.startAutoPlay();
    }
}

// ============================================
// COPYRIGHT YEAR
// ============================================
function updateCopyrightYear() {
    const copyrightEl = document.querySelector('.copyright p');
    if (copyrightEl) {
        const currentYear = new Date().getFullYear();
        copyrightEl.textContent = copyrightEl.textContent.replace(/\d{4}/, currentYear);
    }
}

// ============================================
// INITIALIZATION
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    new AccessibilityWidget();
    initMobileMenu();
    initBackToTop();
    initStatsAnimation();
    initContactForm();
    new PartnersCarousel();
    updateCopyrightYear();
    document.body.classList.add('loaded');
});

