# Ashish Gajjar — Design Portfolio

An interactive portfolio of Ashish Gajjar’s print and digital design work. Browse projects by medium, explore a feed of sketches and design studies, or open a project to read the story behind it.

Built with React 18, TypeScript, Vite 6 and React Router. The app includes sample content and runs locally without a database.

## Run locally

Use **Node.js 22 or later** and npm. The locked Supabase client requires Node.js 22 even when you run the app with local data.

```sh
git clone https://github.com/ashishgajjar360-source/Portfolio-Website-Ashish-.git ashish-portfolio
cd ashish-portfolio
npm ci
npm run dev
```

Open [localhost:5173](http://localhost:5173) or the URL Vite prints if that port is in use.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server with live updates |
| `npm run build` | Run the TypeScript checks and build the site in `dist/` |
| `npm run preview` | Serve the latest production build locally |

## Explore the portfolio

| Route | What you’ll find |
| --- | --- |
| `/` | A looping row of Home, Work and Posts cards. Scroll or swipe to move between cards. |
| `/work` | Print folders run vertically and digital folders run horizontally. Use the arrow keys or swipe. Select a side card to center it, then select it again to open the folder. |
| `/specificwork` | The full project gallery. Opening a folder adds `mediaType` and `category` filters to the URL. |
| `/specificwork/*` | An individual project. The Work link returns to the filtered gallery. |
| `/posts` | A category filter and a three-column feed on desktop. On mobile, all posts fit into two scrollable columns. |
| `/posts/*` | An individual post with an image and Markdown content. |
| `/collections` | A placeholder for future collections. |
| `/admin` | An editor for projects, folders, posts and Supabase settings. |

For example, `/specificwork?mediaType=Print+Media&category=Packaging` shows print packaging projects. If a folder has no matching projects, **View all projects** opens the full gallery.

## Update the content

For changes that travel with the repository, edit the bundled data and commit the files.

| File | Content |
| --- | --- |
| [homeCardsData.ts](src/data/homeCardsData.ts) | Homepage titles, copy and destinations |
| [workFoldersData.ts](src/data/workFoldersData.ts) | Print and digital folder names, introductions and taglines |
| [specificWorkData.ts](src/data/specificWorkData.ts) | Project metadata, gallery placement and Markdown |
| [postsData.ts](src/data/postsData.ts) | Posts, categories, image ratios and Markdown |

- Give each item a unique ID and a stable slug. Slugs can include folder segments such as `Packaging/packaging-demo`.
- Match a project’s `mediaType` and `category` to its folder. For example, use `Print Media` and `Packaging`. Set `isHero` to feature a project at the top of its gallery.
- Use `col` values 1–2 for projects and 1–3 for posts. The mobile feed redistributes posts automatically.
- Place approved images in `public/Images/` and reference them with paths such as `/Images/poster.jpg`. Match the filename’s capitalization.
- Write the body in Markdown. The detail page already displays the title.

Without a Supabase URL, edits made in `/admin` stay in that browser’s local storage. They do not change the source files or appear for other visitors. If a file edit seems to have no effect, try a private window to check the bundled data without your cached edits.

## Optional Supabase setup

> [!WARNING]
> The admin route has no sign-in requirement. The supplied SQL allows anonymous inserts, updates and deletes. Use an isolated development project for this setup. Before connecting a public site, require editor authentication and restrict writes through database policies.

1. Review [supabase_schema.sql](supabase_schema.sql) and run it in the SQL editor of a new development project. It creates `projects`, `work_folders` and `posts` and inserts sample records.
2. Create `.env.local` in the repository root and use the URL and publishable key from the same project.

   ```dotenv
   VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_PUBLISHABLE_KEY
   ```

3. Restart Vite and open `/admin` → **Supabase Settings & SQL**. Use **Save & Test Connection** to verify the connection.

Values saved in the admin panel override environment values in that browser. Vite exposes `VITE_` variables to the browser, so never use a secret or service-role key here.

**Push Local Data to Supabase** writes the bundled defaults and can overwrite records with matching IDs. It does not export your browser’s cached edits.

## Build and deploy

Run `npm run build`, then `npm run preview` to inspect the result. Publish the contents of `dist/` at the site root. Configure the host to serve `index.html` for unknown application paths so refreshing a nested project or post URL works.

Review the entire `public/` directory before deploying. Vite copies its contents into the build, including files that no page links to.

### Smoke checks

- From Home, use the mouse wheel to move to Work. Confirm that arrow keys move through both sets of folders.
- Open Print Media → Packaging, select a project and return using the Work link. The gallery should still show Packaging.
- At a phone-sized viewport, open Posts, select a category, then return to All. Check that both columns are visible and the last post is reachable.
- Refresh a valid detail URL, then try `/posts/missing-post`. The missing page should offer a link back to Posts.
