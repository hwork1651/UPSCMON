window.UPSCMON_AI_PROXY = "https://script.google.com/macros/s/AKfycbxwMGDQWa22WpsCI-LxE36TagHGct6WvR0TZR3lW0y8wj-mKk5DLxpAXbrM4J_8hFg-dA/exec"; // Optional developer AI proxy.

// Optional administrator-managed JSON practice endpoint; never put private keys here.
window.UPSCMON_PRACTICE_ENDPOINT = "";
// HTTPS URL of administrator-hosted research gateway; no user API key.
window.UPSCMON_RESEARCH_ENDPOINT = "";

window.UPSCMON_STUDY_ENDPOINT = "https://script.google.com/macros/s/AKfycbyzDlkwNiJus7VtyFuJazvjKQJo0DdnAR-FG1reCiwacN3ED32uPzS4JxUTtcxWGfI/exec";

// Public content endpoint: identical in Admin and User builds. Install ContentSync.gs in this Apps Script deployment.
// Leave empty to use DEFAULT_APPS_SCRIPT_OTP_URL. Change here (in both builds), not in local device settings.
window.UPSCMON_CONTENT_ENDPOINT = "https://script.google.com/macros/s/AKfycbzOV6g9S7rOBgi5EG-SMUVguxLLJOXEV9LZK81Fmek-MvDI7x_r49IKhV4RZcRTYJuHbQ/exec";
// Standalone Developer repo publishes the corresponding User app's verified release, not its own shell.
window.UPSCMON_USER_APP_URL = /\/UPSCMON-DEVLOPER(?:\/|$)/i.test(location.pathname) ? "https://hwork1651.github.io/UPSCMON/" : "";
