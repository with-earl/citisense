// Web app manifest: name, colours and icons for "Add to Home Screen".
export default function manifest() {
  return {
    name: 'CitiSense',
    short_name: 'CitiSense',
    description: 'Raise and track civic concerns in Urdaneta.',
    start_url: '/feed',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#ffffff',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
