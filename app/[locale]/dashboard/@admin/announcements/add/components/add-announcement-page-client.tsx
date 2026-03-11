"use client";

import dynamic from "next/dynamic";
import { Typography } from "@/components/ui/typography";

const AddAnnouncementForm = dynamic(
  () =>
    import("./add-announcement-form").then((m) => m.default),
  { ssr: false }
);

type AddAnnouncementPageClientProps = {
  title: string;
  description: string;
};

export default function AddAnnouncementPageClient({
  title,
  description,
}: AddAnnouncementPageClientProps) {
  return (
    <div className="flex flex-1 flex-col gap-4">
      <div>
        <Typography variant="h3">{title}</Typography>
        <Typography className="lg:text-lg" variant="lead">
          {description}
        </Typography>
      </div>
      <AddAnnouncementForm />
    </div>
  );
}
