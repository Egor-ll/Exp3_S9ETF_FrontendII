export function getBasePath() {
  return document.querySelector('base')?.getAttribute('href') || '/';
}

export function apiPath(path) {
  const base = getBasePath().replace(/\/+$/, '');
  return `${base}/${path.replace(/^\/+/, '')}`;
}
