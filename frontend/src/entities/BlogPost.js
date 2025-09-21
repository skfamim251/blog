// Mock BlogPost entity for base44 integration
class BlogPost {
  static async create(postData) {
    // Mock implementation - replace with actual base44 integration
    const newPost = {
      id: Date.now().toString(),
      ...postData,
      created_date: new Date().toISOString(),
      updated_date: new Date().toISOString(),
      status: postData.status || 'published'
    }
    
    console.log('Creating blog post:', newPost)
    await new Promise(resolve => setTimeout(resolve, 500))
    return newPost
  }

  static async filter(filters = {}, sort = null) {
    // Mock implementation - replace with actual base44 integration
    const mockPosts = [
      {
        id: '1',
        title: 'Getting Started with React',
        content: '<p>React is a powerful JavaScript library for building user interfaces...</p>',
        excerpt: 'Learn the basics of React and how to build modern web applications.',
        author_name: 'John Doe',
        created_by: 'user@example.com',
        created_date: new Date(Date.now() - 86400000).toISOString(),
        featured_image: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&h=400&fit=crop',
        tags: ['react', 'javascript', 'web-development'],
        reading_time: 5,
        status: 'published'
      },
      {
        id: '2',
        title: 'Mastering CSS Grid',
        content: '<p>CSS Grid is a two-dimensional layout system that makes it easy to create complex layouts...</p>',
        excerpt: 'Discover the power of CSS Grid and create amazing layouts with ease.',
        author_name: 'Jane Smith',
        created_by: 'jane@example.com',
        created_date: new Date(Date.now() - 172800000).toISOString(),
        featured_image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&h=400&fit=crop',
        tags: ['css', 'grid', 'layout'],
        reading_time: 8,
        status: 'published'
      },
      {
        id: '3',
        title: 'The Future of Web Development',
        content: '<p>Web development is constantly evolving with new technologies and frameworks...</p>',
        excerpt: 'Explore the latest trends and technologies shaping the future of web development.',
        author_name: 'Mike Johnson',
        created_by: 'mike@example.com',
        created_date: new Date(Date.now() - 259200000).toISOString(),
        featured_image: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=800&h=400&fit=crop',
        tags: ['web-development', 'future', 'technology'],
        reading_time: 12,
        status: 'published'
      }
    ]

    let filteredPosts = mockPosts

    // Apply filters
    if (filters.status) {
      filteredPosts = filteredPosts.filter(post => post.status === filters.status)
    }
    if (filters.id) {
      filteredPosts = filteredPosts.filter(post => post.id === filters.id)
    }
    if (filters.created_by) {
      filteredPosts = filteredPosts.filter(post => post.created_by === filters.created_by)
    }

    // Apply sorting
    if (sort) {
      const [field, direction] = sort.startsWith('-') ? [sort.slice(1), 'desc'] : [sort, 'asc']
      filteredPosts.sort((a, b) => {
        const aVal = a[field]
        const bVal = b[field]
        if (direction === 'desc') {
          return bVal > aVal ? 1 : -1
        }
        return aVal > bVal ? 1 : -1
      })
    }

    console.log('Filtering blog posts:', { filters, sort, results: filteredPosts.length })
    await new Promise(resolve => setTimeout(resolve, 200))
    return filteredPosts
  }

  static async update(id, updateData) {
    // Mock implementation - replace with actual base44 integration
    console.log('Updating blog post:', id, updateData)
    await new Promise(resolve => setTimeout(resolve, 300))
    return { id, ...updateData, updated_date: new Date().toISOString() }
  }

  static async delete(id) {
    // Mock implementation - replace with actual base44 integration
    console.log('Deleting blog post:', id)
    await new Promise(resolve => setTimeout(resolve, 200))
    return true
  }
}

export { BlogPost }
