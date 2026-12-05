
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_URL = 'https://srgigllnpadlywcquusq.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_oJekfI2gbcfTKs6Jn89ewg_ESrmnXY6';

const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

const sectionContent = document.getElementById('sectionContent');
const logoutButton = document.getElementById('logoutButton');

// Check admin session
async function checkAdminSession() {
    const { data, error } = await supabase.auth.getSession();

    if (error || !data.session) {
        window.location.href = 'admin.html';
        return false;
    }

    return true;
}

// Logout
logoutButton.addEventListener('click', async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
        alert(error.message);
        return;
    }

    window.location.href = 'admin.html';
});

// Safely display text inside HTML
function escapeHTML(value = '') {
    return String(value).replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    })[char]);
}


// Load dashboard overview
async function loadOverview() {
    sectionContent.innerHTML = '<p>Loading dashboard statistics...</p>';

    try {
        const tables = [
            'about',
            'skills',
            'projects',
            'experience',
            'education',
            'resume'
        ];

        const results = await Promise.all(
            tables.map(table =>
                supabase
                    .from(table)
                    .select('*', { count: 'exact', head: true })
            )
        );

        const errorResult = results.find(result => result.error);

        if (errorResult) {
            throw errorResult.error;
        }

        const counts = results.map(result => result.count ?? 0);

        const sections = [
            { name: 'About', count: counts[0], icon: '◉', target: 'about' },
            { name: 'Skills', count: counts[1], icon: '✦', target: 'skills' },
            { name: 'Projects', count: counts[2], icon: '▣', target: 'projects' },
            { name: 'Experience', count: counts[3], icon: '▤', target: 'experience' },
            { name: 'Education', count: counts[4], icon: '▧', target: 'education' },
            { name: 'Resume', count: counts[5], icon: '▱', target: 'resume' }
        ];

        sectionContent.innerHTML = `
            <h2>Portfolio Overview</h2>
            <p>Here is a summary of your portfolio content.</p>

            <div class="overview-grid">
                ${sections.map(item => `
                    <article class="overview-card">
                        <span class="overview-icon">${item.icon}</span>
                        <h3>${escapeHTML(item.name)}</h3>
                        <strong>${item.count}</strong>
                        <button type="button" data-open-section="${item.target}">
                            Manage ${escapeHTML(item.name)}
                        </button>
                    </article>
                `).join('')}
            </div>
        `;

        sectionContent.querySelectorAll('[data-open-section]')
            .forEach(button => {
                button.addEventListener('click', () => {
                    const target = button.dataset.openSection;

                    document.querySelector(
                        `[data-section="${target}"]`
                    )?.click();
                });
            });

    } catch (error) {
        sectionContent.innerHTML =
            `<p>Unable to load overview: ${escapeHTML(error.message)}</p>`;
    }
}

// Dashboard navigation

document.querySelectorAll('[data-section]').forEach(button => {
    button.addEventListener('click', () => {
        const section = button.dataset.section;
        localStorage.setItem('activeDashboardSection', section);

        // Move active highlight to the selected menu item
        document.querySelectorAll('[data-section]').forEach(item => {
            item.classList.remove('active');
        });

        button.classList.add('active');

    // Restore the last selected dashboard section
const savedSection =
    localStorage.getItem('activeDashboardSection') || 'overview';

const savedButton = document.querySelector(
    `[data-section="${savedSection}"]`
);

if (savedButton) {
    savedButton.click();
}

        // Update page heading
        const pageTitle = document.getElementById('adminPageTitle');

        if (pageTitle) {
            pageTitle.textContent =
                section === 'overview'
                    ? 'Overview'
                    : section.charAt(0).toUpperCase() + section.slice(1) + ' Management';
        }

        // Load selected section

        if (section === 'overview') {
            loadOverview();
        } else if (section === 'about') {
            loadAbout();
        } else if (section === 'hero') {
            loadHero();
        } else if (section === 'contact') {
            loadContact();
        } else if (section === 'projects') {
            loadProjects();
        } else if (section === 'skills') {
            loadSkills();
        } else if (section === 'experience') {
            loadExperience();
        } else if (section === 'education') {
            loadEducation();
        } else if (section === 'resume') {
            loadResume();
        } else {
            sectionContent.innerHTML =
                `<p>${escapeHTML(section)} management will be added next.</p>`;
        }
    });
});



// Add or update skill
async function saveSkill(event) {
    event.preventDefault();

    const id = document.getElementById('skillId').value;

    const skill = {
        category: document.getElementById('skillCategory').value.trim(),
        items: document.getElementById('skillItems').value
            .split(',')
            .map(item => item.trim())
            .filter(Boolean),
        display_order: Number(document.getElementById('skillOrder').value) || 1
    };

    if (!skill.category || !skill.items.length) {
        alert('Please enter a category and at least one technology.');
        return;
    }

    const result = id
        ? await supabase.from('skills').update(skill).eq('id', id)
        : await supabase.from('skills').insert([skill]);

    if (result.error) {
        alert('Error saving skill: ' + result.error.message);
        return;
    }

    alert(id ? 'Skill updated successfully!' : 'Skill added successfully!');

    await loadSkills();
}


