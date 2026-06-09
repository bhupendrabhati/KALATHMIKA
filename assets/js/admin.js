// Initialize Supabase (Replace with your URL and Anon Key)
const SUPABASE_URL = 'https://your-project.supabase.co';
const SUPABASE_KEY = 'your-anon-key';
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const loginScreen = document.getElementById('login-screen');
const dashboard = document.getElementById('dashboard');
const loginForm = document.getElementById('login-form');
const logoutBtn = document.getElementById('logout-btn');

// Check Session
async function checkSession() {
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
        showDashboard();
    } else {
        showLogin();
    }
}

function showLogin() {
    loginScreen.style.display = 'block';
    dashboard.style.display = 'none';
}

function showDashboard() {
    loginScreen.style.display = 'none';
    dashboard.style.display = 'block';
    loadProjects();
    loadInquiries();
}

// Login
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('admin-email').value;
    const password = document.getElementById('admin-password').value;

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    
    if (error) {
        document.getElementById('login-error').textContent = error.message;
    } else {
        showDashboard();
    }
});

// Logout
logoutBtn.addEventListener('click', async () => {
    await supabase.auth.signOut();
    showLogin();
});

// Load Projects
async function loadProjects() {
    const { data, error } = await supabase.from('projects').select('*').order('created_at', { ascending: false });
    if (error) { console.error(error); return; }

    const list = document.getElementById('admin-projects-list');
    list.innerHTML = data.map(project => `
        <div class="glass-card" style="padding: 1rem; margin-bottom: 1rem; display: flex; justify-content: space-between; align-items: center;">
            <div>
                <h4>${project.name}</h4>
                <small>${project.category} | ${project.year}</small>
            </div>
            <div>
                <button class="btn btn-outline" style="padding: 0.5rem 1rem; font-size: 0.7rem;" onclick="deleteProject('${project.id}')">Delete</button>
            </div>
        </div>
    `).join('');
}

// Load Inquiries
async function loadInquiries() {
    const { data, error } = await supabase.from('inquiries').select('*').order('created_at', { ascending: false });
    if (error) { console.error(error); return; }

    const list = document.getElementById('admin-inquiries-list');
    list.innerHTML = data.map(inq => `
        <div class="glass-card" style="padding: 1.5rem; margin-bottom: 1rem;">
            <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                <h4>${inq.name}</h4>
                <span style="color: var(--gold);">${inq.project_type}</span>
            </div>
            <p style="color: var(--text-secondary); font-size: 0.9rem; margin-bottom: 0.5rem;">${inq.email} | ${inq.phone}</p>
            <p>${inq.message}</p>
            <small style="color: var(--text-secondary); display: block; margin-top: 1rem;">${new Date(inq.created_at).toLocaleDateString()}</small>
        </div>
    `).join('');
}

// Tab Switching
document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        
        btn.classList.add('active');
        document.getElementById(`${btn.dataset.tab}-tab`).classList.add('active');
    });
});

// Initialize
checkSession();