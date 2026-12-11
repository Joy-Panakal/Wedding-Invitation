# Nancy & Alwyn | Wedding Invitation Website

A responsive static wedding invitation built with HTML, CSS and vanilla JavaScript. No build step or framework is required.

## Preview locally
Open `index.html` in a browser. For a local development server, use the VS Code Live Server extension.

## Before publishing
1. Open `script.js`.
2. Replace `YOUR_EMAIL_ADDRESS` in `RSVP_EMAIL` with the email address that should receive RSVP messages.
3. Review the event dates. The supplied PDF has a date inconsistency: the main invitation and Save the Date show 27 January 2027, while the Wedding entry on page 3 says 27 July 2027. The website preserves both printed dates. The countdown currently follows 27 January 2027 at 8:00 PM, matching the main invitation.

## Deploy to GitHub and Vercel
1. Create a GitHub repository, for example `nancy-alwyn-wedding`.
2. Upload `index.html`, `styles.css`, `script.js`, and this README.
3. In Vercel, choose **Add New → Project**, import the GitHub repository.
4. Framework Preset: **Other**. Build Command: leave empty. Output Directory: `.`.
5. Click **Deploy**. Vercel will provide a live URL.
6. Future GitHub pushes will trigger automatic redeployments.

## Notes
- Google Fonts are loaded online. A system-font fallback is included.
- The map button opens a Google Maps search for the venue.
- RSVP uses the visitor's email application to prepare a message. It does not store guest data on a server.
- All text and dates are reproduced from the supplied invitation. Please proofread before sharing publicly.
