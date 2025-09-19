export function generateFavicon() {
  const svg = `
    <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#3B82F6" />
          <stop offset="50%" stop-color="#8B5CF6" />
          <stop offset="100%" stop-color="#EC4899" />
        </linearGradient>
      </defs>
      
      <circle cx="50" cy="50" r="48" fill="url(#bg)" />
      <circle cx="25" cy="25" r="4" fill="white" opacity="0.9" />
      <circle cx="75" cy="25" r="4" fill="white" opacity="0.9" />
      <circle cx="25" cy="75" r="4" fill="white" opacity="0.9" />
      <circle cx="75" cy="75" r="4" fill="white" opacity="0.9" />
      <line x1="25" y1="25" x2="50" y2="50" stroke="white" stroke-width="2" opacity="0.8" />
      <line x1="75" y1="25" x2="50" y2="50" stroke="white" stroke-width="2" opacity="0.8" />
      <line x1="25" y1="75" x2="50" y2="50" stroke="white" stroke-width="2" opacity="0.8" />
      <line x1="75" y1="75" x2="50" y2="50" stroke="white" stroke-width="2" opacity="0.8" />
      <circle cx="50" cy="50" r="10" fill="white" opacity="0.95" />
      <text x="50" y="55" text-anchor="middle" fill="#3B82F6" font-family="Arial, sans-serif" font-size="10" font-weight="bold">MCP</text>
    </svg>
  `;

  return svg;
}

export default generateFavicon;
