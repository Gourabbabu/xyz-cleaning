/* -------------------------------------------------------------
   Florida Cleaning Interactive Functionality
   Contains Sticky Nav, Before/After Slider, Pricing Calculator, 
   Mobile Navigation, and Form Submission
------------------------------------------------------------- */

document.addEventListener('DOMContentLoaded', () => {

    // =========================================================
    // 1. Sticky Navbar & Active Link Highlighter on Scroll
    // =========================================================
    const navbar = document.getElementById('navbar');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('section[id]');

    const handleScroll = () => {
        // Toggle sticky background
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        // Active link highlighting
        let currentSectionId = '';
        const scrollPosition = window.scrollY + 120; // offset for nav height

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                currentSectionId = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSectionId}`) {
                link.classList.add('active');
            }
        });
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Trigger immediately to set correct initial state


    // =========================================================
    // 2. Mobile Hamburger Navigation Menu Drawer
    // =========================================================
    const menuToggle = document.getElementById('menu-toggle');
    const mobileNav = document.getElementById('mobile-nav');
    const mobileLinks = document.querySelectorAll('.mobile-link, .mobile-btn');

    const toggleMenu = () => {
        menuToggle.classList.toggle('open');
        mobileNav.classList.toggle('open');
        
        // Prevent body scroll when menu is open
        if (mobileNav.classList.contains('open')) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
    };

    menuToggle.addEventListener('click', toggleMenu);

    mobileLinks.forEach(link => {
        link.addEventListener('click', () => {
            menuToggle.classList.remove('open');
            mobileNav.classList.remove('open');
            document.body.style.overflow = '';
        });
    });


    // =========================================================
    // 3. Drag-to-Reveal Before/After Image Slider & Room Tabs
    // =========================================================
    const sliderContainer = document.getElementById('before-after-slider');
    const sliderHandle = document.getElementById('slider-handle');
    const beforeImgWrapper = document.getElementById('before-img-wrap');
    const beforeImg = beforeImgWrapper.querySelector('.image-before');
    const afterImg = sliderContainer.querySelector('.image-after');
    const tabButtons = document.querySelectorAll('.tab-btn');

    let isDragging = false;

    // Room Image Resources Map
    const roomImages = {
        kitchen: {
            before: 'images/kitchen_before.png',
            after: 'images/kitchen_after.png',
            beforeAlt: 'Messy Cluttered Kitchen Before Professional Cleaning',
            afterAlt: 'Clean Sparkling Kitchen After Professional Cleaning'
        },
        bathroom: {
            before: 'images/bathroom_before.png',
            after: 'images/bathroom_after.png',
            beforeAlt: 'Dirty Bathroom Counter Before Professional Cleaning',
            afterAlt: 'Sparkling Clean Bathroom Counter After Professional Cleaning'
        },
        office: {
            before: 'images/office_before.png',
            after: 'images/office_after.png',
            beforeAlt: 'Dusty Cluttered Office Desk Before Professional Cleaning',
            afterAlt: 'Organized Clean Office Desk After Professional Cleaning'
        }
    };

    // Keep before-image width matched to container width for perfect cover alignment
    const adjustBeforeImageSize = () => {
        const containerWidth = sliderContainer.offsetWidth;
        beforeImg.style.width = containerWidth + 'px';
    };

    // Run sizing initially and on resize
    adjustBeforeImageSize();
    window.addEventListener('resize', adjustBeforeImageSize);

    // Tab buttons click actions
    tabButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            tabButtons.forEach(b => b.classList.remove('active'));
            const clickedBtn = e.currentTarget;
            clickedBtn.classList.add('active');

            const selectedRoom = clickedBtn.dataset.room;
            const images = roomImages[selectedRoom];

            // Swap image elements sources
            afterImg.src = images.after;
            afterImg.alt = images.afterAlt;
            beforeImg.src = images.before;
            beforeImg.alt = images.beforeAlt;

            // Recalculate cover width
            adjustBeforeImageSize();

            // Reset slider position to center for clean transition feel
            sliderHandle.style.left = '50%';
            beforeImgWrapper.style.width = '50%';
        });
    });

    const startDragging = () => {
        isDragging = true;
    };

    const stopDragging = () => {
        isDragging = false;
    };

    const dragMove = (e) => {
        if (!isDragging) return;

        // Get horizontal position client value
        let clientX;
        if (e.type === 'touchmove') {
            clientX = e.touches[0].clientX;
        } else {
            clientX = e.clientX;
        }

        const rect = sliderContainer.getBoundingClientRect();
        const offsetX = clientX - rect.left;
        let percentage = (offsetX / rect.width) * 100;

        // Restrict drag boundaries
        if (percentage < 0) percentage = 0;
        if (percentage > 100) percentage = 100;

        // Update CSS properties
        sliderHandle.style.left = `${percentage}%`;
        beforeImgWrapper.style.width = `${percentage}%`;
    };

    // Desktop mouse events
    sliderHandle.addEventListener('mousedown', startDragging);
    window.addEventListener('mouseup', stopDragging);
    sliderContainer.addEventListener('mousemove', dragMove);
    sliderContainer.addEventListener('mouseleave', stopDragging);

    // Mobile touch events
    sliderHandle.addEventListener('touchstart', startDragging);
    window.addEventListener('touchend', stopDragging);
    sliderContainer.addEventListener('touchmove', dragMove);
    sliderContainer.addEventListener('touchcancel', stopDragging);


    // =========================================================
    // 4. Interactive Pricing Calculator & Value Counters
    // =========================================================
    const serviceButtons = document.querySelectorAll('#calc-service-type .selector-btn');
    const freqButtons = document.querySelectorAll('#calc-frequency .freq-btn');
    const bedroomSlider = document.getElementById('bedroom-slider');
    const bedroomDisplay = document.getElementById('bedroom-count-display');
    const priceDisplay = document.getElementById('price-number');
    const priceFreqSub = document.getElementById('price-freq-sub');

    // Checklist Inclusion Descriptions Elements
    const inclusionServiceDesc = document.getElementById('inclusion-service-desc');
    const inclusionBedDesc = document.getElementById('inclusion-bed-desc');

    // State Variables
    let activeService = 'standard';
    let bedroomCount = 3;
    let activeDiscount = 0.2; // Default Weekly
    let currentPriceVal = 140;

    // Pricing Factors Configuration
    const pricingConfig = {
        standard: {
            base: 60,
            perBedroom: 25,
            label: 'Standard dusting & vacuuming',
            checklist: 'Standard dusting, sweeping & vacuuming'
        },
        deep: {
            base: 100,
            perBedroom: 40,
            label: 'Deep grout & detail cleaning',
            checklist: 'Grime targeting & baseboard scrubbing'
        },
        move: {
            base: 140,
            perBedroom: 55,
            label: 'Full move-in appliance detail',
            checklist: 'Appliance cleanout & deep sanitation'
        }
    };

    // Smooth pricing increment counter animation
    const animatePriceValue = (targetPrice) => {
        const duration = 250; // ms
        const start = currentPriceVal;
        const end = Math.round(targetPrice);
        
        if (start === end) return;
        
        const startTime = performance.now();

        const step = (currentTime) => {
            const elapsedTime = currentTime - startTime;
            const progress = Math.min(elapsedTime / duration, 1);
            
            // Easing function (easeOutQuad)
            const easeProgress = progress * (2 - progress);
            
            const currentTempPrice = Math.round(start + (end - start) * easeProgress);
            priceDisplay.textContent = currentTempPrice;

            if (progress < 1) {
                requestAnimationFrame(step);
            } else {
                currentPriceVal = end;
                priceDisplay.textContent = end;
            }
        };

        requestAnimationFrame(step);
    };

    const recalculatePrice = () => {
        const config = pricingConfig[activeService];
        const baseRate = config.base + (bedroomCount * config.perBedroom);
        const finalRate = baseRate * (1 - activeDiscount);
        
        // Update Pricing Card Number
        animatePriceValue(finalRate);

        // Update Checklist Description Texts
        inclusionServiceDesc.textContent = config.checklist;
        inclusionBedDesc.textContent = `Up to ${bedroomCount} Bedroom${bedroomCount > 1 ? 's' : ''} cleaned`;
    };

    // Service Selection Actions
    serviceButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            serviceButtons.forEach(b => b.classList.remove('active'));
            const selectedBtn = e.currentTarget;
            selectedBtn.classList.add('active');
            activeService = selectedBtn.dataset.service;
            recalculatePrice();
        });
    });

    // Frequency Selection Actions
    freqButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            freqButtons.forEach(b => b.classList.remove('active'));
            const selectedBtn = e.currentTarget;
            selectedBtn.classList.add('active');
            activeDiscount = parseFloat(selectedBtn.dataset.discount);
            
            // Toggle footer frequency text
            const freq = selectedBtn.dataset.freq;
            if (freq === 'onetime') {
                priceFreqSub.textContent = '/ visit';
            } else if (freq === 'weekly') {
                priceFreqSub.textContent = '/ week';
            } else {
                priceFreqSub.textContent = '/ bi-week';
            }

            recalculatePrice();
        });
    });

    // Bedroom Slider Event
    bedroomSlider.addEventListener('input', (e) => {
        bedroomCount = parseInt(e.target.value);
        
        // If 6, treat as 6+ bedrooms
        if (bedroomCount === 6) {
            bedroomDisplay.textContent = '6+';
        } else {
            bedroomDisplay.textContent = bedroomCount;
        }

        recalculatePrice();
    });

    // Initial Pricing Load
    recalculatePrice();


    // =========================================================
    // 5. Booking Form Submission & Validation Overlay
    // =========================================================
    const bookingForm = document.getElementById('booking-form');
    const successOverlay = document.getElementById('form-success');

    bookingForm.addEventListener('submit', (e) => {
        e.preventDefault();

        // Simulate network API delay for realistic professional feel
        const submitBtn = bookingForm.querySelector('.form-submit-btn');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Sending Request...';
        submitBtn.disabled = true;

        setTimeout(() => {
            // Reveal success display
            successOverlay.style.display = 'flex';
            
            // Clean inputs
            bookingForm.reset();
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }, 1200);
    });

});
