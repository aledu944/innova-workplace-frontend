import { useState } from "react";
import { Controller, FormProvider, useWatch } from "react-hook-form";
import MDEditor from "@uiw/react-md-editor/nohighlight";
import "@uiw/react-md-editor/markdown-editor.css";
import "@uiw/react-markdown-preview/markdown.css";

import type { BlogPost } from "../entities/blog-post.entity";
import type { BlogPostInput } from "../schema";
import { useBlogEditor } from "../hooks/use-blog-editor";
import { checkSeo, countWords, toSlug } from "../utils/seo-check";
import { ImageButton } from "./image-button";
import { PostStatus } from "./post-status";
import { SeoPanel } from "./seo-panel";
import { TextField } from "./text-field";

import { Button } from "#/shared/components/ui/button";
import { Card, CardContent } from "#/shared/components/ui/card";
import { Field, FieldError, FieldLabel } from "#/shared/components/ui/field";
import { Input } from "#/shared/components/ui/input";
import { Spinner } from "#/shared/components/ui/spinner";

const Panel = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <Card className="gap-0 py-0">
        <CardContent className="space-y-4 p-5">
            <h2 className="text-base font-semibold">{title}</h2>
            {children}
        </CardContent>
    </Card>
);

export const BlogEditor = ({ post }: { post?: BlogPost }) => {
    const { editorForm, handleSave, handlePublish, handleUnpublish, isWorking } = useBlogEditor(post);
    const values = useWatch({ control: editorForm.control }) as BlogPostInput;
    const [schedule, setSchedule] = useState("");

    const isPublished = post?.status === "PUBLISHED";
    const canPublish = checkSeo(values).every((check) => check.ok || !check.required);
    const words = countWords(values.content);

    return (
        <FormProvider {...editorForm}>
            <form onSubmit={handleSave} noValidate className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
                <div className="space-y-6">
                    <Card className="gap-0 py-0">
                        <CardContent className="space-y-5 p-5">
                            <TextField name="title" label="Título" placeholder="De qué trata el artículo" max={120} className="h-12 text-lg font-semibold" />
                            <TextField name="excerpt" label="Extracto" placeholder="Dos frases que inviten a leer" multiline max={300} />
                            <Controller
                                name="content"
                                control={editorForm.control}
                                render={({ field, fieldState }) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <div className="flex flex-wrap items-center justify-between gap-3">
                                            <FieldLabel htmlFor={field.name}>Artículo (Markdown)</FieldLabel>
                                            <div className="flex items-center gap-3">
                                                <span className="text-xs tabular-nums text-muted-foreground">
                                                    {words} palabras · {Math.max(1, Math.round(words / 200))} min
                                                </span>
                                                <ImageButton
                                                    label="Insertar imagen"
                                                    onUploaded={(url) => field.onChange(`${field.value}\n\n![Describe la imagen](${url})\n`)}
                                                />
                                            </div>
                                        </div>
                                        <div data-color-mode="dark">
                                            <MDEditor
                                                value={field.value}
                                                onChange={(value) => field.onChange(value ?? "")}
                                                className="course-md-editor"
                                                height={560}
                                                preview="live"
                                                textareaProps={{ id: field.name, placeholder: "## Primer apartado\n\nEscribe aquí…" }}
                                            />
                                        </div>
                                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                    </Field>
                                )}
                            />
                        </CardContent>
                    </Card>

                    <Panel title="Portada">
                        {values.coverUrl && <img src={values.coverUrl} alt={values.coverAlt} className="aspect-video w-full max-w-xl rounded-lg border object-cover" />}
                        <div className="flex flex-wrap items-center gap-3">
                            <ImageButton label="Subir portada" onUploaded={(url) => editorForm.setValue("coverUrl", url, { shouldDirty: true, shouldValidate: true })} />
                            <span className="text-xs text-muted-foreground">1600 × 900 px, hasta 4 MB</span>
                        </div>
                        <TextField name="coverUrl" label="O pega la URL de la imagen" placeholder="https://" />
                        <TextField name="coverAlt" label="Texto alternativo" placeholder="Qué se ve en la imagen" max={160} />
                    </Panel>
                </div>

                <div className="space-y-6 xl:sticky xl:top-4">
                    <Panel title="Publicación">
                        <div className="flex items-center justify-between gap-3 text-sm">
                            <span className="text-muted-foreground">Estado</span>
                            {post ? <PostStatus post={post} /> : <span>Sin guardar</span>}
                        </div>
                        {!isPublished && (
                            <Field>
                                <FieldLabel htmlFor="schedule">Programar (opcional)</FieldLabel>
                                <Input id="schedule" type="datetime-local" value={schedule} onChange={(event) => setSchedule(event.target.value)} />
                            </Field>
                        )}
                        <div className="flex flex-col gap-2">
                            {!isPublished && (
                                <Button type="button" disabled={isWorking || !canPublish} onClick={() => handlePublish(schedule ? new Date(schedule).toISOString() : undefined)}>
                                    {isWorking && <Spinner />}
                                    {schedule ? "Programar" : "Publicar"}
                                </Button>
                            )}
                            <Button type="submit" variant={isPublished ? "default" : "outline"} disabled={isWorking}>
                                {isPublished ? "Guardar cambios" : "Guardar borrador"}
                            </Button>
                            {isPublished && (
                                <Button type="button" variant="outline" disabled={isWorking} onClick={handleUnpublish}>
                                    Despublicar
                                </Button>
                            )}
                        </div>
                        {!canPublish && !isPublished && <p className="text-xs text-muted-foreground">Para publicar, completa lo marcado en la revisión SEO.</p>}
                    </Panel>

                    <Panel title="Dirección y etiquetas">
                        <TextField name="slug" label="Slug" placeholder={toSlug(values.title) || "se-genera-del-titulo"} disabled={Boolean(post?.publishedAt)} />
                        {post?.publishedAt && <p className="text-xs text-muted-foreground">Fijo desde que se publicó, para no romper los enlaces.</p>}
                        <TextField name="tags" label="Etiquetas (separadas por comas)" placeholder="nestjs, backend" />
                    </Panel>

                    <Panel title="Buscadores">
                        <TextField name="seoTitle" label="Título SEO (opcional)" placeholder={values.title} max={70} />
                        <TextField name="seoDescription" label="Descripción SEO (opcional)" placeholder="Si se deja vacía se usa el extracto" multiline max={160} />
                    </Panel>

                    <SeoPanel values={values} />
                </div>
            </form>
        </FormProvider>
    );
};
