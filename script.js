const header = document.querySelector('.site-header');
const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
const cursorGlow = document.querySelector('.cursor-glow');

window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 20);
});

menuToggle?.addEventListener('click', () => {
  const open = navLinks.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(open));
});

document.querySelectorAll('.nav-links a').forEach(link => {
  link.addEventListener('click', () => navLinks.classList.remove('open'));
});

window.addEventListener('pointermove', (e) => {
  if (cursorGlow) {
    cursorGlow.animate({left: `${e.clientX}px`, top: `${e.clientY}px`}, {duration: 550, fill: 'forwards'});
  }
});

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) entry.target.classList.add('visible');
  });
}, {threshold: 0.13});

document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

document.querySelectorAll('.tilt-card').forEach(card => {
  card.addEventListener('pointermove', e => {
    if (window.innerWidth < 900) return;
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `perspective(900px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 8).toFixed(2)}deg) translateY(-4px)`;
  });
  card.addEventListener('pointerleave', () => {
    card.style.transform = '';
  });
});

document.querySelectorAll('.magnetic').forEach(button => {
  button.addEventListener('pointermove', e => {
    const r = button.getBoundingClientRect();
    const x = (e.clientX - (r.left + r.width / 2)) * 0.15;
    const y = (e.clientY - (r.top + r.height / 2)) * 0.15;
    button.style.transform = `translate(${x}px,${y}px)`;
  });
  button.addEventListener('pointerleave', () => button.style.transform = '');
});

const roleEl = document.querySelector('.role-line span:first-child');
const roles = ['Cloud & DevOps Engineer','AWS • Linux • Docker • Kubernetes','CI/CD • Automation • Software'];
let roleIndex = 0;
setInterval(() => {
  roleIndex = (roleIndex + 1) % roles.length;
  roleEl.style.opacity = '0';
  setTimeout(() => { roleEl.textContent = roles[roleIndex]; roleEl.style.opacity = '1'; }, 220);
}, 2800);

const canvas = document.getElementById('particle-canvas');
const ctx = canvas?.getContext('2d');

let particles = [];

let mouse = {
  x: -1000,
  y: -1000
};

function resizeCanvas() {
  if (!canvas || !ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  const width = window.innerWidth;
  const height = window.innerHeight;

  canvas.width = width * dpr;
  canvas.height = height * dpr;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const particleCount = Math.min(
    70,
    Math.floor(width / 18)
  );

  particles = Array.from(
    { length: particleCount },
    () => ({
      x: Math.random() * width,
      y: Math.random() * height,

      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.22,

      r: Math.random() * 1.5 + 0.35
    })
  );
}

function draw() {
  if (!canvas || !ctx) return;

  const width = window.innerWidth;
  const height = window.innerHeight;

  ctx.clearRect(0, 0, width, height);

  particles.forEach((p, i) => {
    p.x += p.vx;
    p.y += p.vy;

    if (p.x < 0 || p.x > width) {
      p.vx *= -1;
    }

    if (p.y < 0 || p.y > height) {
      p.vy *= -1;
    }

    const dx = p.x - mouse.x;
    const dy = p.y - mouse.y;
    const d = Math.hypot(dx, dy);

    if (d > 0 && d < 120) {
      p.x += (dx / d) * 0.18;
      p.y += (dy / d) * 0.18;
    }

    /* Star */
    ctx.fillStyle = 'rgba(190, 180, 255, 0.55)';
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();

    /* Connections */
    for (let j = i + 1; j < particles.length; j++) {
      const q = particles[j];

      const dd = Math.hypot(
        p.x - q.x,
        p.y - q.y
      );

      if (dd < 105) {
        ctx.strokeStyle =
          `rgba(155, 124, 255, ${(1 - dd / 105) * 0.08})`;

        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(q.x, q.y);
        ctx.stroke();
      }
    }
  });

  requestAnimationFrame(draw);
}

window.addEventListener('resize', resizeCanvas);

window.addEventListener('pointermove', e => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
});

