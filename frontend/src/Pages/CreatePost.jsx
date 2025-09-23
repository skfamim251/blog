import React, { useState, useEffect } from "react";
import { BlogPost } from "@/entities/BlogPost";
import { User } from "@/entities/User";
import { UploadFile } from "@/integrations/Core";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { ImageIcon, X, Save, Eye, Plus, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import ReactQuill from 'react-quill';

export default function CreatePost() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    excerpt: "",
    tags: [],
    featured_image: "",
    status: "published"
  });
  const [newTag, setNewTag] = useState("");

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const currentUser = await User.me();
      setUser(currentUser);
    } catch (error) {
      await User.loginWithRedirect(window.location.href);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const addTag = () => {
    if (newTag.trim() && !formData.tags.includes(newTag.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, newTag.trim()]
      }));
      setNewTag("");
    }
  };

  const removeTag = (tagToRemove) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setImageUploading(true);
    try {
      const { file_url } = await UploadFile({ file });
      handleInputChange('featured_image', file_url);
    } catch (error) {
      console.error('Error uploading image:', error);
    } finally {
      setImageUploading(false);
    }
  };

  const calculateReadingTime = (content) => {
    const wordsPerMinute = 200;
    const plainText = content.replace(/<[^>]*>/g, '');
    const wordCount = plainText.split(/\s+/).length;
    return Math.ceil(wordCount / wordsPerMinute);
  };

  const handleSubmit = async (status = 'published') => {
    if (!formData.title.trim() || !formData.content.trim()) {
      alert('Please fill in the title and content');
      return;
    }

    setLoading(true);
    try {
      const postData = {
        ...formData,
        status,
        author_name: user.full_name || user.email,
        reading_time: calculateReadingTime(formData.content)
      };

      await BlogPost.create(postData);
      navigate(createPageUrl("Home"));
    } catch (error) {
      console.error('Error creating post:', error);
    } finally {
      setLoading(false);
    }
  };

  const quillModules = {
    toolbar: [
      [{ 'header': [1, 2, 3, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      ['blockquote', 'code-block'],
      ['link'],
      ['clean']
    ],
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">Create New Post</h1>
        <p className="text-gray-600">Share your story with the community</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Title */}
          <Card>
            <CardContent className="p-6">
              <Label htmlFor="title" className="text-base font-semibold text-gray-900 mb-3 block">
                Post Title
              </Label>
              <Input
                id="title"
                placeholder="Enter your post title..."
                value={formData.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                className="text-xl p-4 border-2 focus:border-teal-500 rounded-xl"
              />
            </CardContent>
          </Card>

          {/* Featured Image */}
          <Card>
            <CardContent className="p-6">
              <Label className="text-base font-semibold text-gray-900 mb-3 block">
                Featured Image
              </Label>
              {formData.featured_image ? (
                <div className="relative">
                  <img
                    src={formData.featured_image}
                    alt="Featured"
                    className="w-full h-48 object-cover rounded-xl"
                  />
                  <Button
                    variant="destructive"
                    size="icon"
                    className="absolute top-2 right-2"
                    onClick={() => handleInputChange('featured_image', '')}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ) : (
                <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-teal-400 transition-colors">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                    id="image-upload"
                    disabled={imageUploading}
                  />
                  <label htmlFor="image-upload" className="cursor-pointer">
                    {imageUploading ? (
                      <Loader2 className="w-12 h-12 mx-auto text-gray-400 animate-spin mb-4" />
                    ) : (
                      <ImageIcon className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                    )}
                    <p className="text-gray-600">
                      {imageUploading ? 'Uploading...' : 'Click to upload featured image'}
                    </p>
                  </label>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Content */}
          <Card>
            <CardContent className="p-6">
              <Label className="text-base font-semibold text-gray-900 mb-3 block">
                Content
              </Label>
              <div className="border-2 border-gray-200 rounded-xl focus-within:border-teal-500 transition-colors">
                <ReactQuill
                  theme="snow"
                  value={formData.content}
                  onChange={(content) => handleInputChange('content', content)}
                  modules={quillModules}
                  className="min-h-96"
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Excerpt */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Post Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <Label htmlFor="excerpt" className="text-sm font-medium text-gray-900 mb-2 block">
                Excerpt (Optional)
              </Label>
              <Textarea
                id="excerpt"
                placeholder="Brief description of your post..."
                value={formData.excerpt}
                onChange={(e) => handleInputChange('excerpt', e.target.value)}
                className="h-24 resize-none"
              />
            </CardContent>
          </Card>

          {/* Tags */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Tags</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2 mb-3">
                <Input
                  placeholder="Add a tag..."
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                  className="flex-1"
                />
                <Button onClick={addTag} size="icon" variant="outline">
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.tags.map((tag) => (
                  <Badge
                    key={tag}
                    variant="secondary"
                    className="bg-teal-100 text-teal-800 cursor-pointer hover:bg-teal-200"
                    onClick={() => removeTag(tag)}
                  >
                    {tag}
                    <X className="w-3 h-3 ml-1" />
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <Card>
            <CardContent className="p-6">
              <div className="space-y-3">
                <Button
                  onClick={() => handleSubmit('published')}
                  disabled={loading}
                  className="w-full bg-teal-600 hover:bg-teal-700 text-white"
                >
                  {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Eye className="w-4 h-4 mr-2" />}
                  Publish Post
                </Button>
                <Button
                  onClick={() => handleSubmit('draft')}
                  disabled={loading}
                  variant="outline"
                  className="w-full"
                >
                  <Save className="w-4 h-4 mr-2" />
                  Save as Draft
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Preview Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Post Info</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-gray-600">
              <div className="space-y-2">
                <div>Author: {user.full_name || user.email}</div>
                <div>Reading time: ~{calculateReadingTime(formData.content)} min</div>
                <div>Tags: {formData.tags.length}</div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
