import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Calendar, Clock, User, Tag, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { format } from "date-fns";

export default function FeaturedPost({ post }) {
  const getExcerpt = (content, length = 200) => {
    const plainText = content.replace(/<[^>]*>/g, '');
    return plainText.length > length ? plainText.substring(0, length) + '...' : plainText;
  };

  return (
    <Card className="group overflow-hidden border-0 shadow-lg hover:shadow-2xl transition-all duration-500 bg-gradient-to-r from-teal-50 to-white">
      <CardContent className="p-0">
        <Link to={createPageUrl(`PostDetail?id=${post.id}`)}>
          <div className="relative">
            {post.featured_image && (
              <div className="h-80 overflow-hidden">
                <img
                  src={post.featured_image}
                  alt={post.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              </div>
            )}
            
            <Badge className="absolute top-6 left-6 bg-teal-600 hover:bg-teal-700 text-white border-0">
              <Star className="w-3 h-3 mr-1" />
              Featured
            </Badge>

            <div className={`${post.featured_image ? 'absolute bottom-0 left-0 right-0 p-8 text-white' : 'p-8'}`}>
              <div className="flex items-center gap-4 text-sm mb-4 opacity-90">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4" />
                  <span className="font-medium">{post.author_name}</span>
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

              <h2 className={`text-3xl md:text-4xl font-bold mb-4 leading-tight group-hover:${post.featured_image ? 'text-teal-200' : 'text-teal-700'} transition-colors duration-300`}>
                {post.title}
              </h2>

              <p className={`text-lg mb-6 leading-relaxed ${post.featured_image ? 'text-gray-200' : 'text-gray-600'}`}>
                {post.excerpt || getExcerpt(post.content)}
              </p>

              <div className="flex flex-wrap gap-2">
                {post.tags?.slice(0, 4).map((tag) => (
                  <Badge
                    key={tag}
                    variant="secondary"
                    className={post.featured_image 
                      ? "bg-white/20 text-white border-white/30 hover:bg-white/30" 
                      : "bg-teal-50 text-teal-700 border-teal-200 hover:bg-teal-100"
                    }
                  >
                    <Tag className="w-3 h-3 mr-1" />
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </Link>
      </CardContent>
    </Card>
  );
}
