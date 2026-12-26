import { OpenFitTrackLink } from '@/app/fittrack/_components/OpenFitTrackLink'
import { StoryLanding } from '@/components/StoryLanding'
import { verifyCookie } from '@/lib/auth/cookie'
import { createFitPublicServerClient } from '@/lib/fit-public/client-server'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

export const metadata = {
  title: { absolute: 'Musafir Codes | Ashish Aryan' },
  description: 'Field notes from the things I build, the roads I ride, and the places I stop long enough to notice.',
  alternates: { canonical: 'https://musafir.codes/' },
}
export const dynamic = 'force-dynamic'
export const revalidate = 0

type HomePageProps = {
  searchParams?: { public?: string }
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const publicMode = searchParams?.public === '1'
  const cookieStore = cookies()
  const ftSessionRaw = cookieStore.get('ft_session')?.value
  const ftDefault = cookieStore.get('ft_default_landing')?.value === '1'
  const ftSession = !publicMode && ftSessionRaw ? await verifyCookie(ftSessionRaw) : null

  if (ftSession?.role === 'fittrack' && ftDefault) redirect('/fittrack')

  if (!publicMode && !ftSession && cookieStore.get('fit_default_landing')?.value === '1') {
    try {
      const { data: { user } } = await createFitPublicServerClient().auth.getUser()
      if (user) redirect('/fit')
    } catch {
      // Environment variables may not be set; keep the public homepage available.
    }
  }

  return (<><StoryLanding />{ftSession?.role === 'fittrack' && <OpenFitTrackLink />}</>)
}
