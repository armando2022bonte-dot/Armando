// ========================================
// ANIMATIONS & SCROLL EFFECTS
// ========================================

// Simple AOS (Animate On Scroll) Implementation
class AnimateOnScroll {
    constructor() {
        this.elements = document.querySelectorAll('[data-aos]');
        this.options = {
            threshold: 0.2,
            rootMargin: '0px 0px -100px 0px'
        };
        
        this.init();
    }
    
    init() {
        if ('IntersectionObserver' in window) {
            this.observer = new IntersectionObserver(
                this.handleIntersection.bind(this),
                this.options
            );
            
            this.elements.forEach(el => {
                this.observer.observe(el);
            });
        } else {
            // Fallback for browsers without IntersectionObserver
            this.elements.forEach(el => {
                el.classList.add('aos-animate');
            });
        }
    }
    
    handleIntersection(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const delay = entry.target.getAttribute('data-aos-delay') || 0;
                
                setTimeout(() => {
                    entry.target.classList.add('aos-animate');
                }, delay);
                
                // Unobserve after animation
                this.observer.unobserve(entry.target);
            }
        });
    }
}

// Initialize AOS
document.addEventListener('DOMContentLoaded', () => {
    new AnimateOnScroll();
});

// ========================================
// PARALLAX EFFECT
// ========================================

class ParallaxEffect {
    constructor(selector, speed = 0.5) {
        this.elements = document.querySelectorAll(selector);
        this.speed = speed;
        this.init();
    }
    
    init() {
        if (this.elements.length > 0) {
            window.addEventListener('scroll', this.handleScroll.bind(this));
        }
    }
    
    handleScroll() {
        const scrolled = window.pageYOffset;
        
        this.elements.forEach(element => {
            const speed = element.getAttribute('data-speed') || this.speed;
            const yPos = -(scrolled * speed);
            element.style.transform = `translateY(${yPos}px)`;
        });
    }
}

// Apply parallax to decorative elements
new ParallaxEffect('.circle-decoration', 0.3);
new ParallaxEffect('.cta-decoration', 0.2);

// ========================================
// MAGNETIC BUTTONS
// ========================================

class MagneticButton {
    constructor(selector) {
        this.buttons = document.querySelectorAll(selector);
        this.init();
    }
    
    init() {
        this.buttons.forEach(button => {
            button.addEventListener('mousemove', this.handleMouseMove.bind(this));
            button.addEventListener('mouseleave', this.handleMouseLeave.bind(this));
        });
    }
    
    handleMouseMove(e) {
        const button = e.currentTarget;
        const rect = button.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        
        button.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px)`;
    }
    
    handleMouseLeave(e) {
        const button = e.currentTarget;
        button.style.transform = 'translate(0, 0)';
    }
}

// Apply magnetic effect to primary buttons
if (window.innerWidth > 768) {
    new MagneticButton('.btn-primary');
}

// ========================================
// CURSOR TRAIL EFFECT (Optional)
// ========================================

class CursorTrail {
    constructor() {
        this.coords = [];
        this.circles = [];
        this.colors = [
            'rgba(168, 85, 247, 0.3)',
            'rgba(192, 132, 252, 0.2)',
            'rgba(147, 51, 234, 0.1)'
        ];
        
        if (window.innerWidth > 1024) {
            this.init();
        }
    }
    
    init() {
        for (let i = 0; i < 15; i++) {
            const circle = document.createElement('div');
            circle.className = 'cursor-trail';
            circle.style.cssText = `
                position: fixed;
                width: ${20 - i}px;
                height: ${20 - i}px;
                border-radius: 50%;
                background: ${this.colors[i % 3]};
                pointer-events: none;
                z-index: 9999;
                transition: transform 0.1s ease;
            `;
            document.body.appendChild(circle);
            this.circles.push(circle);
            this.coords.push({ x: 0, y: 0 });
        }
        
        window.addEventListener('mousemove', this.handleMouseMove.bind(this));
        this.animate();
    }
    
    handleMouseMove(e) {
        this.coords[0].x = e.clientX;
        this.coords[0].y = e.clientY;
    }
    
    animate() {
        let x = this.coords[0].x;
        let y = this.coords[0].y;
        
        this.circles.forEach((circle, index) => {
            circle.style.left = x - 10 + 'px';
            circle.style.top = y - 10 + 'px';
            circle.style.transform = `scale(${(this.circles.length - index) / this.circles.length})`;
            
            if (index < this.circles.length - 1) {
                const next = this.coords[index + 1];
                x += (next.x - x) * 0.3;
                y += (next.y - y) * 0.3;
                this.coords[index] = { x, y };
            }
        });
        
        requestAnimationFrame(this.animate.bind(this));
    }
}

// Uncomment to enable cursor trail
// new CursorTrail();

// ========================================
// TEXT REVEAL ANIMATION
// ========================================

class TextReveal {
    constructor(selector) {
        this.elements = document.querySelectorAll(selector);
        this.init();
    }
    
    init() {
        this.elements.forEach(element => {
            const text = element.textContent;
            element.textContent = '';
            
            const words = text.split(' ');
            words.forEach((word, index) => {
                const span = document.createElement('span');
                span.textContent = word + ' ';
                span.style.opacity = '0';
                span.style.transform = 'translateY(20px)';
                span.style.display = 'inline-block';
                span.style.transition = `all 0.5s ease ${index * 0.05}s`;
                element.appendChild(span);
            });
            
            this.observeElement(element);
        });
    }
    
    observeElement(element) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const spans = entry.target.querySelectorAll('span');
                    spans.forEach(span => {
                        span.style.opacity = '1';
                        span.style.transform = 'translateY(0)';
                    });
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });
        
        observer.observe(element);
    }
}

// Apply text reveal to specific headings
// new TextReveal('.section-title');

// ========================================
// CARD TILT EFFECT
// ========================================

class CardTilt {
    constructor(selector) {
        this.cards = document.querySelectorAll(selector);
        this.init();
    }
    
    init() {
        if (window.innerWidth > 768) {
            this.cards.forEach(card => {
                card.addEventListener('mousemove', this.handleMouseMove.bind(this));
                card.addEventListener('mouseleave', this.handleMouseLeave.bind(this));
            });
        }
    }
    
    handleMouseMove(e) {
        const card = e.currentTarget;
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        const rotateX = (y - centerY) / 10;
        const rotateY = (centerX - x) / 10;
        
        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.05, 1.05, 1.05)`;
    }
    
    handleMouseLeave(e) {
        const card = e.currentTarget;
        card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale3d(1, 1, 1)';
    }
}

