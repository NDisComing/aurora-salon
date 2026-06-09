/* ==========================================================================
   L'AURA SALON & SPA - CORE JS ENGINE
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    initApp();
});

function initApp() {
    initCustomCursor();
    initAmbientParticles();
    initScrollReveal();
    initParallax();
    initMobileMenu();
    initServicesMenu();
    initTestimonials();
    initBookingWizard();
}

/* ==========================================================================
   1. Interactive Custom Cursor
   ========================================================================== */
function initCustomCursor() {
    const cursor = document.getElementById('custom-cursor');
    const dot = document.getElementById('custom-cursor-dot');
    
    if (!cursor || !dot) return;

    let mouseX = 0, mouseY = 0; // Actual mouse position
    let cursorX = 0, cursorY = 0; // Outer ring position (interpolated)
    
    // Track mouse coordinates
    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        
        // Immediate movement for target dot
        dot.style.left = `${mouseX}px`;
        dot.style.top = `${mouseY}px`;
    });

    // Inertial Damping Lerp Loop for outer ring
    function renderCursor() {
        const dx = mouseX - cursorX;
        const dy = mouseY - cursorY;
        
        // Damping factor: 0.15 for smooth drag latency
        cursorX += dx * 0.15;
        cursorY += dy * 0.15;
        
        cursor.style.left = `${cursorX}px`;
        cursor.style.top = `${cursorY}px`;
        
        requestAnimationFrame(renderCursor);
    }
    renderCursor();

    // Hover states for elements
    const hoverables = [
        'a', 'button', '.tab-btn', '.gallery-item', 
        '.booking-service-choice', '.stylist-option', 
        '.calendar-day-cell', '.time-slot-cell', '.dot', '.slider-arrow'
    ];
    
    function addHoverListeners() {
        document.querySelectorAll(hoverables.join(', ')).forEach(el => {
            // Avoid adding multiple listeners if re-rendered
            if (el.dataset.hasCursorListener) return;
            el.dataset.hasCursorListener = 'true';

            el.addEventListener('mouseenter', () => {
                cursor.classList.add('hovered');
            });
            el.addEventListener('mouseleave', () => {
                cursor.classList.remove('hovered');
            });
        });
    }

    addHoverListeners();

    // Observe body elements to add hover listeners to dynamically loaded elements
    const observer = new MutationObserver(() => {
        addHoverListeners();
    });
    observer.observe(document.body, { childList: true, subtree: true });

    // Active state click effects
    window.addEventListener('mousedown', () => {
        cursor.classList.add('clickable');
    });
    window.addEventListener('mouseup', () => {
        cursor.classList.remove('clickable');
    });
}

/* ==========================================================================
   2. Canvas Ambient Gold Dust Particles
   ========================================================================== */
