import { getCollection } from 'astro:content'

export const postsPerPage = 5

export const postPath = (id: string) => `/blog/posts/${id}`
const tagSlug = (tag: string) => tag.replace(/[\s_-]+/g, '-')
export const tagPath = (tag: string) => `/blog/tags/${tagSlug(tag)}`

export async function getPosts() {
  return (await getCollection('blog')).sort(
    (a, b) => b.data.date.getTime() - a.data.date.getTime(),
  )
}

export async function getPostsByTag() {
  const groups = new Map<
    string,
    { label: string; posts: Awaited<ReturnType<typeof getPosts>> }
  >()
  for (const post of await getPosts()) {
    for (const label of new Set(post.data.tags)) {
      const slug = tagSlug(label)
      const group = groups.get(slug) ?? { label, posts: [] }
      if (!group.posts.includes(post)) group.posts.push(post)
      groups.set(slug, group)
    }
  }
  return groups
}
