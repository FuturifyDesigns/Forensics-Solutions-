# Forensics Solutions

React and GSAP website for ALM-SFS. Run `npm ci` and `npm run dev` for development. Run `npm run build` to publish static assets into `docs/`.

Production is served at `forensicssolutions.co.bw` (root base path). Clean path routes like `/about` and `/contact` work with direct links and refreshes.

Service cards carry the service name to the enquiry form. Until a client inbox is supplied, visitors can download an enquiry draft locally. Set the public build variable `VITE_ENQUIRY_EMAIL` to the approved inbox and rebuild to enable a prefilled email handoff. Visitors send their message in their own mail app. Articles are pending client content.
