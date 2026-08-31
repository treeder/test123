import { test, expect } from 'vitest'

const BASE_URL = 'http://localhost:8787'

test('posts API and microblogging flow', async () => {
  // 1. Attempt posting without authentication - should return 401
  const unauthRes = await fetch(`${BASE_URL}/v1/posts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content: 'Unauthenticated post' }),
  })
  expect(unauthRes.status).toBe(401)
  const unauthData = await unauthRes.json()
  expect(unauthData.error).toBeDefined()

  // 2. Sign in user 1 via email/passkeys auth
  const email1 = `alice_${Date.now()}@example.com`
  const startRes = await fetch(`${BASE_URL}/auth/email/start`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: email1 }),
  })
  expect(startRes.ok).toBe(true)
  const startData = await startRes.json()
  expect(startData.link).toBeDefined()

  // Verify email token and capture cookies
  const verifyRes = await fetch(startData.link, {
    redirect: 'manual',
  })
  expect(verifyRes.status).toBe(302)
  const cookieHeaders = verifyRes.headers.getSetCookie
    ? verifyRes.headers.getSetCookie()
    : [verifyRes.headers.get('set-cookie')]
  const cookieStr = cookieHeaders.map((c) => c.split(';')[0]).join('; ')
  expect(cookieStr).toContain('session=')

  // 3. Create a post as authenticated user
  const postContent = `Hello world from Alice at ${Date.now()}!`
  const createRes = await fetch(`${BASE_URL}/v1/posts`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: cookieStr,
    },
    body: JSON.stringify({ content: postContent }),
  })
  const createData = await createRes.json()
  expect(createRes.status).toBe(201)
  expect(createData.post).toBeDefined()
  expect(createData.post.content).toBe(postContent)
  expect(createData.post.id).toBeDefined()
  const postId = createData.post.id
  const username = createData.post.username

  // 4. Fetch global posts list
  const listRes = await fetch(`${BASE_URL}/v1/posts`)
  expect(listRes.ok).toBe(true)
  const listData = await listRes.json()
  expect(Array.isArray(listData.posts)).toBe(true)
  const foundGlobal = listData.posts.find((p) => p.id === postId)
  expect(foundGlobal).toBeDefined()
  expect(foundGlobal.content).toBe(postContent)

  // 5. Fetch posts filtered by username
  const userPostsRes = await fetch(`${BASE_URL}/v1/posts?username=${encodeURIComponent(username)}`)
  expect(userPostsRes.ok).toBe(true)
  const userPostsData = await userPostsRes.json()
  expect(userPostsData.posts.some((p) => p.id === postId)).toBe(true)

  // 6. Test User page HTTP response
  const userPageRes = await fetch(`${BASE_URL}/u/${username}`)
  expect(userPageRes.ok).toBe(true)
  const userPageHtml = await userPageRes.text()
  expect(userPageHtml).toContain(`@${username}`)

  // 7. Delete the post
  const deleteRes = await fetch(`${BASE_URL}/v1/posts/${postId}`, {
    method: 'DELETE',
    headers: {
      Cookie: cookieStr,
    },
  })
  expect(deleteRes.ok).toBe(true)

  // Verify it is no longer returned in post list
  const afterDeleteRes = await fetch(`${BASE_URL}/v1/posts`)
  const afterDeleteData = await afterDeleteRes.json()
  expect(afterDeleteData.posts.some((p) => p.id === postId)).toBe(false)
})
