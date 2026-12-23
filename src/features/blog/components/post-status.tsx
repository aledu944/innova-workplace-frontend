import type { BlogPostSummary } from "../entities/blog-post.entity";
import { Badge } from "#/shared/components/ui/badge";

export const PostStatus = ({ post }: { post: Pick<BlogPostSummary, "status" | "publishedAt"> }) => {
    if (post.status === "DRAFT") return <Badge variant="warning">Borrador</Badge>;
    if (post.publishedAt && post.publishedAt > new Date()) return <Badge variant="info">Programado</Badge>;
    return <Badge variant="success">Publicado</Badge>;
};
