import { Partner } from "@/prisma/generated/client"

export type CountryName = {
    name: {
        common: string,
        official: string,
        nativeName: {
            [key: string]: {
                official: string,
                common: string
            }
        }
    }
}

export async function getCountriesName(): Promise<CountryName[]> {
    const response = await fetch("https://restcountries.com/v3.1/all?fields=name", {
        method: "GET",
        headers: {
            "Content-Type": "application/json"
        }
    });

    // if (!response.ok) {
    //     return {
    //         status: response.status,
    //         details: response.json()
    //     }
    // }

    return response.json();
}

export async function searchPartnerByName(name: string): Promise<{ partners: Partner[] }> {
    const response = await fetch(`/api/partner?name=${name}`);

    const result = response.json();

    return result;
}