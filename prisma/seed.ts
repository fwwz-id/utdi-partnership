#!/usr/bin env bun

import { Command } from "@commander-js/extra-typings";
import c from 'ansi-colors';
import { faker } from "@faker-js/faker";

import { prisma } from "@/prisma/client";
import env from "@/lib/env";

import { 
    PartnerCategory, 
    PartnershipStatus, 
    UserRole,
    DocumentStatus,
    PartnerRequestStatus
} from "./generated/enums";
import UserGenerator from "./generator/user";
import PartnerGenerator from "./generator/partner";
import PartnershipGenerator from "./generator/partnership";
import DocumentGenerator from "./generator/document";
import { multiplier, generateActivityName } from "./generator/helper";
import { slugify } from "@/lib/slugify";

async function createUser(email: string, name: string, role: UserRole) {
    const userData = new UserGenerator({
        email,
        name,
        role,
        emailVerified: true
    }).generate();

    try {
        return await prisma.user.create({ data: userData });
    } catch (error) {
        const err = error as { code?: string };

        // If user already exists (unique email), reuse it instead of failing the seed
        if (err.code === "P2002") {
            return await prisma.user.findUniqueOrThrow({
                where: { email },
            });
        }

        throw error;
    }
}

async function generateData() {
    // Create users with different roles
    await prisma.user.createMany({
        data: multiplier(2, () => new UserGenerator({ role: UserRole.Admin }).generate())
    });

    await prisma.user.createMany({
        data: multiplier(3, () => new UserGenerator({ role: UserRole.Moderator }).generate())
    });

    await prisma.user.createMany({
        data: multiplier(3, () => new UserGenerator({ role: UserRole.InternalViewer }).generate())
    });

    await prisma.user.createMany({
        data: multiplier(10, () => new UserGenerator({ role: UserRole.Requestor }).generate())
    });

    // Get the actual users for relationships
    const requestorUsers = await prisma.user.findMany({
        where: { role: UserRole.Requestor }
    });

    // Create partners with different categories
    const universityPartners = await Promise.all(
        multiplier(5, () => {
            const requestor = requestorUsers[Math.floor(Math.random() * requestorUsers.length)];
            return prisma.partner.create({
                data: new PartnerGenerator({ 
                    requestor: { connect: { id: requestor.id } },
                    category: PartnerCategory.University,
                    requestStatus: faker.helpers.arrayElement([PartnerRequestStatus.Pending, PartnerRequestStatus.Approved])
                }).generate()
            });
        })
    );

    const companyPartners = await Promise.all(
        multiplier(5, () => {
            const requestor = requestorUsers[Math.floor(Math.random() * requestorUsers.length)];
            return prisma.partner.create({
                data: new PartnerGenerator({ 
                    requestor: { connect: { id: requestor.id } },
                    category: PartnerCategory.Company,
                    requestStatus: faker.helpers.arrayElement([PartnerRequestStatus.Pending, PartnerRequestStatus.Approved, PartnerRequestStatus.Rejected])
                }).generate()
            });
        })
    );

    const governmentPartners = await Promise.all(
        multiplier(3, () => {
            const requestor = requestorUsers[Math.floor(Math.random() * requestorUsers.length)];
            return prisma.partner.create({
                data: new PartnerGenerator({ 
                    requestor: { connect: { id: requestor.id } },
                    category: PartnerCategory.Goverment,
                    requestStatus: PartnerRequestStatus.Approved
                }).generate()
            });
        })
    );

    const ngoPartners = await Promise.all(
        multiplier(4, () => {
            const requestor = requestorUsers[Math.floor(Math.random() * requestorUsers.length)];
            return prisma.partner.create({
                data: new PartnerGenerator({ 
                    requestor: { connect: { id: requestor.id } },
                    category: PartnerCategory.NGO,
                    requestStatus: PartnerRequestStatus.Approved
                }).generate()
            });
        })
    );

    const partners = [
        ...universityPartners,
        ...companyPartners,
        ...governmentPartners,
        ...ngoPartners
    ];

    // Set featured order for first 4 partners (homepage)
    await Promise.all(
        partners.slice(0, 4).map((p, i) =>
            prisma.partner.update({
                where: { id: p.id },
                data: { featuredOrder: i + 1 },
            })
        )
    );

    // Create sample announcements (TipTap JSON content)
    const announcementCategories = ["exchange_programs", "scholarships", "partnerships", "announcements"];
    await prisma.announcement.createMany({
        data: [
            {
                title: "New International Exchange Program 2025",
                slug: slugify("New International Exchange Program 2025"),
                category: announcementCategories[0],
                published: true,
                content: {
                    type: "doc",
                    content: [
                        {
                            type: "paragraph",
                            content: [{ type: "text", text: "We are pleased to announce the launch of our new international exchange program for 2025. Applications open next month." }],
                        },
                    ],
                },
            },
            {
                title: "Scholarship Opportunities for Partner Universities",
                slug: slugify("Scholarship Opportunities for Partner Universities"),
                category: announcementCategories[1],
                published: true,
                content: {
                    type: "doc",
                    content: [
                        {
                            type: "paragraph",
                            content: [{ type: "text", text: "Full and partial scholarships are available for students from our partner institutions. Deadline: March 31." }],
                        },
                    ],
                },
            },
            {
                title: "MoU Signing Ceremony – Industry Partners",
                slug: slugify("MoU Signing Ceremony Industry Partners"),
                category: announcementCategories[2],
                published: false,
                content: {
                    type: "doc",
                    content: [
                        {
                            type: "paragraph",
                            content: [{ type: "text", text: "Save the date for our upcoming MoU signing ceremony with key industry partners. Details to follow." }],
                        },
                    ],
                },
            },
        ],
    });

    // Create partnerships with different statuses
    await Promise.all(
        multiplier(8, () => {
            const requestor = requestorUsers[Math.floor(Math.random() * requestorUsers.length)];
            const partner = partners[Math.floor(Math.random() * partners.length)];
            const name = generateActivityName(partner.category);
            return prisma.partnership.create({
                data: new PartnershipGenerator({
                    activityName: name,
                    status: PartnershipStatus.Draft
                }).generate({ partnerId: partner.id, requestorId: requestor.id })
            });
        })
    );

    await Promise.all(
        multiplier(10, () => {
            const requestor = requestorUsers[Math.floor(Math.random() * requestorUsers.length)];
            const partner = partners[Math.floor(Math.random() * partners.length)];
            const name = generateActivityName(partner.category);
            return prisma.partnership.create({
                data: new PartnershipGenerator({
                    activityName: name,
                    status: PartnershipStatus.Active
                }).generate({ partnerId: partner.id, requestorId: requestor.id })
            });
        })
    );

    await Promise.all(
        multiplier(5, () => {
            const requestor = requestorUsers[Math.floor(Math.random() * requestorUsers.length)];
            const partner = partners[Math.floor(Math.random() * partners.length)];
            const name = generateActivityName(partner.category);
            return prisma.partnership.create({
                data: new PartnershipGenerator({
                    activityName: name,
                    status: PartnershipStatus.Expiring
                }).generate({ partnerId: partner.id, requestorId: requestor.id })
            });
        })
    );

    await Promise.all(
        multiplier(5, () => {
            const requestor = requestorUsers[Math.floor(Math.random() * requestorUsers.length)];
            const partner = partners[Math.floor(Math.random() * partners.length)];
            const name = generateActivityName(partner.category);
            return prisma.partnership.create({
                data: new PartnershipGenerator({
                    activityName: name,
                    status: PartnershipStatus.Expired
                }).generate({ partnerId: partner.id, requestorId: requestor.id })
            });
        })
    );

    // Re-fetch all partnerships from the database
    const allPartnerships = await prisma.partnership.findMany();

    // Create documents for partnerships
    const documentsData = await Promise.all(
        allPartnerships.map(async (partnership) => {
            let docStatus: DocumentStatus = DocumentStatus.Submitted;

            if (partnership.status === PartnershipStatus.Active ||
                partnership.status === PartnershipStatus.Expiring ||
                partnership.status === PartnershipStatus.Expired) {
                docStatus = DocumentStatus.Approved;
            } else if (partnership.status === PartnershipStatus.Draft) {
                docStatus = faker.helpers.arrayElement([DocumentStatus.Submitted, DocumentStatus.Rejected]);
            }

            return prisma.document.create({
                data: new DocumentGenerator({
                    status: docStatus
                }).generate({
                    partnershipId: partnership.id
                })
            });
        })
    );

    return {
        users: requestorUsers.length,
        partners: partners.length,
        partnerships: allPartnerships.length,
        documents: documentsData.length
    };
}

