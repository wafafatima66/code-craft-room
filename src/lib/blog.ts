const BASE = `${process.env.BLOG_API_URL || "https://sidebusiness-ai-agent.fatimaamir.com"}/api/v1/code-craft-space`;

export type PostSummary = {
  slug: string; title: string; description: string; author: string; date: string; updated: string;
  readTime: string; category: string; excerpt: string; meta: string; keywords: string[];
};
export type Post = PostSummary & { content: string; faq: { q: string; a: string }[] };

// Checked again every 5 minutes. If the API is down, visitors keep seeing the last saved page.
const options = { next: { revalidate: 300 } };

export async function getPosts(): Promise<PostSummary[]> {
  const res = await fetch(`${BASE}/posts?limit=500`, options);
  if (!res.ok) throw new Error(`Blog API: ${res.status}`);
  return (await res.json()).posts;
}

export async function getPost(slug: string): Promise<Post | null> {
  const res = await fetch(`${BASE}/posts/${encodeURIComponent(slug)}`, options);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Blog API: ${res.status}`);
  return res.json();
}
