import { Router } from 'express'
import Product from '../models/Product.js'

const router = Router()

router.get('/robots.txt', (req, res) => {
  const baseUrl = process.env.CLIENT_URL || 'https://demonz.lk'
  res.type('text/plain')
  res.send(`User-agent: *
Allow: /
Disallow: /admin
Disallow: /payment
Disallow: /checkout
Disallow: /cart

Sitemap: ${baseUrl}/sitemap.xml
`)
})

router.get('/sitemap.xml', async (req, res) => {
  try {
    const baseUrl = process.env.CLIENT_URL || 'https://demonz.lk'
    const products = await Product.find({}, 'slug updatedAt').sort({ createdAt: -1 }).lean()

    const staticPages = [
      { loc: '/', priority: '1.0', changefreq: 'weekly' },
      { loc: '/shop', priority: '0.9', changefreq: 'daily' },
      { loc: '/customize', priority: '0.7', changefreq: 'monthly' },
    ]

    const today = new Date().toISOString().split('T')[0]

    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n'
    xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'

    for (const page of staticPages) {
      xml += `  <url>\n    <loc>${baseUrl}${page.loc}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${page.changefreq}</changefreq>\n    <priority>${page.priority}</priority>\n  </url>\n`
    }

    for (const product of products) {
      const lastmod = product.updatedAt ? new Date(product.updatedAt).toISOString().split('T')[0] : today
      xml += `  <url>\n    <loc>${baseUrl}/product/${product.slug}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>\n  </url>\n`
    }

    xml += '</urlset>'
    res.header('Content-Type', 'application/xml')
    res.send(xml)
  } catch (err) {
    res.status(500).send('Error generating sitemap')
  }
})

export default router
