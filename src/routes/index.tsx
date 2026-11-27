import { createFileRoute } from "@tanstack/react-router";
import { VoiceApp } from "@/components/swasthya/VoiceApp";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Swasthya Voice Saathi — Voice health assistant in Telugu, English and Tamil" },
      {
        name: "description",
        content:
          "Fully voice-guided health assistant in Telugu, English and Tamil. Speak your symptoms, answer simple questions one at a time, and hear safe guidance.",
      },
      { property: "og:title", content: "Swasthya Voice Saathi — Voice health assistant" },
      {
        property: "og:description",
        content: "Voice-guided health support in Telugu, English and Tamil with clear spoken steps and emergency help.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: VoiceApp,
});