// Edit skill
function editSkill(skill) {
    document.getElementById('skillId').value = skill.id;
    document.getElementById('skillCategory').value = skill.category;
    document.getElementById('skillItems').value =
        (skill.items || []).join(', ');
    document.getElementById('skillOrder').value = skill.display_order ?? 1;

    document.getElementById('saveSkillButton').textContent = 'Update Skill';
    document.getElementById('cancelSkillEditButton').hidden = false;

    document.getElementById('skillForm').scrollIntoView({
        behavior: 'smooth'
    });
}


// Reset skill form
function resetSkillForm() {
    document.getElementById('skillForm').reset();
    document.getElementById('skillId').value = '';
    document.getElementById('skillOrder').value = 1;

    document.getElementById('saveSkillButton').textContent = 'Add Skill';
    document.getElementById('cancelSkillEditButton').hidden = true;
}


// Delete skill
async function deleteSkill(skill) {
    if (!confirm(`Delete "${skill.category}"? This cannot be undone.`)) {
        return;
    }

    const { error } = await supabase
        .from('skills')
        .delete()
        .eq('id', skill.id);

    if (error) {
        alert('Delete failed: ' + error.message);
        return;
    }

    alert('Skill deleted successfully!');
    await loadSkills();
}


// Load skills
async function loadSkills() {
    sectionContent.innerHTML = '<p>Loading skills...</p>';

    const { data, error } = await supabase
        .from('skills')
        .select('*')
        .order('display_order', { ascending: true });

    if (error) {
        sectionContent.innerHTML =
            `<p>Unable to load skills: ${escapeHTML(error.message)}</p>`;
        return;
    }

    sectionContent.innerHTML = `
        <h2>Manage Skills</h2>

        <form id="skillForm">
            <input type="hidden" id="skillId">

            <label>Category</label>
            <input id="skillCategory" type="text"
                required placeholder="e.g. Cloud & AWS">

            <label>Technologies (comma separated)</label>
            <textarea id="skillItems" required
                placeholder="EC2, S3, IAM, VPC"></textarea>

            <label>Display Order</label>
            <input id="skillOrder" type="number" value="1" required>

            <button type="submit" id="saveSkillButton">Add Skill</button>
            <button type="button" id="cancelSkillEditButton" hidden>
                Cancel Edit
            </button>
        </form>

        <hr>

        <h3>Existing Skills</h3>
        <div id="skillList"></div>
    `;

    renderSkillList(data || []);

    document.getElementById('skillForm')
        .addEventListener('submit', saveSkill);

    document.getElementById('cancelSkillEditButton')
        .addEventListener('click', resetSkillForm);
}


// Display existing skills
function renderSkillList(skills) {
    const skillList = document.getElementById('skillList');

    if (!skills.length) {
        skillList.innerHTML = '<p>No skills added yet.</p>';
        return;
    }

    skillList.innerHTML = skills.map(skill => `
        <article class="admin-project">
            <h3>${escapeHTML(skill.category)}</h3>
            <p><strong>Technologies:</strong>
                ${escapeHTML((skill.items || []).join(', '))}
            </p>
            <p><strong>Display Order:</strong> ${skill.display_order}</p>

            <button type="button" data-action="edit-skill" data-id="${skill.id}">
                Edit
            </button>

            <button type="button" data-action="delete-skill" data-id="${skill.id}">
                Delete
            </button>
        </article>
    `).join('');

    skillList.querySelectorAll('button').forEach(button => {
        button.addEventListener('click', () => {
            const skill = skills.find(
                item => String(item.id) === button.dataset.id
            );

            if (!skill) return;

            if (button.dataset.action === 'edit-skill') {
                editSkill(skill);
            } else if (button.dataset.action === 'delete-skill') {
                deleteSkill(skill);
            }
        });
    });
}


// Load experience
async function loadExperience() {
    sectionContent.innerHTML = '<p>Loading experience...</p>';

    const { data, error } = await supabase
        .from('experience')
        .select('*')
        .order('display_order', { ascending: true });

    if (error) {
        sectionContent.innerHTML =
            `<p>Unable to load experience: ${escapeHTML(error.message)}</p>`;
        return;
    }

    sectionContent.innerHTML = `
        <h2>Manage Experience</h2>

        <form id="experienceForm">
            <input type="hidden" id="experienceId">

            <label>Job Role</label>
            <input id="experienceRole" type="text"
                required placeholder="Junior DevOps Engineer">

            <label>Company</label>
            <input id="experienceCompany" type="text"
                required placeholder="Company name">

            <label>Duration</label>
            <input id="experienceDuration" type="text"
                placeholder="e.g. July 2026 - Present">

            <label>Responsibilities (one per line)</label>
            <textarea id="experienceDescription" required
                placeholder="Worked with Docker&#10;Managed AWS infrastructure"></textarea>

            <label>Display Order</label>
            <input id="experienceOrder" type="number" value="1" required>

            <button type="submit" id="saveExperienceButton">
                Add Experience
            </button>

            <button type="button" id="cancelExperienceEditButton" hidden>
                Cancel Edit
            </button>
        </form>

        <hr>

        <h3>Existing Experience</h3>
        <div id="experienceList"></div>
    `;

    renderExperienceList(data || []);

    document.getElementById('experienceForm')
        .addEventListener('submit', saveExperience);

    document.getElementById('cancelExperienceEditButton')
        .addEventListener('click', resetExperienceForm);
}


