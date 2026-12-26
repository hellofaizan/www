import Link from "next/link";
import { profileLinks } from "~/lib/site";

const navLinks = [
  { link: "/", name: "Home" },
  { link: "/about", name: "About" },
  { link: "/projects", name: "Projects" },
  { link: "/notes", name: "Blog" },
  { link: "/resume", name: "Resume" },
  { link: "/contact", name: "Contact" },
];

const linkClass =
  "text-muted-foreground transition-colors hover:text-foreground";

export default function Footer() {
  return (
    <footer className="px-2 text-sm md:text-base">
      <div className="grid grid-cols-2 gap-8">
        <nav aria-label="Footer">
          <ul className="space-y-2">
            {navLinks.map(({ link, name }) => (
              <li key={name}>
                <Link
                  href={link}
                  className={linkClass}
                  data-sln-event={`footer: ${name} visited`}
                >
                  {name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <ul className="space-y-2">
          {profileLinks.map(({ link, name }) => (
            <li key={name}>
              <a
                href={link}
                target="_blank"
                rel="me noopener noreferrer"
                className={linkClass}
                data-sln-event={`footer: ${name} visited`}
              >
                {name}
              </a>
            </li>
          ))}
        </ul>
      </div>

      <p className="mt-8 text-xs text-muted-foreground md:text-sm">
        Mohammad Faizan, full-stack and Android developer from Kashmir, India
      </p>
    </footer>
  );
}
