"use client";

import { useEffect, useState } from "react";

const LANYARD_URL = "https://api.lanyard.rest/v1/users/890232380265222215";

interface Presence {
  discord_status: string;
  active_on_discord_desktop: boolean;
  active_on_discord_mobile: boolean;
  listening_to_spotify: boolean;
  spotify: { song: string; artist: string } | null;
}

/** A green dot on the photo while Faizan is on Discord. */
export default function Online() {
  const [presence, setPresence] = useState<Presence | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    fetch(LANYARD_URL, { signal: controller.signal })
      .then((response) => response.json())
      .then((body: { data?: Presence }) => setPresence(body.data ?? null))
      .catch(() => {
        // The dot is a small extra, so the page stays quiet without it.
      });

    return () => controller.abort();
  }, []);

  const isOnline =
    presence?.active_on_discord_desktop || presence?.active_on_discord_mobile;
  if (!presence || !isOnline) return null;

  const song = presence.listening_to_spotify ? presence.spotify : null;
  const title = song
    ? `${presence.discord_status} | Listening to ${song.song} by ${song.artist.split(";")[0]?.trim()}`
    : presence.discord_status;

  const dotClass =
    "absolute bottom-1 right-1 h-2 w-2 rounded-full bg-green-500 md:bottom-1.5 md:right-1.5 md:h-3 md:w-3";

  return (
    <span title={title}>
      <span className={`${dotClass} animate-ping`} />
      <span className={dotClass} />
      <span className="sr-only">Online now</span>
    </span>
  );
}
