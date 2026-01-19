import {
  Stepper,
  StepperIndicator,
  StepperItem,
  StepperNav,
  StepperPanel,
  StepperTrigger,
} from "@/components/ui/stepper";
import { Typography } from "@/components/ui/typography";

const STEPS = [
  { title: "Partner" },
  { title: "Partnership" },
  { title: "Details" },
  { title: "Document" },
] as const;

export function PartnershipSubmissionSteps({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Stepper>
      <StepperNav className="gap-x-3">
        {STEPS.map((step, index) => (
          <StepperItem
            key={step.title}
            step={index + 1}
            className="relative flex-1 items-start"
          >
            <StepperTrigger
              className="flex flex-col items-start justify-center gap-1.5 md:gap-3.5 grow"
              asChild
            >
              <div>
                <Typography variant="small" className="font-medium">
                  {step.title}
                </Typography>
              </div>
              <StepperIndicator className="bg-border rounded-full h-1 w-full data-[state=active]:bg-primary" />
            </StepperTrigger>
          </StepperItem>
        ))}
      </StepperNav>

      <StepperPanel className="mt-6">{children}</StepperPanel>
    </Stepper>
  );
}
