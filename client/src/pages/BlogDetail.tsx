import { useQuery, useMutation } from "@tanstack/react-query";
import { Link, useParams, useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, User, ArrowLeft, Edit, Trash2 } from "lucide-react";
import { format } from "date-fns";
import type { BlogPost } from "@shared/schema";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function BlogDetail() {
  const params = useParams<{ slug: string }>();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { user } = useAuth();

  const { data: post, isLoading } = useQuery<BlogPost>({
    queryKey: [`/api/blog/${params.slug}`],
    enabled: !!params.slug,
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/blog/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to delete post");
      }
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Post deleted",
        description: "Blog post has been deleted successfully",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/blog'] });
      setLocation("/blog");
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
              <p className="mt-4 text-muted-foreground">Loading post...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground mb-4">Blog post not found</p>
              <Link href="/blog">
                <Button variant="default">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to Blog
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const isAuthor = user && user.id === post.authorId;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Back Button */}
        <Link href="/blog">
          <Button variant="ghost" className="mb-6" data-testid="button-back-to-blog">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Blog
          </Button>
        </Link>

        <article>
          {/* Featured Image */}
          {post.featuredImage && (
            <div className="w-full h-96 mb-8 rounded-lg overflow-hidden bg-muted">
              <img
                src={post.featuredImage}
                alt={post.title}
                className="w-full h-full object-cover"
                data-testid="img-featured"
              />
            </div>
          )}

          {/* Post Header */}
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-4 flex-wrap">
              {post.status === "draft" && (
                <Badge variant="secondary" data-testid="badge-draft">
                  Draft
                </Badge>
              )}
              {post.publishedAt && (
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Calendar className="h-3 w-3" />
                  <span data-testid="text-published-date">
                    {format(new Date(post.publishedAt), "MMMM d, yyyy")}
                  </span>
                </div>
              )}
            </div>
            <h1 className="text-5xl font-bold mb-4" data-testid="text-post-title">
              {post.title}
            </h1>
            <p className="text-xl text-muted-foreground" data-testid="text-post-excerpt">
              {post.excerpt}
            </p>

            {/* Author Actions */}
            {isAuthor && (
              <div className="flex gap-2 mt-6">
                <Link href={`/blog/${post.slug}/edit`}>
                  <Button variant="outline" data-testid="button-edit-post">
                    <Edit className="mr-2 h-4 w-4" />
                    Edit
                  </Button>
                </Link>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" data-testid="button-delete-post">
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete your blog post.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => deleteMutation.mutate(post.id)}
                        data-testid="button-confirm-delete"
                      >
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            )}
          </div>

          {/* Post Content */}
          <Card>
            <CardContent className="py-8">
              <div 
                className="prose prose-lg max-w-none dark:prose-invert"
                data-testid="text-post-content"
                dangerouslySetInnerHTML={{ 
                  __html: post.content
                    .split('\n\n')
                    .map(para => para.trim())
                    .filter(para => para.length > 0)
                    .map(para => `<p>${para.replace(/\n/g, '<br>')}</p>`)
                    .join('') 
                }}
              />
            </CardContent>
          </Card>
        </article>
      </div>
    </div>
  );
}
