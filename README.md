# Félins & Croquettes

This Vite project contains the storefront and the French admin panel at `/admin`. The Express API lives in [backend-end](../backend-end/README.md). Use Node.js 22.14 or newer.

## Run locally

From the project root, start the backend in one terminal.

```sh
cd backend-end
npm ci
npm run dev
```

Start the storefront in another terminal.

```sh
cd front-end
npm ci
npm run dev
```

The storefront defaults to [port 5175](http://127.0.0.1:5175/) and the [admin panel](http://127.0.0.1:5175/admin) uses the same port. If Vite prints a different URL, use that address and append `/admin`. Use the value of `ADMIN_PASSWORD` from `backend-end/.env` to sign in. Keep both services running. After the initial install you can skip `npm ci`.

Vite forwards `/api` to `http://127.0.0.1:4100` in development and preview. To change the target, set `API_PROXY_TARGET` in `front-end/.env.local` and restart Vite. Store all credentials in the backend.

## Manage products

- Select **Ajouter un produit** to add a product. Enter a name, category and price. Optionally add a brand, format, description and up to four JPG, PNG or WebP photos. Each file can be up to 5 MiB and 32 megapixels.
- Select a thumbnail to make it the main photo. To remove a photo, select it and use the trash button over the preview.
- To start a promotion, turn on **Remise**, enter a whole percentage from 1 to 99 and save. Turn it off and save to restore the original price. Use **En promotion** to find active discounts.
- Select a product or its pencil icon to edit it. **Supprimer** asks for confirmation before deleting it and its uploaded photos.

Prices are in Tunisian dinars with up to three decimal places. The shop rounds each discounted unit to the nearest millime, with a one-millime minimum, before multiplying by quantity. The admin preview, storefront, saved cart and WhatsApp order use the same calculation. The storefront refreshes when loaded or when its tab becomes visible again.

## Build and deploy

On Vercel, deploy this repository as a Vite project with output directory `dist`. No frontend environment variables are required. [vercel.json](vercel.json) serves the admin panel at `/admin` and forwards `/api/*` to `https://felins-backend.vercel.app/api/*`. The browser keeps using the storefront origin for the session cookie, products and uploaded photos. Preview deployments use the same backend, so admin edits there also change the live catalogue.

After deploying, open `/api/products` on the storefront domain and check that it returns JSON. Check that refreshing `/admin` opens the sign-in page or your active session.

Run `npm run build` from this folder. Use `npm run preview` with the development API running to test the built frontend. The production backend can serve the sibling `front-end/dist` directory directly, or a separate web host can proxy `/api` to the backend and serve `index.html` at `/admin`.

Original spreadsheet images live in `public/products`. MongoDB holds uploaded images and live products. Publishing only `dist` without the API provides the bundled catalogue and disables admin access. If you regenerate `src/data/products.json` from the spreadsheets, run `npm run sync:catalogue` from `backend-end` to refresh the seed for future new databases.
