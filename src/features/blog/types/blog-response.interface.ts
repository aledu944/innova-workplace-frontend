import type { PaginationMeta } from "#/shared/types/pagination";
import type { BlogPostStatus } from "../entities/blog-post.entity";

export interface BlogPostSummaryResponse {
    id: string;
    slug: string;
    title: string;
    status: BlogPostStatus;
    coverUrl: string | null;
    tags: string[];
    publishedAt: string | null;
    updatedAt: string;
    authorName: string;
}

export interface BlogPostResponse extends BlogPostSummaryResponse {
    excerpt: string;
    content: string;
    coverAlt: string | null;
    seoTitle: string | null;
    seoDescription: string | null;
}

export interface BlogPostsResponse {
    posts: BlogPostSummaryResponse[];
    meta: PaginationMeta;
}
