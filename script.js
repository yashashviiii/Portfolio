document.addEventListener('DOMContentLoaded', () => {

    // 0. Theme Toggle Logic
    const themeBtn = document.getElementById('theme-toggle');
    const themeIcon = themeBtn ? themeBtn.querySelector('i') : null;
    const rootEl = document.documentElement; 
    
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedTheme === 'dark') {
        rootEl.setAttribute('data-theme', 'dark');
        if (themeIcon) { themeIcon.classList.replace('fa-moon', 'fa-sun'); }
    } else if (savedTheme === 'light') {
        rootEl.setAttribute('data-theme', 'light');
        if (themeIcon) { themeIcon.classList.replace('fa-sun', 'fa-moon'); }
    } else if (prefersDark) {
        rootEl.setAttribute('data-theme', 'dark');
        if (themeIcon) { themeIcon.classList.replace('fa-moon', 'fa-sun'); }
    }

    if (themeBtn) {
        themeBtn.addEventListener('click', () => {
            const currentTheme = rootEl.getAttribute('data-theme') || 'light';
            if (currentTheme === 'light') {
                rootEl.setAttribute('data-theme', 'dark');
                localStorage.setItem('theme', 'dark');
                themeIcon.classList.replace('fa-moon', 'fa-sun');
            } else {
                rootEl.setAttribute('data-theme', 'light');
                localStorage.setItem('theme', 'light');
                themeIcon.classList.replace('fa-sun', 'fa-moon');
            }
        });
    }

    // 1. Scroll Progress Bar
    const progressBar = document.createElement('div');
    progressBar.style.position = 'fixed';
    progressBar.style.top = '0';
    progressBar.style.left = '0';
    progressBar.style.height = '3px';
    progressBar.style.background = 'var(--gold)';
    progressBar.style.zIndex = '1000';
    progressBar.style.transition = 'width 0.1s ease';
    document.body.appendChild(progressBar);

    window.addEventListener('scroll', () => {
        const scrollTop = document.documentElement.scrollTop || document.body.scrollTop;
        const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const progress = (scrollTop / scrollHeight) * 100;
        progressBar.style.width = progress + '%';
    });

    // 2. Typing Effect for Hero Subtitle
    const descEl = document.querySelector('.hero-desc strong');
    if (descEl) {
        const originalText = descEl.innerText;
        descEl.innerText = '';
        let i = 0;
        
        function typeWriter() {
            if (i < originalText.length) {
                descEl.innerHTML += originalText.charAt(i);
                i++;
                setTimeout(typeWriter, 50);
            } else {
                // Add a blink cursor after typing
                descEl.innerHTML += '<span class="cursor" style="animation: blink 1s infinite; border-right: 2px solid var(--gold); margin-left:2px;"></span>';
            }
        }
        
        setTimeout(typeWriter, 600); // start after fade in
    }

    // 3. Staggered Fade-in Animation on Scroll
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                // Determine stagger delay based on how many elements appear at once
                const delay = entry.target.dataset.delay || 0;
                setTimeout(() => entry.target.classList.add('visible'), delay);
                observer.unobserve(entry.target);
            }
        });
    }, { 
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    });

    // Assign dynamic delays for grids like skills, projects, certs
    const grids = document.querySelectorAll('.skills-grid, .proj-list, .certs-grid, .about-cards');
    grids.forEach(grid => {
        const children = grid.querySelectorAll('.fade');
        children.forEach((child, index) => {
            child.dataset.delay = index * 100; // 100ms stagger
        });
    });

    document.querySelectorAll('.fade').forEach(el => observer.observe(el));

    // 4. Dynamic Navbar on Scroll
    const nav = document.querySelector('nav');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            nav.style.padding = '0.8rem 4rem';
            nav.style.background = 'rgba(13, 27, 62, 0.98)';
            nav.style.boxShadow = '0 4px 20px rgba(0,0,0,0.1)';
        } else {
            nav.style.padding = '1rem 4rem';
            nav.style.background = 'rgba(13, 27, 62, 0.97)';
            nav.style.boxShadow = 'none';
        }
    });

    // 5. Active Nav Link (Scrollspy) via IntersectionObserver for robust highlighting
    const navAs = document.querySelectorAll('.nav-links a');
    const sections = document.querySelectorAll('section[id]');
    
    const spyObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.getAttribute('id');
                navAs.forEach(a => {
                    a.style.color = 'rgba(255, 255, 255, 0.65)'; // reset
                    if (a.getAttribute('href') === '#' + id) {
                        a.style.color = 'var(--gold)'; // active
                    }
                });
            }
        });
    }, { threshold: 0, rootMargin: "-40% 0px -60% 0px" });

    sections.forEach(sec => spyObserver.observe(sec));

    // 6. Magnetic / 3D Tilt Effect on Project Cards
    const tiltCards = document.querySelectorAll('.proj-card, .skill-card, .cert-card');
    
    tiltCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const tiltX = (y - centerY) / 10;
            const tiltY = (centerX - x) / 10;
            
            card.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale3d(1.02, 1.02, 1.02)`;
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = `perspective(1000px) rotateX(0) rotateY(0) scale3d(1, 1, 1)`;
        });
    });
    // 7. Certificate & Project Modal Logic (Hooked Dynamically)
    const modalCards = document.querySelectorAll('.cert-card, .proj-card');
    modalCards.forEach(card => {
        card.style.cursor = 'pointer';
        card.addEventListener('click', () => {
            // Try cert image first, then project image
            const img = card.querySelector('.cert-thumb img, .proj-imgs img');
            const modalImg = document.getElementById('modal-img');
            const modal = document.getElementById('modal');
            
            if(img && modalImg && modal) {
                modalImg.src = img.src;
                modal.classList.add('open');
                document.body.style.overflow = 'hidden';
            }
        });
    });

    window.closeModal = function() {
        const modal = document.getElementById('modal');
        if(modal) {
            modal.classList.remove('open');
            document.body.style.overflow = 'auto';
        }
    }

    // Close modal on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            window.closeModal();
        }
    });
});
