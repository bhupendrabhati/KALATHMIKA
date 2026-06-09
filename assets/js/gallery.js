document.addEventListener('DOMContentLoaded', () => {
    // 1. Fetch and Render Projects (for projects.html and index.html)
    const projectsGrid = document.getElementById('projects-grid') || document.getElementById('featured-projects-grid');
    
    if (projectsGrid) {
        fetch('assets/data/projects.json')
            .then(response => response.json())
            .then(projects => {
                renderProjects(projects);
                setupFilters(projects);
                setupSearch(projects);
            })
            .catch(err => console.error('Error loading projects:', err));
    }

    // 2. Project Details Page Logic
    const detailTitle = document.getElementById('detail-title');
    if (detailTitle) {
        loadProjectDetails();
    }

    // 3. Lightbox Logic
    setupLightbox();
});

function renderProjects(projects, filter = 'all', searchQuery = '') {
    const grid = document.getElementById('projects-grid') || document.getElementById('featured-projects-grid');
    grid.innerHTML = '';

    const filtered = projects.filter(p => {
        const matchesFilter = filter === 'all' || p.category === filter;
        const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                              p.location.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesFilter && matchesSearch;
    });

    filtered.forEach((project, index) => {
        const card = document.createElement('div');
        card.className = 'glass-card reveal';
        card.style.overflow = 'hidden';
        card.style.cursor = 'pointer';
        // Staggered animation delay
        card.style.animationDelay = `${index * 0.1}s`;
        
        card.innerHTML = `
            <div style="height: 250px; overflow: hidden; position: relative;">
                <img src="${project.image}" alt="${project.name}" loading="lazy" style="width: 100%; height: 100%; object-fit: cover; transition: transform 0.5s ease;">
                <div style="position: absolute; top: 1rem; right: 1rem; background: rgba(0,0,0,0.6); backdrop-filter: blur(4px); padding: 0.3rem 0.8rem; border-radius: 4px; font-size: 0.75rem; text-transform: uppercase; letter-spacing: 1px;">${project.category}</div>
            </div>
            <div style="padding: 1.5rem;">
                <h3 style="font-family: var(--font-heading); font-size: 1.4rem; margin-bottom: 0.5rem;">${project.name}</h3>
                <p style="color: var(--gold); font-size: 0.85rem; margin-bottom: 1rem;">${project.location} | ${project.year}</p>
                <p style="color: var(--text-secondary); font-size: 0.9rem; line-height: 1.5;">${project.description}</p>
            </div>
        `;

        // Hover effect for image
        const img = card.querySelector('img');
        card.addEventListener('mouseenter', () => img.style.transform = 'scale(1.05)');
        card.addEventListener('mouseleave', () => img.style.transform = 'scale(1)');

        // Click to open lightbox or details
        card.addEventListener('click', () => {
            if (document.getElementById('projects-grid')) {
                openLightbox(project);
            } else {
                window.location.href = `project-details.html?id=${project.id}`;
            }
        });

        grid.appendChild(card);
    });

    // Re-trigger observer for new elements
    if (window.observer) {
        document.querySelectorAll('.reveal').forEach(el => window.observer.observe(el));
    }
}

function setupFilters(projects) {
    const buttons = document.querySelectorAll('.filter-btn');
    let currentFilter = 'all';
    let currentSearch = '';

    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            buttons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            // Override default CSS for active filter button
            btn.style.background = 'var(--gold)';
            btn.style.color = 'var(--bg-dark)';
            btn.style.borderColor = 'var(--gold)';
            
            // Reset others
            buttons.forEach(b => {
                if (b !== btn) {
                    b.style.background = 'transparent';
                    b.style.color = 'var(--text-primary)';
                    b.style.borderColor = 'var(--glass-border)';
                }
            });

            currentFilter = btn.dataset.filter;
            renderProjects(projects, currentFilter, currentSearch);
        });
    });
}

function setupSearch(projects) {
    const searchInput = document.getElementById('project-search');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const activeBtn = document.querySelector('.filter-btn.active');
            const filter = activeBtn ? activeBtn.dataset.filter : 'all';
            renderProjects(projects, filter, e.target.value);
        });
    }
}

function setupLightbox() {
    const lightbox = document.getElementById('lightbox');
    const closeBtn = document.getElementById('lightbox-close');
    
    if (closeBtn && lightbox) {
        closeBtn.addEventListener('click', () => {
            lightbox.style.display = 'none';
        });
        
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) lightbox.style.display = 'none';
        });
    }
}

function openLightbox(project) {
    const lightbox = document.getElementById('lightbox');
    const img = document.getElementById('lightbox-img');
    const title = document.getElementById('lightbox-title');
    const location = document.getElementById('lightbox-location');
    const link = document.getElementById('lightbox-link');

    img.src = project.image;
    title.textContent = project.name;
    location.textContent = `${project.location} | ${project.year}`;
    link.href = `project-details.html?id=${project.id}`;
    
    lightbox.style.display = 'flex';
}

async function loadProjectDetails() {
    const urlParams = new URLSearchParams(window.location.search);
    const projectId = urlParams.get('id');

    if (!projectId) {
        window.location.href = 'projects.html';
        return;
    }

    try {
        const response = await fetch('assets/data/projects.json');
        const projects = await response.json();
        const project = projects.find(p => p.id === projectId);

        if (!project) {
            window.location.href = 'projects.html';
            return;
        }

        document.getElementById('detail-hero-bg').style.backgroundImage = `url(${project.image})`;
        document.getElementById('detail-title').textContent = project.name;
        document.getElementById('detail-location').textContent = project.location;
        document.getElementById('detail-description').textContent = project.description;
        document.getElementById('detail-year').textContent = project.year;
        document.getElementById('detail-category').textContent = project.category;
        document.getElementById('detail-materials').textContent = project.materials || "Premium Concrete, Sustainable Timber, Low-E Glass";
        document.getElementById('detail-services').textContent = project.services || "Full Architectural Design, Interior Curation, Landscape Integration";

        // Mock gallery for details page
        const gallery = document.getElementById('detail-gallery');
        gallery.innerHTML = `
            <img src="${project.image}" style="width: 100%; border-radius: 8px; object-fit: cover; height: 300px;">
            <img src="${project.image}" style="width: 100%; border-radius: 8px; object-fit: cover; height: 300px; filter: brightness(0.8);">
        `;

    } catch (error) {
        console.error('Error loading project details:', error);
    }
}