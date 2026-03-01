import { NextRequest, NextResponse } from "next/server"
import gdrive from "@googleapis/drive"
import { getSessionServer } from "@/lib/auth/server"
import { prisma } from "@/prisma/client"
import env from "@/lib/env"

async function getValidAccessToken(userId: string) {
  const account = await prisma.account.findFirst({
    where: {
      userId,
      providerId: "google",
    },
    orderBy: {
      updatedAt: "desc",
    },
    select: {
      id: true,
      accessToken: true,
      refreshToken: true,
      accessTokenExpiresAt: true,
    },
  })

  if (!account) {
    throw new Error("No Google account connected")
  }

  // Check if token is expired or about to expire (within 5 minutes)
  const now = new Date()
  const expiresAt = account.accessTokenExpiresAt
  const isExpired = !expiresAt || expiresAt <= new Date(now.getTime() + 5 * 60 * 1000)

  if (isExpired) {
    if (!account.refreshToken) {
      throw new Error("Your Google Drive access has expired. Please logout and login again to reconnect your Google account with the required permissions.")
    }
    
    // Refresh the access token
    const oauth2Client = new gdrive.auth.OAuth2(
      env.GOOGLE_CLIENT_ID,
      env.GOOGLE_CLIENT_SECRET
    )

    oauth2Client.setCredentials({
      refresh_token: account.refreshToken,
    })

    try {
      const { credentials } = await oauth2Client.refreshAccessToken()
      
      // Update the database with new token
      await prisma.account.update({
        where: { id: account.id },
        data: {
          accessToken: credentials.access_token,
          accessTokenExpiresAt: credentials.expiry_date
            ? new Date(credentials.expiry_date)
            : null,
        },
      })

      return credentials.access_token!
    } catch (error) {
      console.error("Failed to refresh access token:", error)
      throw new Error("Failed to refresh Google access token. Please logout and login again to reconnect your account.")
    }
  }

  if (!account.accessToken) {
    throw new Error("No access token available")
  }

  return account.accessToken
}

export async function GET(request: NextRequest) {
  try {
    // Get current user's session
    const session = await getSessionServer()
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized - please login" },
        { status: 401 }
      )
    }

    // Get valid access token (refreshes if needed)
    const accessToken = await getValidAccessToken(session.user.id)

    // Create OAuth2 client with the user's access token
    const auth = new gdrive.auth.OAuth2()
    auth.setCredentials({
      access_token: accessToken,
    })

    const drive = gdrive.drive({ version: "v3", auth })

    // Get query parameters
    const searchParams = request.nextUrl.searchParams
    const pageSize = parseInt(searchParams.get("pageSize") || "50", 10)
    const pageToken = searchParams.get("pageToken") || undefined

    // List PDF files and Google Docs from user's Drive
    const response = await drive.files.list({
      q: "mimeType='application/pdf' or mimeType='application/vnd.google-apps.document' and trashed=false",
      spaces: "drive",
      fields: "files(id,name,mimeType,size,modifiedTime),nextPageToken",
      pageSize,
      pageToken,
      orderBy: "modifiedTime desc",
    })

    return NextResponse.json({
      files: response.data.files || [],
      nextPageToken: response.data.nextPageToken,
      totalFiles: response.data.files?.length || 0,
    })
  } catch (error) {
    console.error("Error listing drive files:", error)
    
    // Handle specific Google API errors
    if (error && typeof error === "object" && "code" in error) {
      const code = (error as { code?: number }).code
      if (code === 401) {
        return NextResponse.json(
          { error: "Google authentication failed. Please reconnect your Google account." },
          { status: 401 }
        )
      }
    }

    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Failed to list drive files",
      },
      { status: 500 }
    )
  }
}
