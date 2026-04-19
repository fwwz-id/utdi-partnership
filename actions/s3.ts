import {
    S3Client,
    CreateBucketCommand,
    HeadBucketCommand,
    PutObjectCommand,
    GetObjectCommand,
    type PutObjectCommandInput,
    type PutObjectCommandOutput,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { NodeHttpHandler } from "@smithy/node-http-handler"

import env from "@/lib/env";

const s3 = new S3Client({
    credentials: {
        accessKeyId: env.S3_ACCESS_KEY_ID,
        secretAccessKey: env.S3_SECRET_ACCESS_KEY
    },
    endpoint: env.S3_ENDPOINT_URL,
    region: env.S3_REGION,
    forcePathStyle: true,
    requestHandler: new NodeHttpHandler({
        connectionTimeout: 3000,
        socketTimeout: 5000
    })
});

export async function createBucket(name = env.S3_BUCKET_NAME) {
    const bucket = await s3.send(new HeadBucketCommand({ Bucket: name }))

    if (bucket) {
        console.log(`Bucket already been created. ${bucket.BucketArn}`)
        return
    }

    const newBucket = await s3.send(new CreateBucketCommand({ Bucket: name }))

    if (!newBucket) {
        console.error(`Can't create bucket!`)
        return
    }

    console.log(`Bucket created. ${newBucket.BucketArn}`)
    return newBucket
}

export async function createObject(
    input: PutObjectCommandInput,
): Promise<PutObjectCommandOutput> {
    // Cypress / dev:test use UTDI_E2E=1; partnership e2e must not depend on a live S3 bucket.
    if (env.UTDI_E2E === "1") {
        console.warn("[createObject] UTDI_E2E=1 — skipping S3 PutObject (e2e). Key:", input.Key)
        return { $metadata: { httpStatusCode: 200 } }
    }

    const upload = await s3.send(new PutObjectCommand(input))

    console.log(`Successfully create object`)
    return upload
}

/**
 * Generate a presigned URL for accessing an S3 object
 * @param key - S3 object key (e.g., "documents/uuid/filename.pdf")
 * @param expiresIn - URL expiration time in seconds (default: 1 hour)
 * @returns Presigned URL
 */
export async function getPresignedUrl(key: string, expiresIn = 3600) {
    const command = new GetObjectCommand({
        Bucket: env.S3_BUCKET_NAME,
        Key: key
    })

    const url = await getSignedUrl(s3, command, { expiresIn })
    return url
}
