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


## Add the photo gallery
Add up to six JPG photographs inside `assets` using these exact names: `gallery-01.jpg` through `gallery-06.jpg`. The gallery is responsive and photos open in a lightbox.

## Add background music
Add your MP3 to `assets` and name it `background-song.mp3`. The floating Play our song button starts and pauses it, and the track loops. Browsers generally block autoplay with sound until a visitor taps a control, so the visitor must press Play. Only use music you have permission to share publicly.

## Publish your changes
Upload the updated `index.html`, `styles.css`, `script.js`, and `README.md` to your existing GitHub repository. Upload your photos and MP3 into its `assets` folder. Commit to `main`; Vercel will automatically redeploy.
