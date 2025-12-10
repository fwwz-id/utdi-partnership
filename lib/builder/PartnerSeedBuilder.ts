import { PartnerCreateInput } from "@/prisma/generated/models";
import { faker } from "@faker-js/faker";

export default class PartnerSeedBuidler {
    public partner: PartnerCreateInput = {
        id: faker.string.uuid(),
        name: faker.company.name(),
        about: faker.lorem.paragraphs(),
        address: faker.location.streetAddress(),
        country: faker.location.country(),
        cp_email: faker.internet.email(),
        cp_name: faker.person.fullName(),
        cp_phone_number: faker.phone.number(),
    }

    setName(name: string) {
        this.partner.name = name;

        return this;
    }

    setAbout(about: string) {
        this.partner.about = about;

        return this;
    }

    setCpName(name: string) {
        this.partner.cp_name = name;
        this.setCpEmail({ name });

        return this;
    }

    setCpEmail({ name, domain }: { name?: string, domain?: string }) {
        name ||= this.partner.name;
        domain ||= faker.internet.domainName()

        this.partner.cp_email = faker.internet.email({ firstName: name, provider: domain })

        return this;
    }
}

refactor!: restructure application layout and auth system

- move public-facing pages inside [locale] (homepage, login, public components)
- migrate to internationalized routing with locale support
- restructure auth system with better-auth server setup
- update Prisma schema with enhanced models (Student, Announcement, Log)
- add new UI components and dependencies (Tiptap, Framer Motion, Radix)
- implement new sidebar styling and theme configuration
- remove unused directories and assets
- update translations for new routing structure

BREAKING CHANGE: wrap public pages into locale and restructures authentication flow