// Apply tilt effect to project cards
new CardTilt('.project-card');
new CardTilt('.skill-card');
new CardTilt('.service-card');

// ========================================
// GRADIENT ANIMATION
// ========================================

class GradientAnimation {
    constructor(selector) {
        this.elements = document.querySelectorAll(selector);
        this.init();
    }
    
    init() {
        this.elements.forEach(element => {
            let hue = 270; // Purple base
            
            setInterval(() => {
                hue = (hue + 1) % 360;
                const gradient = `linear-gradient(135deg, 
                    hsl(${hue}, 70%, 60%) 0%, 
                    hsl(${(hue + 30) % 360}, 70%, 65%) 100%)`;
                element.style.background = gradient;
            }, 50);
        });
    }
}

// Uncomment to animate gradient backgrounds
// new GradientAnimation('.cta-section');

// ========================================
// PARTICLES BACKGROUND
// ========================================

class ParticlesBackground {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) return;
        
        this.canvas = document.createElement('canvas');
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.particleCount = 50;
        
        this.init();
    }
    
    init() {
        this.canvas.style.cssText = `
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            z-index: 0;
        `;
        
        this.container.style.position = 'relative';
        this.container.insertBefore(this.canvas, this.container.firstChild);
        
        this.resize();
        this.createParticles();
        this.animate();
        
        window.addEventListener('resize', this.resize.bind(this));
    }
    
    resize() {
        this.canvas.width = this.container.offsetWidth;
        this.canvas.height = this.container.offsetHeight;
    }
    
    createParticles() {
        for (let i = 0; i < this.particleCount; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                vx: (Math.random() - 0.5) * 0.5,
                vy: (Math.random() - 0.5) * 0.5,
                radius: Math.random() * 2 + 1
            });
        }
    }
    
    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.particles.forEach(particle => {
            particle.x += particle.vx;
            particle.y += particle.vy;
            
            if (particle.x < 0 || particle.x > this.canvas.width) particle.vx *= -1;
            if (particle.y < 0 || particle.y > this.canvas.height) particle.vy *= -1;
            
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
            this.ctx.fillStyle = 'rgba(168, 85, 247, 0.5)';
            this.ctx.fill();
        });
        
        // Draw connections
        this.particles.forEach((p1, i) => {
            this.particles.slice(i + 1).forEach(p2 => {
                const dx = p1.x - p2.x;
                const dy = p1.y - p2.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < 100) {
                    this.ctx.beginPath();
                    this.ctx.strokeStyle = `rgba(168, 85, 247, ${1 - distance / 100})`;
                    this.ctx.lineWidth = 0.5;
                    this.ctx.moveTo(p1.x, p1.y);
                    this.ctx.lineTo(p2.x, p2.y);
                    this.ctx.stroke();
                }
            });
        });
        
        requestAnimationFrame(this.animate.bind(this));
    }
}

// Add particles to hero section
if (window.innerWidth > 1024) {
    const heroSection = document.querySelector('.hero');
    if (heroSection) {
        heroSection.id = 'hero-particles';
        new ParticlesBackground('hero-particles');
    }
}

// ========================================
// LOADING ANIMATION
// ========================================

window.addEventListener('load', () => {
    const loader = document.querySelector('.page-loader');
    if (loader) {
        setTimeout(() => {
            loader.style.opacity = '0';
            setTimeout(() => {
                loader.style.display = 'none';
            }, 300);
        }, 500);
    }
    
    // Trigger initial animations
    document.body.classList.add('loaded');
});

// ========================================
// EXPORT
// ========================================

window.animationUtils = {
    AnimateOnScroll,
    ParallaxEffect,
    MagneticButton,
    CardTilt,
    TextReveal,
    ParticlesBackground
};
