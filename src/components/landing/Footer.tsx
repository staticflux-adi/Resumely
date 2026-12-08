import React from 'react'
import { Link } from 'react-router-dom'
import { FileText, Github, Linkedin, Instagram } from 'lucide-react'

interface FooterLink {
  label: string
  href?: string
  to?: string
}

const COLUMNS: { title: string; links: FooterLink[] }[] = [
  {
    title: 'Product',
    links: [
      { label: 'Features', href: '#features' },
      { label: 'Templates', href: '#templates' },
      { label: 'Testimonials', href: '#testimonials' },
      { label: 'FAQ', href: '#faq' },
    ],
  },
  {
    title: 'Get started',
    links: [
      { label: 'My resumes', to: '/dashboard' },
      { label: 'All templates', to: '/templates' },
    ],
  },
]

const SOCIALS = [
  {
    label: 'Instagram',
    icon: Instagram,
    href: 'https://www.instagram.com/aditya_09_2008?igsi=MTBuNG96Nmxma3hkZA%3D%3D',
  },
  {
    label: 'GitHub',
    icon: Github,
    href: 'https://github.com/staticflux-adi',
  },
  {
    label: 'LinkedIn',
    icon: Linkedin,
    href: 'https://www.linkedin.com/in/aditya-deshmukh09/',
  },
]

const linkClass =
  'rounded text-sm text-slate-600 transition-colors hover:text-brand-700 dark:text-slate-400 dark:hover:text-brand-300'

export default function Footer() {
  return (
    <footer className="border-t border-slate-200/70 bg-white/60 px-4 pb-10 pt-16 sm:px-6 dark:border-white/5 dark:bg-slate-900/40">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr]">
          <div className="max-w-sm">
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 rounded-lg"
              aria-label="Resumely home"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white">
                <FileText className="h-[18px] w-[18px]" aria-hidden />
              </span>

              <span className="font-display text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
                Resumely
              </span>
            </Link>

            <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              A free resume builder with role-ready templates, writing help and
              an ATS score — everything stays in your browser.
            </p>

            <div className="mt-6 flex gap-2">
              {SOCIALS.map(({ label, icon: Icon, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white/70 text-slate-600 transition-all hover:-translate-y-0.5 hover:border-brand-300 hover:text-brand-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:text-brand-300"
                >
                  <Icon className="h-[18px] w-[18px]" aria-hidden />
                </a>
              ))}
            </div>
          </div>

          {COLUMNS.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                {col.title}
              </h2>

              <ul className="mt-4 space-y-3">
                {col.links.map((link) => (
                  <li key={link.label}>
                    {link.to ? (
                      <Link to={link.to} className={linkClass}>
                        {link.label}
                      </Link>
                    ) : (
                      <a href={link.href ?? '#'} className={linkClass}>
                        {link.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-3 border-t border-slate-200/70 pt-6 text-sm text-slate-500 sm:flex-row dark:border-white/10 dark:text-slate-400">
          <p>© {new Date().getFullYear()} Resumely.All rights reserved.</p>
          <p> Designed & Developed ❤️ by Aditya Dwarkanath Deshmukh.</p>
        </div>
      </div>
    </footer>
  )
}