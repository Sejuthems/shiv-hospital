/* ====================================
   SHIV HOSPITAL - JAVASCRIPT FUNCTIONALITY
   Medical Theme Interactive Features
   ==================================== */

// ====================================
// LOADING ANIMATION
// ====================================

window.addEventListener('load', () => {
    const loadingOverlay = document.getElementById('loadingOverlay');
    
    // Show loading for 1.5 seconds
    setTimeout(() => {
        loadingOverlay.classList.add('hidden');
    }, 1500);
});

// ====================================
// HEADER SCROLL EFFECTS
// ====================================

const header = document.getElementById('header');
let lastScrollY = window.scrollY;

window.addEventListener('scroll', () => {
    const currentScrollY = window.scrollY;
    
    // Add scrolled class for styling
    if (currentScrollY > 100) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }

    // Auto-hide header on scroll down (for better mobile experience)
    if (currentScrollY > lastScrollY && currentScrollY > 200) {
        header.style.transform = 'translateY(-100%)';
    } else {
        header.style.transform = 'translateY(0)';
    }
    
    lastScrollY = currentScrollY;
});

// ====================================
// INTERSECTION OBSERVER FOR ANIMATIONS
// ====================================

const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
            
            // Add stagger effect to grid children
            if (entry.target.classList.contains('animate-stagger')) {
                const children = entry.target.children;
                Array.from(children).forEach((child, index) => {
                    setTimeout(() => {
                        child.style.opacity = '1';
                        child.style.transform = 'translateY(0)';
                    }, index * 100);
                });
            }
        }
    });
}, observerOptions);

// ====================================
// INITIALIZE ANIMATIONS ON DOM LOAD
// ====================================

document.addEventListener('DOMContentLoaded', () => {
    // Observe elements for animation
    const animatedElements = document.querySelectorAll(
        '.service-ribbon-card, .doctor-card, .contact-card, .animate-stagger'
    );
    
    animatedElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
        observer.observe(el);
    });

    // Initialize medical enhancements
    addMedicalPatternEffects();
    initializeButtonEffects();
    initializeEmergencyEffects();
    initializeRibbonControls(); // Add ribbon controls
});

// ====================================
// SMOOTH SCROLLING FOR ANCHOR LINKS
// ====================================

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        
        if (target) {
            const offsetTop = target.offsetTop - 100; // Account for fixed header
            window.scrollTo({
                top: offsetTop,
                behavior: 'smooth'
            });
        }
    });
});

// ====================================
// BUTTON RIPPLE EFFECT
// ====================================

function createRipple(event) {
    const button = event.currentTarget;
    const ripple = document.createElement('span');
    const rect = button.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;
    
    ripple.style.cssText = `
        position: absolute;
        width: ${size}px;
        height: ${size}px;
        left: ${x}px;
        top: ${y}px;
        background: rgba(255,255,255,0.5);
        border-radius: 50%;
        transform: scale(0);
        animation: ripple 0.6s ease-out;
        pointer-events: none;
        z-index: 1;
    `;
    
    button.style.position = 'relative';
    button.style.overflow = 'hidden';
    button.appendChild(ripple);
    
    setTimeout(() => {
        ripple.remove();
    }, 600);
}

// ====================================
// INITIALIZE BUTTON EFFECTS
// ====================================

function initializeButtonEffects() {
    // Add ripple effect to all buttons
    document.querySelectorAll('.btn').forEach(btn => {
        btn.addEventListener('click', createRipple);
    });

    // Add hover effects to ribbon service cards
    document.querySelectorAll('.service-ribbon-card').forEach(card => {
        const icon = card.querySelector('.service-ribbon-icon');
        
        card.addEventListener('mouseenter', () => {
            if (icon) {
                icon.style.transform = 'scale(1.2) rotate(10deg)';
                icon.style.transition = 'all 0.3s ease';
            }
        });
        
        card.addEventListener('mouseleave', () => {
            if (icon) {
                icon.style.transform = 'scale(1) rotate(0deg)';
            }
        });
    });

    // Add hover effects to doctor cards
    document.querySelectorAll('.doctor-card').forEach(card => {
        const avatar = card.querySelector('.doctor-photo, .doctor-avatar');
        
        card.addEventListener('mouseenter', () => {
            if (avatar) {
                avatar.style.transform = 'scale(1.1)';
            }
        });
        
        card.addEventListener('mouseleave', () => {
            if (avatar) {
                avatar.style.transform = 'scale(1)';
            }
        });
    });
}

// ====================================
// RIBBON SCROLL CONTROLS
// ====================================

