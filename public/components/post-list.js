import { LitElement, html, css } from 'lit'
import 'material/buttons/icon-button.js'
import 'material/icon/icon.js'
import { styles } from '/css/styles.js'
import { api } from 'api'

export class PostList extends LitElement {
  static styles = [
    styles,
    css`
      :host {
        display: block;
        width: 100%;
      }
      .post-card {
        background: var(--md-sys-color-surface, #ffffff);
        border: 1px solid var(--md-sys-color-outline-variant, #e0e0e0);
        border-radius: 14px;
        padding: 16px 20px;
        transition:
          transform 0.15s ease,
          box-shadow 0.15s ease;
        position: relative;
      }
      .post-card:hover {
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
      }
      .avatar {
        width: 42px;
        height: 42px;
        border-radius: 50%;
        background: linear-gradient(
          135deg,
          var(--md-sys-color-primary, #6200ea),
          var(--md-sys-color-secondary, #6d538b)
        );
        color: #ffffff;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 700;
        font-size: 18px;
        text-transform: uppercase;
        flex-shrink: 0;
        user-select: none;
      }
      .author-name {
        font-weight: 700;
        font-size: 15px;
        color: var(--md-sys-color-on-surface, #1e1e1e);
      }
      .author-handle {
        color: var(--md-sys-color-on-surface-variant, #757575);
        font-size: 14px;
      }
      .author-handle:hover {
        color: var(--md-sys-color-primary, #6200ea);
        text-decoration: underline;
      }
      .post-time {
        color: var(--md-sys-color-on-surface-variant, #757575);
        font-size: 13px;
      }
      .post-content {
        font-size: 15px;
        line-height: 1.55;
        white-space: pre-wrap;
        word-break: break-word;
        color: var(--md-sys-color-on-surface, #1e1e1e);
        margin-top: 6px;
      }
      .empty-state {
        text-align: center;
        padding: 48px 16px;
        color: var(--md-sys-color-on-surface-variant, #757575);
        background: var(--md-sys-color-surface-container-low, #f8f8fc);
        border-radius: 16px;
        border: 1px dashed var(--md-sys-color-outline-variant, #d0d0d0);
      }
      .empty-icon {
        font-size: 40px;
        margin-bottom: 12px;
        opacity: 0.7;
      }
      .delete-btn {
        opacity: 0.5;
        transition: opacity 0.2s;
      }
      .post-card:hover .delete-btn {
        opacity: 1;
      }
    `,
  ]

  static properties = {
    posts: { type: Array },
    userId: { type: String },
    username: { type: String },
    loading: { type: Boolean },
    currentUserId: { type: String },
  }

  constructor() {
    super()
    this.posts = []
    this.userId = ''
    this.username = ''
    this.loading = true
    this.currentUserId = this.getCookie('userId') || ''
    this.onPostCreated = this.onPostCreated.bind(this)
  }

  getCookie(name) {
    const value = `; ${document.cookie}`
    const parts = value.split(`; ${name}=`)
    if (parts.length === 2) return parts.pop().split(';').shift()
    return ''
  }

  connectedCallback() {
    super.connectedCallback()
    this.fetchPosts()
    window.addEventListener('post-created', this.onPostCreated)
  }

  disconnectedCallback() {
    super.disconnectedCallback()
    window.removeEventListener('post-created', this.onPostCreated)
  }

  onPostCreated(e) {
    const post = e.detail?.post
    if (!post) return
    if (this.username && post.username !== this.username) return
    if (this.userId && post.userId !== this.userId) return

    // Avoid duplicate
    if (this.posts.some((p) => p.id === post.id)) return

    this.posts = [post, ...this.posts]
    this.requestUpdate()
  }

  async fetchPosts() {
    this.loading = true
    try {
      let url = '/v1/posts?'
      if (this.userId) url += `userId=${encodeURIComponent(this.userId)}&`
      if (this.username) url += `username=${encodeURIComponent(this.username)}&`
      const res = await fetch(url)
      if (res.ok) {
        const data = await res.json()
        this.posts = data.posts || []
      }
    } catch (err) {
      console.error('Error fetching posts:', err)
    } finally {
      this.loading = false
    }
  }

  formatTime(dateStr) {
    if (!dateStr) return ''
    const date = new Date(dateStr)
    const now = new Date()
    const diffSeconds = Math.floor((now - date) / 1000)

    if (diffSeconds < 60) return 'just now'
    const diffMinutes = Math.floor(diffSeconds / 60)
    if (diffMinutes < 60) return `${diffMinutes}m ago`
    const diffHours = Math.floor(diffMinutes / 60)
    if (diffHours < 24) return `${diffHours}h ago`
    const diffDays = Math.floor(diffHours / 24)
    if (diffDays < 7) return `${diffDays}d ago`

    return date.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
    })
  }

  getInitial(name, username) {
    const str = name || username || '?'
    return str.charAt(0).toUpperCase()
  }

  async deletePost(id) {
    if (!confirm('Are you sure you want to delete this post?')) return

    try {
      const res = await fetch(`/v1/posts/${id}`, {
        method: 'DELETE',
      })
      if (res.ok) {
        this.posts = this.posts.filter((p) => p.id !== id)
      } else {
        const data = await res.json()
        alert(data.error?.message || 'Failed to delete post.')
      }
    } catch (err) {
      console.error('Error deleting post:', err)
      alert('Network error while deleting post.')
    }
  }

  render() {
    if (this.loading && this.posts.length === 0) {
      return html`
        <div class="flex col g12 w100">
          <div class="empty-state">Loading timeline...</div>
        </div>
      `
    }

    if (this.posts.length === 0) {
      return html`
        <div class="empty-state">
          <div class="empty-icon">📝</div>
          <div class="title-medium mb8">No posts yet</div>
          <div>Be the first to share something with the world!</div>
        </div>
      `
    }

    return html`
      <div class="flex col g12 w100">
        ${this.posts.map((p) => {
          const isOwner = this.currentUserId && this.currentUserId === p.userId
          const initial = this.getInitial(p.userDisplayName, p.username)
          const profileHref = `/u/${p.username || p.userId}`

          return html`
            <div class="post-card flex col g8">
              <div class="flex aic jcsb">
                <div class="flex aic g12">
                  <a href="${profileHref}" class="avatar">${initial}</a>
                  <div class="flex col">
                    <div class="flex aic g8 flexw">
                      <a href="${profileHref}" class="author-name">
                        ${p.userDisplayName || p.username || 'Anonymous'}
                      </a>
                      <a href="${profileHref}" class="author-handle"> @${p.username || p.userId} </a>
                      <span class="post-time">• ${this.formatTime(p.createdAt)}</span>
                    </div>
                  </div>
                </div>

                ${
                  isOwner
                    ? html`
                        <md-icon-button class="delete-btn" title="Delete post" @click=${() => this.deletePost(p.id)}>
                          <md-icon>delete</md-icon>
                        </md-icon-button>
                      `
                    : ''
                }
              </div>

              <div class="post-content">${p.content}</div>
            </div>
          `
        })}
      </div>
    `
  }
}

customElements.define('post-list', PostList)
