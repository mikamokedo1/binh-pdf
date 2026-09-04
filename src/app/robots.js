export default function robots() {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/*/editor',
      ],
    },
    sitemap: 'https://suapdf.com/sitemap.xml',
  };
}
