import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

const SITE_NAME = 'DEMONZ.LK'
const DEFAULT_DESC = 'WEAR YOUR IDENTITY with premium streetwear and custom apparel made for bold self-expression.'
const DEFAULT_OG_IMAGE = 'https://lh3.googleusercontent.com/aida-public/AB6AXuC8Cj-s-jE-5W_WaWmkDwFsnD81JDKR7BuagR9BlgIi4Yc5bHgzNenr4JaK9lCUcP9r8sdxjnZ6NJDEterP9Nq4aUv9z2cKWCkwE-az6f8sIepLhbwSj26T_editgFRL02NmSNiVa-fVNnkgxLQlDgGNLfJVX0RHSM-0dw9KdNwu6nKCh7jugSpy3nPR-wSRTiOT1hnn6YAg3dhk6CKhm85rrHlf-wMSpgpY7oYVgdwTDXLr60VbcfMvmhwbRlKy8yerr_UFLyqq3Q'

function setMeta(name, content) {
  if (!content) return
  let el = document.querySelector(`meta[name="${name}"], meta[property="${name}"]`)
  if (!el) {
    el = document.createElement('meta')
    if (name.startsWith('og:') || name.startsWith('twitter:')) {
      el.setAttribute('property', name)
    } else {
      el.setAttribute('name', name)
    }
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function removeMeta(name) {
  const el = document.querySelector(`meta[name="${name}"], meta[property="${name}"]`)
  if (el) el.remove()
}

export default function SEO({
  title,
  description = DEFAULT_DESC,
  ogImage = DEFAULT_OG_IMAGE,
  ogType = 'website',
  noIndex = false,
}) {
  const location = useLocation()
  const url = `https://demonz.lk${location.pathname}`
  const fullTitle = title ? `${title} | ${SITE_NAME}` : `${SITE_NAME} — ${DEFAULT_DESC}`

  useEffect(() => {
    document.title = fullTitle
    setMeta('description', description)
    setMeta('og:title', fullTitle)
    setMeta('og:description', description)
    setMeta('og:image', ogImage)
    setMeta('og:url', url)
    setMeta('og:type', ogType)
    setMeta('og:site_name', SITE_NAME)
    setMeta('twitter:card', 'summary_large_image')
    setMeta('twitter:title', fullTitle)
    setMeta('twitter:description', description)
    setMeta('twitter:image', ogImage)

    if (noIndex) {
      setMeta('robots', 'noindex, nofollow')
    }

    setMeta('canonical', url)
    const link = document.querySelector('link[rel="canonical"]') || (() => {
      const l = document.createElement('link')
      l.setAttribute('rel', 'canonical')
      document.head.appendChild(l)
      return l
    })()
    link.setAttribute('href', url)

    return () => {
      document.title = SITE_NAME
      removeMeta('og:title')
      removeMeta('og:description')
      removeMeta('og:image')
      removeMeta('og:url')
      removeMeta('twitter:title')
      removeMeta('twitter:description')
      removeMeta('twitter:image')
      if (noIndex) removeMeta('robots')
    }
  }, [fullTitle, description, ogImage, url, ogType, noIndex])

  return null
}
