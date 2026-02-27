const GITHUB_USERNAME = "sachingupta2002";
const REPOS_API = `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=30`;

const LANG_COLORS = {
    Go: "#00ADD8",
    Java: "#b07219",
    JavaScript: "#f1e05a",
    TypeScript: "#3178c6",
    Vue: "#41b883",
    Python: "#3572A5",
    HTML: "#e34c26",
    CSS: "#563d7c",
    Shell: "#89e051",
    Dockerfile: "#384d54",
    Kotlin: "#A97BFF",
    Rust: "#dea584",
    C: "#555555",
    "C++": "#f34b7d",
    "Jupyter Notebook": "#DA5B0B"
};

function createProjectCard(repo) {
    const card = document.createElement("a");
    card.href = repo.html_url;
    card.target = "_blank";
    card.rel = "noopener";
    card.className = "project-card glass-card reveal-on-scroll";

    const langDot = repo.language
        ? `<span class="lang-dot" style="background:${LANG_COLORS[repo.language] || "var(--color-accent-1)"}"></span>`
        : "";

    let desc = repo.description ? sanitize(repo.description) : 'No description available for this repository.';

    card.innerHTML = `
    <div class="project-card-header">
      <div class="project-folder-icon">
        <svg viewBox="0 0 24 24" width="32" height="32" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>
      </div>
      <div class="project-external-links">
        <a href="${repo.html_url}" target="_blank" rel="noopener" aria-label="GitHub Repository">
          <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path></svg>
        </a>
        ${repo.homepage ? `
        <a href="${repo.homepage}" target="_blank" rel="noopener" aria-label="Live Demo" style="margin-left: 8px;">
          <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
        </a>` : ''}
      </div>
    </div>
    <div class="project-card-name">${sanitize(repo.name)}</div>
    <div class="project-card-desc">${desc}</div>
    <div class="project-card-meta">
      ${repo.language ? `<span class="project-card-lang">${langDot} ${sanitize(repo.language)}</span>` : ""}
      ${repo.stargazers_count > 0 ? `<span class="project-card-stars">
        <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
        ${repo.stargazers_count}
      </span>` : ""}
      ${repo.fork ? '<span style="opacity:0.6; margin-left: auto;">Fork</span>' : ""}
    </div>
  `;

    return card;
}

function sanitize(str) {
    const el = document.createElement("span");
    el.textContent = str;
    return el.innerHTML;
}

async function loadProjects() {
    const grid = document.getElementById("projects-grid");

    try {
        const res = await fetch(REPOS_API);
        if (!res.ok) throw new Error(`GitHub API error: ${res.status}`);

        const repos = await res.json();

        // Filter out forks (optional based on preference, currently keeping some logic to show forks differently if needed, but filtering them here to show original work)
        const filtered = repos
            .filter((r) => !r.fork)
            .sort((a, b) => b.stargazers_count - a.stargazers_count || new Date(b.updated_at) - new Date(a.updated_at))
            .slice(0, 6); // Limit to top 6 projects for the featured section

        if (filtered.length === 0) {
            grid.innerHTML = '<div class="loading glass-card"><span>No public repositories found.</span></div>';
            return;
        }

        grid.innerHTML = "";
        filtered.forEach((repo) => {
            grid.appendChild(createProjectCard(repo));
        });

        // Re-initialize intersection observer for dynamic elements
        initScrollAnimations();

    } catch (err) {
        grid.innerHTML = `<div class="loading glass-card"><span>Could not load repositories.</span><br><a href="https://github.com/${GITHUB_USERNAME}?tab=repositories" target="_blank" rel="noopener" style="color: var(--color-accent-1);">View on GitHub</a></div>`;
        console.error(err);
    }
}

// Interesection Observer for Scroll Animations
function initScrollAnimations() {
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target); // Stop observing once it's visible
            }
        });
    }, observerOptions);

    document.querySelectorAll('.reveal-on-scroll').forEach(section => {
        observer.observe(section);
    });
}

document.addEventListener("DOMContentLoaded", () => {
    loadProjects();
    initScrollAnimations();
});