async function seed() {
    const program = new Command()
        .name('OIA DB Seeder')
        .description('A CLI tool custom seeder for OIA UTDI built on top of prisma.')
        .version('v1.0.0', '-v, --version')
        .requiredOption('--email <email>', 'your valid workspace email address')
        .requiredOption('--name <name>')
        .option('--role <role>', `user role. valid options are: ${Object.values(UserRole).join(', ')}`, UserRole.Requestor)
        .option('-r, --reset', 'reset database entirely')
        .option('-s, --skip-seed', 'skip seed to seed the database')
        .parse(Bun.argv)

    const args = program.opts();

    const emailPattern = /^[a-zA-Z0-9._%+-]+@(students\.)?utdi\.ac\.id$/i;

    if (!emailPattern.test(args.email)) {
        throw new Error('You input the wrong email. Please use @students.utdi.ac.id or @utdi.ac.id')
    }

    let proc: Bun.Subprocess<"ignore", "inherit", "inherit">;

    if (args.reset) {
        if (env.NODE_ENV === 'production') {
            console.log(c.yellow(`Skipping seed on production. You didn't meant to delete all the database, did you?`))
            return;
        }

        console.log(c.cyan(`\n🔄 Resetting database...`));
        proc = Bun.spawn(['bunx', 'prisma', 'migrate', 'reset', '-f'], { stdout: 'inherit' });
        const isExited = await proc.exited === 0;

        if (isExited) {
            console.log(c.cyan(`\n👤 Creating primary user...`));
            const user = await createUser(args.email, args.name, args.role as UserRole);

            if (!args.skipSeed) {
                console.log(c.cyan(`\n📊 Generating seed data...`));
                const generated = await generateData()
                
                console.log('\n');
                console.log(c.green(`✅ Seeding completed successfully!`))
                console.log(c.green(`\n📈 Generated:`))
                console.log(c.green(`   • Users: ${generated.users}`))
                console.log(c.green(`   • Partners: ${generated.partners}`))
                console.log(c.green(`   • Partnerships: ${generated.partnerships}`))
                console.log(c.green(`   • Documents: ${generated.documents}`))
                console.log(c.green(`\n👤 Primary user: ${user.email} (${user.role})`))
            } else {
                console.log(c.green(`\n✅ Database reset completed!`))
                console.log(c.green(`👤 User created: ${user.email} (${user.role})`))
            }
        }
    } else {
        // No reset - just create user and optionally seed data
        console.log(c.cyan(`\n👤 Creating user...`));
        const user = await createUser(args.email, args.name, args.role as UserRole);

        if (!args.skipSeed) {
            console.log(c.cyan(`\n📊 Generating seed data...`));
            const generated = await generateData()
            
            console.log('\n');
            console.log(c.green(`✅ Seeding completed successfully!`))
            console.log(c.green(`\n📈 Generated:`))
            console.log(c.green(`   • Users: ${generated.users}`))
            console.log(c.green(`   • Partners: ${generated.partners}`))
            console.log(c.green(`   • Partnerships: ${generated.partnerships}`))
            console.log(c.green(`   • Documents: ${generated.documents}`))
            console.log(c.green(`\n👤 Primary user: ${user.email} (${user.role})`))
        } else {
            console.log(c.green(`\n✅ User created successfully!`))
            console.log(c.green(`👤 User: ${user.email} (${user.role})`))
        }
    }
}

seed()
    .then(() => process.exit(0))
    .catch((e) => {
        console.log(c.red((e as Error).message))
        process.exit(1)
    })
