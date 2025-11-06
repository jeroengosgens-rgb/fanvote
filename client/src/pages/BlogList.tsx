import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, User, Plus } from "lucide-react";
import { format } from "date-fns";
import type { BlogPost } from "@shared/schema";

export default function BlogList() {
  const { data: user } = useQuery<{ id: string; email: string; firstName: string; lastName: string } | null>({
    queryKey: ['/api/user'],
  });

  const { data: posts, isLoading } = useQuery<BlogPost[]>({
    queryKey: ['/api/blog'],
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
              <p className="mt-4 text-muted-foreground">Loading blog posts...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2" data-testid="text-blog-title">Blog</h1>
            <p className="text-muted-foreground text-lg">
              Latest news and updates from the FanVote community
            </p>
          </div>
          {user && (
            <Link href="/blog/new">
              <Button size="lg" data-testid="button-new-post">
                <Plus className="mr-2 h-5 w-5" />
                New Post
              </Button>
            </Link>
          )}
        </div>

        {/* Blog Posts Grid */}
        {!posts || posts.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground mb-4">No blog posts yet.</p>
              {user && (
                <Link href="/blog/new">
                  <Button variant="default">
                    <Plus className="mr-2 h-4 w-4" />
                    Create Your First Post
                  </Button>
                </Link>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post, index) => (
              <Link href={`/blog/${post.slug}`} key={post.id}>
                <Card 
                  className="overflow-hidden hover-elevate active-elevate-2 h-full"
                  data-testid={`card-blog-post-${index}`}
                >
                  {post.featuredImage && (
                    <div className="w-full h-48 overflow-hidden bg-muted">
                      <img
                        src={post.featuredImage}
                        alt={post.title}
                        className="w-full h-full object-cover"
                        data-testid={`img-blog-featured-${index}`}
                      />
                    </div>
                  )}
                  <CardHeader>
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      {post.status === "draft" && (
                        <Badge variant="secondary" data-testid={`badge-draft-${index}`}>
                          Draft
                        </Badge>
                      )}
                      {post.publishedAt && (
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <Calendar className="h-3 w-3" />
                          <span>{format(new Date(post.publishedAt), "MMM d, yyyy")}</span>
                        </div>
                      )}
                    </div>
                    <CardTitle className="line-clamp-2" data-testid={`text-blog-title-${index}`}>
                      {post.title}
                    </CardTitle>
                    <CardDescription className="line-clamp-3" data-testid={`text-blog-excerpt-${index}`}>
                      {post.excerpt}
                    </CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
