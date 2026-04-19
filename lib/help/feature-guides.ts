import { UserRole } from "@/prisma/generated/enums"

export const HELP_FEATURE_SLUGS = [
  "announcements-management",
  "international-students-management",
  "reports-and-exports",
  "requestor-submission-rules",
] as const

export type HelpFeatureSlug = (typeof HELP_FEATURE_SLUGS)[number]

export type HelpFeatureGuideConfig = {
  slug: HelpFeatureSlug
  roles: UserRole[]
}

export const HELP_FEATURE_GUIDES: HelpFeatureGuideConfig[] = [
  {
    slug: "announcements-management",
    roles: [UserRole.Admin, UserRole.Moderator],
  },
  {
    slug: "international-students-management",
    roles: [UserRole.Admin, UserRole.Moderator],
  },
  {
    slug: "reports-and-exports",
    roles: [UserRole.Admin, UserRole.Moderator, UserRole.InternalViewer],
  },
  {
    slug: "requestor-submission-rules",
    roles: [
      UserRole.Admin,
      UserRole.Moderator,
      UserRole.InternalViewer,
      UserRole.Requestor,
    ],
  },
]

export function isHelpFeatureSlug(slug: string): slug is HelpFeatureSlug {
  return HELP_FEATURE_SLUGS.includes(slug as HelpFeatureSlug)
}

export function canAccessHelpFeature(slug: HelpFeatureSlug, role: UserRole) {
  const guide = HELP_FEATURE_GUIDES.find((item) => item.slug === slug)
  if (!guide) {
    return false
  }

  return guide.roles.includes(role)
}