resizeCanvas();
draw();
window.addEventListener('resize', resizeCanvas);
window.addEventListener('pointermove', e => { mouse.x=e.clientX; mouse.y=e.clientY; });
resizeCanvas(); draw();

document.getElementById('contact-form')?.addEventListener('submit', e => {
  e.preventDefault();
  const form = new FormData(e.currentTarget);
  const subject = encodeURIComponent(`Portfolio contact from ${form.get('name')}`);
  const body = encodeURIComponent(`Name: ${form.get('name')}\nEmail: ${form.get('email')}\n\n${form.get('message')}`);
  window.location.href = `mailto:chimmankedarnath1805@gmail.com?subject=${subject}&body=${body}`;
});

// Load projects from Supabase
async function loadProjects() {
  const SUPABASE_URL = 'https://srgigllnpadlywcquusq.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_oJekfI2gbcfTKs6Jn89ewg_ESrmnXY6';

  const response = await fetch(
    `${SUPABASE_URL}/rest/v1/projects?select=*&is_visible=eq.true&order=display_order.asc`,
    {
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`
      }
    }
  );

  if (!response.ok) {
    console.error('Failed to load projects:', await response.text());
    return;
  }

  const projects = await response.json();
  const container = document.getElementById('projects-grid');

  if (!container) return;

  container.innerHTML = '';

  projects.forEach((project, index) => {
    const card = document.createElement('article');
    card.className = `project-card glass tilt-card reveal ${index % 2 ? 'reveal-delay' : ''}`;

    const stack = Array.isArray(project.tech_stack) ? project.tech_stack : [];

    card.innerHTML = `
      <div class="project-top">
        <span class="project-tag"></span>
        <span>${String(index + 1).padStart(2, '0')}</span>
      </div>
      <h3></h3>
      <p></p>
      <div class="stack"></div>
      <div class="project-links"></div>
    `;
    card.querySelector('.project-tag').textContent = project.category || 'Project';
    card.querySelector('h3').textContent = project.title;
    card.querySelector('p').textContent = project.description || '';

    const stackContainer = card.querySelector('.stack');
    stack.forEach(technology => {
      const tag = document.createElement('span');
      tag.textContent = technology;
      stackContainer.appendChild(tag);
    });

    const links = card.querySelector('.project-links');

    if (project.github_url) {
      const link = document.createElement('a');
      link.href = project.github_url;
      link.textContent = 'GitHub ↗';
      link.target = '_blank';
      link.rel = 'noreferrer';
      links.appendChild(link);
    }

    if (project.live_url) {
      const link = document.createElement('a');
      link.href = project.live_url;
      link.textContent = 'Live Demo ↗';
      link.target = '_blank';
      link.rel = 'noreferrer';
      links.appendChild(link);
    }

    container.appendChild(card);
  });

  document.querySelectorAll('.reveal').forEach(element => observer.observe(element));
  document.querySelectorAll('.tilt-card').forEach(card => {
    card.addEventListener('pointerleave', () => card.style.transform = '');
  });
}

loadProjects();


// Load About Section from Supabase
async function loadAboutOnPortfolio() {
    const headingElement = document.getElementById('about-heading');
    const descriptionElement = document.getElementById('about-description');

    if (!headingElement || !descriptionElement) return;

    try {
        const response = await fetch(
            'https://srgigllnpadlywcquusq.supabase.co/rest/v1/about?select=*&order=updated_at.desc&limit=1',
            {
                headers: {
                    apikey: 'sb_publishable_oJekfI2gbcfTKs6Jn89ewg_ESrmnXY6',
                    Authorization: 'sb_publishable_oJekfI2gbcfTKs6Jn89ewg_ESrmnXY6'
                }
            }
        );

        if (!response.ok) {
            throw new Error('Unable to load About information');
        }

        const aboutRecords = await response.json();

        if (aboutRecords.length > 0) {
            const about = aboutRecords[0];

            headingElement.textContent = about.heading;

// Display description
descriptionElement.innerHTML = '';

const paragraphs = about.description
    .split('\n')
    .filter(text => text.trim());

paragraphs.forEach(text => {
    const paragraph = document.createElement('p');
    paragraph.textContent = text;
    descriptionElement.appendChild(paragraph);
});

// Display traits
const traitsContainer = document.querySelector('.about-copy .traits');

if (traitsContainer) {
    traitsContainer.innerHTML = '';

    (about.traits || []).forEach(trait => {
        const span = document.createElement('span');
        span.textContent = trait;
        traitsContainer.appendChild(span);
    });
}

// Display statistics
const statsContainer = document.querySelector('.about-stat-grid');

if (statsContainer) {
    statsContainer.innerHTML = '';

    (about.stats || []).forEach(stat => {
        const card = document.createElement('div');
        card.className = 'stat glass';

        const title = document.createElement('strong');
        title.textContent = stat.title;

        const description = document.createElement('span');
        description.textContent = stat.description;

        card.appendChild(title);
        card.appendChild(description);
        statsContainer.appendChild(card);
    });
}
        }

    } catch (error) {
        console.error('About loading error:', error);
    }
}

loadAboutOnPortfolio();


// Load skills from Supabase
async function loadSkills() {
  const SUPABASE_URL = 'https://srgigllnpadlywcquusq.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_oJekfI2gbcfTKs6Jn89ewg_ESrmnXY6';

  const response = await fetch(
    `${SUPABASE_URL}/rest/v1/skills?select=*&order=display_order.asc`,
    {
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`
      }
    }
  );

  if (!response.ok) {
    console.error('Failed to load skills:', await response.text());
    return;
  }

  const skills = await response.json();
  const container = document.getElementById('skills-grid');

  if (!container) return;

  const icons = {
    'Cloud & AWS': '☁',
    'DevOps & CI/CD': '∞',
    'Containers & Orchestration': '◈',
    'Programming': '</>',
    'Databases': '▥',
    'Infrastructure & Tools': '⌁'
  };

  container.innerHTML = '';

  skills.forEach((skill, index) => {
    const card = document.createElement('div');
    card.className = `skill-card glass tilt-card reveal ${index % 2 ? 'reveal-delay' : ''}`;

    const icon = document.createElement('div');
    icon.className = 'skill-icon';
    icon.textContent = icons[skill.category] || '◈';

    const heading = document.createElement('h3');
    heading.textContent = skill.category;

    const description = document.createElement('p');
    description.textContent = Array.isArray(skill.items)
      ? skill.items.join(', ')
      : '';

    card.append(icon, heading, description);
    container.appendChild(card);

    if (typeof observer !== 'undefined') {
      observer.observe(card);
    }
  });
}

