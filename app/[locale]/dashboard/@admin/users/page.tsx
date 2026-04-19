"use client"

import { useCallback, useState } from "react"
import { useSession } from "@/lib/auth/client"
import { useTranslations } from "next-intl"
import { format } from "date-fns"
import { SearchIcon } from "lucide-react"

import { PageDescription } from "../../components/common/page-description"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { InternationalStudentsPagination } from "../../components/international-students/international-students-pagination"
import { UserRoleSelect } from "./components/user-role-select"
import { useUserList } from "./hooks/useUserList"

export default function AdminUsersPage() {
  const t = useTranslations("dashboard.users")
  const { data: session } = useSession()
  const {
    users,
    pagination,
    isPending,
    searchQuery,
    handleSearchChange,
    handlePageChange,
    refetch,
  } = useUserList()

  const [banner, setBanner] = useState<{
    variant: "success" | "destructive"
    text: string
  } | null>(null)

  const dismissBanner = useCallback(() => setBanner(null), [])

  const currentUserId = session?.user?.id ?? ""

  const hasUsers = pagination.total > 0
  const showEmpty = !isPending && !hasUsers

  return (
    <PageDescription title={t("title")} description={t("description")}>
      {banner && (
        <Alert
          variant={banner.variant === "destructive" ? "destructive" : "success"}
          className="mb-4"
        >
          <AlertTitle>
            {banner.variant === "success" ? t("feedback.ok_title") : t("feedback.error_title")}
          </AlertTitle>
          <AlertDescription className="flex items-center justify-between gap-2">
            <span>{banner.text}</span>
            <button
              type="button"
              className="text-xs underline"
              onClick={dismissBanner}
            >
              {t("feedback.dismiss")}
            </button>
          </AlertDescription>
        </Alert>
      )}

      <div className="mb-4 max-w-md">
        <InputGroup>
          <InputGroupAddon>
            <SearchIcon className="size-4" />
          </InputGroupAddon>
          <InputGroupInput
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder={t("search.placeholder")}
            disabled={isPending}
          />
        </InputGroup>
      </div>

      {isPending && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("loading")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="h-10 animate-pulse rounded-md bg-muted" />
              <div className="h-10 animate-pulse rounded-md bg-muted" />
              <div className="h-10 animate-pulse rounded-md bg-muted" />
            </div>
          </CardContent>
        </Card>
      )}

      {showEmpty && (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <p className="font-medium text-foreground">{t("empty.title")}</p>
            <p className="mt-1 text-sm">{t("empty.description")}</p>
          </CardContent>
        </Card>
      )}

      {!isPending && hasUsers && (
        <>
          <Card>
            <CardHeader>
              <CardTitle className="text-base md:text-lg">
                {t("table.title")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="border-b text-muted-foreground">
                    <tr>
                      <th className="py-2 pr-4 text-left">{t("table.name")}</th>
                      <th className="py-2 pr-4 text-left">{t("table.email")}</th>
                      <th className="py-2 pr-4 text-left">{t("table.role")}</th>
                      <th className="py-2 text-left">{t("table.member_since")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr
                        key={user.id}
                        className="border-b last:border-0"
                      >
                        <td className="py-3 pr-4 font-medium">{user.name}</td>
                        <td className="py-3 pr-4 text-muted-foreground">
                          {user.email}
                        </td>
                        <td className="py-3 pr-4 align-top">
                          <UserRoleSelect
                            userId={user.id}
                            role={user.role}
                            disabled={user.id === currentUserId}
                            onUpdated={() => void refetch()}
                            onMessage={setBanner}
                          />
                        </td>
                        <td className="py-3 align-top text-muted-foreground">
                          {format(new Date(user.createdAt), "MMM d, yyyy")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          <div className="mt-4">
            <InternationalStudentsPagination
              currentPage={pagination.page}
              totalPages={pagination.totalPages}
              hasNext={pagination.hasNext}
              hasPrev={pagination.hasPrev}
              onPageChange={handlePageChange}
            />
          </div>
        </>
      )}
    </PageDescription>
  )
}
