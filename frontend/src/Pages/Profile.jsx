
import React, { useState, useEffect } from "react";
import { User } from "@/entities/User";
import { UserProfile } from "@/entities/UserProfile";
import { BlogPost } from "@/entities/BlogPost";
import { UserInteraction } from "@/entities/UserInteraction";
import { UploadFile } from "@/integrations/Core";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { 
  User as UserIcon, 
  Camera, 
  Save, 
  Plus, 
  X, 
  Edit3, 
  Heart,
  Bookmark,
  Eye,
  Calendar,
  TrendingUp
} from "lucide-react";
import { motion } from "framer-motion";
import PostCard from "../components/blog/PostCard";

export default function Profile() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [userPosts, setUserPosts] = useState([]);
  const [userStats, setUserStats] = useState({});
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [editForm, setEditForm] = useState({
    display_name: "",
    bio: "",
    interests: [],
    social_links: {
      twitter: "",
      linkedin: "",
      website: ""
    }
  });
  const [newInterest, setNewInterest] = useState("");

  const loadProfile = React.useCallback(async () => {
    try {
      const currentUser = await User.me();
      setUser(currentUser);

      // Load or create user profile
      const profiles = await UserProfile.filter({ user_email: currentUser.email });
      let userProfile;
      
      if (profiles.length === 0) {
        // Create initial profile
        userProfile = await UserProfile.create({
          user_email: currentUser.email,
          display_name: currentUser.full_name || "",
          bio: "",
          interests: [],
          social_links: {},
          followers: [],
          following: [],
          premium: false
        });
      } else {
        userProfile = profiles[0];
      }

      setProfile(userProfile);
      setEditForm({
        display_name: userProfile.display_name || "",
        bio: userProfile.bio || "",
        interests: userProfile.interests || [],
        social_links: userProfile.social_links || {}
      });

      // Load user's posts
      const posts = await BlogPost.filter({ created_by: currentUser.email }, '-created_date');
      setUserPosts(posts);

      // Calculate user stats
      await calculateUserStats(currentUser.email, posts);
    } catch (error) {
      console.error('Error loading profile:', error);
      await User.loginWithRedirect(window.location.href);
    } finally {
      setLoading(false);
    }
  }, []);

  const calculateUserStats = async (userEmail, posts) => {
    try {
      const interactions = await UserInteraction.filter({ user_email: userEmail });
      
      const stats = {
        totalPosts: posts.length,
        totalReads: posts.reduce((sum, post) => sum + (post.reading_time || 0), 0),
        likesGiven: interactions.filter(i => i.interaction_type === 'like').length,
        bookmarksCount: interactions.filter(i => i.interaction_type === 'bookmark').length,
        joinedDate: posts.length > 0 ? new Date(Math.min(...posts.map(p => new Date(p.created_date)))) : new Date(),
        publishedPosts: posts.filter(p => p.status === 'published').length,
        draftPosts: posts.filter(p => p.status === 'draft').length
      };

      setUserStats(stats);
    } catch (error) {
      console.error('Error calculating stats:', error);
    }
  };

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
      const { file_url } = await UploadFile({ file });
      await UserProfile.update(profile.id, { avatar_url: file_url });
      setProfile(prev => ({ ...prev, avatar_url: file_url }));
      alert("Profile picture updated!");
    } catch (error) {
      console.error('Error uploading avatar:', error);
      alert("Failed to upload image");
    } finally {
      setUploading(false);
    }
  };

  const addInterest = () => {
    if (newInterest.trim() && !editForm.interests.includes(newInterest.trim())) {
      setEditForm(prev => ({
        ...prev,
        interests: [...prev.interests, newInterest.trim()]
      }));
      setNewInterest("");
    }
  };

  const removeInterest = (interest) => {
    setEditForm(prev => ({
      ...prev,
      interests: prev.interests.filter(i => i !== interest)
    }));
  };

  const handleSave = async () => {
    try {
      await UserProfile.update(profile.id, editForm);
      setProfile(prev => ({ ...prev, ...editForm }));
      setIsEditing(false);
      alert("Profile updated successfully!");
    } catch (error) {
      console.error('Error updating profile:', error);
      alert("Failed to update profile");
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse">
          <div className="h-48 bg-gray-200 rounded-2xl mb-8"></div>
          <div className="flex items-center gap-6 mb-8">
            <div className="w-24 h-24 bg-gray-200 rounded-full"></div>
            <div className="space-y-3">
              <div className="h-8 bg-gray-200 rounded w-48"></div>
              <div className="h-4 bg-gray-200 rounded w-64"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Profile Header */}
      <Card className="mb-8 overflow-hidden border-0 shadow-lg">
        {/* Cover Image */}
        <div className="h-48 bg-gradient-to-r from-teal-400 via-teal-500 to-teal-600 relative">
          <div className="absolute inset-0 bg-black/20"></div>
          <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between">
            <div className="flex items-end gap-6">
              {/* Avatar */}
              <div className="relative">
                <Avatar className="w-24 h-24 border-4 border-white shadow-lg">
                  <AvatarImage src={profile?.avatar_url} />
                  <AvatarFallback className="bg-white text-gray-900 text-2xl font-bold">
                    {profile?.display_name?.charAt(0) || user?.full_name?.charAt(0) || user?.email?.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                  id="avatar-upload"
                  disabled={uploading}
                />
                <label
                  htmlFor="avatar-upload"
                  className="absolute bottom-0 right-0 bg-teal-600 text-white rounded-full p-2 cursor-pointer hover:bg-teal-700 transition-colors shadow-lg"
                >
                  <Camera className="w-4 h-4" />
                </label>
              </div>

              {/* User Info */}
              <div className="text-white pb-2">
                <h1 className="text-2xl md:text-3xl font-bold">
                  {profile?.display_name || user?.full_name || "User"}
                </h1>
                <p className="text-teal-100 opacity-90">
                  {profile?.bio || "Passionate writer and storyteller"}
                </p>
                <div className="flex items-center gap-4 mt-2">
                  <div className="flex items-center gap-1 text-sm">
                    <Calendar className="w-4 h-4" />
                    <span>Joined {userStats.joinedDate ? new Date(userStats.joinedDate).getFullYear() : new Date().getFullYear()}</span>
                  </div>
                  <div className="flex items-center gap-1 text-sm">
                    <TrendingUp className="w-4 h-4" />
                    <span>{profile?.followers?.length || 0} followers</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Edit Button */}
            <Button
              onClick={() => setIsEditing(!isEditing)}
              variant="secondary"
              className="bg-white/20 text-white border-white/30 hover:bg-white/30"
            >
              <Edit3 className="w-4 h-4 mr-2" />
              {isEditing ? "Cancel" : "Edit Profile"}
            </Button>
          </div>
        </div>
      </Card>

      {/* Edit Form */}
      {isEditing && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <Card>
            <CardHeader>
              <CardTitle>Edit Profile</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="display_name">Display Name</Label>
                  <Input
                    id="display_name"
                    value={editForm.display_name}
                    onChange={(e) => setEditForm(prev => ({ ...prev, display_name: e.target.value }))}
                    placeholder="Your display name"
                  />
                </div>
                <div>
                  <Label htmlFor="website">Website</Label>
                  <Input
                    id="website"
                    value={editForm.social_links?.website || ""}
                    onChange={(e) => setEditForm(prev => ({
                      ...prev,
                      social_links: { ...prev.social_links, website: e.target.value }
                    }))}
                    placeholder="https://your-website.com"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="bio">Bio</Label>
                <Textarea
                  id="bio"
                  value={editForm.bio}
                  onChange={(e) => setEditForm(prev => ({ ...prev, bio: e.target.value }))}
                  placeholder="Tell us about yourself..."
                  className="h-24"
                />
              </div>

              <div>
                <Label>Interests</Label>
                <div className="flex gap-2 mb-3">
                  <Input
                    value={newInterest}
                    onChange={(e) => setNewInterest(e.target.value)}
                    placeholder="Add an interest..."
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addInterest())}
                  />
                  <Button onClick={addInterest} size="icon" variant="outline">
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {editForm.interests.map((interest) => (
                    <Badge
                      key={interest}
                      variant="secondary"
                      className="bg-teal-100 text-teal-800 cursor-pointer hover:bg-teal-200"
                      onClick={() => removeInterest(interest)}
                    >
                      {interest}
                      <X className="w-3 h-3 ml-1" />
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <Button variant="outline" onClick={() => setIsEditing(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSave} className="bg-teal-600 hover:bg-teal-700">
                  <Save className="w-4 h-4 mr-2" />
                  Save Changes
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Stats Cards */}
      <div className="grid md:grid-cols-4 gap-6 mb-8">
        <Card className="text-center border-0 shadow-sm bg-gradient-to-br from-blue-50 to-blue-100">
          <CardContent className="p-6">
            <div className="text-3xl font-bold text-blue-900 mb-1">{userStats.totalPosts}</div>
            <div className="text-blue-700 text-sm">Total Posts</div>
          </CardContent>
        </Card>
        <Card className="text-center border-0 shadow-sm bg-gradient-to-br from-green-50 to-green-100">
          <CardContent className="p-6">
            <div className="text-3xl font-bold text-green-900 mb-1">{userStats.publishedPosts}</div>
            <div className="text-green-700 text-sm">Published</div>
          </CardContent>
        </Card>
        <Card className="text-center border-0 shadow-sm bg-gradient-to-br from-red-50 to-red-100">
          <CardContent className="p-6">
            <div className="text-3xl font-bold text-red-900 mb-1">{userStats.likesGiven}</div>
            <div className="text-red-700 text-sm">Likes Given</div>
          </CardContent>
        </Card>
        <Card className="text-center border-0 shadow-sm bg-gradient-to-br from-purple-50 to-purple-100">
          <CardContent className="p-6">
            <div className="text-3xl font-bold text-purple-900 mb-1">{userStats.bookmarksCount}</div>
            <div className="text-purple-700 text-sm">Bookmarks</div>
          </CardContent>
        </Card>
      </div>

      {/* Posts Tabs */}
      <Tabs defaultValue="published" className="w-full">
        <TabsList className="grid w-full grid-cols-2 bg-white border">
          <TabsTrigger value="published">Published Posts ({userStats.publishedPosts})</TabsTrigger>
          <TabsTrigger value="drafts">Drafts ({userStats.draftPosts})</TabsTrigger>
        </TabsList>

        <TabsContent value="published" className="mt-6">
          <div className="space-y-6">
            {userPosts.filter(p => p.status === 'published').map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
            {userStats.publishedPosts === 0 && (
              <Card className="text-center py-12">
                <CardContent>
                  <Edit3 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">No published posts yet</h3>
                  <p className="text-gray-600 mb-6">Share your first story with the community</p>
                  <Button onClick={() => window.location.href = '/create-post'}>
                    Create Your First Post
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="drafts" className="mt-6">
          <div className="space-y-6">
            {userPosts.filter(p => p.status === 'draft').map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
            {userStats.draftPosts === 0 && (
              <Card className="text-center py-12">
                <CardContent>
                  <Edit3 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">No drafts</h3>
                  <p className="text-gray-600">All your work is published!</p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
