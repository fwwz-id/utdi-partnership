import { Typography } from "@/components/ui/typography";

type PageDescriptionProps = {
  children: React.ReactNode;
  title: string;
  description: string;
};

export function PageDescription({
  children,
  title,
  description,
}: PageDescriptionProps) {
  return (
    <div className="flex flex-1 flex-col gap-4">
      <div>
        <Typography variant="h3">{title}</Typography>
        <Typography className="lg:text-lg" variant="lead">
          {description}
        </Typography>
      </div>

      {children}
    </div>
  );
}
