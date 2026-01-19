import { Partner } from "@/prisma/generated/client"

export async function searchPartnerByName(name: string): Promise<{ partners: Partner[] }> {
    const response = await fetch(`/api/partner?name=${name}`);

    const result = response.json();

    return result;
}