// Display existing experience
function renderExperienceList(experiences) {
    const experienceList = document.getElementById('experienceList');

    if (!experiences.length) {
        experienceList.innerHTML = '<p>No experience added yet.</p>';
        return;
    }

    experienceList.innerHTML = experiences.map(experience => `
        <article class="admin-project">
            <h3>${escapeHTML(experience.role)}</h3>
            <p><strong>Company:</strong> ${escapeHTML(experience.company)}</p>
            <p><strong>Duration:</strong> ${escapeHTML(experience.duration || '')}</p>
            <p><strong>Responsibilities:</strong></p>
            <ul>
                ${(experience.description || []).map(item =>
                    `<li>${escapeHTML(item)}</li>`
                ).join('')}
            </ul>
            <p><strong>Display Order:</strong> ${experience.display_order}</p>

            <button type="button" data-action="edit-experience" data-id="${experience.id}">
                Edit
            </button>

            <button type="button" data-action="delete-experience" data-id="${experience.id}">
                Delete
            </button>
        </article>
    `).join('');

    experienceList.querySelectorAll('button').forEach(button => {
        button.addEventListener('click', () => {
            const experience = experiences.find(
                item => String(item.id) === button.dataset.id
            );

            if (!experience) return;

            if (button.dataset.action === 'edit-experience') {
                editExperience(experience);
            } else if (button.dataset.action === 'delete-experience') {
                deleteExperience(experience);
            }
        });
    });
}


// Add or update experience
async function saveExperience(event) {
    event.preventDefault();

    const id = document.getElementById('experienceId').value;

    const experience = {
        role: document.getElementById('experienceRole').value.trim(),
        company: document.getElementById('experienceCompany').value.trim(),
        duration: document.getElementById('experienceDuration').value.trim(),
        description: document.getElementById('experienceDescription').value
            .split('\n')
            .map(item => item.trim())
            .filter(Boolean),
        display_order: Number(document.getElementById('experienceOrder').value) || 1
    };

    if (!experience.role || !experience.company || !experience.description.length) {
        alert('Please enter the role, company and at least one responsibility.');
        return;
    }

    const result = id
        ? await supabase.from('experience').update(experience).eq('id', id)
        : await supabase.from('experience').insert([experience]);

    if (result.error) {
        alert('Error saving experience: ' + result.error.message);
        return;
    }

    alert(id ? 'Experience updated successfully!' : 'Experience added successfully!');

    await loadExperience();
}


// Edit experience
function editExperience(experience) {
    document.getElementById('experienceId').value = experience.id;
    document.getElementById('experienceRole').value = experience.role;
    document.getElementById('experienceCompany').value = experience.company;
    document.getElementById('experienceDuration').value = experience.duration || '';
    document.getElementById('experienceDescription').value =
        (experience.description || []).join('\n');
    document.getElementById('experienceOrder').value =
        experience.display_order ?? 1;

    document.getElementById('saveExperienceButton').textContent = 'Update Experience';
    document.getElementById('cancelExperienceEditButton').hidden = false;

    document.getElementById('experienceForm').scrollIntoView({
        behavior: 'smooth'
    });
}


// Reset experience form
function resetExperienceForm() {
    document.getElementById('experienceForm').reset();
    document.getElementById('experienceId').value = '';
    document.getElementById('experienceOrder').value = 1;

    document.getElementById('saveExperienceButton').textContent = 'Add Experience';
    document.getElementById('cancelExperienceEditButton').hidden = true;
}


// Delete experience
async function deleteExperience(experience) {
    if (!confirm(`Delete "${experience.role}" at "${experience.company}"? This cannot be undone.`)) {
        return;
    }

    const { error } = await supabase
        .from('experience')
        .delete()
        .eq('id', experience.id);

    if (error) {
        alert('Delete failed: ' + error.message);
        return;
    }

    alert('Experience deleted successfully!');
    await loadExperience();
}


// Load education
async function loadEducation() {
    sectionContent.innerHTML = '<p>Loading education...</p>';

    const { data, error } = await supabase
        .from('education')
        .select('*')
        .order('display_order', { ascending: true });

    if (error) {
        sectionContent.innerHTML =
            `<p>Unable to load education: ${escapeHTML(error.message)}</p>`;
        return;
    }

    sectionContent.innerHTML = `
        <h2>Manage Education</h2>

        <form id="educationForm">
            <input type="hidden" id="educationId">

            <label>Qualification</label>
            <input id="educationQualification" type="text"
                required placeholder="B.Tech in Computer Science">

            <label>Institution</label>
            <input id="educationInstitution" type="text"
                required placeholder="College / University name">

            <label>Duration</label>
            <input id="educationDuration" type="text"
                placeholder="2022 - 2026">

            <label>Score</label>
            <input id="educationScore" type="text"
                placeholder="7.97 CGPA">

            <label>Display Order</label>
            <input id="educationOrder" type="number" value="1" required>

            <button type="submit" id="saveEducationButton">
                Add Education
            </button>

            <button type="button" id="cancelEducationEditButton" hidden>
                Cancel Edit
            </button>
        </form>

        <hr>

        <h3>Existing Education</h3>
        <div id="educationList"></div>
    `;

    renderEducationList(data || []);

    document.getElementById('educationForm')
        .addEventListener('submit', saveEducation);

    document.getElementById('cancelEducationEditButton')
        .addEventListener('click', resetEducationForm);
}


