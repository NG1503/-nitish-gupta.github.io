document.addEventListener('DOMContentLoaded', () => {
    // --- Utility Functions ---
    const throttle = (func, limit) => {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    };

    // --- Smooth scrolling for navigation links ---
    document.querySelectorAll('header a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            document.querySelector(this.getAttribute('href')).scrollIntoView({
                behavior: 'smooth'
            });
        });
    });

    // --- Reveal on Scroll Animation ---
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('show');
            }
        });
    }, {
        threshold: 0.1
    });

    const hiddenElements = document.querySelectorAll('.hidden');
    hiddenElements.forEach((el) => observer.observe(el));

    // --- Theme Toggler ---
    const themeToggleButton = document.getElementById('theme-toggle');
    const body = document.body;
    const themeIcon = themeToggleButton.querySelector('i');

    const applyTheme = (theme) => {
        body.classList.toggle('light-theme', theme === 'light');
        themeIcon.classList.toggle('fa-sun', theme === 'light');
        themeIcon.classList.toggle('fa-moon', theme === 'dark');
        localStorage.setItem('theme', theme);
    };

    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;

    if (savedTheme) {
        applyTheme(savedTheme);
    } else {
        applyTheme(prefersDark ? 'dark' : 'light');
    }

    themeToggleButton.addEventListener('click', () => {
        const newTheme = body.classList.contains('light-theme') ? 'dark' : 'light';
        applyTheme(newTheme);
    });

    // --- Back to Top Button Logic ---
    const backToTopButton = document.getElementById('back-to-top');

    const handleBackToTopVisibility = () => {
        if (window.scrollY > 300) { // Show button after scrolling 300px
            backToTopButton.classList.add('show');
        } else {
            backToTopButton.classList.remove('show');
        }
    };

    window.addEventListener('scroll', throttle(handleBackToTopVisibility, 100));
    backToTopButton.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });

    // --- Horizontal Scroll for Experience Section ---
    const experienceWrapper = document.getElementById('experience-wrapper');
    const scrollableContent = document.getElementById('experience');

    function handleHorizontalScroll() {
        if (window.innerWidth < 768) { // Disable on mobile
            scrollableContent.style.transform = `translateX(0px)`;
            return;
        }
        const rect = experienceWrapper.getBoundingClientRect();
        const { top, height } = rect;
        const scrollableWidth = scrollableContent.scrollWidth - window.innerWidth;

        if (top < 0 && top > -height + window.innerHeight) {
            // We are inside the scrollable area
            const progress = -top / (height - window.innerHeight);
            const clampedProgress = Math.max(0, Math.min(1, progress));
            scrollableContent.style.transform = `translateX(-${clampedProgress * scrollableWidth}px)`;
        }
    }

    window.addEventListener('scroll', throttle(handleHorizontalScroll, 10));
    window.addEventListener('resize', throttle(handleHorizontalScroll, 10)); // Recalculate on resize

    // --- Hero Background Animation ---
    const canvas = document.getElementById('hero-canvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let particlesArray;

        const setCanvasDimensions = () => {
            canvas.width = window.innerWidth;
            canvas.height = document.getElementById('hero').offsetHeight;
        };

        class Particle {
            constructor(x, y, directionX, directionY, size, color) {
                this.x = x;
                this.y = y;
                this.directionX = directionX;
                this.directionY = directionY;
                this.size = size;
                this.color = color;
            }
            draw() {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2, false);
                ctx.fillStyle = this.color;
                ctx.fill();
            }
            update() {
                if (this.x > canvas.width || this.x < 0) this.directionX = -this.directionX;
                if (this.y > canvas.height || this.y < 0) this.directionY = -this.directionY;
                this.x += this.directionX;
                this.y += this.directionY;
                this.draw();
            }
        }

        function connect() {
            const connectDistance = 120; // Max distance to connect particles
            const lineColor = body.classList.contains('light-theme') ? 'rgba(87, 96, 106,' : 'rgba(139, 148, 158,';

            for (let a = 0; a < particlesArray.length; a++) {
                for (let b = a + 1; b < particlesArray.length; b++) {
                    const dx = particlesArray[a].x - particlesArray[b].x;
                    const dy = particlesArray[a].y - particlesArray[b].y;
                    const distance = Math.sqrt(dx * dx + dy * dy);

                    if (distance < connectDistance) {
                        const opacity = 1 - (distance / connectDistance);
                        ctx.strokeStyle = `${lineColor} ${opacity * 0.4})`;
                        ctx.lineWidth = 1;
                        ctx.beginPath();
                        ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
                        ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
                        ctx.stroke();
                    }
                }
            }
        }

        function init() {
            setCanvasDimensions();
            particlesArray = [];
            const numberOfParticles = (canvas.height * canvas.width) / 12000;
            for (let i = 0; i < numberOfParticles; i++) {
                const size = (Math.random() * 1.5) + 1;
                const x = Math.random() * canvas.width;
                const y = Math.random() * canvas.height;
                const directionX = (Math.random() * 0.4) - 0.2;
                const directionY = (Math.random() * 0.4) - 0.2;
                const color = getComputedStyle(document.documentElement).getPropertyValue('--secondary-text').trim() + '80'; // Add alpha
                particlesArray.push(new Particle(x, y, directionX, directionY, size, color));
            }
        }

        function animate() {
            requestAnimationFrame(animate);
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            particlesArray.forEach(particle => particle.update());
            connect();
        }

        window.addEventListener('resize', init);
        init();
        animate();
    }
});