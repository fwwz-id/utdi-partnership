"use client"

import { useMemo, useState } from "react"
import { useTranslations } from "next-intl"

import { Link } from "@/i18n/navigation"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { HELP_FEATURE_GUIDES } from "@/lib/help/feature-guides"

type Role = "Admin" | "Moderator" | "InternalViewer" | "Requestor"

type GuideKey = "general" | "admin" | "moderator" | "internal_viewer"

type GuideConfig = {
  key: GuideKey
  roles: Role[]
}

const GUIDE_CONFIGS: GuideConfig[] = [
  {
    key: "general",
    roles: ["Admin", "Moderator", "InternalViewer", "Requestor"],
  },
  {
    key: "admin",
    roles: ["Admin"],
  },
  {
    key: "moderator",
    roles: ["Admin", "Moderator"],
  },
  {
    key: "internal_viewer",
    roles: ["Admin", "Moderator", "InternalViewer"],
  },
]

const LIST_INDEX = ["0", "1", "2", "3"] as const

function buildFaqEntries(
  t: ReturnType<typeof useTranslations>,
  guideKey: GuideKey,
) {
  return LIST_INDEX.map((index) => ({
    question: t(`help.guides.${guideKey}.faq.${index}.q`),
    answer: t(`help.guides.${guideKey}.faq.${index}.a`),
  }))
}

function buildList(
  t: ReturnType<typeof useTranslations>,
  guideKey: GuideKey,
  section: "getting_started" | "workflows" | "troubleshooting",
) {
  return LIST_INDEX.map((index) => t(`help.guides.${guideKey}.${section}.${index}`))
}

export function HelpCenter({ role }: { role: Role }) {
  const t = useTranslations("dashboard")
  const [searchTerm, setSearchTerm] = useState("")

  const visibleGuides = useMemo(
    () => GUIDE_CONFIGS.filter((guide) => guide.roles.includes(role)),
    [role],
  )

  const defaultTab = visibleGuides[0]?.key ?? "general"
  const detailedGuides = useMemo(
    () => HELP_FEATURE_GUIDES.filter((guide) => guide.roles.includes(role)).map((guide) => guide.slug),
    [role],
  )

  return (
    <Tabs defaultValue={defaultTab} className="space-y-4">
      {role === "Requestor" && (
        <Alert>
          <AlertTitle>{t("help.requestor_doc_rule_title")}</AlertTitle>
          <AlertDescription>{t("help.requestor_doc_rule_description")}</AlertDescription>
        </Alert>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <TabsList>
          {visibleGuides.map((guide) => (
            <TabsTrigger key={guide.key} value={guide.key}>
              {t(`help.guides.${guide.key}.title`)}
            </TabsTrigger>
          ))}
        </TabsList>

        <Input
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          placeholder={t("help.search_placeholder")}
          className="w-full md:w-72"
        />
      </div>

      {visibleGuides.map((guide) => {
        const faqEntries = buildFaqEntries(t, guide.key)
        const normalizedSearchTerm = searchTerm.trim().toLowerCase()
        const filteredFaqEntries = normalizedSearchTerm
          ? faqEntries.filter((entry) => {
              const haystack = `${entry.question} ${entry.answer}`.toLowerCase()
              return haystack.includes(normalizedSearchTerm)
            })
          : faqEntries

        return (
          <TabsContent key={guide.key} value={guide.key} className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary">{t(`help.guides.${guide.key}.visibility`)}</Badge>
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
              <Card>
                <CardHeader>
                  <CardTitle>{t("help.section_titles.getting_started")}</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="list-disc space-y-2 pl-5 text-sm text-muted-foreground">
                    {buildList(t, guide.key, "getting_started").map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>{t("help.section_titles.workflows")}</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="list-disc space-y-2 pl-5 text-sm text-muted-foreground">
                    {buildList(t, guide.key, "workflows").map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>{t("help.section_titles.troubleshooting")}</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="list-disc space-y-2 pl-5 text-sm text-muted-foreground">
                    {buildList(t, guide.key, "troubleshooting").map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>{t("help.section_titles.detailed_guides")}</CardTitle>
                <CardDescription>{t("help.detailed_guides_description")}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-2 md:grid-cols-2">
                  {detailedGuides.map((slug) => (
                    <Button key={slug} variant="outline" asChild className="justify-start">
                      <Link href={`/dashboard/help/${slug}`}>{t(`help.feature_guides.${slug}.title`)}</Link>
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>{t("help.section_titles.faq")}</CardTitle>
                <CardDescription>{t("help.faq_description")}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {filteredFaqEntries.length === 0 && (
                  <p className="text-sm text-muted-foreground">{t("help.no_faq_result")}</p>
                )}

                <Accordion type="single" collapsible>
                  {filteredFaqEntries.map((entry, index) => (
                    <AccordionItem key={entry.question} value={`faq-${guide.key}-${index}`}>
                      <AccordionTrigger>{entry.question}</AccordionTrigger>
                      <AccordionContent className="text-muted-foreground">
                        {entry.answer}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </CardContent>
            </Card>
          </TabsContent>
        )
      })}
    </Tabs>
  )
}