loadSkills();


// Load Experience from Supabase
async function loadExperience() {
    const SUPABASE_URL = 'https://srgigllnpadlywcquusq.supabase.co';
    const SUPABASE_KEY = 'sb_publishable_oJekfI2gbcfTKs6Jn89ewg_ESrmnXY6';

    const response = await fetch(
        `${SUPABASE_URL}/rest/v1/experience?select=*&order=display_order.asc`,
        {
            headers: {
                apikey: SUPABASE_KEY,
                Authorization: `Bearer ${SUPABASE_KEY}`
            }
        }
    );

    if (!response.ok) {
        console.error('Failed to load experience:', await response.text());
        return;
    }

    const experiences = await response.json();
    const container = document.getElementById('experience-timeline');

    if (!container) return;

    container.innerHTML = '';

    experiences.forEach((experience, index) => {
        const card = document.createElement('div');
        card.className = `timeline-item reveal ${index % 2 ? 'reveal-delay' : ''}`;

        const dot = document.createElement('span');
        dot.className = 'timeline-dot';

        const timelineCard = document.createElement('div');
        timelineCard.className = 'timeline-card glass';

        const duration = document.createElement('div');
        duration.className = 'timeline-meta';
        duration.textContent = experience.duration || '';

        const role = document.createElement('h3');
        role.textContent = experience.role;

        const company = document.createElement('h4');
        company.textContent = experience.company;

        const list = document.createElement('ul');

        (experience.description || []).forEach(item => {
            const li = document.createElement('li');
            li.textContent = item;
            list.appendChild(li);
        });

        timelineCard.append(duration, role, company, list);
        card.append(dot, timelineCard);
        container.appendChild(card);

        if (typeof observer !== 'undefined') {
            observer.observe(card);
        }
    });
}

