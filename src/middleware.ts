import { NextResponse } from 'next/server'
import type { NextFetchEvent, NextRequest } from 'next/server'

const hasClerk =
  Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) &&
  Boolean(process.env.CLERK_SECRET_KEY)

export default async function middleware(req: NextRequest, event: NextFetchEvent) {
  if (!hasClerk) return NextResponse.next()

  const { clerkMiddleware, createRouteMatcher } = await import('@clerk/nextjs/server')

  const isPublicRoute = createRouteMatcher([
    '/',
    '/demo(.*)',
    '/sign-in(.*)',
    '/sign-up(.*)',
  ])

  const isAuthEntryRoute = createRouteMatcher(['/', '/sign-in(.*)', '/sign-up(.*)'])

  const handler = clerkMiddleware(async (auth, request) => {
    const { userId } = await auth()

    if (userId && isAuthEntryRoute(request)) {
      return NextResponse.redirect(new URL('/app/dashboard', request.url))
    }

    if (!isPublicRoute(request)) {
      await auth.protect()
    }
  })

  return handler(req, event)
}

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
}
