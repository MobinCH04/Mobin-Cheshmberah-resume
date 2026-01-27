class ResumeApp {
    constructor() {
        // آدرس بک‌اند (ngrok)
        this.backendUrl = 'https://nonpalpable-unpetrified-carman.ngrok-free.dev';

        this.onlineCount = 1;
        this.apiOnline = false;

        console.log('🚀 Resume App Initialized');
        console.log('📡 Backend URL:', this.backendUrl);

        this.init();
    }

    async init() {
        console.log('🔧 Initializing application...');

        // تست اتصال اولیه
        await this.testConnection();

        // تنظیم فرم درخواست
        this.setupProjectForm();

        // آپدیت اولیه تعداد کاربران
        await this.updateOnlineCount();

        // هر 10 ثانیه آپدیت کن
        setInterval(() => {
            this.updateOnlineCount();
        }, 10000);
    }

    // ---------------- API CONNECTION TEST ----------------
    async testConnection() {
        try {
            console.log('🔄 Testing backend connection...');

            const response = await fetch(`${this.backendUrl}/health`, {
                method: 'GET',
                headers: { 'Accept': 'application/json' },
                cache: 'no-store'
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const data = await response.json();
            console.log('✅ Backend is reachable:', data);

            this.apiOnline = true;
            this.updateAPIIndicator('online');
            return true;

        } catch (error) {
            console.warn('⚠️ Health check failed:', error.message);

            // وضعیت رو فوراً offline نکن
            this.apiOnline = false;
            this.updateAPIIndicator('offline');
            return false;
        }
    }

    // ---------------- ONLINE USERS ----------------
    async updateOnlineCount() {
        try {
            console.log('🔄 Fetching online users count...');

            const response = await fetch(`${this.backendUrl}/api/online-count`, {
                method: 'GET',
                headers: { 'Accept': 'application/json' },
                cache: 'no-store'
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const data = await response.json();
            console.log('👥 Online users:', data);

            this.onlineCount = data.online_count || 1;
            this.updateOnlineDisplay(this.onlineCount);

            // اگر این endpoint جواب داد → API آنلاین
            this.apiOnline = true;
            this.updateAPIIndicator('online');

        } catch (error) {
            console.warn('⚠️ Online count failed:', error.message);

            // fallback بدون تغییر وضعیت API
            this.updateOnlineDisplay(this.onlineCount || 1);
        }
    }

    // ---------------- UI UPDATES ----------------
    updateOnlineDisplay(count) {
        const element = document.getElementById('online-count');
        if (element) {
            element.textContent = count;
        }
    }

    updateAPIIndicator(status) {
        const element = document.getElementById('api-status');
        if (!element) return;

        element.textContent = status === 'online' ? 'Online' : 'Offline';
        element.className =
            status === 'online' ? 'status-online' : 'status-offline';

        console.log('📊 API Status:', status);
    }

    // ---------------- PROJECT FORM ----------------
    setupProjectForm() {
        const form = document.getElementById('project-request-form');
        if (!form) {
            console.error('❌ Project form not found');
            return;
        }

        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            console.log('📤 Submitting project request...');

            const submitBtn = form.querySelector('.submit-btn');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML =
                '<i class="fas fa-spinner fa-spin"></i> Sending...';
            submitBtn.disabled = true;

            const formData = {
                name: document.getElementById('name').value.trim(),
                email: document.getElementById('email').value.trim(),
                project_type: document.getElementById('project-type').value,
                budget: document.getElementById('budget').value,
                timeline: document.getElementById('timeline').value,
                description: document.getElementById('description').value.trim(),
                experience_level:
                    document.getElementById('experience-level').value
            };

            try {
                const response = await fetch(
                    `${this.backendUrl}/api/project-requests`,
                    {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Accept': 'application/json'
                        },
                        body: JSON.stringify(formData)
                    }
                );

                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}`);
                }

                const result = await response.json();
                console.log('✅ Request submitted:', result);

                alert('✅ Project request submitted successfully!');
                form.reset();

                // آپدیت تعداد آنلاین
                if (result.online_count) {
                    this.updateOnlineDisplay(result.online_count);
                }

                this.apiOnline = true;
                this.updateAPIIndicator('online');

            } catch (error) {
                console.error('❌ Submission failed:', error.message);
                alert('❌ Failed to submit project request');
            } finally {
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            }
        });
    }
}

// ---------------- APP START ----------------
document.addEventListener('DOMContentLoaded', () => {
    console.log('📄 DOM loaded');
    window.app = new ResumeApp();

    console.log('💡 Debug helpers:');
    console.log('  app.testConnection()');
    console.log('  app.updateOnlineCount()');
});
