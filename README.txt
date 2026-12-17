SuluSU Clinic — Patient Record & Appointment System
==================================================

This project is a file-structure refactor of the supplied single-file HTML application.
The original HTML IDs/classes, styling, JavaScript logic, localStorage keys/schema,
demo accounts, and feature implementations have been retained.

Run:
1. Extract the ZIP.
2. Open index.html in a modern browser. The scripts are classic deferred scripts
   (not ES modules) so the app remains compatible with direct local-file opening
   without a server or build step.
3. Data remains in browser LocalStorage on the same device/browser.

Demo accounts:
- admin / admin123
- doctor / doctor123
- nurse / nurse123
- patient / patient123

Important:
- This is a frontend-only demo application. Credentials and records are stored
  locally in the browser and are not suitable for real patient data or production
  deployment without proper security, authentication, backups, and privacy controls.
- Existing LocalStorage data is preserved by retaining the original storage keys
  and database version.
- assets/images is provided for future image assets; profile images continue to
  be stored as resized data URLs as in the original implementation.

The source was reorganized into ordered classic JavaScript files. The application
uses shared top-level declarations from the original script, so keep the script
order in index.html unchanged unless you also refactor dependencies.