// Display existing education
function renderEducationList(educationRecords) {
    const educationList = document.getElementById('educationList');

    if (!educationRecords.length) {
        educationList.innerHTML = '<p>No education records added yet.</p>';
        return;
    }

    educationList.innerHTML = educationRecords.map(education => `
        <article class="admin-project">
            <h3>${escapeHTML(education.qualification)}</h3>
            <p><strong>Institution:</strong> ${escapeHTML(education.institution)}</p>
            <p><strong>Duration:</strong> ${escapeHTML(education.duration || '')}</p>
            <p><strong>Score:</strong> ${escapeHTML(education.score || '')}</p>
            <p><strong>Display Order:</strong> ${education.display_order}</p>

            <button type="button" data-action="edit-education" data-id="${education.id}">
                Edit
            </button>

            <button type="button" data-action="delete-education" data-id="${education.id}">
                Delete
            </button>
        </article>
    `).join('');

    educationList.querySelectorAll('button').forEach(button => {
        button.addEventListener('click', () => {
            const education = educationRecords.find(
                item => String(item.id) === button.dataset.id
            );

            if (!education) return;

            if (button.dataset.action === 'edit-education') {
                editEducation(education);
            } else if (button.dataset.action === 'delete-education') {
                deleteEducation(education);
            }
        });
    });
}


// Add or update education
async function saveEducation(event) {
    event.preventDefault();

    const id = document.getElementById('educationId').value;

    const education = {
        qualification: document.getElementById('educationQualification').value.trim(),
        institution: document.getElementById('educationInstitution').value.trim(),
        duration: document.getElementById('educationDuration').value.trim(),
        score: document.getElementById('educationScore').value.trim(),
        display_order: Number(document.getElementById('educationOrder').value) || 1
    };

    if (!education.qualification || !education.institution) {
        alert('Please enter qualification and institution.');
        return;
    }

    const result = id
        ? await supabase.from('education').update(education).eq('id', id)
        : await supabase.from('education').insert([education]);

    if (result.error) {
        alert('Error saving education: ' + result.error.message);
        return;
    }

    alert(id ? 'Education updated successfully!' : 'Education added successfully!');

    await loadEducation();
}


// Edit education
function editEducation(education) {
    document.getElementById('educationId').value = education.id;
    document.getElementById('educationQualification').value = education.qualification;
    document.getElementById('educationInstitution').value = education.institution;
    document.getElementById('educationDuration').value = education.duration || '';
    document.getElementById('educationScore').value = education.score || '';
    document.getElementById('educationOrder').value = education.display_order ?? 1;

    document.getElementById('saveEducationButton').textContent = 'Update Education';
    document.getElementById('cancelEducationEditButton').hidden = false;

    document.getElementById('educationForm').scrollIntoView({
        behavior: 'smooth'
    });
}


// Reset education form
function resetEducationForm() {
    document.getElementById('educationForm').reset();
    document.getElementById('educationId').value = '';
    document.getElementById('educationOrder').value = 1;

    document.getElementById('saveEducationButton').textContent = 'Add Education';
    document.getElementById('cancelEducationEditButton').hidden = true;
}


// Delete education
async function deleteEducation(education) {
    if (!confirm(`Delete "${education.qualification}"? This cannot be undone.`)) {
        return;
    }

    const { error } = await supabase
        .from('education')
        .delete()
        .eq('id', education.id);

    if (error) {
        alert('Delete failed: ' + error.message);
        return;
    }

    alert('Education deleted successfully!');
    await loadEducation();
}


// Load Resume Management
async function loadResume() {
    const { data: resumes, error } = await supabase
        .from('resume')
        .select('*')
        .order('updated_at', { ascending: false });

    if (error) {
        alert('Unable to load resume: ' + error.message);
        return;
    }

    sectionContent.innerHTML = `
        <h2>Resume Management</h2>

        <form id="resumeForm">
            <label>Upload Resume (PDF only)</label>
            <input
                type="file"
                id="resumeFile"
                accept="application/pdf,.pdf"
                required
            >

            <button type="submit">Upload Resume</button>
        </form>

        <div id="resumeMessage"></div>

        <h3>Current Resume</h3>
        <div id="currentResume"></div>
    `;

   const currentResume = document.getElementById('currentResume');

 document.getElementById('resumeForm')
    .addEventListener('submit', saveResume);
    

    if (resumes && resumes.length > 0) {
    currentResume.innerHTML = `
        <a href="${escapeHTML(resumes[0].file_url)}"
           target="_blank"
           rel="noopener noreferrer">
            View Current Resume
        </a>

        <button type="button" id="deleteResumeButton">
            Delete Resume
        </button>
    `;

    document.getElementById('deleteResumeButton')
        .addEventListener('click', () => deleteResume(resumes[0]));

} else {
        currentResume.textContent = 'No resume uploaded yet.';
    }
}



