import { queryOptions } from "@tanstack/react-query";

import type { BlogFilters } from "../schema";
import { getBlogPost } from "../server/get-blog-post";
import { getBlogPosts } from "../server/get-blog-posts";

export const blogQueries = {
    all: ["blog"] as const,
    list: (filters: BlogFilters) =>
        queryOptions({
            queryKey: [...blogQueries.all, "list", filters] as const,
            queryFn: () => getBlogPosts({ data: filters }),
        }),
    detail: (id: string) =>
        queryOptions({
            queryKey: [...blogQueries.all, "detail", id] as const,
            queryFn: () => getBlogPost({ data: id }),
        }),
};
