const canvas = document.getElementById('starfield');
const ctx = canvas.getContext('2d');

let width, height;
let stars = [];
const numStars = 200;
const mouse = { x: 0, y: 0 };

// Resize canvas to window size
function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
}

// Intersection Observer for Animations
const observerOptions = {
    threshold: 0.2
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            // Animate Skill Bars
            if (entry.target.classList.contains('skill-bar')) {
                const fill = entry.target.querySelector('.fill');
                // Read width from inline style and apply it
                // Logic: We need to set the width to 0 in CSS initially or reset it here
                // For simplicity, we assume CSS handles the transition
                // Actually, let's keep it simple: just add a class
                entry.target.classList.add('animate');
            }

            // Animate Timeline Items
            if (entry.target.classList.contains('timeline-item')) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        }
    });
}, observerOptions);

// Initialize observers
document.querySelectorAll('.skill-bar').forEach(el => observer.observe(el));
document.querySelectorAll('.timeline-item').forEach((el, index) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = `all 0.6s ease ${index * 0.2}s`;
    observer.observe(el);
});

// Star class
class Star {
    constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.z = Math.random() * 2 + 0.5; // Depth factor
        this.size = Math.random() * 1.5;
        this.baseColor = `rgba(255, 255, 255, ${Math.random() * 0.5 + 0.1})`;
    }

    update() {
        // Slow natural drift
        this.x += 0.05 * this.z;
        this.y += 0.05 * this.z;

        // Wrap around screen
        if (this.x > width) this.x = 0;
        if (this.y > height) this.y = 0;

        // Parallax effect based on mouse interactions
        const parallaxX = (mouse.x - width / 2) * 0.02 * this.z;
        const parallaxY = (mouse.y - height / 2) * 0.02 * this.z;

        // Draw star
        ctx.beginPath();
        const renderX = this.x + parallaxX;
        const renderY = this.y + parallaxY;

        ctx.arc(renderX, renderY, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.baseColor;
        ctx.fill();

        return { x: renderX, y: renderY };
    }
}

function init() {
    resize();
    stars = [];
    for (let i = 0; i < numStars; i++) {
        stars.push(new Star());
    }
}

function animate() {
    ctx.clearRect(0, 0, width, height);

    // Store rendered positions for line connections
    const renderedStars = stars.map(star => star.update());

    // Connect nearby stars
    ctx.lineWidth = 0.5;
    for (let i = 0; i < numStars; i++) {
        for (let j = i + 1; j < numStars; j++) {
            const dx = renderedStars[i].x - renderedStars[j].x;
            const dy = renderedStars[i].y - renderedStars[j].y;
            const dist = Math.hypot(dx, dy);

            if (dist < 100) {
                const opacity = 1 - (dist / 100);
                ctx.beginPath();
                ctx.strokeStyle = `rgba(255, 255, 255, ${opacity * 0.15})`;
                ctx.moveTo(renderedStars[i].x, renderedStars[i].y);
                ctx.lineTo(renderedStars[j].x, renderedStars[j].y);
                ctx.stroke();
            }
        }
    }

    requestAnimationFrame(animate);
}

// Event Listeners
window.addEventListener('resize', () => {
    resize();
    init();
});

window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
});

// Smooth Scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        document.querySelector(this.getAttribute('href')).scrollIntoView({
            behavior: 'smooth'
        });
    });
});

// "Typing" effect helper (optional expansion)
// const title = document.querySelector('.title .highlight');
// ... implementation ...

// Start
init();
animate();
