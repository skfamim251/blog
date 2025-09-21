import React, { useState, useEffect, useCallback } from "react";
import { BlogPost } from "@/entities/BlogPost";
import { User } from "@/entities/User";
import { Calendar, Clock, User as UserIcon, Tag, ArrowLeft, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import RelatedPosts from "../components/blog/RelatedPosts";
import PostInteractions from "../components/blog/PostInteractions";
import CommentsSection from "../components/blog/CommentsSection";

export default function PostDetail() {
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [relatedPosts, setRelatedPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [showComments, setShowComments] = useState(false);

  const loadUser = useCallback(async () => {
    try {
      const currentUser = await User.me();
      setUser(currentUser);
    } catch (error) {
      setUser(null);
    }
  }, []);

  const loadPostData = useCallback(async () => {
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const postId = urlParams.get('id');
      
      if (!postId) {
        navigate(createPageUrl("Home"));
        return;
      }

      const postData = await BlogPost.filter({ id: postId });
      if (postData.length === 0) {
        navigate(createPageUrl("Home"));
        return;
      }

      const currentPost = postData[0];
      setPost(currentPost);

      // Load related posts based on tags
      if (currentPost.tags && currentPost.tags.length > 0) {
        const allPosts = await BlogPost.filter({ status: 'published' }, '-created_date');
        const related = allPosts
          .filter(p => 
            p.id !== currentPost.id && 
            p.tags?.some(tag => currentPost.tags.includes(tag))
          )
          .slice(0, 3);
        setRelatedPosts(related);
      }
    } catch (error) {
      console.error('Error loading post:', error);
      navigate(createPageUrl("Home"));
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    loadPostData();
    loadUser();
  }, [loadPostData, loadUser]);

  const handleShare = async () => {
    if (!post) return;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: post.title,
          text: post.excerpt || 'Check out this blog post',
          url: window.location.href
        });
      } catch (error) {
        copyToClipboard();
      }
    } else {
      copyToClipboard();
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(window.location.href);
    alert('Link copied to clipboard!');
  };

  if (loading || !post) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          <Skeleton className="h-12 w-3/4" />
          <div className="flex space-x-4">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-20" />
          </div>
          <Skeleton className="h-64 w-full" />
          <div className="space-y-4">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back Navigation */}
      <div className="mb-8">
        <Button
          variant="ghost"
          onClick={() => navigate(createPageUrl("Home"))}
          className="text-gray-600 hover:text-teal-600"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Feed
        </Button>
      </div>

      {/* Post Header */}
      <div className="mb-8">
        <h1 className="text-3xl md:text-5xl font-bold text-gray-900 mb-6 leading-tight">
          {post.title}
        </h1>

        <div className="flex flex-wrap items-center gap-6 text-gray-600 mb-6">
          <div className="flex items-center gap-2">
            <UserIcon className="w-5 h-5" />
            <span className="font-medium text-gray-900">{post.author_name}</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            <span>{format(new Date(post.created_date), "MMMM dd, yyyy")}</span>
          </div>
          {post.reading_time && (
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5" />
              <span>{post.reading_time} min read</span>
            </div>
          )}
        </div>

        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            {post.tags.map((tag) => (
              <Badge
                key={tag}
                variant="secondary"
                className="bg-teal-50 text-teal-700 border-teal-200 hover:bg-teal-100"
              >
                <Tag className="w-3 h-3 mr-1" />
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </div>

      {/* Featured Image */}
      {post.featured_image && (
        <div className="mb-8">
          <img
            src={post.featured_image}
            alt={post.title}
            className="w-full h-64 md:h-96 object-cover rounded-2xl shadow-lg"
          />
        </div>
      )}

      {/* Post Content */}
      <Card className="mb-8 border-0 shadow-sm overflow-hidden">
        <CardContent className="p-8 md:p-12">
          <div
            className="prose prose-lg max-w-none prose-headings:text-gray-900 prose-p:text-gray-700 prose-p:leading-relaxed prose-a:text-teal-600 prose-a:no-underline hover:prose-a:underline prose-strong:text-gray-900 prose-blockquote:border-teal-200 prose-blockquote:bg-teal-50 prose-blockquote:px-6 prose-blockquote:py-4 prose-blockquote:rounded-r-xl"
            dangerouslySetInnerHTML={{ __html: post.content }}
          />
        </CardContent>
        
        {/* Post Interactions */}
        <PostInteractions 
          post={post} 
          onCommentClick={() => setShowComments(!showComments)}
          onShare={handleShare}
        />
      </Card>

      {/* Comments Section */}
      <CommentsSection 
        postId={post.id} 
        isOpen={showComments}
        onClose={() => setShowComments(false)}
      />

      {/* Related Posts */}
      {relatedPosts.length > 0 && (
        <div className="mt-12">
          <RelatedPosts posts={relatedPosts} />
        </div>
      )}

      {/* Call to Action */}
      {user && (
        <Card className="bg-gradient-to-r from-teal-50 to-white border-teal-100 mt-12">
          <CardContent className="p-8 text-center">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">
              Enjoyed this post?
            </h3>
            <p className="text-gray-600 mb-6">
              Share your own insights and stories with our community.
            </p>
            <Button
              onClick={() => navigate(createPageUrl("CreatePost"))}
              className="bg-teal-600 hover:bg-teal-700 text-white"
            >
              Write Your Own Post
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
