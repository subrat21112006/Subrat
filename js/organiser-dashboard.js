// ============================================
// ORGANISER DASHBOARD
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
    
    if (currentUser.role !== 'organiser') {
        window.location.href = 'login.html';
        return;
    }
    
    document.getElementById('userName').textContent = currentUser.name;
    loadMyEvents();
});

// Switch tabs
function switchTab(tabName) {
    document.querySelectorAll('.tab').forEach(tab => tab.classList.remove('active'));
    event.target.classList.add('active');
    
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    
    if (tabName === 'myevents') {
        document.getElementById('myeventsTab').classList.add('active');
        loadMyEvents();
    } else if (tabName === 'create') {
        document.getElementById('createTab').classList.add('active');
    }
}

// Load my events
async function loadMyEvents() {
    const grid = document.getElementById('myEventsGrid');
    grid.innerHTML = '<div class="loading">Loading your events...</div>';
    
    try {
        const response = await fetch(
            `${CONFIG.API_BASE_URL}/organisers/my-events/${currentUser.roll_no}`
        );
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
                    <h3>No Events Yet</h3>
                    <p>Create your first event to get started</p>
                </div>
            `;
            return;
        }
        
        grid.innerHTML = events.map(event => `
            <div class="event-card" onclick="viewEventDetails(${event.id})">
                <span class="status-badge status-${event.status}">${event.status.toUpperCase()}</span>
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

// View event details
async function viewEventDetails(eventId) {
    try {
        const response = await fetch(`${CONFIG.API_BASE_URL}/events/${eventId}`);
        selectedEvent = await response.json();
        
        document.getElementById('modalEventTitle').textContent = selectedEvent.title;
        document.getElementById('modalEventDescription').textContent = selectedEvent.description;
        document.getElementById('modalEventDate').textContent = formatDate(selectedEvent.event_date);
        document.getElementById('modalEventVenue').textContent = selectedEvent.venue;
        document.getElementById('modalEventCapacity').textContent = `${selectedEvent.max_participants} seats`;
        
        // Set status badge
        const statusBadge = document.getElementById('modalEventStatus');
        statusBadge.className = `status-badge status-${selectedEvent.status}`;
        statusBadge.textContent = selectedEvent.status.toUpperCase();
        
        // Set actions based on status
        const actionsDiv = document.getElementById('modalActions');
        if (selectedEvent.status === 'approved') {
            actionsDiv.innerHTML = `
                <button class="btn-success" onclick="markAsCompleted()">
                    Mark as Completed
                </button>
            `;
        } else if (selectedEvent.status === 'completed') {
            actionsDiv.innerHTML = `
                <p style="color: #10b981; text-align: center;">
                    ✓ Event Completed
                </p>
            `;
        } else {
            actionsDiv.innerHTML = `
                <p style="color: #d8b4fe; text-align: center;">
                    Waiting for faculty approval
                </p>
            `;
        }
        
        document.getElementById('eventModal').classList.add('show');
    } catch (error) {
        alert('Error loading event details');
    }
}

// Close event modal
function closeEventModal() {
    document.getElementById('eventModal').classList.remove('show');
    selectedEvent = null;
}

// Mark as completed
async function markAsCompleted() {
    if (!selectedEvent) return;
    
    if (!confirm('Mark this event as completed?')) return;
    
    try {
        const response = await fetch(
            `${CONFIG.API_BASE_URL}/organisers/${selectedEvent.id}/complete?organiser_roll_no=${currentUser.roll_no}`,
            { method: 'POST' }
        );
        
        if (!response.ok) throw new Error('Failed to mark as completed');
        
        alert('Event marked as completed!');
        closeEventModal();
        loadMyEvents();
        
    } catch (error) {
        alert('Failed to mark event as completed');
    }
}

// Handle request event
async function handleRequestEvent() {
    const title = document.getElementById('eventTitle').value.trim();
    const description = document.getElementById('eventDescription').value.trim();
    const eventDate = document.getElementById('eventDate').value;
    const venue = document.getElementById('eventVenue').value.trim();
    const capacity = document.getElementById('eventCapacity').value;
    
    if (!title || !description || !eventDate || !venue || !capacity) {
        alert('Please fill in all fields');
        return;
    }
    
    const btnText = document.getElementById('createBtnText');
    const btnSpinner = document.getElementById('createBtnSpinner');
    const submitBtn = document.querySelector('#createTab .btn-primary');
    
    submitBtn.disabled = true;
    btnText.style.display = 'none';
    btnSpinner.style.display = 'block';
    
    try {
        const response = await fetch(
            `${CONFIG.API_BASE_URL}/students/request-event?student_roll_no=${currentUser.roll_no}`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title: title,
                    description: description,
                    event_date: eventDate,
                    venue: venue,
                    max_participants: parseInt(capacity)
                })
            }
        );
        
        if (!response.ok) throw new Error('Failed to submit event request');
        
        alert('Event submitted for approval! You will be notified once it is reviewed by faculty.');
        
        // Clear form
        document.getElementById('eventTitle').value = '';
        document.getElementById('eventDescription').value = '';
        document.getElementById('eventDate').value = '';
        document.getElementById('eventVenue').value = '';
        document.getElementById('eventCapacity').value = '100';
        
        // Switch to my events tab
        switchTab('myevents');
        
    } catch (error) {
        alert('Failed to submit event request');
    } finally {
        btnText.style.display = 'block';
        btnSpinner.style.display = 'none';
        submitBtn.disabled = false;
    }
}