/** URL of a file in /public that also works when the site is deployed under a sub-path (vite `base`). */
export const asset = (file: string) => `${import.meta.env.BASE_URL}${file}`;
