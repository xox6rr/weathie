// ========================================
// THEME MANAGER - WEATHIE V2.0
// ========================================

class ThemeManager {
    constructor() {
        this.storageKey = 'weathie_theme';
        this.currentTheme = this.loadTheme();
        this.applyTheme(this.currentTheme);
    }

    // Load theme from localStorage or detect system preference
    loadTheme() {
        const saved = localStorage.getItem(this.storageKey);

        if (saved) {
            return saved;
        }

        // Detect system preference
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            return 'dark';
        }

        return 'light';
    }

    // Save theme to localStorage
    saveTheme(theme) {
        localStorage.setItem(this.storageKey, theme);
        this.currentTheme = theme;
    }

    // Apply theme to document
    applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        this.currentTheme = theme;
        this.updateThemeButton();
    }

    // Toggle between light and dark
    toggleTheme() {
        const newTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        this.saveTheme(newTheme);
        this.applyTheme(newTheme);

        // Add transition class for smooth theme change
        document.body.classList.add('theme-transitioning');
        setTimeout(() => {
            document.body.classList.remove('theme-transitioning');
        }, 300);

        return newTheme;
    }

    // Update theme toggle button
    updateThemeButton() {
        const themeBtn = document.getElementById('themeToggleBtn');
        if (!themeBtn) return;

        if (this.currentTheme === 'dark') {
            themeBtn.innerHTML = '<i class="fas fa-sun"></i>';
            themeBtn.title = 'Switch to light mode';
        } else {
            themeBtn.innerHTML = '<i class="fas fa-moon"></i>';
            themeBtn.title = 'Switch to dark mode';
        }
    }

    // Get current theme
    getCurrentTheme() {
        return this.currentTheme;
    }
}

// Initialize theme manager
const themeManager = new ThemeManager();

// Listen for system theme changes
if (window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
        // Only auto-switch if user hasn't manually set a preference
        const userPreference = localStorage.getItem('weathie_theme');
        if (!userPreference) {
            themeManager.applyTheme(e.matches ? 'dark' : 'light');
        }
    });
}

console.log('Theme Manager loaded - Current theme:', themeManager.getCurrentTheme());
