import { SocialIcon } from "~/components/social-icon";
import { Separator } from "~/components/ui/separator";
import { profileLinks } from "~/lib/site";

/** rel="me" tells search engines that these profiles belong to the site's owner. */
export function SocialLinks() {
  return (
    <ul className="flex flex-col gap-1">
      {profileLinks.map(({ name, link, icon }) => (
        <li key={name}>
          <a
            className="group flex items-center gap-3 rounded-md py-1 text-muted-foreground transition-colors hover:text-foreground"
            href={link}
            target="_blank"
            rel="me noopener noreferrer"
            data-sln-event={`user: ${name} visited`}
          >
            <span className="text-base font-medium md:text-lg">{name}</span>
            <Separator className="flex-1" />
            <SocialIcon icon={icon} />
          </a>
        </li>
      ))}
    </ul>
  );
}
