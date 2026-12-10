# Forensics Solutions
React and GSAP website for ALM-SFS. Run `npm ci` and `npm run dev` for development. Run `npm run build` to generate the GitHub Pages site in `docs/`. The production base path is `/Forensics-Solutions-/`. Hash routes work with direct links and refreshes on Pages.

Service cards carry the service name to the enquiry form. Until a client inbox is supplied, visitors can download an enquiry draft locally. Set the public build variable `VITE_ENQUIRY_EMAIL` to the approved inbox and rebuild to enable a prefilled email handoff. Visitors send their message in their own mail app. Articles are pending client content.
