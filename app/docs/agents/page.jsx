import CopyBlock from '@component/CopyBlock'

import { ogMeta, twitterMeta } from '@data/metadata'

import '@style/atelier.css'

const title = 'Use sitecraft with AI and the CLI | sitecraft'
const description = 'Install components with the shadcn CLI, hand them to Claude, Cursor or v0, and unlock premium components with a personal key.'

export const metadata = {
  title,
  description,
  alternates: { canonical: '/docs/agents' },
  openGraph: { title, description, ...ogMeta },
  twitter: { title, description, ...twitterMeta },
}

const CONFIG = `{
  "registries": {
    "@sitecraft": {
      "url": "{{origin}}/r/{name}.json",
      "headers": { "Authorization": "Bearer \${SITECRAFT_KEY}" }
    }
  }
}`

const PROMPT = `Add the Sitecraft component "Hero with masked headline" to my project.

1. Fetch {{origin}}/r/application-ui-motion-1.json. Each entry in "files" has the HTML in "content" (Tailwind CSS v3 classes).
2. Rebuild it in this project's framework and conventions, keeping the Tailwind classes, spacing and motion exactly as they are.
3. Use my theme tokens where the project has them.
4. Keep inline <style> and <script> behaviour, and respect prefers-reduced-motion.`

function Step({ n, title, children }) {
  return (
    <section className="grid gap-6 border-t border-[var(--at-line)] py-12 lg:grid-cols-[18rem_1fr] lg:gap-12">
      <header>
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--at-leaf)]">Step {n}</p>
        <h2 className="at-serif mt-2 text-3xl leading-tight">{title}</h2>
      </header>
      <div className="min-w-0 space-y-5 text-[15px] leading-relaxed text-[var(--at-mute)]">{children}</div>
    </section>
  )
}

const Code = ({ children }) => <code className="rounded bg-black/5 px-1.5 py-0.5 font-mono text-[13px] text-[var(--at-ink)]">{children}</code>

export default function Page() {
  return (
    <div className="at-root at-grain min-h-screen">
      <div className="mx-auto w-full max-w-5xl px-5 pb-24 pt-16 sm:px-8 lg:pt-24">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[var(--at-leaf)]">For developers and agents</p>
        <h1 className="at-serif mt-4 max-w-3xl text-[clamp(40px,6vw,76px)] leading-[0.98]">
          Install it from your <em>terminal</em>. Or just ask.
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[var(--at-mute)]">
          Every component is available as a registry item, so the shadcn CLI, Claude, Cursor and v0 can fetch it directly. Free components need nothing. Premium ones open with a personal key after you buy.
        </p>

        <div className="mt-14">
          <Step n="1" title="Add one component">
            <p>Free components install straight from their address. No setup, no key.</p>
            <CopyBlock label="Terminal" text="npx shadcn@latest add {{origin}}/r/application-ui-aHero-1.json" />
            <p>You get plain HTML with Tailwind CSS v3 classes in <Code>components/sitecraft/</Code>. Convert it to your framework, keeping the classes. Every component page has the exact address behind <strong className="font-semibold text-[var(--at-ink)]">✨ Use with AI</strong>.</p>
          </Step>

          <Step n="2" title="Register sitecraft once">
            <p>Add this to <Code>components.json</Code> and every component works with a short name.</p>
            <CopyBlock label="components.json" text={CONFIG} />
            <CopyBlock label="Then" text="npx shadcn@latest add @sitecraft/application-ui-aHero-1" />
          </Step>

          <Step n="3" title="Unlock premium with your key">
            <p>After your purchase is confirmed you receive a key that starts with <Code>sck_</Code>. Keep it out of git: put it in your environment, and the <Code>components.json</Code> above reads it.</p>
            <CopyBlock label=".env.local" text="SITECRAFT_KEY=sck_your-key-here" />
            <p>A key opens exactly what you bought, either a whole pack or a single component. Without a key, premium components answer with <Code>401</Code> and a link to buy. Lost your key? Reply to your confirmation email and we will send it again.</p>
          </Step>

          <Step n="4" title="Hand it to an assistant">
            <p>Use <strong className="font-semibold text-[var(--at-ink)]">Open in Claude, Cursor or v0</strong> on any component page, or paste a prompt like this into any assistant that can fetch links.</p>
            <CopyBlock label="Prompt" text={PROMPT} />
            <p>Assistants can also read <a className="underline underline-offset-4 hover:text-[var(--at-ink)]" href="/llms.txt">/llms.txt</a> for a map of the site, <a className="underline underline-offset-4 hover:text-[var(--at-ink)]" href="/r/index.json">/r/index.json</a> for every component, and one markdown page per pack at <Code>/llms/&lt;pack&gt;.md</Code>.</p>
          </Step>
        </div>

        <section className="border-t border-[var(--at-line)] pt-12">
          <h2 className="at-serif text-3xl">Good to know</h2>
          <dl className="mt-6 grid gap-x-12 gap-y-6 sm:grid-cols-2">
            {[
              ['What format is it?', 'HTML with Tailwind CSS v3 classes, plus any small style or script block a component needs. React and Vue versions are on the component page.'],
              ['Does motion come with it?', 'Yes. Motion components read five shared values (ease, duration, stagger, distance, blur), so pasting your settings from the Motion studio retunes them.'],
              ['Can I use my own theme?', 'Yes. Build one in the Theme studio, then ask your assistant to use your theme tokens, or copy with tokens from the component page.'],
              ['Is my key private?', 'Treat it like a password. It lives in your environment, never in the repository. If it leaks, tell us and we will revoke it and issue a new one.'],
            ].map(([q, a]) => (
              <div key={q}>
                <dt className="font-semibold text-[var(--at-ink)]">{q}</dt>
                <dd className="mt-1.5 text-[15px] leading-relaxed text-[var(--at-mute)]">{a}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </div>
  )
}