import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Calendar, Clock, User, ArrowRight, Tag } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { format } from "date-fns";

export default function PostCard({ post }) {
  const getExcerpt = (content, length = 150) => {
    const plainText = content.replace(/<[^>]*>/g, '');
    return plainText.length > length ? plainText.substring(0, length) + '...' : plainText;
  };

  return (
    <Card className="group hover:shadow-lg transition-all duration-300 border-0 shadow-sm hover:shadow-xl hover:-translate-y-1 bg-white">
      <CardContent className="p-0">
        <Link to={createPageUrl(`PostDetail?id=${post.id}`)}>
          <div className="flex flex-col md:flex-row">
            {post.featured_image && (
              <div className="md:w-80 h-48 md:h-auto overflow-hidden">
                <img
                  src={post.featured_image}
                  alt={post.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
            )}
            
            <div className="flex-1 p-8">
              <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4" />
                  <span className="font-medium text-gray-700">{post.author_name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  <span>{format(new Date(post.created_date), "MMM dd, yyyy")}</span>
                </div>
                {post.reading_time && (
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    <span>{post.reading_time} min read</span>
                  </div>
                )}
              </div>

              <h2 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-teal-700 transition-colors duration-200 leading-tight">
                {post.title}
              </h2>

              <p className="text-gray-600 mb-6 leading-relaxed">
                {post.excerpt || getExcerpt(post.content)}
              </p>

              <div className="flex items-center justify-between">
                <div className="flex flex-wrap gap-2">
                  {post.tags?.slice(0, 3).map((tag) => (
                    <Badge
                      key={tag}
                      variant="secondary"
                      className="bg-teal-50 text-teal-700 border-teal-200 hover:bg-teal-100 transition-colors"
                    >
                      <Tag className="w-3 h-3 mr-1" />
                      {tag}
                    </Badge>
                  ))}
                  {post.tags?.length > 3 && (
                    <Badge variant="secondary" className="bg-gray-100 text-gray-600">
                      +{post.tags.length - 3} more
                    </Badge>
                  )}
                </div>

                <div className="flex items-center text-teal-600 font-medium group-hover:text-teal-700 transition-colors">
                  Read more
                  <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </div>
          </div>
        </Link>
      </CardContent>
    </Card>
  );
}
