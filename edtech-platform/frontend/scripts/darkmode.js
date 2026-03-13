document.addEventListener('DOMContentLoaded', () => {
    const themeToggleBtn = document.getElementById('theme-toggle');
    const body = document.body;

    // Check System Preferences or LocalStorage
    const savedTheme = localStorage.getItem('color-theme');
    
    if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        body.classList.replace('light-mode', 'dark-mode');
        themeToggleBtn.textContent = '☀️';
    }

    // Toggle logic
    themeToggleBtn.addEventListener('click', () => {
        if (body.classList.contains('dark-mode')) {
            body.classList.replace('dark-mode', 'light-mode');
            localStorage.setItem('color-theme', 'light');
            themeToggleBtn.textContent = '🌙';
        } else {
            body.classList.replace('light-mode', 'dark-mode');
            localStorage.setItem('color-theme', 'dark');
            themeToggleBtn.textContent = '☀️';
        }
    });
});
