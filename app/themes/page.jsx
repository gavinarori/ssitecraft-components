import Container from '@component/Container'
import ThemeStudio from '@component/ThemeStudio'

import '@style/atelier.css'

const title = 'Themes | sitecraft'
const description = 'Browse 40+ themes, see them on a real product page in light and dark, then copy the CSS for Tailwind v3 or v4.'

export const metadata = { title, description, openGraph: { title, description }, twitter: { title, description } }

export default async function Page({ searchParams }) {
    const query = await searchParams
    const one = (value) => (Array.isArray(value) ? value[0] : value)

    const initial = {
        theme: one(query.theme) ?? 'sitecraft',
        mode: one(query.mode) === 'dark' ? 'dark' : 'light',
        tw: one(query.tw) === '3' ? '3' : '4',
        fmt: one(query.fmt) ?? null,
    }

    return (
        <div className="at-root at-grain min-h-screen">
            <section className="relative overflow-hidden border-b border-[var(--at-line)]">
                <div className="at-aurora" aria-hidden="true"><i /><i /><i /></div>
                <Container classNames="relative pb-12 pt-16 lg:pb-16 lg:pt-24">
                    <p className="sc-mono at-fade text-xs uppercase tracking-[0.2em] text-[var(--at-mute)]">Themes · Tailwind v3 &amp; v4 · shadcn-compatible</p>
                    <h1 className="at-serif mt-5 max-w-4xl text-2xl">
                        <span className="at-line"><span style={{ '--d': 1 }}>One component library.</span></span>
                        <span className="at-line"><span style={{ '--d': 2 }}>Every <em className="text-[var(--at-forest)]">look</em> you can imagine.</span></span>
                    </h1>
                    <p className="at-fade mt-7 max-w-xl text-lg leading-relaxed text-[var(--at-mute)]" style={{ '--d': 4 }}>
                        Pick a theme, flip it to dark, and watch a whole product page change. Happy with it? Copy the CSS for your Tailwind version, or install it with one command.
                    </p>
                </Container>
            </section>

            <Container classNames="py-10 lg:py-14">
                <ThemeStudio initial={initial} />
            </Container>
        </div>
    )
}