loadExperience();


async function loadEducation() {
    const container = document.getElementById('education-container');

    if (!container) return;

    try {
        const response = await fetch(
            'https://srgigllnpadlywcquusq.supabase.co/rest/v1/education?select=*&order=display_order.asc',
            {
                headers: {
                    apikey: 'sb_publishable_oJekfI2gbcfTKs6Jn89ewg_ESrmnXY6',
                    Authorization: 'sb_publishable_oJekfI2gbcfTKs6Jn89ewg_ESrmnXY6'
                }
            }
        );

        if (!response.ok) {
            throw new Error('Failed to load education records');
        }

        const educationRecords = await response.json();

        container.innerHTML = '';

        educationRecords.forEach((education, index) => {
            const card = document.createElement('div');
            card.className = 'education-card glass reveal';

            const info = document.createElement('div');

            const year = document.createElement('span');
            year.className = 'education-year';
            year.textContent = education.duration || '';

            const qualification = document.createElement('h3');
            qualification.textContent = education.qualification || '';

            const institution = document.createElement('p');
            institution.textContent = education.institution || '';

            info.append(year, qualification, institution);

            const grade = document.createElement('div');
            grade.className = 'education-grade';

            const score = document.createElement('strong');
            score.textContent = education.score || '';

            const label = document.createElement('span');
            label.textContent = 'Score';

            grade.append(score, label);
            card.append(info, grade);
            container.appendChild(card);

            if (observer) {
                observer.observe(card);
            }
        });

    } catch (error) {
        console.error('Education loading error:', error);
    }
}

loadEducation();



async function loadResumeOnPortfolio() {
    const viewButton = document.getElementById('viewResumeButton');
    const downloadButton = document.getElementById('downloadResumeButton');
    const heroResumeButton = document.getElementById('heroResumeButton');
    console.log('Hero Resume Button:', heroResumeButton);

    if (!viewButton && !downloadButton && !heroResumeButton) return;

    try {
        const response = await fetch(
            'https://srgigllnpadlywcquusq.supabase.co/rest/v1/resume?select=*&order=updated_at.desc&limit=1',
            {
                headers: {
                    apikey: 'sb_publishable_oJekfI2gbcfTKs6Jn89ewg_ESrmnXY6',
                    Authorization: 'sb_publishable_oJekfI2gbcfTKs6Jn89ewg_ESrmnXY6'
                }
            }
        );

        if (!response.ok) {
            throw new Error('Unable to load resume');
        }

        const resumes = await response.json();

        if (resumes.length > 0) {
            const resumeUrl = resumes[0].file_url;

            if (viewButton) viewButton.href = resumeUrl;
            if (downloadButton) {
                downloadButton.href = resumeUrl + '?download=resume.pdf';
            }
            if (heroResumeButton) {
                heroResumeButton.href = resumeUrl + '?download=resume.pdf';
            }
        } else {
            if (viewButton) viewButton.style.display = 'none';
            if (downloadButton) downloadButton.style.display = 'none';
            if (heroResumeButton) heroResumeButton.style.display = 'none';
        }

    } catch (error) {
        console.error('Resume loading error:', error);
    }
}

loadResumeOnPortfolio();


