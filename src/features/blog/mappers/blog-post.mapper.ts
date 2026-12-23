import type { BlogPost, BlogPostSummary } from "../entities/blog-post.entity";
import type { BlogPostInput } from "../schema";
import type { BlogPostResponse, BlogPostSummaryResponse } from "../types/blog-response.interface";

export const toBlogPostSummary = (response: BlogPostSummaryResponse): BlogPostSummary => ({
    ...response,
    publishedAt: response.publishedAt ? new Date(response.publishedAt) : null,
    updatedAt: new Date(response.updatedAt),
});

export const toBlogPost = (response: BlogPostResponse): BlogPost => ({
    ...response,
    ...toBlogPostSummary(response),
    coverAlt: response.coverAlt ?? "",
    seoTitle: response.seoTitle ?? "",
    seoDescription: response.seoDescription ?? "",
});

export const toTags = (text: string) => [...new Set(text.split(",").map((tag) => tag.trim()).filter(Boolean))];

export const toBlogPostPayload = ({ tags, coverUrl, ...values }: BlogPostInput) => ({
    ...values,
    coverUrl: coverUrl || null,
    tags: toTags(tags),
});

export const toBlogPostForm = (post?: BlogPost): BlogPostInput => ({
    title: post?.title ?? "",
    slug: post?.slug ?? "",
    excerpt: post?.excerpt ?? "",
    content: post?.content ?? "",
    coverUrl: post?.coverUrl ?? "",
    coverAlt: post?.coverAlt ?? "",
    tags: post?.tags.join(", ") ?? "",
    seoTitle: post?.seoTitle ?? "",
    seoDescription: post?.seoDescription ?? "",
});