function initAmbientParticles() {
    const canvas = document.getElementById('ambient-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let particles = [];
    let mouse = { x: null, y: null, radius: 100 };

    // Handle Resize
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    // Track Mouse
    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });

    window.addEventListener('mouseleave', () => {
        mouse.x = null;
        mouse.y = null;
    });

    // Particle Blueprint Class
    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height + canvas.height; // Start off-screen bottom
            this.size = Math.random() * 2 + 0.5; // Particle size
            this.speedX = Math.random() * 0.4 - 0.2; // Sideways drift
            this.speedY = -(Math.random() * 0.8 + 0.3); // Upward drift
            this.opacity = Math.random() * 0.4 + 0.1;
            this.fadeSpeed = Math.random() * 0.002 + 0.001;
            this.color = `rgba(212, 175, 55, ${this.opacity})`; // Golden RGB hue
        }

        update() {
            this.x += this.speedX;
            this.y += this.speedY;

            // Damping check: float away from mouse coordinate hover
            if (mouse.x !== null && mouse.y !== null) {
                let dx = this.x - mouse.x;
                let dy = this.y - mouse.y;
                let distance = Math.sqrt(dx * dx + dy * dy);
                if (distance < mouse.radius) {
                    let forceDirectionX = dx / distance;
                    let forceDirectionY = dy / distance;
                    let force = (mouse.radius - distance) / mouse.radius;
                    let directionX = forceDirectionX * force * 1.5;
                    let directionY = forceDirectionY * force * 1.5;
                    this.x += directionX;
                    this.y += directionY;
                }
            }

            // Loop back when passing screen top or drifting side border bounds
            if (this.y < -10 || this.opacity <= 0) {
                this.x = Math.random() * canvas.width;
                this.y = canvas.height + 10;
                this.opacity = Math.random() * 0.4 + 0.1;
                this.size = Math.random() * 2 + 0.5;
            }
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(212, 175, 55, ${this.opacity})`;
            ctx.shadowBlur = this.size * 2;
            ctx.shadowColor = '#d4af37';
            ctx.fill();
            ctx.shadowBlur = 0; // Reset shadow for next draw iterations
        }
    }

    // Set up particles list count
    const totalParticles = 65;
    for (let i = 0; i < totalParticles; i++) {
        particles.push(new Particle());
        // pre-populate screenspace vertical range so they don't spawn together at bottom
        particles[i].y = Math.random() * canvas.height;
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        for (let i = 0; i < particles.length; i++) {
            particles[i].update();
            particles[i].draw();
        }
        
        requestAnimationFrame(animate);
    }
    animate();
}

/* ==========================================================================
   3. Scroll Reveal Engine
   ========================================================================== */
function initScrollReveal() {
    const reveals = document.querySelectorAll('.scroll-reveal');
    
    const revealOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target); // Reveal only once
            }
        });
    }, revealOptions);

    reveals.forEach(element => {
        revealObserver.observe(element);
    });
}

/* ==========================================================================
   4. Parallax scroll effect
   ========================================================================== */
function initParallax() {
    const heroBg = document.getElementById('hero-bg');
    const header = document.querySelector('.header');
    
    window.addEventListener('scroll', () => {
        const scrollTop = window.scrollY;
        
        // Parallax hero zoom/slide
        if (heroBg && scrollTop < window.innerHeight) {
            heroBg.style.transform = `translate3d(0, ${scrollTop * 0.4}px, 0) scale(${1 + scrollTop * 0.0002})`;
        }

        // Header transparency switch on scroll
        if (header) {
            if (scrollTop > 50) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        }
    });
}

/* ==========================================================================
   5. Mobile Navigation Logic
   ========================================================================== */
function initMobileMenu() {
    const toggle = document.getElementById('mobile-toggle');
    const menu = document.getElementById('mobile-menu');
    const links = document.querySelectorAll('.mobile-nav-link');
    
    if (!toggle || !menu) return;

    function toggleMenu() {
        toggle.classList.toggle('open');
        menu.classList.toggle('open');
        document.body.classList.toggle('overflow-hidden'); // Lock background scrolling
    }

    toggle.addEventListener('click', toggleMenu);

    links.forEach(link => {
        link.addEventListener('click', () => {
            if (menu.classList.contains('open')) {
                toggleMenu();
            }
        });
    });

    // Close when clicking Book Button in mobile layout
    const mobileBookBtn = menu.querySelector('.mobile-book-btn');
    if (mobileBookBtn) {
        mobileBookBtn.addEventListener('click', () => {
            toggleMenu();
        });
    }
}

/* ==========================================================================
   6. Services Database & Interactive Category Tabs
   ========================================================================== */
const TREATMENTS_DB = [
    // HAIR SERVICES
    { id: 'h1', name: 'Signature Cut & Style', price: 120.00, duration: 60, category: 'hair', desc: 'Bespoke precision scissor haircut, scalp massage, and complete volume dry styling.' },
    { id: 'h2', name: 'Dimensional Balayage & Blowout', price: 350.00, duration: 180, category: 'hair', desc: 'Premium hand-painted dynamic highlights, color glaze, and keratin blowout styling.' },
    { id: 'h3', name: 'Silk Press & Organic Therapy', price: 180.00, duration: 90, category: 'hair', desc: 'Clarifying wash, intensive organic steam conditioning mask, and premium flat-iron press.' },
    { id: 'h4', name: 'Keratin Restructuring Treatment', price: 290.00, duration: 120, category: 'hair', desc: 'Smoothing amino-acid complex sealing. Eliminates frizz and restores cortex fibers.' },

    // SKIN SERVICES
    { id: 's1', name: 'Custom HydraGlow Facial', price: 195.00, duration: 75, category: 'skin', desc: 'Multi-stage skin resurfacing: vortex extraction, light microdermabrasion, and rich peptide infusion.' },
    { id: 's2', name: 'Advanced Micro-Current Lift', price: 240.00, duration: 90, category: 'skin', desc: 'Non-surgical muscle firming treatment using sub-sensory electrical waveforms to tone facial contours.' },
    { id: 's3', name: 'Botanicals Resurfacing Peel', price: 160.00, duration: 60, category: 'skin', desc: 'Organic enzyme lactic peel designed for cell turnover and hyperpigmentation relief.' },
    { id: 's4', name: 'LED Light Synthesis Facial', price: 145.00, duration: 45, category: 'skin', desc: 'Deep cellular skin cell activation via therapeutic narrow-band red and blue LED light frequencies.' },

    // BODY SERVICES
    { id: 'b1', name: 'Deep Tissue Healing Ritual', price: 210.00, duration: 90, category: 'body', desc: 'Focused muscular release treatment targeting chronic tensions using warm eucalyptus oils.' },
    { id: 'b2', name: 'Hot Basalt Stone Integration', price: 230.00, duration: 90, category: 'body', desc: 'Thermal stone energy massage combined with Swedish rhythms to melt stress paths.' },
    { id: 'b3', name: 'Rosemary Mint Salt Polish', price: 175.00, duration: 75, category: 'body', desc: 'Invigorating body scrub exfoliation, warm Vichy rinsing, and hydration balm sealing.' },
    { id: 'b4', name: 'Signature Head Spa Ritual', price: 135.00, duration: 60, category: 'body', desc: 'Japanese head therapy. Micro-mist scalp detoxification, accupressure massage, and botanical wash.' },

    // NAILS SERVICES
    { id: 'n1', name: 'Structured Gel Manicure', price: 95.00, duration: 75, category: 'nails', desc: 'Japanese structure gel styling designed for reinforcing natural nail strength and longevity.' },
    { id: 'n2', name: 'Japanese Chrome Art Set', price: 140.00, duration: 90, category: 'nails', desc: 'Intricate aesthetic nail art: liquid metals, 3D gel sculpture accents, and premium chrome dusts.' },
    { id: 'n3', name: 'Botanical Milk & Honey Pedi', price: 85.00, duration: 60, category: 'nails', desc: 'Warm milk soak, organic sugar exfoliation, clay mask wrap, and hot stone massage.' },
    { id: 'n4', name: 'Minimal Luxe Overlay', price: 75.00, duration: 45, category: 'nails', desc: 'Clean, hyper-minimalist natural nail shape, cuticle work, and clean glass-shine top overlay.' }
];

function initServicesMenu() {
    const grid = document.getElementById('services-grid');
    const tabBtns = document.querySelectorAll('.tab-btn');
    const indicator = document.getElementById('tabs-indicator');
    
    if (!grid || tabBtns.length === 0 || !indicator) return;

    // Slide line to active tab helper
    function updateTabIndicator(activeBtn) {
        const rect = activeBtn.getBoundingClientRect();
        const containerRect = activeBtn.parentElement.getBoundingClientRect();
        
        // Calculate offset position within parent container
        const leftOffset = activeBtn.offsetLeft;
        const width = activeBtn.offsetWidth;
        
        indicator.style.left = `${leftOffset}px`;
        indicator.style.width = `${width}px`;
    }

    // Load services dynamically based on category
    function renderServices(category) {
        grid.style.opacity = 0; // Fade out transition
        
        setTimeout(() => {
            grid.innerHTML = '';
            const filtered = TREATMENTS_DB.filter(t => t.category === category);
            
            filtered.forEach(service => {
                const item = document.createElement('div');
                item.className = 'service-item-wrapper';
                item.innerHTML = `
                    <div class="service-item">
                        <div class="service-meta-top">
                            <h3 class="service-title">${service.name}</h3>
                            <span class="service-price">$${service.price.toFixed(2)}</span>
                        </div>
                        <p class="service-details">${service.desc}</p>
                        <div class="service-action">
                            <span class="service-duration">${service.duration} mins</span>
                            <button class="btn-book-service" data-service-id="${service.id}">
                                Reserve Treatment
                            </button>
                        </div>
                    </div>
                `;
                grid.appendChild(item);
            });
            
            grid.style.opacity = 1; // Fade back in
            
            // Re-bind click event on booking trigger buttons
            bindBookingTriggers();
        }, 200);
    }

    // Set up click listeners
    tabBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            updateTabIndicator(btn);
            renderServices(btn.dataset.category);
        });
    });

    // Initial load: Default to Hair tab
    const initialActive = document.querySelector('.tab-btn.active');
    if (initialActive) {
        setTimeout(() => {
            updateTabIndicator(initialActive);
            renderServices(initialActive.dataset.category);
        }, 100);
    }
}

/* ==========================================================================
   7. Testimonial Carousel Slider
   ========================================================================== */
function initTestimonials() {
    const slides = document.querySelectorAll('.review-slide');
    const dots = document.querySelectorAll('.slider-dots .dot');
    const prev = document.getElementById('review-prev');
    const next = document.getElementById('review-next');
    
    if (slides.length === 0) return;

    let current = 0;
    let autoPlayTimer;

    function showSlide(index) {
        slides.forEach(s => s.classList.remove('active'));
        dots.forEach(d => d.classList.remove('active'));
        
        slides[index].classList.add('active');
        dots[index].classList.add('active');
        current = index;
    }

    function nextSlide() {
        let index = (current + 1) % slides.length;
        showSlide(index);
    }

    function prevSlide() {
        let index = (current - 1 + slides.length) % slides.length;
        showSlide(index);
    }

    // Control triggers
    if (next) next.addEventListener('click', () => {
        nextSlide();
        resetAutoplay();
    });

    if (prev) prev.addEventListener('click', () => {
        prevSlide();
        resetAutoplay();
    });

    dots.forEach(dot => {
        dot.addEventListener('click', () => {
            showSlide(parseInt(dot.dataset.slide));
            resetAutoplay();
        });
    });

    // Autoplay Loop
    function startAutoplay() {
        autoPlayTimer = setInterval(nextSlide, 7000); // 7 second intervals
    }

    function resetAutoplay() {
        clearInterval(autoPlayTimer);
        startAutoplay();
    }

    startAutoplay();
}

/* ==========================================================================
   8. Client-Side Step Reservation booking Wizard Drawer
   ========================================================================== */
let selectedServices = [];
let selectedStylist = 'any';
let selectedDate = null;
let selectedTime = null;

function initBookingWizard() {
    const overlay = document.getElementById('booking-overlay');
    const drawer = document.getElementById('booking-drawer');
    const closeBtn = document.getElementById('booking-close-btn');
    const successCloseBtn = document.getElementById('booking-success-close-btn');
    const progressContainer = document.querySelector('.booking-progress');
    const progressSteps = document.querySelectorAll('.progress-step-item');
    const steps = document.querySelectorAll('.booking-step');
    
    const prevBtn = document.getElementById('btn-booking-prev');
    const nextBtn = document.getElementById('btn-booking-next');
    
    if (!overlay || !drawer) return;

    let currentStep = 1;

    // Load treatments into Step 1 selector
    renderBookingServicesList();

    // Opening & closing drawer controls
    window.openBookingDrawer = function(preselectedServiceId = null) {
        overlay.classList.add('open');
        drawer.classList.add('open');
        document.body.classList.add('overflow-hidden');
        resetWizard();

        // If pre-selected a service from menu
        if (preselectedServiceId) {
            const chk = document.querySelector(`.booking-service-choice input[value="${preselectedServiceId}"]`);
            if (chk) {
                chk.checked = true;
                const wrapper = chk.closest('.booking-service-choice');
                if (wrapper) wrapper.classList.add('selected');
                updateSelectedServices();
            }
        }
    };

    function closeBookingDrawer() {
        overlay.classList.remove('open');
        drawer.classList.remove('open');
        document.body.classList.remove('overflow-hidden');
    }

    closeBtn.addEventListener('click', closeBookingDrawer);
    overlay.addEventListener('click', closeBookingDrawer);
    successCloseBtn.addEventListener('click', closeBookingDrawer);

    // Wizard Navigation Logic
    function resetWizard() {
        currentStep = 1;
        selectedServices = [];
        selectedStylist = 'any';
        selectedDate = null;
        selectedTime = null;
        
        // Reset inputs
        document.querySelectorAll('.booking-service-choice input').forEach(i => i.checked = false);
        document.querySelectorAll('.booking-service-choice').forEach(w => w.classList.remove('selected'));
        
        document.querySelector('input[name="stylist"][value="any"]').checked = true;
        document.querySelectorAll('.stylist-option').forEach(w => w.classList.remove('selected'));
        document.querySelector('.stylist-option:has(input[value="any"])').classList.add('selected');
        
        document.getElementById('booking-details-form').reset();
        
        // Re-generate calendar
        generateCalendar();
        
        // Show step 1
        showStep(1);
    }

    function showStep(stepNumber) {
        currentStep = stepNumber;
        
        // Update steps visiblity
        steps.forEach((s, idx) => {
            s.classList.remove('active');
            if (idx + 1 === stepNumber) {
                s.classList.add('active');
            }
        });

        // Hide special success screen container footer
        const footer = document.getElementById('booking-drawer-footer');
        if (stepNumber === 5) {
            footer.style.display = 'none';
            return;
        } else {
            footer.style.display = 'flex';
        }

        // Update progress bar
        progressContainer.dataset.activeStep = stepNumber;
        progressSteps.forEach((sItem, idx) => {
            sItem.classList.remove('active', 'completed');
            const itemStep = parseInt(sItem.dataset.step);
            if (itemStep === stepNumber) {
                sItem.classList.add('active');
            } else if (itemStep < stepNumber) {
                sItem.classList.add('completed');
            }
        });

        // Toggle buttons states
        prevBtn.disabled = (stepNumber === 1);
        
        if (stepNumber === 4) {
            nextBtn.textContent = 'Confirm Session';
        } else {
            nextBtn.textContent = 'Continue';
        }
    }

    function validateStep(step) {
        if (step === 1) {
            if (selectedServices.length === 0) {
                alert('Please select at least one treatment to continue.');
                return false;
            }
            return true;
        }
        if (step === 2) {
            const checkedStylist = document.querySelector('input[name="stylist"]:checked');
            selectedStylist = checkedStylist ? checkedStylist.value : 'any';
            return true;
        }
        if (step === 3) {
            if (!selectedDate) {
                alert('Please select a preferred date.');
                return false;
            }
            if (!selectedTime) {
                alert('Please select an available time slot.');
                return false;
            }
            return true;
        }
        if (step === 4) {
            const form = document.getElementById('booking-details-form');
            if (!form.checkValidity()) {
                form.reportValidity();
                return false;
            }
            return true;
        }
        return true;
    }

    nextBtn.addEventListener('click', () => {
        if (!validateStep(currentStep)) return;

        if (currentStep < 4) {
            if (currentStep === 3) {
                // Populate final summary card before step 4 is displayed
                updateSummaryCard();
            }
            showStep(currentStep + 1);
        } else if (currentStep === 4) {
            // Process Mock booking API Submission
            processBookingSubmission();
        }
    });

    prevBtn.addEventListener('click', () => {
        if (currentStep > 1) {
            showStep(currentStep - 1);
        }
    });

    // Step 2 Stylist Choice UI triggers
    document.querySelectorAll('.stylist-option input').forEach(input => {
        input.addEventListener('change', () => {
            document.querySelectorAll('.stylist-option').forEach(w => w.classList.remove('selected'));
            input.closest('.stylist-option').classList.add('selected');
        });
    });

    // Step 1: Render check boxes
    function renderBookingServicesList() {
        const listContainer = document.getElementById('booking-services-list');
        if (!listContainer) return;
        
        listContainer.innerHTML = '';
        
        // Group by categories
        const categories = { hair: 'Hair', skin: 'Skin', body: 'Wellness', nails: 'Nails' };
        
        Object.entries(categories).forEach(([key, title]) => {
            const sectionHeader = document.createElement('h5');
            sectionHeader.className = 'booking-section-subtitle';
            sectionHeader.textContent = title;
            sectionHeader.style.cssText = 'font-size: 0.75rem; letter-spacing: 0.1em; text-transform: uppercase; color: var(--accent-gold); margin-top: 10px; border-bottom: 1px solid rgba(255,255,255,0.03); padding-bottom: 5px;';
            listContainer.appendChild(sectionHeader);
            
            const filtered = TREATMENTS_DB.filter(t => t.category === key);
            filtered.forEach(service => {
                const choice = document.createElement('label');
                choice.className = 'booking-service-choice';
                choice.innerHTML = `
                    <input type="checkbox" name="booking-service" value="${service.id}" data-price="${service.price}" data-name="${service.name}">
                    <div class="custom-chk-indicator"></div>
                    <div class="choice-details">
                        <div class="choice-title-row">
                            <span class="choice-name">${service.name}</span>
                            <span class="choice-price">$${service.price.toFixed(0)}</span>
                        </div>
                        <span class="choice-desc">${service.desc}</span>
                        <span class="choice-duration">${service.duration} mins</span>
                    </div>
                `;
                listContainer.appendChild(choice);
            });
        });
        
        // Event binding for checkbox clicks
        listContainer.querySelectorAll('.booking-service-choice').forEach(choice => {
            const chk = choice.querySelector('input');
            choice.addEventListener('click', (e) => {
                // Prevent trigger twice due to label action
                if (e.target.tagName === 'INPUT') return;
                
                chk.checked = !chk.checked;
                choice.classList.toggle('selected', chk.checked);
                updateSelectedServices();
            });
            
            chk.addEventListener('change', () => {
                choice.classList.toggle('selected', chk.checked);
                updateSelectedServices();
            });
        });
    }

    function updateSelectedServices() {
        selectedServices = [];
        document.querySelectorAll('input[name="booking-service"]:checked').forEach(chk => {
            selectedServices.push({
                id: chk.value,
                name: chk.dataset.name,
                price: parseFloat(chk.dataset.price)
            });
        });
    }

    // Step 4 Details Card Summary Binder
    function updateSummaryCard() {
        const servSummary = document.getElementById('summary-services');
        const stylistSummary = document.getElementById('summary-stylist');
        const dtSummary = document.getElementById('summary-datetime');
        const totalSummary = document.getElementById('summary-total');
        
        // Names
        const names = selectedServices.map(s => s.name).join(', ');
        servSummary.textContent = names;
        
        // Stylist mapping
        const stylistMap = {
            any: 'First Available Artisan',
            elena: 'Elena Rostova',
            marcus: 'Marcus Vance',
            aiko: 'Aiko Tanaka'
        };
        stylistSummary.textContent = stylistMap[selectedStylist] || 'First Available';
        
        // Date
        const dateOptions = { weekday: 'short', month: 'short', day: 'numeric' };
        const formattedDate = selectedDate.toLocaleDateString('en-US', dateOptions);
        dtSummary.textContent = `${formattedDate} @ ${selectedTime}`;
        
        // Price Total
        const estTotal = selectedServices.reduce((sum, s) => sum + s.price, 0);
        totalSummary.textContent = `$${estTotal.toFixed(2)}`;
    }

    function processBookingSubmission() {
        nextBtn.innerHTML = '<span class="loading-spinner"></span> Submitting...';
        nextBtn.disabled = true;
        
        // Mocking API execution lag latency
        setTimeout(() => {
            nextBtn.disabled = false;
            nextBtn.textContent = 'Confirm Session';
            
            // Random reservation codes generator
            const code = 'LA-' + Math.floor(10000 + Math.random() * 90000);
            document.getElementById('reservation-code').textContent = code;
            
            showStep(5); // Show Success screen
            triggerConfettiParticles();
        }, 1500);
    }
}

// Global hook to bind dynamically rendered treatments lists to open drawer
function bindBookingTriggers() {
    document.querySelectorAll('.btn-book-trigger').forEach(btn => {
        if (btn.dataset.hasTriggerBound) return;
        btn.dataset.hasTriggerBound = 'true';
        
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            window.openBookingDrawer();
        });
    });

    document.querySelectorAll('.btn-book-service').forEach(btn => {
        if (btn.dataset.hasTriggerBound) return;
        btn.dataset.hasTriggerBound = 'true';
        
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const serviceId = btn.dataset.serviceId;
            window.openBookingDrawer(serviceId);
        });
    });
}

/* ==========================================================================
   9. Calendar Logic Algorithm
   ========================================================================== */
let currentMonth = new Date().getMonth();
let currentYear = new Date().getFullYear();

const monthsList = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
];

function generateCalendar() {
    const calendarDays = document.getElementById('calendar-days-container');
    const monthYearTitle = document.getElementById('calendar-month-year');
    const prevNav = document.getElementById('calendar-prev');
    const nextNav = document.getElementById('calendar-next');
    
    if (!calendarDays || !monthYearTitle) return;

    // Clean active states
    selectedDate = null;
    selectedTime = null;
    document.getElementById('time-slots-container').innerHTML = '';

    // First day of current month/year configuration
    const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay();
    const lastDay = new Date(currentYear, currentMonth + 1, 0).getDate();
    
    monthYearTitle.textContent = `${monthsList[currentMonth]} ${currentYear}`;
    
    calendarDays.innerHTML = '';

    // Calculate dates constraints (disabling past days)
    const today = new Date();
    const checkTodayDate = today.getDate();
    const checkTodayMonth = today.getMonth();
    const checkTodayYear = today.getFullYear();

    // Disable prev month arrow if calendar matches current month/year
    if (prevNav) {
        prevNav.disabled = (currentMonth === checkTodayMonth && currentYear === checkTodayYear);
    }

    // Empty cells before first day starts
    for (let x = 0; x < firstDayIndex; x++) {
        const emptyCell = document.createElement('div');
        emptyCell.className = 'calendar-day-cell empty';
        calendarDays.appendChild(emptyCell);
    }

    // Month days list
    for (let day = 1; day <= lastDay; day++) {
        const dayCell = document.createElement('div');
        dayCell.className = 'calendar-day-cell';
        dayCell.textContent = day;
        
        const cellDate = new Date(currentYear, currentMonth, day);
        
        // Highlight Today
        if (day === checkTodayDate && currentMonth === checkTodayMonth && currentYear === checkTodayYear) {
            dayCell.classList.add('today');
        }

        // Disable past days and Mondays (Closed)
        const isClosedDay = cellDate.getDay() === 1; // 1 = Monday
        const isPastDay = cellDate < new Date(checkTodayYear, checkTodayMonth, checkTodayDate);
        
        if (isPastDay || isClosedDay) {
            dayCell.classList.add('disabled');
        } else {
            // Cell Select action
            dayCell.addEventListener('click', () => {
                document.querySelectorAll('.calendar-day-cell').forEach(c => c.classList.remove('selected'));
                dayCell.classList.add('selected');
                
                selectedDate = cellDate;
                selectedTime = null; // Reset slot
                
                generateTimeSlots(cellDate);
            });
        }
        
        calendarDays.appendChild(dayCell);
    }

    // Month navigation clicks
    if (prevNav && !prevNav.dataset.hasListener) {
        prevNav.dataset.hasListener = 'true';
        prevNav.addEventListener('click', () => {
            currentMonth--;
            if (currentMonth < 0) {
                currentMonth = 11;
                currentYear--;
            }
            generateCalendar();
        });
    }

    if (nextNav && !nextNav.dataset.hasListener) {
        nextNav.dataset.hasListener = 'true';
        nextNav.addEventListener('click', () => {
            currentMonth++;
            if (currentMonth > 11) {
                currentMonth = 0;
                currentYear++;
            }
            generateCalendar();
        });
    }
}

// Generate active time slots
function generateTimeSlots(date) {
    const slotsContainer = document.getElementById('time-slots-container');
    if (!slotsContainer) return;

    slotsContainer.innerHTML = '';
    
    // Standard service hours (9 AM to 7 PM)
    const baseSlots = [
        '09:00 AM', '10:30 AM', '12:00 PM', 
        '01:30 PM', '03:00 PM', '04:30 PM', '06:00 PM'
    ];

    // Mock busy slots logic randomly
    baseSlots.forEach(slot => {
        const slotBtn = document.createElement('button');
        slotBtn.className = 'time-slot-cell';
        slotBtn.textContent = slot;
        
        // Randomly make 25% of slots booked
        const isBooked = Math.random() < 0.25;
        
        if (isBooked) {
            slotBtn.classList.add('disabled');
        } else {
            slotBtn.addEventListener('click', () => {
                document.querySelectorAll('.time-slot-cell').forEach(s => s.classList.remove('selected'));
                slotBtn.classList.add('selected');
                selectedTime = slot;
            });
        }
        
        slotsContainer.appendChild(slotBtn);
    });
}

/* ==========================================================================
   10. Confetti Success Animation Canvas Particles
   ========================================================================== */
function triggerConfettiParticles() {
    const canvas = document.getElementById('ambient-canvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    let confetti = [];
    const colors = ['#d4af37', '#8e7960', '#f4f1ea', '#ffffff'];

    for (let i = 0; i < 120; i++) {
        confetti.push({
            x: canvas.width / 2,
            y: canvas.height / 2 - 50,
            size: Math.random() * 5 + 3,
            color: colors[Math.floor(Math.random() * colors.length)],
            speedX: Math.random() * 10 - 5,
            speedY: Math.random() * -10 - 5,
            gravity: 0.3,
            opacity: 1,
            fade: Math.random() * 0.01 + 0.01
        });
    }

    let frames = 0;
    
    function drawConfetti() {
        if (frames > 150) return; // Terminate animation after 150 frames
        
        // Let normal canvas clear draw loop happen (avoid clearing whole screen if main loop runs,
        // but since we want clean overlays, we just draw them onto screen)
        confetti.forEach(p => {
            p.speedY += p.gravity;
            p.x += p.speedX;
            p.y += p.speedY;
            p.opacity -= p.fade;

            if (p.opacity > 0) {
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fillStyle = p.color;
                ctx.globalAlpha = p.opacity;
                ctx.fill();
            }
        });
        
        ctx.globalAlpha = 1; // Reset opacity
        frames++;
        requestAnimationFrame(drawConfetti);
    }
    
    drawConfetti();
}