async function saveResume(event) {
    event.preventDefault();

    const fileInput = document.getElementById('resumeFile');
    const message = document.getElementById('resumeMessage');
    const file = fileInput.files[0];

    if (!file) {
        message.textContent = 'Please select a PDF file.';
        return;
    }

    if (file.type !== 'application/pdf') {
        message.textContent = 'Only PDF files are allowed.';
        return;
    }

    message.textContent = 'Uploading resume...';

    let uploadedPath = null;

    try {
        const { data: { user }, error: userError } =
            await supabase.auth.getUser();

        if (userError || !user) {
            throw new Error('Please log in again.');
        }

        const { data: oldResumes, error: fetchError } = await supabase
            .from('resume')
            .select('*')
            .order('updated_at', { ascending: false });

        if (fetchError) throw fetchError;

        const oldResume = oldResumes?.[0];

        const filePath = `${user.id}/resume-${Date.now()}.pdf`;

        const { error: uploadError } = await supabase.storage
            .from('resumes')
            .upload(filePath, file, {
                contentType: 'application/pdf',
                upsert: false
            });

        if (uploadError) throw uploadError;

        uploadedPath = filePath;

        const { data: publicUrlData } = supabase.storage
            .from('resumes')
            .getPublicUrl(filePath);

        const fileUrl = publicUrlData.publicUrl;

        if (oldResume) {
            const { error: updateError } = await supabase
                .from('resume')
                .update({
                    file_url: fileUrl,
                    updated_at: new Date().toISOString()
                })
                .eq('id', oldResume.id);

            if (updateError) throw updateError;

            const oldPath = oldResume.file_url.split('/resumes/')[1];

            if (oldPath) {
                const { error: deleteError } = await supabase.storage
                    .from('resumes')
                    .remove([decodeURIComponent(oldPath)]);

                if (deleteError) {
                    console.error('Old PDF cleanup failed:', deleteError);
                }
            }

        } else {
            const { error: insertError } = await supabase
                .from('resume')
                .insert({
                    file_url: fileUrl,
                    updated_at: new Date().toISOString()
                });

            if (insertError) throw insertError;
        }

        message.textContent = 'Resume uploaded successfully!';
        await loadResume();

    } catch (error) {
        if (uploadedPath) {
            await supabase.storage
                .from('resumes')
                .remove([uploadedPath]);
        }

        message.textContent = 'Upload failed: ' + error.message;
    }
}


// Delete Resume
async function deleteResume(resume) {
    const confirmed = confirm(
        'Are you sure you want to delete your current resume?'
    );

    if (!confirmed) return;

    const message = document.getElementById('resumeMessage');

    try {
        message.textContent = 'Deleting resume...';

        const pathPart = resume.file_url.split('/resumes/')[1];

        if (!pathPart) {
            throw new Error('Unable to identify the resume file path.');
        }

        const filePath = decodeURIComponent(pathPart);

        const { error: storageError } = await supabase.storage
            .from('resumes')
            .remove([filePath]);

        if (storageError) throw storageError;

        const { error: databaseError } = await supabase
            .from('resume')
            .delete()
            .eq('id', resume.id);

        if (databaseError) {
            throw new Error(databaseError.message);
        }

        alert('Resume deleted successfully!');

        await loadResume();

    } catch (error) {
        message.textContent = 'Delete failed: ' + error.message;
    }
}

// Load About

async function loadAbout() {
    const { data: about, error } = await supabase
        .from('about')
        .select('*')
        .order('updated_at', { ascending: false });

    if (error) {
        sectionContent.innerHTML =
            `<p>Error: ${escapeHTML(error.message)}</p>`;
        return;
    }

    const currentAbout = about?.[0];

    const traits = currentAbout?.traits || [];
    const stats = currentAbout?.stats || [];

    sectionContent.innerHTML = `
        <h2>Manage About Section</h2>

        <form id="aboutForm">

            <label>Heading</label>
            <input
                type="text"
                id="aboutHeading"
                value="${escapeHTML(currentAbout?.heading || '')}"
                required
            >

            <label>Description</label>
            <textarea
                id="aboutDescription"
                rows="6"
                required
            >${escapeHTML(currentAbout?.description || '')}</textarea>

            <label>Traits (one per line)</label>
            <textarea
                id="aboutTraits"
                rows="5"
            >${escapeHTML(traits.join('\n'))}</textarea>

            <label>Statistics (Title | Description, one per line)</label>
            <textarea
                id="aboutStats"
                rows="5"
            >${escapeHTML(stats.map(stat =>
                `${stat.title} | ${stat.description}`
            ).join('\n'))}</textarea>

            <button type="submit">
                Update About
            </button>

            <p id="aboutMessage"></p>
        </form>
    `;

    document.getElementById('aboutForm')
        .addEventListener('submit', saveAbout);
}


// Save About

async function saveAbout(event) {
    event.preventDefault();

    const heading = document.getElementById('aboutHeading').value.trim();
    const description = document.getElementById('aboutDescription').value.trim();

    const traits = document.getElementById('aboutTraits').value
        .split('\n')
        .map(item => item.trim())
        .filter(Boolean);

    const statsInput = document.getElementById('aboutStats').value;

    const stats = statsInput
        .split('\n')
        .map(line => {
            const [title, ...descriptionParts] = line.split('|');

            return {
                title: title.trim(),
                description: descriptionParts.join('|').trim()
            };
        })
        .filter(stat => stat.title && stat.description);

    const message = document.getElementById('aboutMessage');

    if (!heading || !description) {
        message.textContent = 'Please fill in heading and description.';
        return;
    }

    message.textContent = 'Saving...';

    try {
        const { data: existingAbout, error: fetchError } = await supabase
            .from('about')
            .select('id')
            .order('updated_at', { ascending: false })
            .limit(1);

        if (fetchError) throw fetchError;

        const aboutData = {
            heading,
            description,
            traits,
            stats,
            updated_at: new Date().toISOString()
        };

        let result;

        if (existingAbout && existingAbout.length > 0) {
            result = await supabase
                .from('about')
                .update(aboutData)
                .eq('id', existingAbout[0].id);
        } else {
            result = await supabase
                .from('about')
                .insert(aboutData);
        }

        if (result.error) throw result.error;

        await loadAbout();

        document.getElementById('aboutMessage').textContent =
            'About section saved successfully!';

    } catch (error) {
        message.textContent = 'Save failed: ' + error.message;
    }
}



