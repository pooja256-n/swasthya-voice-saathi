import { createFileRoute } from "@tanstack/react-router";
import { VoiceApp } from "@/components/swasthya/VoiceApp";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Swasthya Voice — Health help by voice in Telugu, Hindi, Tamil, English" },
      {
        name: "description",
        content:
          "Tap the microphone and ask a health question in Telugu, Hindi, Tamil or English. Get short, practical spoken advice.",
      },
      { property: "og:title", content: "Swasthya Voice — Health help by voice" },
      {
        property: "og:description",
        content: "Speak your health question in Telugu, Hindi, Tamil or English and hear a simple answer.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: VoiceApp,
});
