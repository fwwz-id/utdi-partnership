"use client"

import { useTranslations } from "next-intl"

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import type { HelpFeatureSlug } from "@/lib/help/feature-guides"

const LIST_INDEX = ["0", "1", "2", "3"] as const

type Role = "Admin" | "Moderator" | "InternalViewer" | "Requestor"

function buildSection(
  t: ReturnType<typeof useTranslations>,
  slug: HelpFeatureSlug,
  key: "prerequisites" | "steps" | "tips" | "troubleshooting",
) {
  return LIST_INDEX.map((index) => t(`help.feature_guides.${slug}.${key}.${index}`))
}

function buildFaq(
  t: ReturnType<typeof useTranslations>,
  slug: HelpFeatureSlug,
) {
  return LIST_INDEX.map((index) => ({
    question: t(`help.feature_guides.${slug}.faq.${index}.q`),
    answer: t(`help.feature_guides.${slug}.faq.${index}.a`),
  }))
}

export function HelpFeatureDetail({ slug, role }: { slug: HelpFeatureSlug; role: Role }) {
  const t = useTranslations("dashboard")
  const faq = buildFaq(t, slug)

  return (
    <div className="w-full min-w-0 max-w-full space-y-4 overflow-x-hidden">
      <Card className="w-full min-w-0 max-w-full">
        <CardHeader>
          <CardTitle>{t(`help.feature_guides.${slug}.title`)}</CardTitle>
          <CardDescription>{t(`help.feature_guides.${slug}.summary`)}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Badge variant="secondary">{t(`help.feature_guides.${slug}.visibility`)}</Badge>
          <Badge variant="outline">{t(`help.role_badge.${role}`)}</Badge>
        </CardContent>
      </Card>

      <div className="w-full min-w-0 max-w-full grid gap-4 lg:grid-cols-2">
        <Card className="w-full min-w-0 max-w-full">
          <CardHeader>
            <CardTitle>{t("help.detail_section_titles.prerequisites")}</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc space-y-2 pl-5 text-sm text-muted-foreground">
              {buildSection(t, slug, "prerequisites").map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="w-full min-w-0 max-w-full">
          <CardHeader>
            <CardTitle>{t("help.detail_section_titles.steps")}</CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="list-decimal space-y-2 pl-5 text-sm text-muted-foreground">
              {buildSection(t, slug, "steps").map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ol>
          </CardContent>
        </Card>

        <Card className="w-full min-w-0 max-w-full">
          <CardHeader>
            <CardTitle>{t("help.detail_section_titles.tips")}</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc space-y-2 pl-5 text-sm text-muted-foreground">
              {buildSection(t, slug, "tips").map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="w-full min-w-0 max-w-full">
          <CardHeader>
            <CardTitle>{t("help.detail_section_titles.troubleshooting")}</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc space-y-2 pl-5 text-sm text-muted-foreground">
              {buildSection(t, slug, "troubleshooting").map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      <Card className="w-full min-w-0 max-w-full">
        <CardHeader>
          <CardTitle>{t("help.detail_section_titles.faq")}</CardTitle>
        </CardHeader>
        <CardContent>
          <Accordion type="single" collapsible>
            {faq.map((item, index) => (
              <AccordionItem key={item.question} value={`detail-faq-${slug}-${index}`}>
                <AccordionTrigger>{item.question}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>
    </div>
  )
}