function initializeRibbonControls() {
    const ribbons = document.querySelectorAll('.services-ribbon');
    
    ribbons.forEach(ribbon => {
        // Pause animation on hover
        ribbon.addEventListener('mouseenter', () => {
            ribbon.style.animationPlayState = 'paused';
        });
        
        // Resume animation when not hovering
        ribbon.addEventListener('mouseleave', () => {
            ribbon.style.animationPlayState = 'running';
        });
    });
    
    // Pause ribbon on touch (mobile)
    const ribbonContainer = document.querySelector('.ribbon-container');
    if (ribbonContainer) {
        ribbonContainer.addEventListener('touchstart', () => {
            ribbons.forEach(ribbon => {
                ribbon.style.animationPlayState = 'paused';
            });
        });
        
        ribbonContainer.addEventListener('touchend', () => {
            setTimeout(() => {
                ribbons.forEach(ribbon => {
                    ribbon.style.animationPlayState = 'running';
                });
            }, 2000); // Resume after 2 seconds
        });
    }
}

// ====================================
// EMERGENCY BUTTON SPECIAL EFFECTS
// ====================================

function initializeEmergencyEffects() {
    const emergencyButtons = document.querySelectorAll(
        '.emergency-header-btn, .floating-emergency a'
    );
    
    emergencyButtons.forEach(btn => {
        btn.addEventListener('mouseenter', () => {
            btn.style.animation = 'emergency-urgent 0.5s ease-in-out';
        });
        
        btn.addEventListener('mouseleave', () => {
            btn.style.animation = 'emergency-pulse 2s infinite';
        });
    });
}

// ====================================
// MEDICAL PATTERN EFFECTS
// ====================================

function addMedicalPatternEffects() {
    const medicalCards = document.querySelectorAll('.service-ribbon-card, .doctor-card');
    
    medicalCards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            card.style.backgroundImage = 'var(--medical-pattern)';
            card.style.backgroundSize = '40px 40px';
            card.style.backgroundRepeat = 'repeat';
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.backgroundImage = 'none';
        });
    });
}

// ====================================
// LOGO ANIMATION ON CLICK
// ====================================

document.addEventListener('DOMContentLoaded', () => {
    const logoContainer = document.querySelector('.logo-container');
    
    if (logoContainer) {
        logoContainer.addEventListener('click', () => {
            logoContainer.style.animation = 'none';
            setTimeout(() => {
                logoContainer.style.animation = 'logo-pulse 1s ease-in-out';
            }, 100);
        });
    }
});

// ====================================
// PERFORMANCE OPTIMIZATION
// ====================================

// Lazy loading for images (if any are added later)
const lazyImages = document.querySelectorAll('img[data-src]');
const imageObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const img = entry.target;
            img.src = img.dataset.src;
            img.removeAttribute('data-src');
            imageObserver.unobserve(img);
        }
    });
});

lazyImages.forEach(img => imageObserver.observe(img));

// ====================================
// ANALYTICS & TRACKING
// ====================================

// Track WhatsApp clicks
document.querySelectorAll('a[href*="wa.me"]').forEach(link => {
    link.addEventListener('click', () => {
        console.log('WhatsApp appointment requested');
        
        // Add your analytics tracking here
        // Example: gtag('event', 'whatsapp_click', { ... });
        // Example: fbq('track', 'Lead');
        
        // Optional: Show confirmation message
        showNotification('व्हाट्सऐप खुल रहा है...', 'success');
    });
});

// Track emergency calls
document.querySelectorAll('a[href*="tel:"]').forEach(link => {
    link.addEventListener('click', () => {
        console.log('Emergency call initiated');
        
        // Add your analytics tracking here
        // Example: gtag('event', 'emergency_call', { ... });
        
        // Optional: Show confirmation message
        showNotification('कॉल जुड़ रही है...', 'info');
    });
});

// ====================================
// NOTIFICATION SYSTEM
// ====================================

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${type === 'success' ? '#38A169' : type === 'error' ? '#E53E3E' : '#3182CE'};
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 20px rgba(0,0,0,0.15);
        z-index: 10000;
        font-weight: 600;
        transform: translateX(100%);
        transition: transform 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Animate out and remove
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

// ====================================
// FORM HANDLING (if forms are added later)
// ====================================

function initializeFormHandling() {
    const forms = document.querySelectorAll('form');
    
    forms.forEach(form => {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Get form data
            const formData = new FormData(this);
            const data = Object.fromEntries(formData);
            
            // Show loading state
            const submitBtn = this.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'भेजा जा रहा है...';
            submitBtn.disabled = true;
            
            // Simulate form submission
            setTimeout(() => {
                showNotification('आपकी पूछताछ सफलतापूर्वक भेजी गई!', 'success');
                this.reset();
                
                // Reset button
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }, 2000);
            
            console.log('Form submitted:', data);
        });
    });
}

// Initialize form handling when DOM is ready
document.addEventListener('DOMContentLoaded', initializeFormHandling);

// ====================================
// MEDICAL THEME ENHANCEMENTS
// ====================================

