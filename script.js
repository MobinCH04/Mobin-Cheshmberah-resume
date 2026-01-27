// frontend/script.js
class ResumeApp {
    constructor() {
        this.backendUrl = 'http://localhost:8000';  // آدرس FastAPI
        this.ws = null;
        this.init();
    }

    async init() {
        this.setupWebSocket();
        this.setupProjectForm();
        this.updateOnlineCount();
    }

    setupWebSocket() {
        const wsUrl = `ws://localhost:8000/ws`;
        this.ws = new WebSocket(wsUrl);

        this.ws.onmessage = (event) => {
            const data = JSON.parse(event.data);
            if (data.type === 'online_count') {
                this.updateOnlineDisplay(data.count);
            }
        };

        this.ws.onerror = (error) => {
            console.log('WebSocket error, using REST API fallback');
            this.fetchOnlineCountPeriodically();
        };
    }

    async fetchOnlineCountPeriodically() {
        setInterval(async () => {
            try {
                const response = await fetch(`${this.backendUrl}/api/online-count`);
                const data = await response.json();
                this.updateOnlineDisplay(data.online_count);
            } catch (error) {
                this.updateOnlineDisplay('N/A');
            }
        }, 5000);
    }

    updateOnlineDisplay(count) {
        const displayElement = document.getElementById('online-count');
        if (displayElement) {
            displayElement.textContent = count;
        }
    }

    async updateOnlineCount() {
        try {
            const response = await fetch(`${this.backendUrl}/api/online-count`);
            const data = await response.json();
            this.updateOnlineDisplay(data.online_count);
        } catch (error) {
            console.log('Could not fetch online count');
        }
    }

    setupProjectForm() {
        const form = document.getElementById('project-request-form');
        if (!form) return;

        form.addEventListener('submit', async (e) => {
            e.preventDefault();

            const formData = {
                name: document.getElementById('name').value,
                email: document.getElementById('email').value,
                project_type: document.getElementById('project-type').value,
                budget: document.getElementById('budget').value,
                timeline: document.getElementById('timeline').value,
                description: document.getElementById('description').value,
                experience_level: document.getElementById('experience-level').value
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
                    alert('درخواست شما با موفقیت ثبت شد!');
                    form.reset();
                } else {
                    alert('خطا در ثبت درخواست. لطفاً دوباره تلاش کنید.');
                }
            } catch (error) {
                alert('خطا در ارتباط با سرور.');
            }
        });
    }
}

// شروع برنامه وقتی صفحه لود شد
document.addEventListener('DOMContentLoaded', () => {
    new ResumeApp();
});