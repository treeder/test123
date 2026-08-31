import { Post } from '../../../data/posts.js'

export async function onRequestGet(c) {
  let id = c.params.id
  let post = await c.data.d1.get(Post, id)
  if (!post) {
    return Response.json({ error: { message: 'Post not found.' } }, { status: 404 })
  }
  return Response.json({ post })
}

export async function onRequestDelete(c) {
  if (!c.data.user || !c.data.user.id) {
    return Response.json({ error: { message: 'Unauthorized. Please sign in.' } }, { status: 401 })
  }

  let id = c.params.id
  let post = await c.data.d1.get(Post, id)
  if (!post) {
    return Response.json({ error: { message: 'Post not found.' } }, { status: 404 })
  }

  if (post.userId !== c.data.user.id) {
    return Response.json({ error: { message: 'Forbidden. You cannot delete this post.' } }, { status: 403 })
  }

  await c.data.d1.delete(Post, id)
  return Response.json({ success: true, id })
}
