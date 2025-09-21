// Utility functions for page navigation and URL management
export function createPageUrl(pageName, params = {}) {
  const baseUrl = window.location.origin
  const queryString = new URLSearchParams(params).toString()
  const query = queryString ? `?${queryString}` : ''
  
  switch (pageName) {
    case 'Home':
      return `${baseUrl}/${query}`
    case 'CreatePost':
      return `${baseUrl}/create-post${query}`
    case 'PostDetail':
      return `${baseUrl}/post${query}`
    case 'Profile':
      return `${baseUrl}/profile${query}`
    default:
      return `${baseUrl}/${pageName.toLowerCase()}${query}`
  }
}

export function getPageFromUrl() {
  const path = window.location.pathname
  const search = window.location.search
  
  if (path === '/' || path === '') return 'Home'
  if (path === '/create-post') return 'CreatePost'
  if (path === '/post') return 'PostDetail'
  if (path === '/profile') return 'Profile'
  
  return 'Home'
}

export function getUrlParams() {
  return new URLSearchParams(window.location.search)
}

export function setUrlParam(key, value) {
  const url = new URL(window.location)
  url.searchParams.set(key, value)
  window.history.replaceState({}, '', url)
}

export function removeUrlParam(key) {
  const url = new URL(window.location)
  url.searchParams.delete(key)
  window.history.replaceState({}, '', url)
}
