import { LitElement, html, css } from 'lit'
import 'material/buttons/button.js'
import 'material/icon/icon.js'
import { styles } from '/css/styles.js'
import { api } from 'api'

export class PostComposer extends LitElement {
  static styles = [
    styles,
    css`
      :host {
        display: block;
        width: 100%;
      }
      .composer-card {
        background: var(--md-sys-color-surface-container, #f3f3f8);
        border: 1px solid var(--md-sys-color-outline-variant, #e0e0e0);
        border-radius: 16px;
        padding: 16px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
        transition:
          border-color 0.2s,
          box-shadow 0.2s;
      }
      .composer-card:focus-within {
        border-color: var(--md-sys-color-primary, #6200ea);
        box-shadow: 0 4px 16px rgba(98, 0, 234, 0.08);
      }
      textarea {
        width: 100%;
        border: none;
        outline: none;
        resize: none;
        font-family: inherit;
        font-size: 16px;
        line-height: 1.5;
        background: transparent;
        color: var(--md-sys-color-on-surface, #1e1e1e);
        min-height: 72px;
        box-sizing: border-box;
      }
      textarea::placeholder {
        color: var(--md-sys-color-on-surface-variant, #757575);
      }
      .controls {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-top: 12px;
        padding-top: 12px;
        border-top: 1px solid var(--md-sys-color-outline-variant, rgba(0, 0, 0, 0.08));
      }
      .hint {
        font-size: 12px;
        color: var(--md-sys-color-on-surface-variant, #757575);
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .char-count {
        font-size: 12px;
        font-weight: 500;
      }
      .char-count.warning {
        color: var(--md-sys-color-error, #ba1a1a);
      }
      .error-msg {
        color: var(--md-sys-color-error, #ba1a1a);
        font-size: 13px;
        margin-top: 8px;
      }
      .quick-badge {
        background: rgba(98, 0, 234, 0.1);
        color: var(--md-sys-color-primary, #6200ea);
        padding: 2px 6px;
        border-radius: 4px;
        font-size: 11px;
        font-weight: 600;
      }
    `,
  ]

  static properties = {
    content: { type: String },
    loading: { type: Boolean },
    error: { type: String },
    placeholder: { type: String },
    autofocus: { type: Boolean },
  }

  constructor() {
    super()
    this.content = ''
    this.loading = false
    this.error = ''
    this.placeholder = "What's on your mind? (Press ⌘+Enter to post)"
    this.autofocus = true
  }

  firstUpdated() {
    if (this.autofocus) {
      const ta = this.renderRoot.querySelector('textarea')
      if (ta) ta.focus()
    }
  }

  handleInput(e) {
    this.content = e.target.value
    this.error = ''
    // Auto adjust height
    e.target.style.height = 'auto'
    e.target.style.height = `${Math.max(72, e.target.scrollHeight)}px`
  }

  handleKeyDown(e) {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault()
      this.submit()
    }
  }

  async submit() {
    const trimmed = this.content.trim()
    if (!trimmed || this.loading) return

    if (trimmed.length > 1000) {
      this.error = 'Post is too long (maximum 1,000 characters).'
      return
    }

    this.loading = true
    this.error = ''

    try {
      const response = await fetch('/v1/posts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          content: trimmed,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        if (response.status === 401) {
          this.error = 'You must be signed in to post. Please sign in.'
        } else {
          this.error = data.error?.message || 'Failed to publish post.'
        }
        return
      }

      // Success! Clear content
      this.content = ''
      const ta = this.renderRoot.querySelector('textarea')
      if (ta) {
        ta.value = ''
        ta.style.height = '72px'
        ta.focus() // keep focus ready for next rapid post!
      }

      // Dispatch event to local container and globally
      const event = new CustomEvent('post-created', {
        detail: { post: data.post },
        bubbles: true,
        composed: true,
      })
      this.dispatchEvent(event)
      window.dispatchEvent(
        new CustomEvent('post-created', {
          detail: { post: data.post },
        }),
      )
    } catch (err) {
      console.error('Error posting:', err)
      this.error = 'Network error while posting. Please try again.'
    } finally {
      this.loading = false
    }
  }

  render() {
    const charsRemaining = 1000 - this.content.length
    const isOverLimit = charsRemaining < 0
    const isWarning = charsRemaining < 100

    return html`
      <div class="composer-card">
        <textarea
          .placeholder=${this.placeholder}
          .value=${this.content}
          @input=${this.handleInput}
          @keydown=${this.handleKeyDown}
          ?disabled=${this.loading}
          rows="2"
          maxlength="1200"></textarea>

        ${this.error ? html`<div class="error-msg">${this.error}</div>` : ''}

        <div class="controls">
          <div class="hint">
            <span class="quick-badge">⌘+Enter</span> to post
            <span
              class="char-count ${isWarning ? 'warning' : ''}"
              style="margin-left: 8px; color: ${isOverLimit ? 'var(--md-sys-color-error)' : 'inherit'};">
              ${this.content.length > 0 ? `${this.content.length}/1000` : ''}
            </span>
          </div>
          <md-button
            type="button"
            @click=${this.submit}
            ?disabled=${this.loading || !this.content.trim() || isOverLimit}>
            ${this.loading ? 'Posting...' : 'Post'}
          </md-button>
        </div>
      </div>
    `
  }
}

customElements.define('post-composer', PostComposer)
