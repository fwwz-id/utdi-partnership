import { add, sub } from 'date-fns';

import { DocumentStatus, DocumentType, PartnershipStatus, StudentStatus } from "@/prisma/generated/enums"
import { prisma } from '@/prisma/client';

type Metrics = { count: number, improvement: string, trend: 'up' | 'down' };

function formatMetric(current: number, previous: number): Metrics {
    const improvement = previous === 0
        ? (current > 0 ? 100 : 0)
        : Number(((current - previous) / previous * 100).toFixed(1));

    return {
        count: current,
        improvement: `${improvement >= 0 ? '+' : ''}${improvement}%`,
        trend: improvement >= 0 ? 'up' : 'down'
    };
}

export async function getSummaryStatistics() {
    const today = new Date();
    const lastYear = sub(new Date(), { years: 1 });
    const twoYearsAgo = sub(new Date(), { years: 2 });
    const ninetyDaysFromNow = add(new Date(), { days: 90 });

    const [totalPartnerCount, activeMoUCount, expiringSoonCount, internationalStudentCount, lastYearPartnerCount, lastYearActiveMoUCount] = await prisma.$transaction([
        prisma.partner.count(),
        prisma.document.count({
            where: {
                type: DocumentType.MoU,
                status: DocumentStatus.Approved,
                createdAt: {
                    gte: lastYear
                },
            }
        }),
        prisma.partnership.count({
            where: {
                status: PartnershipStatus.Active,
                endedAt: {
                    lte: ninetyDaysFromNow,
                    gte: today,
                }
            }
        }),
        prisma.student.count({
            where: {
                status: StudentStatus.Active,
                activatedAt: {
                    gte: lastYear
                }
            }
        }),
        prisma.partner.count({
            where: {
                createdAt: {
                    gte: twoYearsAgo,
                    lt: lastYear,
                },
            }
        }),
        prisma.document.count({
            where: {
                type: DocumentType.MoU,
                status: DocumentStatus.Approved,
                createdAt: {
                    gte: twoYearsAgo,
                    lt: lastYear,
                },
            }
        }),
    ]);

    const result = {
        partner: formatMetric(totalPartnerCount, lastYearPartnerCount),
        mou: formatMetric(activeMoUCount, lastYearActiveMoUCount),
        expiringSoonCount,
        internationalStudentCount,
    }

    return result;
}