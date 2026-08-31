import { html } from 'rend'
import { User } from '../../data/users.js'

export async function onRequestGet(c) {
  let handle = c.params.user

  let targetUser = await c.data.d1.first(User, {
    where: [[['username', '=', handle], 'or', ['id', '=', handle]]],
  })

  if (!targetUser && c.data.user && (c.data.user.username === handle || c.data.user.id === handle)) {
    targetUser = c.data.user
  }

  if (!targetUser) {
    return await c.data.rend.html({
      title: 'User Not Found',
      main: (d) => html`
        <div class="flex col aic jcc g16 tac" style="padding: 60px 16px;">
          <div style="font-size: 48px;">🔍</div>
          <div class="headline-medium">User Not Found</div>
          <div style="color: var(--md-sys-color-on-surface-variant);">
            We couldn't find a microblog for <strong>@${handle}</strong>.
          </div>
          <a href="/" style="margin-top: 12px;">
            <md-button>Back to Home</md-button>
          </a>
        </div>
      `,
    })
  }

  let isOwner = !!(c.data.user && c.data.user.id === targetUser.id)

  return await c.data.rend.html({
    title: `@${targetUser.username || targetUser.name}`,
    targetUser,
    isOwner,
    main: render,
  })
}

function render(d) {
  const user = d.targetUser
  const initial = (user.name || user.username || '?').charAt(0).toUpperCase()

  return html`
    <script type="module">
      import '/components/post-composer.js'
      import '/components/post-list.js'
      import 'material/buttons/button.js'
      import 'material/icon/icon.js'
    </script>

    <div class="flex col g24 w100">
      <!-- Profile Header -->
      <div
        class="flex aic jcsb"
        style="background: var(--md-sys-color-surface-container, #f4f4f9); border-radius: 16px; border: 1px solid var(--md-sys-color-outline-variant, #e0e0e0); padding: 24px; box-sizing: border-box;">
        <div class="flex aic g16">
          <div
            style="width: 56px; height: 56px; border-radius: 50%; background: linear-gradient(135deg, var(--md-sys-color-primary, #6200ea), var(--md-sys-color-secondary, #6d538b)); color: white; display: flex; align-items: center; justify-content: center; font-size: 24px; font-weight: 700; flex-shrink: 0;">
            ${initial}
          </div>
          <div class="flex col">
            <div class="title-large" style="font-weight: 700;">${user.name || user.username}</div>
            <div style="color: var(--md-sys-color-on-surface-variant); font-size: 14px;">
              @${user.username || user.id}
            </div>
            ${user.bio ? html`<div style="font-size: 14px; margin-top: 4px;">${user.bio}</div>` : ''}
          </div>
        </div>

        <div>
          ${
            d.isOwner
              ? html`
                  <span
                    style="font-size: 12px; font-weight: 600; padding: 6px 12px; background: rgba(98, 0, 234, 0.1); color: var(--md-sys-color-primary, #6200ea); border-radius: 999px;">
                    Your Blog
                  </span>
                `
              : ''
          }
        </div>
      </div>

      <!-- Rapid Post Composer (Only shown to blog owner) -->
      ${
        d.isOwner
          ? html`
              <div class="flex col g8">
                <div class="title-medium" style="font-weight: 600;">Post to your blog</div>
                <post-composer placeholder="What's happening? (⌘+Enter for rapid post)" autofocus></post-composer>
              </div>
            `
          : ''
      }

      <!-- User's Posts Feed -->
      <div class="flex col g16">
        <div class="flex aic jcsb">
          <div class="title-large" style="font-weight: 700;">
            ${d.isOwner ? 'Your Posts' : `Posts by @${user.username || user.name}`}
          </div>
        </div>
        <post-list username="${user.username || user.id}" userId="${user.id}"></post-list>
      </div>
    </div>
  `
}
