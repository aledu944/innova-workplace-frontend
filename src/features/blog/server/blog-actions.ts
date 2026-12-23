import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import apiClient from "#/shared/lib/api-client";
import { handleServerFunctionError } from "#/shared/helpers";
import { toBlogPostPayload } from "../mappers/blog-post.mapper";
import { blogPostSchema, publishSchema } from "../schema";
import type { BlogPostResponse } from "../types/blog-response.interface";

export const saveBlogPost = createServerFn({ method: "POST" })
    .validator(z.object({ id: z.uuid().optional(), values: blogPostSchema }))
    .handler(async ({ data: { id, values } }) => {
        try {
            const payload = toBlogPostPayload(values);
            const { data } = id
                ? await apiClient.patch<BlogPostResponse>(`/blog/posts/${id}`, payload)
                : await apiClient.post<BlogPostResponse>("/blog/posts", payload);
            return { data: { id: data.id, slug: data.slug }, error: null };
        } catch (error) {
            return handleServerFunctionError(error);
        }
    });

export const publishBlogPost = createServerFn({ method: "POST" })
    .validator(publishSchema)
    .handler(async ({ data: { id, publishedAt } }) => {
        try {
            await apiClient.post(`/blog/posts/${id}/publish`, { publishedAt });
            return { data: true, error: null };
        } catch (error) {
            return handleServerFunctionError(error);
        }
    });

export const unpublishBlogPost = createServerFn({ method: "POST" })
    .validator(z.uuid())
    .handler(async ({ data: id }) => {
        try {
            await apiClient.post(`/blog/posts/${id}/unpublish`);
            return { data: true, error: null };
        } catch (error) {
            return handleServerFunctionError(error);
        }
    });

export const deleteBlogPost = createServerFn({ method: "POST" })
    .validator(z.uuid())
    .handler(async ({ data: id }) => {
        try {
            await apiClient.delete(`/blog/posts/${id}`);
            return { data: true, error: null };
        } catch (error) {
            return handleServerFunctionError(error);
        }
    });
