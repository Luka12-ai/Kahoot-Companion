export const proxyImageUrl = (url: string | undefined): string | undefined => {
    if (!url) {
        return undefined;
    }
    // Using a more reliable proxy to bypass potential CORS issues with Kahoot media files.
    return `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`;
};
