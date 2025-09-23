import React, { useState, useEffect } from "react";
import { BlogPost } from "@/entities/BlogPost";
import { User } from "@/entities/User";
import { Search, TrendingUp, Users, BookOpen } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import PersonalizedFeed from "../components/blog/PersonalizedFeed";
import FeaturedPost from "../components/blog/FeaturedPost";

export default function Home() {
  const [posts, setPosts] = useState([]);
  const [filteredPosts, setFilteredPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [user, setUser] = useState(null);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    loadData();
    const urlParams = new URLSearchParams(window.location.search);
    const search = urlParams.get('search');
    if (search) {
      setSearchQuery(search);
      setIsSearching(true);
    }
  }, []);

  const filterPosts = React.useCallback(() => {
    let filtered = posts;

    if (searchQuery) {
      filtered = filtered.filter(post =>
        post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.author_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    setFilteredPosts(filtered);
  }, [posts, searchQuery]);

  useEffect(() => {
    filterPosts();
  }, [filterPosts]);

  const loadData = async () => {
    try {
      const [postsData, userData] = await Promise.all([
        BlogPost.filter({ status: 'published' }, '-created_date'),
        User.me().catch(() => null)
      ]);
      setPosts(postsData);
      setUser(userData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setIsSearching(!!searchQuery);
  };

  const clearSearch = () => {
    setSearchQuery("");
    setIsSearching(false);
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <Skeleton className="h-64 w-full rounded-2xl" />
            {Array(3).fill(0).map((_, i) => (
              <div key={i} className="space-y-4">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            ))}
          </div>
          <div className="space-y-6">
            <Skeleton className="h-32 w-full rounded-xl" />
            <Skeleton className="h-48 w-full rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Enhanced Hero Section */}
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-4 tracking-tight">
          Welcome to <span className="bg-gradient-to-r from-teal-600 to-teal-500 bg-clip-text text-transparent">BlogSpace</span>
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed mb-8">
          Discover stories, ideas, and insights from our community of writers. 
          Get personalized recommendations based on your interests.
        </p>
        
        {/* Enhanced Search Bar */}
        <form onSubmit={handleSearch} className="max-w-2xl mx-auto mb-8">
          <div className="relative">
            <Search className="absolute left-6 top-1/2 transform -translate-y-1/2 text-gray-400 w-6 h-6" />
            <Input
              type="search"
              placeholder="Search for posts, authors, or topics..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-14 pr-6 py-6 text-lg bg-white border-2 border-gray-200 focus:border-teal-500 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-200"
            />
          </div>
        </form>

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-6 max-w-md mx-auto mb-12">
          <Card className="border-0 shadow-sm bg-gradient-to-br from-blue-50 to-blue-100">
            <CardContent className="p-4 text-center">
              <BookOpen className="w-8 h-8 text-blue-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-blue-900">{posts.length}</div>
              <div className="text-sm text-blue-700">Posts</div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm bg-gradient-to-br from-teal-50 to-teal-100">
            <CardContent className="p-4 text-center">
              <Users className="w-8 h-8 text-teal-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-teal-900">{new Set(posts.map(p => p.author_name)).size}</div>
              <div className="text-sm text-teal-700">Writers</div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm bg-gradient-to-br from-purple-50 to-purple-100">
            <CardContent className="p-4 text-center">
              <TrendingUp className="w-8 h-8 text-purple-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-purple-900">
                {posts.reduce((sum, post) => sum + (post.reading_time || 0), 0)}
              </div>
              <div className="text-sm text-purple-700">Min Read</div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Search Results or Personalized Feed */}
      {isSearching && searchQuery ? (
        <div className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                Search Results for "{searchQuery}"
              </h2>
              <p className="text-gray-600 mt-1">{filteredPosts.length} posts found</p>
            </div>
            <Button variant="outline" onClick={clearSearch}>
              Clear Search
            </Button>
          </div>
          
          {filteredPosts.length === 0 ? (
            <div className="text-center py-12">
              <Search className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No posts found</h3>
              <p className="text-gray-600">Try adjusting your search terms or browse all posts</p>
            </div>
          ) : (
            <div className="grid lg:grid-cols-2 gap-6">
              {filteredPosts.map((post) => (
                <div key={post.id}>
                  <FeaturedPost post={post} />
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Main Feed */}
          <div className="lg:col-span-3">
            <PersonalizedFeed />
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Call to Action */}
            {user ? (
              <Card className="bg-gradient-to-br from-teal-500 to-teal-600 text-white border-0">
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold mb-2">Ready to share your story?</h3>
                  <p className="text-teal-100 mb-4 text-sm">Join our community of writers and share your insights with the world.</p>
                  <Button 
                    variant="secondary" 
                    className="w-full bg-white text-teal-600 hover:bg-gray-100"
                    onClick={() => window.location.href = '/create-post'}
                  >
                    Start Writing
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <Card className="bg-gradient-to-br from-gray-900 to-gray-800 text-white border-0">
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold mb-2">Join BlogSpace</h3>
                  <p className="text-gray-300 mb-4 text-sm">Get personalized recommendations, save your favorite posts, and connect with writers.</p>
                  <Button 
                    className="w-full bg-teal-600 hover:bg-teal-700"
                    onClick={() => User.login()}
                  >
                    Sign Up Free
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Featured Topics */}
            <Card className="border-0 shadow-sm">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Featured Topics</h3>
                <div className="space-y-3">
                  {['Technology', 'Design', 'Business', 'Health', 'Travel'].map((topic) => (
                    <div key={topic} className="flex items-center justify-between">
                      <span className="text-gray-700">{topic}</span>
                      <span className="text-sm text-gray-500">
                        {posts.filter(p => p.tags?.includes(topic.toLowerCase())).length}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
