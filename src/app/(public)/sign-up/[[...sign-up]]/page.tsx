import { redirect } from 'next/navigation'

/** Self-serve signup is disabled — accounts are provisioned via demo request approval. */
export default function SignUpRedirectPage() {
  redirect('/sign-in')
}
