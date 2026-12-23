import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import apiClient from "#/shared/lib/api-client";
import { toBlogPost } from "../mappers/blog-post.mapper";
import type { BlogPostResponse } from "../types/blog-response.interface";

export const getBlogPost = createServerFn({ method: "GET" })
    .validator(z.uuid())
    .handler(async ({ data: id }) => {
        const { data } = await apiClient.get<BlogPostResponse>(`/blog/posts/${id}`);
        return toBlogPost(data);
    });
