import { html, slot } from 'rend'

export async function layout(d) {
  let title = d.title ? d.title + ' - Microblog' : 'Microblog'
  return html`<!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <title>${title}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <link
          rel="icon"
          href="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220%22><text y=%2226%22 font-size=%2226%22>💬</text></svg>" />

        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
        <link
          rel="preload"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=swap"
          as="style"
          onload="this.onload=null;this.rel='stylesheet'" />
        <link
          rel="preload"
          href="https://fonts.googleapis.com/css2?family=Google+Sans+Flex:wght@400;500;700&display=swap"
          as="style"
          onload="this.onload=null;this.rel='stylesheet'" />

        <link rel="stylesheet" href="/css/styles.css" />

        <script type="importmap">
          {
            "imports": {
              "lit": "https://cdn.jsdelivr.net/npm/lit@3/index.js",
              "lit/": "https://cdn.jsdelivr.net/npm/lit@3/",
              "@lit/localize": "https://cdn.jsdelivr.net/npm/@lit/localize/lit-localize.js",
              "@lit/reactive-element": "https://cdn.jsdelivr.net/npm/@lit/reactive-element@2/reactive-element.js",
              "@lit/reactive-element/": "https://cdn.jsdelivr.net/npm/@lit/reactive-element@2/",
              "lit-element/lit-element.js": "https://cdn.jsdelivr.net/npm/lit-element@4/lit-element.js",
              "lit-html": "https://cdn.jsdelivr.net/npm/lit-html@3/lit-html.js",
              "lit-html/": "https://cdn.jsdelivr.net/npm/lit-html@3/",
              "material/": "https://cdn.jsdelivr.net/gh/material-esm/material@3/",
              "api": "https://cdn.jsdelivr.net/gh/treeder/api@1/api.js",
              "state": "https://cdn.jsdelivr.net/gh/treeder/state@3/state.js",
              "models": "https://cdn.jsdelivr.net/gh/treeder/models@1/index.js",
              "passkeys/": "https://cdn.jsdelivr.net/gh/treeder/passkeys@4/"
            }
          }
        </script>
      </head>
      <body>
        <script type="module">
          import 'passkeys/public/components/sign-in-button.js'
          import 'material/icon/icon.js'
        </script>
        <div style="max-width: 720px; margin: 0 auto; padding: 16px 20px;">
          <div
            class="flex g12 jcsb mb24 topnav aic"
            style="border-bottom: 1px solid var(--md-sys-color-outline-variant, #eaeaea); padding-bottom: 16px;">
            <a href="/" class="flex g8 aic" style="text-decoration: none; color: inherit;">
              <span style="font-size: 28px; line-height: 1;">💬</span>
              <div class="title-large" style="font-weight: 700; letter-spacing: -0.5px;">Microblog</div>
            </a>
            <div class="flex g12 aic">
              ${
                d.user
                  ? html`
                      <a
                        href="/u/${d.user.username || d.user.id}"
                        class="title-medium flex aic g6"
                        style="color: var(--md-sys-color-primary, #6200ea); font-weight: 600; text-decoration: none; padding: 6px 12px; border-radius: 999px; background: rgba(98, 0, 234, 0.08);">
                        <md-icon style="font-size: 20px;">person</md-icon>
                        <span>@${d.user.username || d.user.name}</span>
                      </a>
                    `
                  : ''
              }
              <div>
                <sign-in-button href="/signin">Sign In</sign-in-button>
              </div>
            </div>
          </div>

          <main>${await slot('main', d)}</main>
        </div>
      </body>
    </html> `
}