function initializeMedicalTheme() {
    // Add pulse effect to emergency elements
    const emergencyElements = document.querySelectorAll('[class*="emergency"]');
    emergencyElements.forEach(element => {
        element.style.animationDuration = '2s';
        element.style.animationIterationCount = 'infinite';
    });

    // Add medical cross pattern on special occasions
    const today = new Date();
    const isWorldHealthDay = today.getMonth() === 3 && today.getDate() === 7; // April 7
    
    if (isWorldHealthDay) {
        document.body.style.backgroundImage = 'var(--medical-pattern)';
        document.body.style.backgroundSize = '100px 100px';
        document.body.style.backgroundRepeat = 'repeat';
        document.body.style.backgroundAttachment = 'fixed';
        
        showNotification('🏥 विश्व स्वास्थ्य दिवस की शुभकामनाएं!', 'success');
    }
}

// ====================================
// KEYBOARD NAVIGATION
// ====================================

document.addEventListener('keydown', (e) => {
    // Emergency call with Ctrl+E
    if (e.ctrlKey && e.key === 'e') {
        e.preventDefault();
        window.location.href = 'tel:+919549990488';
    }
    
    // WhatsApp with Ctrl+W
    if (e.ctrlKey && e.key === 'w') {
        e.preventDefault();
        window.open('https://wa.me/919549990488?text=नमस्ते%2C%20मुझे%20अपॉइंटमेंट%20बुक%20करना%20है', '_blank');
    }
});

// ====================================
// DEVICE OPTIMIZATION
// ====================================

// Detect mobile device
const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

if (isMobile) {
    // Add mobile-specific optimizations
    document.body.classList.add('mobile-device');
    
    // Prevent zoom on input focus
    const inputs = document.querySelectorAll('input, select, textarea');
    inputs.forEach(input => {
        input.addEventListener('focus', () => {
            const viewport = document.querySelector('meta[name="viewport"]');
            viewport.setAttribute('content', 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no');
        });
        
        input.addEventListener('blur', () => {
            const viewport = document.querySelector('meta[name="viewport"]');
            viewport.setAttribute('content', 'width=device-width, initial-scale=1.0, maximum-scale=5.0');
        });
    });
}

// ====================================
// NETWORK OPTIMIZATION
// ====================================

// Preload critical resources
function preloadCriticalResources() {
    const criticalResources = [
        'https://wa.me/919549990488',
        'tel:+919549990488'
    ];
    
    criticalResources.forEach(resource => {
        const link = document.createElement('link');
        link.rel = 'preload';
        link.href = resource;
        document.head.appendChild(link);
    });
}

// Check connection speed and optimize accordingly
if ('connection' in navigator) {
    const connection = navigator.connection;
    
    if (connection.effectiveType === 'slow-2g' || connection.effectiveType === '2g') {
        // Reduce animations for slow connections
        document.documentElement.style.setProperty('--animation-duration', '0.1s');
        console.log('Slow connection detected - animations reduced');
    }
}

// ====================================
// ERROR HANDLING
// ====================================

window.addEventListener('error', (e) => {
    console.error('JavaScript error:', e.error);
    
    // Show user-friendly error message if critical functionality fails
    if (e.error.message.includes('wa.me') || e.error.message.includes('tel:')) {
        showNotification('संपर्क करने में समस्या है। कृपया सीधे कॉल करें: 9549990488', 'error');
    }
});

// ====================================
// INITIALIZE ALL FEATURES
// ====================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('🏥 Shiv Hospital website loaded successfully!');
    
    // Initialize all features
    initializeMedicalTheme();
    preloadCriticalResources();
    initializeRibbonControls(); // Initialize ribbon controls
    
    // Add loading complete class to body
    setTimeout(() => {
        document.body.classList.add('loaded');
    }, 2000);
});

// ====================================
// SMOOTH SCROLL POLYFILL FOR OLDER BROWSERS
// ====================================

if (!('scrollBehavior' in document.documentElement.style)) {
    // Polyfill for smooth scrolling
    const smoothScrollTo = (element, to, duration) => {
        const start = element.scrollTop;
        const change = to - start;
        const startDate = +new Date();
        
        const easeInOutQuad = (t, b, c, d) => {
            t /= d / 2;
            if (t < 1) return c / 2 * t * t + b;
            t--;
            return -c / 2 * (t * (t - 2) - 1) + b;
        };
        
        const animateScroll = () => {
            const currentDate = +new Date();
            const currentTime = currentDate - startDate;
            element.scrollTop = parseInt(easeInOutQuad(currentTime, start, change, duration));
            
            if (currentTime < duration) {
                requestAnimationFrame(animateScroll);
            } else {
                element.scrollTop = to;
            }
        };
        
        animateScroll();
    };
    
    // Override smooth scroll behavior
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                smoothScrollTo(document.documentElement, target.offsetTop - 100, 600);
            }
        });
    });
}

// ====================================
// EXPORT FOR TESTING (if needed)
// ====================================

// Export functions for testing or external use
window.ShivHospital = {
    showNotification,
    createRipple,
    initializeMedicalTheme,
    preloadCriticalResources
};