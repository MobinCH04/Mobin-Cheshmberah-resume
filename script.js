
// Resume Application JavaScript
class ResumeApp {
    constructor() {
        // Backend configuration
        this.backendUrl = 'https://nonpalpable-unpetrified-carman.ngrok-free.dev';
        this.ws = null;
        this.onlineCount = 0;
        this.isAdmin = false;
        
        // Initialize application
        this.init();
    }

    async init() {
        // Setup all components
        this.setupWebSocket();
        this.setupProjectForm();
        this.checkBackendStatus();
        this.setupAdminFeatures();
        

        // Initial data fetch
        this.updateOnlineCount();
        
        // Check if user is admin (from localStorage)
        this.checkAdminStatus();
    }

    // ======================
    // WEBSOCKET CONNECTION
    // ======================
    setupWebSocket() {
        const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const wsUrl = `${wsProtocol}//${window.location.hostname}:8000/ws`;
        
        try {
            this.ws = new WebSocket(wsUrl);
            

            this.ws.onopen = () => {
                console.log('WebSocket connected successfully');
                this.updateAPIIndicator('online');
            };
            
            this.ws.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);
                    if (data.type === 'online_count') {
                        this.updateOnlineDisplay(data.count);
                    }
                } catch (error) {
                    console.error('Error parsing WebSocket message:', error);
                }
            };
            

            this.ws.onerror = (error) => {
                console.log('WebSocket connection error, using REST API fallback');
                this.updateAPIIndicator('offline');
                this.fetchOnlineCountPeriodically();
            };
            
            this.ws.onclose = () => {
                console.log('WebSocket disconnected');
                this.updateAPIIndicator('offline');
                // Try to reconnect after 5 seconds
                setTimeout(() => this.setupWebSocket(), 5000);
            };
        } catch (error) {
            console.log('WebSocket not available, using REST API only');
            this.fetchOnlineCountPeriodically();

        }
    }

    // ======================
    // ONLINE COUNT MANAGEMENT
    // ======================
    async updateOnlineCount() {
        try {
            const response = await fetch(`${this.backendUrl}/api/online-count`);
            if (response.ok) {
                const data = await response.json();
                this.updateOnlineDisplay(data.online_count);
                this.updateAPIIndicator('online');
            } else {
                this.updateAPIIndicator('offline');
            }
        } catch (error) {

            this.updateAPIIndicator('offline');
            console.log('Could not fetch online count from REST API');
        }
    }

    updateOnlineDisplay(count) {
        const displayElement = document.getElementById('online-count');
        if (displayElement) {
            // Add animation class
            displayElement.classList.add('online-update');
            displayElement.textContent = count;
            
            // Remove animation class after animation completes
            setTimeout(() => {
                displayElement.classList.remove('online-update');
            }, 500);
        }
    }

    fetchOnlineCountPeriodically() {
        // Fetch every 10 seconds if WebSocket fails
        setInterval(() => {
            if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
                this.updateOnlineCount();
            }
        }, 10000);
    }

    // ======================
    // PROJECT FORM HANDLING
    // ======================
    setupProjectForm() {
        const form = 

document.getElementById('project-request-form');
        if (!form) return;

        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            // Disable submit button to prevent double submission
            const submitBtn = form.querySelector('.submit-btn');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Submitting...';
            submitBtn.disabled = true;
            
            const formData = {
                name: 

document.getElementById('name').value.trim(),
                email: document.getElementById('email').value.trim(),
                project_type: document.getElementById('project-type').value,
                budget: document.getElementById('budget').value,
                timeline: document.getElementById('timeline').value,
                description: document.getElementById('description').value.trim(),
                experience_level: document.getElementById('experience-level').value,
                additional_info: document.getElementById('additional-info').value.trim()

            };

            try {
                const response = await fetch(`${this.backendUrl}/api/project-requests`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(formData)
                });

                if (response.ok) {
                    const result = await response.json();
                    this.showNotification('Project request submitted successfully! I\'ll get back to you soon.', 'success');
                    form.reset();
                    

                    // If admin is logged in, refresh requests list
                    if (this.isAdmin) {
                        this.fetchProjectRequests();
                    }
                } else {
                    this.showNotification('Error submitting request. Please try again.', 'error');
                }
            } catch (error) {
                this.showNotification('Network error. Please check your connection.', 'error');
            } finally {
                // Re-enable submit button
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            }
        });

    }

    // ======================
    // ADMIN FEATURES
    // ======================
    setupAdminFeatures() {
        // Check for admin token in URL (for demo purposes)
        const urlParams = new URLSearchParams(window.location.search);
        const adminToken = urlParams.get('admin');
        
        if (adminToken === 'demo') {
            localStorage.setItem('admin_demo', 'true');
            this.isAdmin = true;
            this.showAdminPanel();
        }
        

        // Check localStorage
        if (localStorage.getItem('admin_demo') === 'true') {
            this.isAdmin = true;
            this.showAdminPanel();
        }
    }

    checkAdminStatus() {
        // In a real app, this would verify with the backend
        // For demo, we just check localStorage
        if (localStorage.getItem('admin_token')) {
            this.isAdmin = true;
            this.showAdminPanel();
        }
    }

    showAdminPanel() {
        const adminLink = document.getElementById('admin-link');
        if (adminLink) {
            adminLink.style.display = 'block';
        }
    }

    async fetchProjectRequests() {
        if (!this.isAdmin) return;
        
        try {
            const token = localStorage.getItem('admin_token');
            const response = await fetch(`${this.backendUrl}/api/project-requests`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            

            if (response.ok) {
                const requests = await response.json();
                console.log('Project requests:', requests);
                // You could display these in a modal or separate section
            }
        } catch (error) {
            console.error('Error fetching project requests:', error);
        }
    }

    // ======================
    // UTILITY FUNCTIONS
    // ======================
    async checkBackendStatus() {
        try {
            const response = await fetch(`${this.backendUrl}/api/online-count`, {

                method: 'HEAD',
                mode: 'no-cors'
            });
            this.updateAPIIndicator('online');
        } catch (error) {
            this.updateAPIIndicator('offline');
        }
    }

    updateAPIIndicator(status) {
        const apiStatus = document.getElementById('api-status');
        if (!apiStatus) return;
        
        apiStatus.textContent = status === 'online' ? 'Online' : 'Offline';
        apiStatus.className = status === 'online' ? 'status-online' : 'status-offline';
        
        if (status === 'online') {
            apiStatus.innerHTML += ' <iclass="fas fa-check-circle"></i>';
        } else {
            apiStatus.innerHTML += ' <i class="fas fa-times-circle"></i>';
        }
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
            <span>${message}</span>
            <button onclick="this.parentElement.remove()">&times;</button>

        `;
        
        // Add styles
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#28a745' : '#dc3545'};
            color: white;
            padding: 15px 20px;
            border-radius: 8px;
            display: flex;
            align-items: center;
            gap: 10px;
            z-index: 1000;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            animation: slideIn 0.3s ease;
        `;
        

        document.body.appendChild(notification);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 5000);
    }

    // Add CSS for notification animation
    addNotificationStyles() {
        if (!document.getElementById('notification-styles')) {
            const style = document.createElement('style');
            style.id = 'notification-styles';
            style.textContent = `
                @keyframes slideIn {

                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                
                .notification button {
                    background: none;
                    border: none;
                    color: white;
                    font-size: 20px;
                    cursor: pointer;
                    margin-left: 10px;
                }
            `;
            document.head.appendChild(style);
        }
    }
}

// Initialize application when DOM is loaded

document.addEventListener('DOMContentLoaded', () => {
    const app = new ResumeApp();
    window.resumeApp = app; // Make available globally for debugging
    
    // Add notification styles
    app.addNotificationStyles();
    
    // Demo admin button (for testing)
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        const demoBtn = document.createElement('button');
        demoBtn.textContent = 'DEMO: Show Admin Panel';
        demoBtn.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;

            background: #0077b6;
            color: white;
            border: none;
            padding: 10px 15px;
            border-radius: 5px;
            cursor: pointer;
            z-index: 1000;
            font-size: 12px;
        `;
        demoBtn.onclick = () => {
            localStorage.setItem('admin_demo', 'true');
            window.location.reload();
        };
        document.body.appendChild(demoBtn);
    }
});
