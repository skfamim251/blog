import React, { useState, useEffect } from "react";
import { BlogPost } from "@/entities/BlogPost";
import { UserInteraction } from "@/entities/UserInteraction";
import { UserProfile } from "@/entities/UserProfile";
import { User } from "@/entities/User";
import { TrendingUp, Clock, Bookmark, Heart, Sparkles } from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import PostCard from "./PostCard";
import { motion, AnimatePresence } from "framer-motion";

export default function PersonalizedFeed() {
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [personalizedPosts, setPersonalizedPosts] = useState([]);
  const [trendingPosts, setTrendingPosts] = useState([]);
  const [bookmarkedPosts, setBookmarkedPosts] = useState([]);
  const [likedPosts, setLikedPosts] = useState([]);
  const [activeTab, setActiveTab] = useState("personalized");
  const [loading, setLoading] = useState(true);

  const loadData = React.useCallback(async () => {
    try {
      const [currentUser, allPosts] = await Promise.all([
        User.me().catch(() => null),
        BlogPost.filter({ status: 'published' }, '-created_date')
      ]);

      setUser(currentUser);
      setPosts(allPosts);

      if (currentUser) {
        await loadPersonalizedContent(currentUser.email, allPosts);
      } else {
        // For non-logged users, show recent posts
        setPersonalizedPosts(allPosts.slice(0, 10));
      }

      // Show recent posts as trending for now
      setTrendingPosts(allPosts.slice(0, 15));
    } catch (error) {
      console.error('Error loading personalized feed:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadPersonalizedContent = async (userEmail, allPosts) => {
    try {
      // Get user interactions
      const userInteractions = await UserInteraction.filter({ user_email: userEmail });
      
      // Get user's liked and bookmarked posts
      const likedPostIds = userInteractions
        .filter(i => i.interaction_type === 'like')
        .map(i => i.post_id);
      
      const bookmarkedPostIds = userInteractions
        .filter(i => i.interaction_type === 'bookmark')
        .map(i => i.post_id);

      const liked = allPosts.filter(post => likedPostIds.includes(post.id));
      const bookmarked = allPosts.filter(post => bookmarkedPostIds.includes(post.id));
      
      setLikedPosts(liked);
      setBookmarkedPosts(bookmarked);

      // For personalized feed, show recent posts for now
      setPersonalizedPosts(allPosts.slice(0, 10));
    } catch (error) {
      console.error('Error loading personalized content:', error);
    }
  };

  useEffect(() => {
    loadData();
  }, [loadData]);

  const getTabContent = () => {
    switch (activeTab) {
      case "personalized":
        return personalizedPosts;
      case "trending":
        return trendingPosts;
      case "bookmarks":
        return bookmarkedPosts;
      case "likes":
        return likedPosts;
      default:
        return personalizedPosts;
    }
  };

  const getTabTitle = () => {
    switch (activeTab) {
      case "personalized":
        return user ? "Personalized for You" : "Latest Posts";
      case "trending":
        return "Trending This Week";
      case "bookmarks":
        return "Your Bookmarks";
      case "likes":
        return "Posts You Liked";
      default:
        return "Posts";
    }
  };

  const getTabIcon = () => {
    switch (activeTab) {
      case "personalized":
        return <Sparkles className="w-5 h-5" />;
      case "trending":
        return <TrendingUp className="w-5 h-5" />;
      case "bookmarks":
        return <Bookmark className="w-5 h-5" />;
      case "likes":
        return <Heart className="w-5 h-5" />;
      default:
        return <Clock className="w-5 h-5" />;
    }
  };

  return (
    <div className="space-y-6">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4 bg-white border border-gray-200">
          <TabsTrigger 
            value="personalized"
            className="flex items-center gap-2 data-[state=active]:bg-teal-50 data-[state=active]:text-teal-700"
          >
            <Sparkles className="w-4 h-4" />
            <span className="hidden sm:inline">For You</span>
          </TabsTrigger>
          
          <TabsTrigger 
            value="trending"
            className="flex items-center gap-2 data-[state=active]:bg-orange-50 data-[state=active]:text-orange-700"
          >
            <TrendingUp className="w-4 h-4" />
            <span className="hidden sm:inline">Trending</span>
          </TabsTrigger>
          
          {user && (
            <>
              <TabsTrigger 
                value="bookmarks"
                className="flex items-center gap-2 data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700"
              >
                <Bookmark className="w-4 h-4" />
                <span className="hidden sm:inline">Saved</span>
              </TabsTrigger>
              
              <TabsTrigger 
                value="likes"
                className="flex items-center gap-2 data-[state=active]:bg-red-50 data-[state=active]:text-red-700"
              >
                <Heart className="w-4 h-4" />
                <span className="hidden sm:inline">Liked</span>
              </TabsTrigger>
            </>
          )}
        </TabsList>

        <div className="mt-8">
          <div className="flex items-center gap-3 mb-6">
            {getTabIcon()}
            <h2 className="text-2xl font-bold text-gray-900">{getTabTitle()}</h2>
            <div className="text-sm text-gray-500">
              {getTabContent().length} posts
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
            >
              {loading ? (
                <div className="grid gap-6">
                  {Array(3).fill(0).map((_, i) => (
                    <Card key={i} className="animate-pulse">
                      <CardContent className="p-6">
                        <div className="h-6 bg-gray-200 rounded mb-4"></div>
                        <div className="h-4 bg-gray-200 rounded mb-2"></div>
                        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : getTabContent().length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    {getTabIcon()}
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    {activeTab === "bookmarks" && "No bookmarked posts yet"}
                    {activeTab === "likes" && "No liked posts yet"}
                    {activeTab === "trending" && "No trending posts this week"}
                    {activeTab === "personalized" && "No posts available"}
                  </h3>
                  <p className="text-gray-600 mb-6">
                    {activeTab === "bookmarks" && "Start bookmarking posts you want to read later"}
                    {activeTab === "likes" && "Like posts to see them here"}
                    {activeTab === "trending" && "Check back later for trending content"}
                    {activeTab === "personalized" && "New posts will appear here"}
                  </p>
                  {(activeTab === "bookmarks" || activeTab === "likes") && (
                    <Button onClick={() => setActiveTab("personalized")}>
                      Explore Posts
                    </Button>
                  )}
                </div>
              ) : (
                <div className="space-y-6">
                  {getTabContent().map((post) => (
                    <PostCard key={post.id} post={post} />
                  ))}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </Tabs>
    </div>
  );
}
