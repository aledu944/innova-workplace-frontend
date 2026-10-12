const YOUTUBE_ID = /^[\w-]{11}$/;

/** Id de un video de YouTube (watch, youtu.be, live, embed o shorts); null si no es válido. */
export const extractYoutubeId = (url?: string | null): string | null => {
    if (!url) return null;

    let parsed: URL;
    try {
        parsed = new URL(url.trim());
    } catch {
        return null;
    }

    const host = parsed.hostname.replace(/^(www|m)\./, "");
    let id: string | null = null;

    if (host === "youtu.be") {
        id = parsed.pathname.split("/")[1] ?? null;
    } else if (host === "youtube.com" || host === "youtube-nocookie.com") {
        const [, kind, value] = parsed.pathname.split("/");
        id = kind === "watch" ? parsed.searchParams.get("v") : ["live", "embed", "shorts"].includes(kind) ? value : null;
    }

    return id && YOUTUBE_ID.test(id) ? id : null;
};
