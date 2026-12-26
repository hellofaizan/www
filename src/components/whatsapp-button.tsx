import { Button } from "~/components/ui/button";

export function WhatsAppButton() {
  return (
    <Button
      asChild
      className="w-fit rounded-lg bg-[#0f7a5f] text-white hover:bg-[#0c6650]"
    >
      <a
        href="https://api.whatsapp.com/send?phone=916005131341"
        target="_blank"
        rel="noopener noreferrer"
        data-sln-event="user: WhatsApp button clicked"
      >
        Chat on WhatsApp
      </a>
    </Button>
  );
}
