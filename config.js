/**
 * Christmas Pixel World — Frontend Configuration
 * ------------------------------------------------
 * Only public Web App settings belong here.
 * NEVER put spreadsheet IDs, Drive folder IDs, passwords, or private tokens here.
 */
window.CHRISTMAS_CONFIG = {
  // Paste your deployed Google Apps Script Web App URL here:
  // Example: "https://script.google.com/macros/s/AKfycb.../exec"
  APPS_SCRIPT_URL: "https://script.google.com/macros/s/AKfycbwFi13DZXNjEPl9rIXGnk8GYXt11AxKaBtS6N6lnyIUzBCWhiK9a9PfjNoH3tcek2Ov/exec",

  // Application metadata
  APP_NAME: "A Little Christmas Gift for You ♡",
  APP_VERSION: "1.0.0",

  // Canvas & upload constraints (must stay within Apps Script limits)
  CANVAS_SIZE: 500,
  MAX_IMAGE_BYTES: 2 * 1024 * 1024, // 2 MB PNG limit
  REQUEST_TIMEOUT_MS: 25000,

  // Local test mode note:
  // Leave APPS_SCRIPT_URL empty until you deploy Code.gs.
  // When empty, the UI will clearly inform you that backend storage is not connected yet
  // and will never falsely claim a drawing was saved to Google Drive.
  DEBUG: false
};
