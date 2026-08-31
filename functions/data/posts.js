export class Post {
  static table = 'posts'
  static properties = {
    id: {
      type: String,
      primaryKey: true,
    },
    userId: {
      type: String,
      index: true,
    },
    username: {
      type: String,
      index: true,
    },
    userDisplayName: {
      type: String,
    },
    content: {
      type: String,
    },
    createdAt: {
      type: Date,
      index: { sort: 'desc' },
    },
    updatedAt: {
      type: Date,
    },
    data: {
      type: Object,
    },
  }
}

export async function getPosts(c, q = {}) {
  return await c.data.d1.query(Post, q)
}

export async function getPost(c, id) {
  return await c.data.d1.get(Post, id)
}