async function loadHeroOnPortfolio() {
    try {
        const response = await fetch(
            'https://srgigllnpadlywcquusq.supabase.co/rest/v1/about?select=*&order=updated_at.desc&limit=1',
            {
                headers: {
                    apikey: 'sb_publishable_oJekfI2gbcfTKs6Jn89ewg_ESrmnXY6',
                    Authorization: 'sb_publishable_oJekfI2gbcfTKs6Jn89ewg_ESrmnXY6'
                }
            }
        );

        if (!response.ok) {
            throw new Error('Unable to load Hero information');
        }

        const records = await response.json();

        if (!records.length) return;

        const data = records[0];

        document.getElementById('heroProfileName').textContent =
            data.hero_name || 'Kedarnath Chimman';

        document.getElementById('heroHeadingName').textContent =
            (data.hero_name || 'Kedarnath').split(' ')[0];

        document.getElementById('heroProfileRole').textContent =
            data.hero_role || 'Cloud & DevOps Engineer';

        document.getElementById('heroMainRole').textContent =
            data.hero_role || 'Cloud & DevOps Engineer';

        document.getElementById('heroMainDescription').textContent =
            data.hero_description || '';

        if (data.hero_image_url) {
            document.getElementById('heroProfileImage').src =
                data.hero_image_url;
        }

        if (data.hero_eyebrow) {
            document.getElementById('heroEyebrowText').textContent =
                data.hero_eyebrow;
        }

        // Skill pills
        const pillsContainer = document.getElementById('heroSkillPills');
        pillsContainer.innerHTML = '';

        (data.hero_pills || []).forEach(item => {
            const span = document.createElement('span');
            span.textContent = item;
            pillsContainer.appendChild(span);
        });

        // Floating badges
        const badgeElements = [
            document.getElementById('heroBadge1'),
            document.getElementById('heroBadge2'),
            document.getElementById('heroBadge3')
        ];

        badgeElements.forEach((element, index) => {
            const badge = (data.hero_badges || [])[index];

            if (badge) {
                element.textContent = badge;
                element.style.display = '';
            } else {
                element.style.display = 'none';
            }
        });

        // Social links
        if (data.github_url) {
            document.getElementById('heroGithubLink').href = data.github_url;
        }

        if (data.linkedin_url) {
            document.getElementById('heroLinkedinLink').href = data.linkedin_url;
        }

        if (data.email) {
            document.getElementById('heroEmailLink').href =
                `mailto:${data.email}`;
        }

    } catch (error) {
        console.error('Hero loading error:', error);
    }
}

loadHeroOnPortfolio();

// ===============================
// LOAD CONTACT SECTION FROM SUPABASE
// ===============================

async function loadContactOnPortfolio() {
    const supabaseUrl = 'sb_publishable_oJekfI2gbcfTKs6Jn89ewg_ESrmnXY6';
    const supabaseKey = 'sb_publishable_oJekfI2gbcfTKs6Jn89ewg_ESrmnXY6';

    try {
        const response = await fetch(
            `${supabaseUrl}/rest/v1/about?select=contact_eyebrow,contact_heading,contact_description,contact_status,email,github_url,linkedin_url&order=updated_at.desc&limit=1`,
            {
                headers: {
                    apikey: supabaseKey,
                    Authorization: `Bearer ${supabaseKey}`
                }
            }
        );

        if (!response.ok) {
            throw new Error('Unable to fetch Contact information');
        }

        const records = await response.json();
        if (!records.length) return;

        const data = records[0];

        document.getElementById('contactEyebrowText').textContent =
            data.contact_eyebrow || 'Get In Touch';

        document.getElementById('contactHeadingText').textContent =
            data.contact_heading || "Let's build something useful.";

        document.getElementById('contactDescriptionText').textContent =
            data.contact_description || '';

        document.getElementById('contactStatusText').textContent =
            data.contact_status || '';

        const emailLink = document.getElementById('contactEmailLink');
        const linkedinLink = document.getElementById('contactLinkedinLink');
        const githubLink = document.getElementById('contactGithubLink');

        if (data.email) emailLink.href = `mailto:${data.email}`;
        if (data.linkedin_url) linkedinLink.href = data.linkedin_url;
        if (data.github_url) githubLink.href = data.github_url;

    } catch (error) {
        console.error('Contact loading error:', error);
    }
}

loadContactOnPortfolio();