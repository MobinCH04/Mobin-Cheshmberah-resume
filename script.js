
class ResumeApp {
    constructor() {
        // آدرس ngrok 
        this.backendUrl = 'https://nonpalpable-unpetrified-carman.ngrok-free.dev';
        this.onlineCount = 1;

        console.log('🚀 Resume App Initialized');
        console.log('📡 Backend URL:', this.backendUrl);

        this.init();
    }

    async init() {
        console.log('🔧 Setting up application...');

        // غیرفعال کردن WebSocket روی GitHub Pages

        // فقط از REST API استفاده می‌کنیم

        // تست اتصال
        await this.testConnection();

        // تنظیم فرم
        this.setupProjectForm();

        // آپدیت اولیه
        await this.updateOnlineCount();

        // هر 10 ثانیه آپدیت کن
        setInterval(() => this.updateOnlineCount(), 10000);
    }

    async testConnection() {
        try {
            console.log('🔄 Testing connection...');


            // تست با GET request ساده
            const response = await fetch(`${this.backendUrl}/health`, {
                method: 'GET',
                headers: {
                    'Accept': 'application/json'
                }
            });

            console.log('Response status:', response.status);

            if (response.ok) {
                const data = await response.json();
                console.log('✅ Backend connected:', data);
                this.updateAPIIndicator('online');
                return true;
            } else {
                console.warn('⚠️ Backend error:',

response.status);
                this.updateAPIIndicator('offline');
                return false;
            }
        } catch (error) {
            console.error('❌ Connection failed:', error);
            this.updateAPIIndicator('offline');
            return false;
        }
    }

    async updateOnlineCount() {
        try {
            console.log('🔄 Fetching online count...');

            // فقط GET request بفرست
            const response = await fetch(`${this.backendUrl}/api/online-count`, {
                method: 'GET',  // فقط GET

                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json'
                },
                // اضافه کردن cache: 'no-cache' برای جلوگیری از کش
                cache: 'no-cache'
            });

            console.log('Online count response status:', response.status);

            if (response.ok) {
                const data = await response.json();
                console.log('✅ Online count:', data);

                // نمایش در صفحه
                this.updateOnlineDisplay(data.online_count

 || 1);
                this.updateAPIIndicator('online');
            } else {
                console.warn('⚠️ Failed to get online count:', response.status);
                // استفاده از مقدار قبلی
                this.updateOnlineDisplay(this.onlineCount);
            }
        } catch (error) {
            console.log('❌ Error fetching online count:', error.message);
            // حالت fallback
            this.onlineCount = Math.max(1, this.onlineCount);
            this.updateOnlineDisplay(this.onlineCount);
        }
    }

    updateOnlineDisplay(count) {

        const element = document.getElementById('online-count');
        if (element) {
            element.textContent = count;
            this.onlineCount = count;
        }
    }

    updateAPIIndicator(status) {
        const element = document.getElementById('api-status');
        if (!element) return;

        element.textContent = status === 'online' ? 'Online' : 'Offline';
        element.className = status === 'online' ? 'status-online' : 'status-offline';

        console.log('📊 API Status:', status);
    }

    setupProjectForm() {
        const form = document.getElementById('project-request-form');
        if (!form) {
            console.error('Form not found');
            return;
        }

        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            console.log('📤 Form submission started');

            const submitBtn = form.querySelector('.submit-btn');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>Sending...';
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
                const response = await fetch(`${this.backendUrl}/api/project-requests`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json'
                    },
                    body: JSON.stringify(formData)
                });

                console.log('Submission response:', response.status);

                if (response.ok) {
                    const result = await

response.json();
                    console.log('✅ Submission successful:', result);

                    alert('✅ Project request submitted!');
                    form.reset();

                    // آپدیت تعداد آنلاین
                    this.updateOnlineDisplay(result.online_count);

                } else {
                    console.error('❌ Submission failed:', response.status);
                    alert('⚠️ Error submitting request');
                }
            } catch (error) {
                console.error('❌ Network error:',

error);
                alert('❌ Connection error');
            } finally {
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            }
        });
    }
}

// شروع برنامه
document.addEventListener('DOMContentLoaded', () => {
    console.log('📄 DOM loaded');
    window.app = new ResumeApp();

    // دستورات تست برای console
    console.log('💡 Test commands:');
    console.log('  app.testConnection()');
    console.log('  app.updateOnlineCount()');

    console.log('  fetch("https://nonpalpable-unpetrified-carman.ngrok-free.dev/health").then(r => r.json()).then(console.log)');
});