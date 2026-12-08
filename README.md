# Muhammad Arbab Arshad's Personal Website

Personal academic website: https://arbabarshad.com

The site is based on [Jon Barron's website template](https://jonbarron.info/). The live branch is `minimall-website` (GitHub Pages source). The `CNAME` file sets the custom domain.

## Theme and shared navigation

- The theme matches the podcast site, https://arbabarshad.com/podcast/. It uses a white page, IBM Plex Sans (Google Fonts), and one 720 px column.
- All styles are in `stylesheet.css`. Do not add inline colors, gradients, colored boxes, or emojis.
- Every page has the same top bar as the podcast site. The order is: Arbab, Podcast, Blog on the left, and LinkedIn, Contact on the right.
- The podcast page is in `podcast/index.html` in this repository. It has its own styles in the page. If you change the top bar, change it there too.
- The booking page is in `podcast/book/index.html`. It embeds the Google Calendar booking page of podcast@arbabarshad.com. Set the times, the length and the description in Google Calendar, not in the page. If you change the top bar, change it there too.
- "Contact" links to `/#contact`, the links row under the intro on the home page.
- Links to pages of this site start with `/` (for example `/blog/`). Links to the other site use full `https://` URLs.

## Preview

Run a local server from the repository folder:

```bash
python -m http.server 8766
```

Then open http://127.0.0.1:8766/. Check each changed page at desktop width and at 375 px width. The page must not scroll sideways.

## Resume (turned off)

The resume is not published at this time. The PDF is not tracked in git. A local copy is in `../resume-archive/resume.pdf`, outside the repository. To publish it again, copy it to `data-me/resume.pdf`, add it to git, and restore the link at the `RESUME` comment in the links row of `index.html`.

## Project Structure

```
arbab-ml.github.com/
├── index.html          # Home page: intro, highlights, experience, honors, publications, blog
├── stylesheet.css      # All styles (theme shared with the podcast site)
├── CNAME               # Custom domain (arbabarshad.com)
├── images/favicon/     # Favicon
├── images-me/          # Photo, logos, and publication thumbnails
├── data-me/            # Posters (PDF)
├── podcast/
│   ├── index.html      # Podcast page (own styles)
│   └── book/index.html # Booking page (embeds the Google Calendar booking page)
├── blog/
│   ├── index.html      # Blog listing page
│   ├── images/         # Blog images
│   └── posts/
│       ├── template.html  # Template for new posts
│       └── *.html         # Individual blog posts
├── index-barron.html, data/, mipnerf*/, zipnerf/   # Original template files, not used
└── README.md           # This file
```

## Creating a New Blog Post

1. **Copy the template:**
   ```bash
   cp blog/posts/template.html blog/posts/your-new-post-name.html
   ```

2. **Edit your new post (`your-new-post-name.html`):**
   - **Metadata (HTML Head):**
     - Update `<title>[POST TITLE] | Muhammad Arbab Arshad</title>`
     - Update `<meta name="description" content="[POST DESCRIPTION]">`
   - **Post Header (HTML Body):**
     - Update `<h1>[POST TITLE]</h1>`
     - Update `<time>[DATE - Month DD, YYYY]</time> · [READING TIME] min read`
   - **Markdown Content:**
     - Locate `<script type="text/markdown" id="markdown-source">`
     - Write your blog post in Markdown inside this tag, after the `---` line

3. **Add your post to the blog index (`blog/index.html`), newest first:**
   ```html
   <div class="post-item">
     <p class="meta">Month DD, YYYY</p>
     <h2><a href="posts/your-new-post-name.html">Your Post Title</a></h2>
     <p>A brief description of your post.</p>
   </div>
   ```

4. **Add images (if needed):**
   - Place images in `blog/images/`
   - Reference in Markdown: `![Alt text](../images/your-image.jpg)`

## Style Guidelines

- Keep the design plain and the same as the podcast site
- Use one h1 on each page, and alt text on each image
- Use proper heading hierarchy (h1 for title, h2 for sections, h3 for subsections)
- Include reading time estimates (~200-250 words per minute)
- Add meta descriptions for SEO (150-160 characters)
- Use descriptive, SEO-friendly URLs (e.g., `journaling-in-ai.html`)

## URL Structure

- Homepage: `/`
- Blog index: `/blog/`
- Blog posts: `/blog/posts/post-name.html`

## Technical Notes

- Blog posts use Markdown rendered client-side via `Marked.js`
- No build step required - just edit HTML files directly
- Test navigation links before publishing

## Blog (disabled)

The blog is off for now (2026-12-07). Its files are in `../blog-archive/blog/`, outside this repository. To turn it on again, move the `blog` folder back here, and add the "Blog" link to the top bar of each page and to the links row (see the BLOG comment in `index.html`).
