export default function sitemap() {
  const baseUrl = 'https://suapdf.com';

  const tools = [
    '/edit-pdf',
    '/merge-pdf',
    '/split-pdf',
    '/compress-pdf',
    '/pdf-to-jpg',
    '/jpg-to-pdf',
    '/rotate-pdf',
    '/delete-pages',
    '/watermark-pdf',
    '/reorder-pdf',
    '/protect-pdf',
  ];

  const legalPages = [
    '/chinh-sach-bao-mat',
    '/dieu-khoan-su-dung',
  ];

  const now = new Date();

  return [
    {
      url: baseUrl,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    ...tools.map((tool) => ({
      url: `${baseUrl}${tool}`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    })),
    ...legalPages.map((page) => ({
      url: `${baseUrl}${page}`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.3,
    })),
  ];
}
