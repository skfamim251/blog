import React, { useState, useEffect } from "react";
import { Comment } from "@/entities/Comment";
import { User } from "@/entities/User";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { MessageCircle, Reply, Heart, Send, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";

export default function CommentsSection({ postId, isOpen, onClose }) {
  const [comments, setComments] = useState([]);
  const [user, setUser] = useState(null);
  const [newComment, setNewComment] = useState("");
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const loadUser = React.useCallback(async () => {
    try {
      const currentUser = await User.me();
      setUser(currentUser);
    } catch (error) {
      setUser(null);
    }
  }, []);

  const loadComments = React.useCallback(async () => {
    setLoading(true);
    try {
      const commentsData = await Comment.filter({ post_id: postId }, '-created_date');
      setComments(commentsData);
    } catch (error) {
      console.error('Error loading comments:', error);
    } finally {
      setLoading(false);
    }
  }, [postId]);

  useEffect(() => {
    if (isOpen) {
      loadUser();
      loadComments();
    }
  }, [isOpen, loadUser, loadComments]);

  const handleSubmitComment = async (e) => {
    e.preventDefault();
    if (!user) {
      await User.loginWithRedirect(window.location.href);
      return;
    }

    if (!newComment.trim()) return;

    setSubmitting(true);
    try {
      await Comment.create({
        post_id: postId,
        content: newComment,
        author_name: user.full_name || user.email,
        author_email: user.email,
        likes: 0
      });

      setNewComment("");
      await loadComments();
      alert("Comment posted!");
    } catch (error) {
      console.error('Error posting comment:', error);
      alert("Failed to post comment");
    } finally {
      setSubmitting(false);
    }
  };

  const handleReply = async (parentId) => {
    if (!user) {
      await User.loginWithRedirect(window.location.href);
      return;
    }

    if (!replyText.trim()) return;

    setSubmitting(true);
    try {
      await Comment.create({
        post_id: postId,
        content: replyText,
        author_name: user.full_name || user.email,
        author_email: user.email,
        parent_id: parentId,
        likes: 0
      });

      setReplyText("");
      setReplyingTo(null);
      await loadComments();
      alert("Reply posted!");
    } catch (error) {
      console.error('Error posting reply:', error);
      alert("Failed to post reply");
    } finally {
      setSubmitting(false);
    }
  };

  const getReplies = (parentId) => {
    return comments.filter(comment => comment.parent_id === parentId);
  };

  const getTopLevelComments = () => {
    return comments.filter(comment => !comment.parent_id);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: 'auto' }}
        exit={{ opacity: 0, height: 0 }}
        className="border-t border-gray-200"
      >
        <Card className="rounded-t-none border-t-0">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold flex items-center gap-2">
                <MessageCircle className="w-5 h-5" />
                Comments ({comments.length})
              </h3>
              <Button variant="ghost" size="sm" onClick={onClose}>
                ✕
              </Button>
            </div>

            {/* Comment Form */}
            {user ? (
              <form onSubmit={handleSubmitComment} className="mb-8">
                <div className="flex gap-3">
                  <Avatar className="w-10 h-10">
                    <AvatarFallback className="bg-teal-100 text-teal-700">
                      {user.full_name?.charAt(0) || user.email?.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <Textarea
                      placeholder="Share your thoughts..."
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      className="mb-3 min-h-20 resize-none border-2 focus:border-teal-500"
                    />
                    <div className="flex justify-end">
                      <Button 
                        type="submit" 
                        disabled={!newComment.trim() || submitting}
                        className="bg-teal-600 hover:bg-teal-700"
                      >
                        {submitting ? (
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        ) : (
                          <Send className="w-4 h-4 mr-2" />
                        )}
                        Post Comment
                      </Button>
                    </div>
                  </div>
                </div>
              </form>
            ) : (
              <div className="text-center py-8 bg-gray-50 rounded-lg mb-8">
                <MessageCircle className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600 mb-4">Join the conversation</p>
                <Button onClick={() => User.loginWithRedirect(window.location.href)}>
                  Sign in to comment
                </Button>
              </div>
            )}

            {/* Comments List */}
            {loading ? (
              <div className="space-y-4">
                {Array(3).fill(0).map((_, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="w-10 h-10 bg-gray-200 rounded-full animate-pulse" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-gray-200 rounded animate-pulse w-1/4" />
                      <div className="h-16 bg-gray-200 rounded animate-pulse" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-6">
                <AnimatePresence>
                  {getTopLevelComments().map((comment) => (
                    <motion.div
                      key={comment.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      className="space-y-4"
                    >
                      {/* Main Comment */}
                      <div className="flex gap-3">
                        <Avatar className="w-10 h-10">
                          <AvatarFallback className="bg-blue-100 text-blue-700">
                            {comment.author_name?.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="bg-gray-50 rounded-2xl p-4">
                            <div className="flex items-center gap-2 mb-2">
                              <span className="font-semibold text-gray-900">
                                {comment.author_name}
                              </span>
                              <span className="text-gray-500 text-sm">
                                {format(new Date(comment.created_date), "MMM dd, yyyy 'at' HH:mm")}
                              </span>
                            </div>
                            <p className="text-gray-700 leading-relaxed">{comment.content}</p>
                          </div>
                          
                          <div className="flex items-center gap-4 mt-2 text-sm">
                            <Button variant="ghost" size="sm" className="text-gray-500 hover:text-red-600">
                              <Heart className="w-4 h-4 mr-1" />
                              {comment.likes}
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              onClick={() => setReplyingTo(comment.id)}
                              className="text-gray-500 hover:text-teal-600"
                            >
                              <Reply className="w-4 h-4 mr-1" />
                              Reply
                            </Button>
                          </div>

                          {/* Reply Form */}
                          {replyingTo === comment.id && user && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              className="mt-4 ml-4"
                            >
                              <div className="flex gap-3">
                                <Avatar className="w-8 h-8">
                                  <AvatarFallback className="bg-teal-100 text-teal-700">
                                    {user.full_name?.charAt(0) || user.email?.charAt(0)}
                                  </AvatarFallback>
                                </Avatar>
                                <div className="flex-1">
                                  <Textarea
                                    placeholder="Write a reply..."
                                    value={replyText}
                                    onChange={(e) => setReplyText(e.target.value)}
                                    className="mb-2 min-h-16 resize-none"
                                  />
                                  <div className="flex gap-2">
                                    <Button 
                                      size="sm" 
                                      onClick={() => handleReply(comment.id)}
                                      disabled={!replyText.trim() || submitting}
                                      className="bg-teal-600 hover:bg-teal-700"
                                    >
                                      Reply
                                    </Button>
                                    <Button 
                                      size="sm" 
                                      variant="ghost" 
                                      onClick={() => {
                                        setReplyingTo(null);
                                        setReplyText("");
                                      }}
                                    >
                                      Cancel
                                    </Button>
                                  </div>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </div>
                      </div>

                      {/* Replies */}
                      {getReplies(comment.id).map((reply) => (
                        <motion.div
                          key={reply.id}
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          className="ml-12 flex gap-3"
                        >
                          <Avatar className="w-8 h-8">
                            <AvatarFallback className="bg-purple-100 text-purple-700">
                              {reply.author_name?.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <div className="bg-gray-50 rounded-2xl p-3">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="font-semibold text-gray-900 text-sm">
                                  {reply.author_name}
                                </span>
                                <span className="text-gray-500 text-xs">
                                  {format(new Date(reply.created_date), "MMM dd, yyyy")}
                                </span>
                              </div>
                              <p className="text-gray-700 text-sm leading-relaxed">{reply.content}</p>
                            </div>
                            
                            <div className="flex items-center gap-4 mt-1 text-xs">
                              <Button variant="ghost" size="sm" className="text-gray-500 hover:text-red-600 h-auto p-1">
                                <Heart className="w-3 h-3 mr-1" />
                                {reply.likes}
                              </Button>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </motion.div>
                  ))}
                </AnimatePresence>

                {comments.length === 0 && !loading && (
                  <div className="text-center py-8 text-gray-500">
                    <MessageCircle className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <p>No comments yet. Be the first to share your thoughts!</p>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </AnimatePresence>
  );
}
