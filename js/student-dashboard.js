// ============================================
// STUDENT DASHBOARD
// ============================================

let currentUser = null;
let selectedEvent = null;

// Check authentication
document.addEventListener('DOMContentLoaded', function() {
    if (!isLoggedIn()) {
        window.location.href = 'login.html';
        return;
    }
    
    currentUser = getUser();
    
    if (currentUser.role !== 'student') {
        window.location.href = 'login.html';
        return;
    }
    
    document.getElementById('userName').textContent = currentUser.name;
    loadAvailableEvents();
});

// Switch tabs
function switchTab(tabName) {
    // Update tab buttons
    document.querySelectorAll('.tab').forEach(tab => tab.classList.remove('active'));
    event.target.classList.add('active');
    
    // Update tab content
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    
    if (tabName === 'available') {
        document.getElementById('availableTab').classList.add('active');
        loadAvailableEvents();
    } else if (tabName === 'registered') {
        document.getElementById('registeredTab').classList.add('active');
        loadMyRegistrations();
    }
}

// Load available events
async function loadAvailableEvents() {
    const grid = document.getElementById('eventsGrid');
    grid.innerHTML = '<div class="loading">Loading events...</div>';
    
    try {
        const response = await fetch(`${CONFIG.API_BASE_URL}/events?status=approved`);
        const events = await response.json();
        
        if (events.length === 0) {
            grid.innerHTML = `
                <div class="empty-state">
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                        <line x1="16" y1="2" x2="16" y2="6"></line>
                        <line x1="8" y1="2" x2="8" y2="6"></line>
                        <line x1="3" y1="10" x2="21" y2="10"></line>
                    </svg>
                    <h3>No Events Available</h3>
                    <p>Check back later for upcoming events</p>
                </div>
            `;
            return;
        }
        
        grid.innerHTML = events.map(event => `
            <div class="event-card" onclick="openRegistrationModal(${event.id})">
                <h3>${event.title}</h3>
                <p>${event.description}</p>
                <div class="event-meta">
                    <div class="meta-item">
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                            <line x1="16" y1="2" x2="16" y2="6"></line>
                            <line x1="8" y1="2" x2="8" y2="6"></line>
                            <line x1="3" y1="10" x2="21" y2="10"></line>
                        </svg>
                        <span>${formatDate(event.event_date)}</span>
                    </div>
                    <div class="meta-item">
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                            <circle cx="12" cy="10" r="3"></circle>
                        </svg>
                        <span>${event.venue}</span>
                    </div>
                    <div class="meta-item">
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                            <circle cx="9" cy="7" r="4"></circle>
                            <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                            <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                        </svg>
                        <span>${event.max_participants} seats</span>
                    </div>
                </div>
            </div>
        `).join('');
        
    } catch (error) {
        grid.innerHTML = `
            <div class="empty-state">
                <h3>Error Loading Events</h3>
                <p>Please try again later</p>
            </div>
        `;
    }
}

// Load my registrations
async function loadMyRegistrations() {
    const grid = document.getElementById('registrationsGrid');
    grid.innerHTML = '<div class="loading">Loading your registrations...</div>';
    
    try {
        const response = await fetch(
            `${CONFIG.API_BASE_URL}/students/my-registrations?student_roll_no=${currentUser.roll_no}`
        );
        const registrations = await response.json();
        
        if (registrations.length === 0) {
            grid.innerHTML = `
                <div class="empty-state">
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                        <line x1="16" y1="2" x2="16" y2="6"></line>
                        <line x1="8" y1="2" x2="8" y2="6"></line>
                        <line x1="3" y1="10" x2="21" y2="10"></line>
                    </svg>
                    <h3>No Registrations Yet</h3>
                    <p>Browse available events and register</p>
                </div>
            `;
            return;
        }
        
        // Fetch event details for each registration
        const eventsPromises = registrations.map(reg => 
            fetch(`${CONFIG.API_BASE_URL}/events/${reg.event_id}`).then(r => r.json())
        );
        const events = await Promise.all(eventsPromises);
        
        grid.innerHTML = events.map((event, index) => `
            <div class="event-card">
                <span class="status-badge status-${registrations[index].status}">
                    ${registrations[index].status.toUpperCase()}
                </span>
                <h3>${event.title}</h3>
                <p>${event.description}</p>
                <div class="event-meta">
                    <div class="meta-item">
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                            <line x1="16" y1="2" x2="16" y2="6"></line>
                            <line x1="8" y1="2" x2="8" y2="6"></line>
                            <line x1="3" y1="10" x2="21" y2="10"></line>
                        </svg>
                        <span>${formatDate(event.event_date)}</span>
                    </div>
                    <div class="meta-item">
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                            <circle cx="12" cy="10" r="3"></circle>
                        </svg>
                        <span>${event.venue}</span>
                    </div>
                </div>
            </div>
        `).join('');
        
    } catch (error) {
        grid.innerHTML = `
            <div class="empty-state">
                <h3>Error Loading Registrations</h3>
                <p>Please try again later</p>
            </div>
        `;
    }
}

// Open registration modal
async function openRegistrationModal(eventId) {
    try {
        const response = await fetch(`${CONFIG.API_BASE_URL}/events/${eventId}`);
        selectedEvent = await response.json();
        
        document.getElementById('modalEventTitle').textContent = selectedEvent.title;
        document.getElementById('modalEventDescription').textContent = selectedEvent.description;
        document.getElementById('modalEventDate').textContent = formatDate(selectedEvent.event_date);
        document.getElementById('modalEventVenue').textContent = selectedEvent.venue;
        document.getElementById('modalEventCapacity').textContent = `${selectedEvent.max_participants} seats`;
        
        document.getElementById('registrationModal').classList.add('show');
    } catch (error) {
        alert('Error loading event details');
    }
}

// Close modal
function closeModal() {
    document.getElementById('registrationModal').classList.remove('show');
    selectedEvent = null;
}

// Confirm registration
async function confirmRegistration() {
    if (!selectedEvent) return;
    
    const btnText = document.getElementById('registerBtnText');
    const btnSpinner = document.getElementById('registerBtnSpinner');
    const submitBtn = document.querySelector('#registrationModal .btn-primary');
    
    submitBtn.disabled = true;
    btnText.style.display = 'none';
    btnSpinner.style.display = 'block';
    
    try {
        const response = await fetch(
            `${CONFIG.API_BASE_URL}/students/register-event?student_roll_no=${currentUser.roll_no}`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    event_id: selectedEvent.id,
                    role: 'participant'
                })
            }
        );
        
        if (!response.ok) {
            throw new Error('Registration failed');
        }
        
        alert('Successfully registered for the event!');
        closeModal();
        loadAvailableEvents();
        
    } catch (error) {
        alert(error.message || 'Registration failed. You may already be registered.');
    } finally {
        btnText.style.display = 'block';
        btnSpinner.style.display = 'none';
        submitBtn.disabled = false;
    }
}