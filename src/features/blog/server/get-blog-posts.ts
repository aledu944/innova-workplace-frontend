import { createServerFn } from "@tanstack/react-start";

import apiClient from "#/shared/lib/api-client";
import { toBlogPostSummary } from "../mappers/blog-post.mapper";
import { blogFiltersSchema } from "../schema";
import type { BlogPostsResponse } from "../types/blog-response.interface";

export const getBlogPosts = createServerFn({ method: "GET" })
    .validator(blogFiltersSchema)
    .handler(async ({ data: params }) => {
        const { data } = await apiClient.get<BlogPostsResponse>("/blog/posts", { params });
        return { posts: data.posts.map(toBlogPostSummary), meta: data.meta };
    });
