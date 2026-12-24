import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { FullSlug, resolveRelative } from "../util/path"
import { classNames } from "../util/lang"

interface NavLink {
  label: string
  slug: FullSlug
  matchPrefix?: string
}

const NAV_LINKS: NavLink[] = [
  { label: "Home", slug: "index" as FullSlug, matchPrefix: "index" },
  { label: "Projects", slug: "Projects/index" as FullSlug, matchPrefix: "Projects" },
  { label: "Research", slug: "Research-Papers/index" as FullSlug, matchPrefix: "Research-Papers" },
  { label: "Academics", slug: "Academic-Notes/index" as FullSlug, matchPrefix: "Academic-Notes" },
  { label: "Competitions", slug: "Competitions/index" as FullSlug, matchPrefix: "Competitions" },
  { label: "Writing", slug: "Blogs--and--Writing/index" as FullSlug, matchPrefix: "Blogs--and--Writing" },
  { label: "Notes", slug: "Personal--and--Notes/index" as FullSlug, matchPrefix: "Personal--and--Notes" },
]

export default (() => {
  const Navbar: QuartzComponent = ({ fileData, cfg, displayClass }: QuartzComponentProps) => {
    const currentSlug = fileData.slug ?? ("index" as FullSlug)
    const homeHref = resolveRelative(currentSlug, "index" as FullSlug)

    return (
      <nav class={classNames(displayClass, "blog-navbar")} aria-label="Primary navigation">
        <a class="blog-brand" href={homeHref}>
          <span class="brand-dot" aria-hidden="true"></span>
          <span>{cfg.pageTitle}</span>
        </a>
        <div class="blog-nav-links">
          {NAV_LINKS.map((item) => {
            const href = resolveRelative(currentSlug, item.slug)
            const isActive =
              item.matchPrefix === "index"
                ? currentSlug === "index"
                : currentSlug === item.matchPrefix ||
                  currentSlug.startsWith(`${item.matchPrefix}/`)
            return (
              <a class={isActive ? "nav-link active" : "nav-link"} href={href}>
                {item.label}
              </a>
            )
          })}
        </div>
      </nav>
    )
  }

  return Navbar
}) satisfies QuartzComponentConstructor