// Load projects
async function loadProjects() {
    sectionContent.innerHTML = '<p>Loading projects...</p>';

    const { data, error } = await supabase
        .from('projects')
        .select('*')
        .order('display_order', { ascending: true });

    if (error) {
        sectionContent.innerHTML =
            `<p>Unable to load projects: ${escapeHTML(error.message)}</p>`;
        return;
    }

    sectionContent.innerHTML = `
        <h2>Manage Projects</h2>

        <form id="projectForm">
            <input type="hidden" id="projectId">

            <label>Project Title</label>
            <input id="projectTitle" type="text" required placeholder="Project name">

            <label>Category</label>
            <input id="projectCategory" type="text" placeholder="Cloud + DevOps">

            <label>Description</label>
            <textarea id="projectDescription" placeholder="Project description"></textarea>

            <label>Tech Stack</label>
            <input id="projectTech" type="text" placeholder="Docker, AWS, Python">

            <label>GitHub URL</label>
            <input id="projectGithub" type="url" placeholder="https://github.com/...">

            <label>Live URL</label>
            <input id="projectLive" type="url" placeholder="https://...">

            <label>Display Order</label>
            <input id="projectOrder" type="number" value="1">

            <label>
                <input id="projectVisible" type="checkbox" checked>
                Visible on portfolio
            </label>

            <button type="submit" id="saveProjectButton">Add Project</button>
            <button type="button" id="cancelEditButton" hidden>Cancel Edit</button>
        </form>

        <hr>

        <h3>Existing Projects</h3>

        <div id="projectList"></div>
    `;

    renderProjectList(data || []);

    document.getElementById('projectForm')
        .addEventListener('submit', saveProject);

    document.getElementById('cancelEditButton')
        .addEventListener('click', resetProjectForm);
}


// Display project list
function renderProjectList(projects) {
    const projectList = document.getElementById('projectList');

    if (!projects.length) {
        projectList.innerHTML = '<p>No projects added yet.</p>';
        return;
    }

    projectList.innerHTML = projects.map(project => `
        <article class="admin-project">
            <h3>${escapeHTML(project.title)}</h3>
            <p>${escapeHTML(project.description || '')}</p>
            <p><strong>Tech:</strong> ${escapeHTML((project.tech_stack || []).join(', '))}</p>
            <p><strong>Status:</strong> ${project.is_visible ? 'Visible' : 'Hidden'}</p>

            <button type="button" data-action="edit" data-id="${project.id}">
                Edit
            </button>

            <button type="button" data-action="toggle" data-id="${project.id}">
                ${project.is_visible ? 'Hide' : 'Show'}
            </button>

            <button type="button" data-action="delete" data-id="${project.id}">
                Delete
            </button>
        </article>
    `).join('');

    projectList.querySelectorAll('button').forEach(button => {
        button.addEventListener('click', () => {
            const id = button.dataset.id;
            const project = projects.find(item => String(item.id) === id);

            if (!project) return;

            if (button.dataset.action === 'edit') {
                editProject(project);
            } else if (button.dataset.action === 'toggle') {
                toggleProject(project);
            } else if (button.dataset.action === 'delete') {
                deleteProject(project);
            }
        });
    });
}


// Add or update project
async function saveProject(event) {
    event.preventDefault();

    const id = document.getElementById('projectId').value;

    const project = {
        title: document.getElementById('projectTitle').value.trim(),
        category: document.getElementById('projectCategory').value.trim(),
        description: document.getElementById('projectDescription').value.trim(),
        tech_stack: document.getElementById('projectTech').value
            .split(',')
            .map(item => item.trim())
            .filter(Boolean),
        github_url: document.getElementById('projectGithub').value.trim() || null,
        live_url: document.getElementById('projectLive').value.trim() || null,
        display_order: Number(document.getElementById('projectOrder').value) || 1,
        is_visible: document.getElementById('projectVisible').checked
    };

    if (!project.title) {
        alert('Project title is required.');
        return;
    }

    const result = id
        ? await supabase.from('projects').update(project).eq('id', id)
        : await supabase.from('projects').insert([project]);

    if (result.error) {
        alert('Error saving project: ' + result.error.message);
        return;
    }

    alert(id ? 'Project updated successfully!' : 'Project added successfully!');

    await loadProjects();
}


