import { redirect } from 'next/navigation'

export default async function ClubPublicPage({
  params,
}: {
  params: Promise<{ clubSlug: string }>
}) {
  const { clubSlug } = await params
  redirect(`/${clubSlug}/book`)
}
