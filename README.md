# Getting Started with Create React App

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

The page will reload when you make changes.\
You may also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can't go back!**

If you aren't satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you're on your own.

You don't have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn't feel obligated to use this feature. However we understand that this tool wouldn't be useful if you couldn't customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).

### Code Splitting

This section has moved here: [https://facebook.github.io/create-react-app/docs/code-splitting](https://facebook.github.io/create-react-app/docs/code-splitting)

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)

## Configurable home page

The home page fetches the published configuration from
`/api/v1/public/home-page` and renders registered section types. It uses the
bundled seed configuration if the request fails; unknown or malformed sections
are skipped with a console warning. Published content is revalidated on each
page load so newly published changes are shown without stale browser caching.
Draft previews use the query string `?preview=<signed-token>` and are requested
without browser caching.

Set `REACT_APP_API_BASE` to the API origin when the client and API are hosted
separately. Copy `.env.example` to `.env.local` for local development and
replace its placeholder values. The client seed JSON must stay identical to
the canonical backend seed at `app/data/home_page_seed.json` in the CT
repository; the backend seed parity test verifies this.

### Package SEO and slug redirects

`npm run build` prerenders every published package and destination into
`build/<slug>/index.html` and `build/destinations/<slug>/index.html`,
and generates `build/destinations/index.html` for the destination directory
route, including route-specific metadata, canonical URLs, structured data and
crawlable content. The build reads published data from the public API and
validates the generated JSON-LD before deployment. The current VPS deployment
serves these static files; its web root must point to `build` and serve
directory index files.

The build also includes published destinations in `public/sitemap.xml`.
Destination detail pages publish `TouristDestination` and breadcrumb structured
data alongside their canonical metadata. Detail-page links, sitemap entries and
canonical URLs use trailing slashes to match the deployed static directory URLs.

The same renderer is exposed through `api/package-seo.js` for Vercel
deployments. It also returns HTTP 301 redirects for historical slugs recorded
by the backend. Set `API_BASE_URL` if the public API uses a different origin.
Apply the backend Alembic migrations before deploying so editable SEO fields,
brochures, FAQs, memories and slug redirects are available.
When a package's SEO description is blank, its package description is used as
the fallback; enter a custom description in the admin panel to override it.
Generated titles avoid repeating "Tour Package"; search snippets end at a
sentence or word boundary while the full description remains in crawlable
package content.

After deploying, use Google Search Console's URL Inspection live test on a
package URL and confirm its rendered HTML contains the package title,
description, canonical URL and valid Product/Breadcrumb JSON-LD before
requesting indexing.
