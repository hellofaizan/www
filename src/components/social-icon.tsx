import {
  IconBrandGithub,
  IconBrandInstagram,
  IconBrandLinkedin,
  IconBrandMedium,
  IconBrandX,
} from "@tabler/icons-react";
import { Globe2 } from "lucide-react";

interface SocialIconProps {
  icon: string;
}

export function SocialIcon({ icon }: SocialIconProps) {
  const className = "shrink-0 transition-transform group-hover:scale-105";

  switch (icon) {
    case "linkedin":
      return <IconBrandLinkedin className={className} aria-hidden />;
    case "github":
      return <IconBrandGithub className={className} aria-hidden />;
    case "x":
      return <IconBrandX className={className} aria-hidden />;
    case "instagram":
      return <IconBrandInstagram className={className} aria-hidden />;
    case "medium":
      return <IconBrandMedium className={className} aria-hidden />;
    case "peerlist":
      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          className={`${className} ml-1 h-5 w-5 grayscale group-hover:grayscale-0`}
          src="/companylogo/peerlistlogo.svg"
          alt=""
          width={20}
          height={20}
        />
      );
    default:
      return <Globe2 className={className} aria-hidden />;
  }
}
