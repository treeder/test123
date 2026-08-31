import { Post } from '../../data/posts.js'

export async function onRequestGet(c) {
  let url = new URL(c.request.url)
  let userId = url.searchParams.get('userId')
  let username = url.searchParams.get('username')
  let limit = parseInt(url.searchParams.get('limit') || '50', 10)

  let q = {
    order: ['createdAt', 'desc'],
    limit: Math.min(limit, 100),
  }

  let where = []
  if (userId) {
    where.push(['userId', '=', userId])
  }
  if (username) {
    where.push(['username', '=', username])
  }
  if (where.length > 0) {
    q.where = where
  }

  let posts = await c.data.d1.query(Post, q)
  return Response.json({ posts: posts || [] })
}

export async function onRequestPost(c) {
  if (!c.data.user || !c.data.user.id) {
    return Response.json({ error: { message: 'Unauthorized. Please sign in to post.' } }, { status: 401 })
  }

  let input = await c.request.json().catch(() => ({}))
  let content = (input.post?.content || input.content || '').trim()

  if (!content) {
    return Response.json({ error: { message: 'Post content cannot be empty.' } }, { status: 400 })
  }

  if (content.length > 1000) {
    return Response.json({ error: { message: 'Post exceeds 1,000 character limit.' } }, { status: 400 })
  }

  let post = {
    userId: c.data.user.id,
    username: c.data.user.username || c.data.user.id,
    userDisplayName: c.data.user.name || c.data.user.username || 'Anonymous',
    content: content,
  }

  let result = await c.data.d1.insert(Post, post)
  return Response.json({ post: result.object }, { status: 201 })
}
