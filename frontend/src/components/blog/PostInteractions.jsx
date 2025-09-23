import React, { useState, useEffect } from "react";
import { UserInteraction } from "@/entities/UserInteraction";
import { UserProfile } from "@/entities/UserProfile";
import { User } from "@/entities/User";
import { Heart, Bookmark, Share2, MessageCircle, Eye, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";

export default function PostInteractions({ post, onCommentClick }) {
  const [user, setUser] = useState(null);
  const [interactions, setInteractions] = useState({
    likes: 0,
    bookmarks: 0,
    shares: 0,
    views: 0
  });
  const [userInteractions, setUserInteractions] = useState({
    liked: false,
    bookmarked: false,
    shared: false,
    viewed: false
  });
  const [loading, setLoading] = useState(false);

  const handleInteraction = React.useCallback(async (type) => {
    if (!user) {
      await User.loginWithRedirect(window.location.href);
      return;
    }

    setLoading(true);
    try {
      const existingInteraction = await UserInteraction.filter({
        post_id: post.id,
        user_email: user.email,
        interaction_type: type
      });

      if (existingInteraction.length > 0 && type !== 'view' && type !== 'share') {
        // Remove interaction (unlike/unbookmark)
        await UserInteraction.delete(existingInteraction[0].id);
        setUserInteractions(prev => ({ ...prev, [type + 'd']: false }));
        setInteractions(prev => ({ ...prev, [type + 's']: Math.max(0, prev[type + 's'] - 1) }));
      } else {
        // Add interaction
        await UserInteraction.create({
          post_id: post.id,
          user_email: user.email,
          interaction_type: type,
          metadata: { timestamp: new Date().toISOString() }
        });
        
        setUserInteractions(prev => ({ ...prev, [type + 'd']: true }));
        setInteractions(prev => ({ ...prev, [type + 's']: prev[type + 's'] + 1 }));
      }
    } catch (error) {
      console.error('Error handling interaction:', error);
    } finally {
      setLoading(false);
    }
  }, [user, post.id]);

  const loadUserInteractions = React.useCallback(async (email) => {
    try {
      const userInteractionsList = await UserInteraction.filter({ 
        post_id: post.id, 
        user_email: email 
      });
      
      const userState = {
        liked: userInteractionsList.some(i => i.interaction_type === 'like'),
        bookmarked: userInteractionsList.some(i => i.interaction_type === 'bookmark'),
        shared: userInteractionsList.some(i => i.interaction_type === 'share'),
        viewed: userInteractionsList.some(i => i.interaction_type === 'view')
      };
      
      setUserInteractions(userState);
      
      // Record view if not already viewed
      if (!userState.viewed) {
        await handleInteraction('view');
      }
    } catch (error) {
      console.error('Error loading user interactions:', error);
    }
  }, [post.id, handleInteraction]);

  const loadUser = React.useCallback(async () => {
    try {
      const currentUser = await User.me();
      setUser(currentUser);
      if (currentUser) {
        loadUserInteractions(currentUser.email);
      }
    } catch (error) {
      setUser(null);
    }
  }, [loadUserInteractions]);

  const loadInteractions = React.useCallback(async () => {
    try {
      const allInteractions = await UserInteraction.filter({ post_id: post.id });
      
      const counts = {
        likes: allInteractions.filter(i => i.interaction_type === 'like').length,
        bookmarks: allInteractions.filter(i => i.interaction_type === 'bookmark').length,
        shares: allInteractions.filter(i => i.interaction_type === 'share').length,
        views: allInteractions.filter(i => i.interaction_type === 'view').length
      };
      
      setInteractions(counts);
    } catch (error) {
      console.error('Error loading interactions:', error);
    }
  }, [post.id]);

  useEffect(() => {
    loadUser();
    loadInteractions();
  }, [loadUser, loadInteractions]);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      await handleInteraction('share');
      alert("Link copied to clipboard!");
    } catch (error) {
      alert("Failed to copy link");
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: post.title,
          text: post.excerpt || 'Check out this blog post',
          url: window.location.href
        });
        await handleInteraction('share');
      } catch (error) {
        if (error.name !== 'AbortError') {
          copyToClipboard();
        }
      }
    } else {
      copyToClipboard();
    }
  };

  return (
    <div className="flex items-center justify-between p-6 border-t border-gray-100 bg-gray-50/50">
      <div className="flex items-center space-x-6">
        {/* Like Button */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => handleInteraction('like')}
          disabled={loading}
          className={`flex items-center space-x-2 transition-colors ${
            userInteractions.liked 
              ? 'text-red-600 hover:text-red-700' 
              : 'text-gray-600 hover:text-red-600'
          }`}
        >
          <Heart 
            className={`w-5 h-5 ${userInteractions.liked ? 'fill-current' : ''}`} 
          />
          <span className="font-medium">{interactions.likes}</span>
        </Button>

        {/* Bookmark Button */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => handleInteraction('bookmark')}
          disabled={loading}
          className={`flex items-center space-x-2 transition-colors ${
            userInteractions.bookmarked 
              ? 'text-teal-600 hover:text-teal-700' 
              : 'text-gray-600 hover:text-teal-600'
          }`}
        >
          <Bookmark 
            className={`w-5 h-5 ${userInteractions.bookmarked ? 'fill-current' : ''}`} 
          />
          <span className="font-medium">{interactions.bookmarks}</span>
        </Button>

        {/* Comment Button */}
        <Button
          variant="ghost"
          size="sm"
          onClick={onCommentClick}
          className="flex items-center space-x-2 text-gray-600 hover:text-blue-600 transition-colors"
        >
          <MessageCircle className="w-5 h-5" />
          <span className="font-medium">Comment</span>
        </Button>
      </div>

      <div className="flex items-center space-x-6">
        {/* Views */}
        <div className="flex items-center space-x-1 text-gray-500 text-sm">
          <Eye className="w-4 h-4" />
          <span>{interactions.views}</span>
        </div>

        {/* Share Button */}
        <Button
          variant="ghost"
          size="sm"
          onClick={handleShare}
          className="flex items-center space-x-2 text-gray-600 hover:text-teal-600 transition-colors"
        >
          <Share2 className="w-5 h-5" />
          <span className="font-medium">Share</span>
        </Button>
      </div>
    </div>
  );
}