// Edit project
function editProject(project) {
    document.getElementById('projectId').value = project.id;
    document.getElementById('projectTitle').value = project.title;
    document.getElementById('projectCategory').value = project.category || '';
    document.getElementById('projectDescription').value = project.description || '';
    document.getElementById('projectTech').value = (project.tech_stack || []).join(', ');
    document.getElementById('projectGithub').value = project.github_url || '';
    document.getElementById('projectLive').value = project.live_url || '';
    document.getElementById('projectOrder').value = project.display_order ?? 1;
    document.getElementById('projectVisible').checked = project.is_visible ?? true;

    document.getElementById('saveProjectButton').textContent = 'Update Project';
    document.getElementById('cancelEditButton').hidden = false;

    document.getElementById('projectForm').scrollIntoView({
        behavior: 'smooth'
    });
}


// Reset form
function resetProjectForm() {
    document.getElementById('projectForm').reset();
    document.getElementById('projectId').value = '';
    document.getElementById('projectOrder').value = 1;
    document.getElementById('saveProjectButton').textContent = 'Add Project';
    document.getElementById('cancelEditButton').hidden = true;
}

// Show or hide project
async function toggleProject(project) {
    const { error } = await supabase
        .from('projects')
        .update({ is_visible: !project.is_visible })
        .eq('id', project.id);

    if (error) {
        alert(error.message);
        return;
    }

    await loadProjects();
}

// Delete project
async function deleteProject(project) {
    if (!confirm(`Delete "${project.title}"? This cannot be undone.`)) {
        return;
    }

    const { error } = await supabase
        .from('projects')
        .delete()
        .eq('id', project.id);

    if (error) {
        alert('Delete failed: ' + error.message);
        return;
    }

    alert('Project deleted successfully!');
    await loadProjects();
}

// Start dashboard and restore last selected section
if (await checkAdminSession()) {

    const savedSection =
        localStorage.getItem('activeDashboardSection') || 'overview';

    const savedButton = document.querySelector(
        `[data-section="${savedSection}"]`
    );

    if (savedButton) {
        savedButton.click();
    } else {
        document.querySelector('[data-section="overview"]')?.click();
    }
}

// ===============================
// HERO SECTION MANAGEMENT
// ===============================

async function loadHero() {
    sectionContent.innerHTML = `
        <div class="admin-welcome">
            <h2>Manage Hero Section</h2>
            <p>Update the main content displayed at the top of your portfolio.</p>
        </div>

        <form id="heroForm" class="admin-form">
            <label>Top Tagline</label>
            <input type="text" id="heroEyebrow" placeholder="e.g. DevOps & Cloud Enthusiast">

            <label>Name</label>
            <input type="text" id="heroName" placeholder="Your name">

            <label>Role / Professional Title</label>
            <input type="text" id="heroRole" placeholder="e.g. Junior DevOps Engineer">

            <label>Introduction</label>
            <textarea id="heroDescription" rows="4" placeholder="Write your introduction"></textarea>

           <label>Upload Profile Image</label>
<input type="file" id="heroImageFile" accept="image/*">

<input type="hidden" id="heroImageUrl">

<div style="margin-top: 12px;">
    <img
        id="heroImagePreview"
        src=""
        alt="Profile preview"
        style="width: 120px; height: 120px; object-fit: cover; border-radius: 12px; display: none;"
    >
</div>

            <label>Floating Badges (one per line)</label>
            <textarea id="heroBadges" rows="3" placeholder="AWS&#10;Docker&#10;Kubernetes"></textarea>

            <label>Skill Pills (one per line)</label>
            <textarea id="heroPills" rows="3" placeholder="CI/CD&#10;Linux&#10;Terraform"></textarea>

            <label>GitHub URL</label>
            <input type="url" id="githubUrl" placeholder="https://github.com/username">

            <label>LinkedIn URL</label>
            <input type="url" id="linkedinUrl" placeholder="https://linkedin.com/in/username">

            <label>Email</label>
            <input type="email" id="heroEmail" placeholder="you@example.com">

            <button type="submit">Save Hero Section</button>
            <p id="heroMessage"></p>
        </form>
    `;

    const { data, error } = await supabase
        .from('about')
        .select('*')
        .order('updated_at', { ascending: false })
        .limit(1)
        .maybeSingle();

    if (error) {
        document.getElementById('heroMessage').textContent = error.message;
        return;
    }

    if (data) {
        document.getElementById('heroEyebrow').value = data.hero_eyebrow || '';
        document.getElementById('heroName').value = data.hero_name || '';
        document.getElementById('heroRole').value = data.hero_role || '';
        document.getElementById('heroDescription').value = data.hero_description || '';
       document.getElementById('heroImageUrl').value = data.hero_image_url || '';

const preview = document.getElementById('heroImagePreview');

if (data.hero_image_url) {
    preview.src = data.hero_image_url;
    preview.style.display = 'block';
}
        document.getElementById('heroBadges').value = (data.hero_badges || []).join('\n');
        document.getElementById('heroPills').value = (data.hero_pills || []).join('\n');
        document.getElementById('githubUrl').value = data.github_url || '';
        document.getElementById('linkedinUrl').value = data.linkedin_url || '';
        document.getElementById('heroEmail').value = data.email || '';
    }

    document.getElementById('heroForm').addEventListener('submit', saveHero);
}


