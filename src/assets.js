// Builds a URL for a file in public/assets/. BASE_URL is '/WashU-Life-Simulator/'
// on GitHub Pages and '/' in dev, so paths work in both.
export const asset = (path) => `${import.meta.env.BASE_URL}assets/${path}`;
