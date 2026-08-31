import { html } from 'rend'

export async function onRequestGet(c) {
  return await c.data.rend.html({
    title: 'Home',
    main: render,
  })
}

function render(d) {
  return html`
    <script type="module">
      import '/components/post-composer.js'
      import '/components/post-list.js'
      import 'material/buttons/button.js'
      import 'material/icon/icon.js'
    </script>

    <div class="flex col g24 w100">
      ${
        d.user
          ? html`
              <div class="flex col g12">
                <div class="flex aic jcsb">
                  <div class="title-large" style="font-weight: 700;">
                    Welcome back, ${d.user.name || d.user.username}!
                  </div>
                  <a
                    href="/u/${d.user.username || d.user.id}"
                    class="flex aic g4"
                    style="font-size: 14px; font-weight: 600; color: var(--md-sys-color-primary, #6200ea);">
                    <span>My Blog</span>
                    <md-icon style="font-size: 16px;">arrow_forward</md-icon>
                  </a>
                </div>
                <post-composer placeholder="Share a quick thought... (⌘+Enter to post)"></post-composer>
              </div>
            `
          : html`
              <div
                class="flex col aic g16 tac"
                style="background: linear-gradient(135deg, rgba(98,0,234,0.08), rgba(109,83,139,0.08)); border-radius: 16px; border: 1px solid var(--md-sys-color-outline-variant, #e0e0e0); padding: 32px 24px; box-sizing: border-box;">
                <div class="headline-small" style="font-weight: 700;">Microblogging made instant & simple</div>
                <div
                  style="color: var(--md-sys-color-on-surface-variant); max-width: 480px; font-size: 15px; line-height: 1.5;">
                  Claim your personal blog page, post rapid updates with keyboard shortcuts, and discover what others
                  are sharing.
                </div>
                <div class="mt8">
                  <a href="/signin" style="text-decoration: none;">
                    <md-button>Get Started / Sign In</md-button>
                  </a>
                </div>
              </div>
            `
      }

      <div class="flex col g16">
        <div class="flex aic jcsb">
          <div class="title-large" style="font-weight: 700;">Recent Posts</div>
          <span style="color: var(--md-sys-color-on-surface-variant); font-size: 13px;">Global timeline</span>
        </div>
        <post-list></post-list>
      </div>
    </div>
  `
}
