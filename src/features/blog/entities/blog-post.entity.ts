export type BlogPostStatus = "DRAFT" | "PUBLISHED";

export interface BlogPostSummary {
    id: string;
    slug: string;
    title: string;
    status: BlogPostStatus;
    coverUrl: string | null;
    tags: string[];
    publishedAt: Date | null;
    updatedAt: Date;
    authorName: string;
}

export interface BlogPost extends BlogPostSummary {
    excerpt: string;
    content: string;
    coverAlt: string;
    seoTitle: string;
    seoDescription: string;
}
