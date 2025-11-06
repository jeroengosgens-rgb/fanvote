import { useQuery, useMutation } from "@tanstack/react-query";
import { Link, useParams, useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { ArrowLeft, Save, Upload } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import type { BlogPost } from "@shared/schema";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function BlogEditor() {
  const params = useParams<{ slug?: string }>();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [featuredImage, setFeaturedImage] = useState("");
  const [status, setStatus] = useState<"draft" | "published">("draft");
  const [isPublished, setIsPublished] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);

  const isEditMode = !!params.slug;

  const { data: existingPost, isLoading } = useQuery<BlogPost>({
    queryKey: [`/api/blog/${params.slug}`],
    enabled: isEditMode && !!params.slug,
  });

  useEffect(() => {
    if (existingPost) {
      setTitle(existingPost.title);
      setSlug(existingPost.slug);
      setExcerpt(existingPost.excerpt);
      setContent(existingPost.content);
      setFeaturedImage(existingPost.featuredImage || "");
      setStatus(existingPost.status as "draft" | "published");
      setIsPublished(existingPost.status === "published");
    }
  }, [existingPost]);

  const generateSlug = (text: string) => {
    return text
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");
  };

  const handleTitleChange = (value: string) => {
    setTitle(value);
    if (!isEditMode) {
      setSlug(generateSlug(value));
    }
  };

  const handleImageSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setImageFile(file);
      
      // Show preview immediately
      const reader = new FileReader();
      reader.onloadend = () => {
        setFeaturedImage(reader.result as string);
      };
      reader.readAsDataURL(file);

      // Upload to server
      try {
        const formData = new FormData();
        formData.append("image", file);

        const response = await fetch("/api/blog/upload", {
          method: "POST",
          credentials: "include",
          body: formData,
        });

        if (!response.ok) {
          throw new Error("Failed to upload image");
        }

        const data = await response.json();
        setFeaturedImage(data.url);
        
        toast({
          title: "Image uploaded",
          description: "Your image has been uploaded successfully",
        });
      } catch (error) {
        toast({
          title: "Upload failed",
          description: "Failed to upload image. Please try again.",
          variant: "destructive",
        });
        setImageFile(null);
        setFeaturedImage("");
        if (fileInputRef.current) fileInputRef.current.value = "";
      }
    }
  };

  const saveMutation = useMutation({
    mutationFn: async (data: any) => {
      const url = isEditMode ? `/api/blog/${existingPost?.id}` : "/api/blog";
      const method = isEditMode ? "PATCH" : "POST";
      
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to save post");
      }

      return response.json();
    },
    onSuccess: (savedPost) => {
      toast({
        title: isEditMode ? "Post updated" : "Post created",
        description: `Blog post has been ${isEditMode ? "updated" : "created"} successfully`,
      });
      queryClient.invalidateQueries({ queryKey: ['/api/blog'] });
      queryClient.invalidateQueries({ queryKey: [`/api/blog/${savedPost.slug}`] });
      setLocation(`/blog/${savedPost.slug}`);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSave = () => {
    if (!title.trim() || !slug.trim() || !excerpt.trim() || !content.trim()) {
      toast({
        title: "Validation error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    const data = {
      title: title.trim(),
      slug: slug.trim(),
      excerpt: excerpt.trim(),
      content: content.trim(),
      featuredImage: featuredImage || null,
      status: isPublished ? "published" : "draft",
      publishedAt: isPublished ? new Date().toISOString() : null,
    };

    saveMutation.mutate(data);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
              <p className="mt-4 text-muted-foreground">Loading...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <Link href={isEditMode ? `/blog/${params.slug}` : "/blog"}>
            <Button variant="ghost" data-testid="button-back">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Button>
          </Link>
          <Button 
            onClick={handleSave} 
            disabled={saveMutation.isPending}
            size="lg"
            data-testid="button-save"
          >
            <Save className="mr-2 h-5 w-5" />
            {saveMutation.isPending ? "Saving..." : "Save Post"}
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{isEditMode ? "Edit Post" : "Create New Post"}</CardTitle>
            <CardDescription>
              {isEditMode ? "Update your blog post" : "Write a new blog post for your audience"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Title */}
            <div className="space-y-2">
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="Enter post title"
                data-testid="input-title"
              />
            </div>

            {/* Slug */}
            <div className="space-y-2">
              <Label htmlFor="slug">Slug (URL) *</Label>
              <Input
                id="slug"
                value={slug}
                onChange={(e) => setSlug(generateSlug(e.target.value))}
                placeholder="post-url-slug"
                data-testid="input-slug"
              />
              <p className="text-sm text-muted-foreground">
                URL: /blog/{slug || "your-slug-here"}
              </p>
            </div>

            {/* Excerpt */}
            <div className="space-y-2">
              <Label htmlFor="excerpt">Excerpt *</Label>
              <Textarea
                id="excerpt"
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="Brief description of your post (shown in preview)"
                rows={3}
                maxLength={500}
                data-testid="textarea-excerpt"
              />
              <p className="text-sm text-muted-foreground">
                {excerpt.length}/500 characters
              </p>
            </div>

            {/* Featured Image */}
            <div className="space-y-2">
              <Label>Featured Image</Label>
              <div className="flex gap-2">
                <Input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleImageSelect}
                  accept="image/*"
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  data-testid="button-upload-image"
                >
                  <Upload className="mr-2 h-4 w-4" />
                  Upload Image
                </Button>
                {featuredImage && (
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => {
                      setFeaturedImage("");
                      setImageFile(null);
                      if (fileInputRef.current) fileInputRef.current.value = "";
                    }}
                  >
                    Remove
                  </Button>
                )}
              </div>
              {featuredImage && (
                <div className="mt-4 w-full h-48 rounded-lg overflow-hidden bg-muted">
                  <img
                    src={featuredImage}
                    alt="Preview"
                    className="w-full h-full object-cover"
                    data-testid="img-preview"
                  />
                </div>
              )}
            </div>

            {/* Content */}
            <div className="space-y-2">
              <Label htmlFor="content">Content *</Label>
              <Textarea
                id="content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write your post content here (HTML supported)"
                rows={15}
                data-testid="textarea-content"
              />
              <p className="text-sm text-muted-foreground">
                You can use basic HTML formatting (paragraphs, headings, bold, italic, lists, etc.)
              </p>
            </div>

            {/* Publish Toggle */}
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="space-y-0.5">
                <Label htmlFor="publish-toggle" className="text-base">
                  Publish Post
                </Label>
                <p className="text-sm text-muted-foreground">
                  {isPublished 
                    ? "Post will be visible to everyone" 
                    : "Post will be saved as draft"}
                </p>
              </div>
              <Switch
                id="publish-toggle"
                checked={isPublished}
                onCheckedChange={setIsPublished}
                data-testid="switch-publish"
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
