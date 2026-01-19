/**
 * Common services used across the application.
 */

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

    return response.json();
}
