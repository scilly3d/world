// Where the big files are: the land, models, scanned surfaces, sky and sounds (the data repository). Each app is built with the address of the published ones, `/data/` (vite.js);
// without it they are beside the page. The world's own small files (public/scenery) are always beside the page, at import.meta.env.BASE_URL.
/* global __DATA__ */
export const DATA = typeof __DATA__ === 'string' ? __DATA__ : import.meta.env?.BASE_URL ?? './';
