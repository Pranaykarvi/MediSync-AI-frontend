import { NextResponse } from 'next/server'
import type { NextFetchEvent, NextRequest } from 'next/server'

const hasClerk =
  Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) &&
  Boolean(process.env.CLERK_SECRET_KEY)

export default async function middleware(req: NextRequest, event: NextFetchEvent) {
  // Sign-up is invite-only via demo-request → admin approval. Never a self-serve form.
  if (req.nextUrl.pathname.startsWith('/sign-up')) {
    return NextResponse.redirect(new URL('/sign-in', req.url))
  }

  if (!hasClerk) return NextResponse.next()

  const { clerkMiddleware, createRouteMatcher } = await import('@clerk/nextjs/server')

  const isPublicRoute = createRouteMatcher([
    '/',
    '/demo(.*)',
    '/request-demo(.*)', // public demo-request form → creates demo_requests for admin approval
    '/sign-in(.*)',
    '/reset-password', // custom forgot-password page — must be public AND reachable post-setActive()
    '/voice/intake(.*)', // patient intake call via SMS link — patients have no accounts
  ])

  const isPasswordResetRoute = createRouteMatcher(['/force-reset-password'])

  const isAuthEntryRoute = createRouteMatcher(['/', '/sign-in(.*)'])

  const handler = clerkMiddleware(async (auth, request) => {
    const { userId } = await auth()

    if (userId && isAuthEntryRoute(request)) {
      return NextResponse.redirect(new URL('/app/dashboard', request.url))
    }

    if (isPasswordResetRoute(request)) {
      await auth.protect()
      return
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
