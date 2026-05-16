import { useEffect } from 'react'

const ORG_ID = 'https://demonz.lk#organization'
const WEBSITE_ID = 'https://demonz.lk#website'

export function OrganizationSchema() {
  useEffect(() => {
    const script = document.createElement('script')
    script.type = 'application/ld+json'
    script.id = 'schema-organization'
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Organization',
      '@id': ORG_ID,
      name: 'DEMONZ.LK',
      url: 'https://demonz.lk',
      logo: 'https://demonz.lk/logo.png',
      description: 'WEAR YOUR IDENTITY with premium Sri Lankan streetwear and custom apparel.',
      address: { '@type': 'PostalAddress', addressCountry: 'LK' },
      sameAs: ['https://instagram.com/demonz.lk'],
    })
    document.head.appendChild(script)
    return () => script.remove()
  }, [])
  return null
}

export function WebsiteSchema() {
  useEffect(() => {
    const script = document.createElement('script')
    script.type = 'application/ld+json'
    script.id = 'schema-website'
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': WEBSITE_ID,
      url: 'https://demonz.lk',
      name: 'DEMONZ.LK',
      description: 'WEAR YOUR IDENTITY with premium Sri Lankan streetwear and custom apparel.',
      publisher: { '@id': ORG_ID },
      potentialAction: {
        '@type': 'SearchAction',
        target: { '@type': 'EntryPoint', urlTemplate: 'https://demonz.lk/shop?search={search_term_string}' },
        'query-input': 'required name=search_term_string',
      },
    })
    document.head.appendChild(script)
    return () => script.remove()
  }, [])
  return null
}

export function BreadcrumbSchema({ items }) {
  useEffect(() => {
    if (!items?.length) return
    const script = document.createElement('script')
    script.type = 'application/ld+json'
    script.id = 'schema-breadcrumb'
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: items.map((item, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: item.name,
        item: item.url,
      })),
    })
    document.head.appendChild(script)
    return () => script.remove()
  }, [items])
  return null
}

export function ProductSchema({ product, url }) {
  useEffect(() => {
    if (!product) return
    const script = document.createElement('script')
    script.type = 'application/ld+json'
    script.id = 'schema-product'
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.title,
      description: product.description,
      image: product.images,
      sku: product.slug,
      brand: { '@type': 'Brand', name: 'DEMONZ.LK' },
      offers: {
        '@type': 'Offer',
        url,
        priceCurrency: 'LKR',
        price: product.price,
        availability: product.stock > 0
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
        itemCondition: 'https://schema.org/NewCondition',
        seller: { '@type': 'Organization', '@id': ORG_ID },
      },
      ...(product.rating && {
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: product.rating,
          bestRating: 5,
          ratingCount: product.rating * 10,
        },
      }),
    })
    document.head.appendChild(script)
    return () => script.remove()
  }, [product, url])
  return null
}