async function saveHero(event) {
    event.preventDefault();

    const message = document.getElementById('heroMessage');
    const fileInput = document.getElementById('heroImageFile');
    const imageUrlInput = document.getElementById('heroImageUrl');

    message.textContent = 'Saving...';

    try {
        let imageUrl = imageUrlInput.value;

        // Upload a new profile image if selected
        if (fileInput.files.length > 0) {
            const file = fileInput.files[0];

            if (!file.type.startsWith('image/')) {
                throw new Error('Please select a valid image.');
            }

            if (file.size > 5 * 1024 * 1024) {
                throw new Error('Image size must be less than 5 MB.');
            }

            const { data: userData, error: userError } =
                await supabase.auth.getUser();

            if (userError || !userData.user) {
                throw new Error('Please log in again.');
            }

            const extension = file.name.split('.').pop().toLowerCase();
            const filePath =
                `${userData.user.id}/profile-${Date.now()}.${extension}`;

            const { error: uploadError } = await supabase.storage
                .from('profile-images')
                .upload(filePath, file, {
                    contentType: file.type
                });

            if (uploadError) throw uploadError;

            const { data: publicUrlData } = supabase.storage
                .from('profile-images')
                .getPublicUrl(filePath);

            imageUrl = publicUrlData.publicUrl;
            imageUrlInput.value = imageUrl;
        }

        const heroData = {
            hero_eyebrow: document.getElementById('heroEyebrow').value.trim(),
            hero_name: document.getElementById('heroName').value.trim(),
            hero_role: document.getElementById('heroRole').value.trim(),
            hero_description: document.getElementById('heroDescription').value.trim(),
            hero_image_url: imageUrl,
            hero_badges: document.getElementById('heroBadges').value
                .split('\n').map(item => item.trim()).filter(Boolean),
            hero_pills: document.getElementById('heroPills').value
                .split('\n').map(item => item.trim()).filter(Boolean),
            github_url: document.getElementById('githubUrl').value.trim(),
            linkedin_url: document.getElementById('linkedinUrl').value.trim(),
            email: document.getElementById('heroEmail').value.trim()
        };

        const { data: existing, error: fetchError } = await supabase
            .from('about')
            .select('id')
            .order('updated_at', { ascending: false })
            .limit(1)
            .maybeSingle();

        if (fetchError) throw fetchError;

        let result;

        if (existing) {
            result = await supabase
                .from('about')
                .update(heroData)
                .eq('id', existing.id);
        } else {
            result = await supabase
                .from('about')
                .insert({
                    heading: '',
                    description: '',
                    ...heroData
                });
        }

        if (result.error) throw result.error;

        message.textContent = 'Hero section saved successfully!';

        const preview = document.getElementById('heroImagePreview');

        if (imageUrl) {
            preview.src = imageUrl;
            preview.style.display = 'block';
        }

        fileInput.value = '';

    } catch (error) {
        message.textContent = 'Error: ' + error.message;
    }
}


// ===============================
// CONTACT SECTION MANAGEMENT
// ===============================

async function loadContact() {
    sectionContent.innerHTML = '<p>Loading Contact Section...</p>';

    const { data, error } = await supabase
        .from('about')
        .select('*')
        .order('updated_at', { ascending: false })
        .limit(1)
        .maybeSingle();

    if (error) {
        sectionContent.innerHTML =
            `<p>Unable to load Contact: ${escapeHTML(error.message)}</p>`;
        return;
    }

    sectionContent.innerHTML = `
        <h2>Manage Contact Section</h2>

        <form id="contactAdminForm" class="admin-form">

            <label>Contact Eyebrow</label>
            <input type="text" id="contactEyebrow"
                placeholder="Get In Touch">

            <label>Contact Heading</label>
            <input type="text" id="contactHeading"
                placeholder="Let's build something useful.">

            <label>Contact Description</label>
            <textarea id="contactDescription" rows="5"
                placeholder="Write your contact introduction"></textarea>

            <label>Availability Status</label>
            <input type="text" id="contactStatus"
                placeholder="Open to professional opportunities & collaborations">

            <button type="submit">Save Contact Section</button>
            <p id="contactMessage"></p>

        </form>
    `;

    if (data) {
        document.getElementById('contactEyebrow').value =
            data.contact_eyebrow || '';

        document.getElementById('contactHeading').value =
            data.contact_heading || '';

        document.getElementById('contactDescription').value =
            data.contact_description || '';

        document.getElementById('contactStatus').value =
            data.contact_status || '';
    }

    document.getElementById('contactAdminForm')
        .addEventListener('submit', saveContact);
}


async function saveContact(event) {
    event.preventDefault();

    const message = document.getElementById('contactMessage');
    message.textContent = 'Saving...';

    const contactData = {
        contact_eyebrow: document.getElementById('contactEyebrow').value.trim(),
        contact_heading: document.getElementById('contactHeading').value.trim(),
        contact_description: document.getElementById('contactDescription').value.trim(),
        contact_status: document.getElementById('contactStatus').value.trim(),
        updated_at: new Date().toISOString()
    };

    try {
        const { data: existing, error: fetchError } = await supabase
            .from('about')
            .select('id')
            .order('updated_at', { ascending: false })
            .limit(1)
            .maybeSingle();

        if (fetchError) throw fetchError;

        let result;

        if (existing) {
            result = await supabase
                .from('about')
                .update(contactData)
                .eq('id', existing.id);
        } else {
            result = await supabase
                .from('about')
                .insert(contactData);
        }

        if (result.error) throw result.error;

        message.textContent = 'Contact section saved successfully!';

    } catch (error) {
        message.textContent = 'Save failed: ' + error.message;
    }
}
