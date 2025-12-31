#!/usr/bin env bun

import { Command } from "@commander-js/extra-typings";
import c from 'ansi-colors';

import { prisma } from "@/prisma/client";
import env from "@/lib/env";

import { // PartnerCategory, PartnershipStatus, 
    UserRole
} from "./generated/enums";
import UserGenerator from "./generator/user";
import PartnerGenerator from "./generator/partner";
// import { generateActivityName, multiplier, wirePartnerships, wireDocuments } from "./generator/helper";
// import PartnershipGenerator from "./generator/partnership";

async function createUser(email: string, name: string, role: UserRole) {
    const admin = new UserGenerator({
        email,
        name,
        role,
        emailVerified: true
    }).generate();

    return await prisma.user.create({ data: admin })
}

// async function generateData() {
//     // const db = prisma;
//     return prisma.$transaction(async (db) => {
//         const usersData = {
//             mod: multiplier(5, () => new UserGenerator({ role: UserRole.Moderator }).generate()),
//             invew: multiplier(5, () => new UserGenerator({ role: UserRole.InternalViewer }).generate()),
//             requestor: multiplier(50, () => new UserGenerator({ role: UserRole.Requestor }).generate()),
//         }

//         const partnersData = {
//             govt: multiplier(5, () => new PartnerGenerator({ category: PartnerCategory.Goverment }).generate()),
//             cmpn: multiplier(5, () => new PartnerGenerator({ category: PartnerCategory.Company }).generate()),
//             ngo: multiplier(5, () => new PartnerGenerator({ category: PartnerCategory.NGO }).generate()),
//             uni: multiplier(5, () => new PartnerGenerator({ category: PartnerCategory.University }).generate()),
//         }

//         const partnershipsData = {
//             draft: {
//                 govt: wirePartnerships(
//                     usersData.requestor,
//                     partnersData.govt,
//                     multiplier(5, () => new PartnershipGenerator({ activityName: generateActivityName(PartnerCategory.Goverment), status: PartnershipStatus.Draft }))
//                 ),
//                 cmpn: wirePartnerships(
//                     usersData.requestor,
//                     partnersData.cmpn,
//                     multiplier(5, () => new PartnershipGenerator({ activityName: generateActivityName(PartnerCategory.Company), status: PartnershipStatus.Draft }))
//                 ),
//                 ngo: wirePartnerships(
//                     usersData.requestor,
//                     partnersData.ngo,
//                     multiplier(5, () => new PartnershipGenerator({ activityName: generateActivityName(PartnerCategory.NGO), status: PartnershipStatus.Draft }))
//                 ),
//                 uni: wirePartnerships(
//                     usersData.requestor,
//                     partnersData.uni,
//                     multiplier(5, () => new PartnershipGenerator({ activityName: generateActivityName(PartnerCategory.University), status: PartnershipStatus.Draft }))
//                 ),
//             },

//             active: {
//                 govt: wirePartnerships(
//                     usersData.requestor,
//                     partnersData.govt,
//                     multiplier(5, () => new PartnershipGenerator({ activityName: generateActivityName(PartnerCategory.Goverment), status: PartnershipStatus.Active }))
//                 ),
//                 cmpn: wirePartnerships(
//                     usersData.requestor,
//                     partnersData.cmpn,
//                     multiplier(5, () => new PartnershipGenerator({ activityName: generateActivityName(PartnerCategory.Company), status: PartnershipStatus.Active }))
//                 ),
//                 ngo: wirePartnerships(
//                     usersData.requestor,
//                     partnersData.ngo,
//                     multiplier(5, () => new PartnershipGenerator({ activityName: generateActivityName(PartnerCategory.NGO), status: PartnershipStatus.Active }))
//                 ),
//                 uni: wirePartnerships(
//                     usersData.requestor,
//                     partnersData.uni,
//                     multiplier(5, () => new PartnershipGenerator({ activityName: generateActivityName(PartnerCategory.University), status: PartnershipStatus.Active }))
//                 ),
//             },
//             expiring: {
//                 govt: wirePartnerships(
//                     usersData.requestor,
//                     partnersData.govt,
//                     multiplier(5, () => new PartnershipGenerator({ activityName: generateActivityName(PartnerCategory.Goverment), status: PartnershipStatus.Expiring }))
//                 ),
//                 cmpn: wirePartnerships(
//                     usersData.requestor,
//                     partnersData.cmpn,
//                     multiplier(5, () => new PartnershipGenerator({ activityName: generateActivityName(PartnerCategory.Company), status: PartnershipStatus.Expiring }))
//                 ),
//                 ngo: wirePartnerships(
//                     usersData.requestor,
//                     partnersData.ngo,
//                     multiplier(5, () => new PartnershipGenerator({ activityName: generateActivityName(PartnerCategory.NGO), status: PartnershipStatus.Expiring }))
//                 ),
//                 uni: wirePartnerships(
//                     usersData.requestor,
//                     partnersData.uni,
//                     multiplier(5, () => new PartnershipGenerator({ activityName: generateActivityName(PartnerCategory.University), status: PartnershipStatus.Expiring }))
//                 ),
//             },
//             expired: {
//                 govt: wirePartnerships(
//                     usersData.requestor,
//                     partnersData.govt,
//                     multiplier(5, () => new PartnershipGenerator({ activityName: generateActivityName(PartnerCategory.Goverment), status: PartnershipStatus.Expired }))
//                 ),
//                 cmpn: wirePartnerships(
//                     usersData.requestor,
//                     partnersData.cmpn,
//                     multiplier(5, () => new PartnershipGenerator({ activityName: generateActivityName(PartnerCategory.Company), status: PartnershipStatus.Expired }))
//                 ),
//                 ngo: wirePartnerships(
//                     usersData.requestor,
//                     partnersData.ngo,
//                     multiplier(5, () => new PartnershipGenerator({ activityName: generateActivityName(PartnerCategory.NGO), status: PartnershipStatus.Expired }))
//                 ),
//                 uni: wirePartnerships(
//                     usersData.requestor,
//                     partnersData.uni,
//                     multiplier(5, () => new PartnershipGenerator({ activityName: generateActivityName(PartnerCategory.University), status: PartnershipStatus.Expired }))
//                 ),
//             },
//         }


//         // Flatten all partnerships and wire documents
//         const allPartnerships = Object.values(partnershipsData).flatMap(status =>
//             Object.values(status).flat()
//         );

//         const documentsData = wireDocuments(allPartnerships);

//         // eslint-disable-next-line @typescript-eslint/no-unused-vars
//         const [users, partners] = await Promise.all([
//             ...Object.values(usersData).map(async (user) => db.user.createMany({ data: user })),
//             ...Object.values(partnersData).map(async (partner) => db.partner.createMany({ data: partner }))
//         ])

//         const partnerships = await Promise.all(
//             allPartnerships.map(async partnership => db.partnership.create({ data: partnership }))
//         )

//         const documents = await Promise.all(
//             documentsData.map(document => db.document.create({ data: document }))
//         )

//         return {
//             users: usersData, partners: partnersData, partnerships, documents
//         }
//     })
// }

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

        proc = Bun.spawn(['bunx', 'prisma', 'migrate', 'reset', '-f'], { stdout: 'inherit' });
        const response = new Response(proc.stdout)
        const isExited = await proc.exited === 0;

        console.log(await response.text())

        if (isExited) {
            const user = await createUser(args.email, args.name, args.role as UserRole);

            const partner = await prisma.partner.create({
                data: new PartnerGenerator({ requestor: { connect: { id: user.id } } }).generate()
            });

            //         if (!args.skipSeed) {
            //             const generated = await generateData()
            //             console.log('\n');
            //             console.log(c.green(`Seeding completed! Generated:`))
            //             console.log(c.green(`- Users: ${Object.values(generated.users).flat().length}`))
            //             console.log(c.green(`- Partners: ${Object.values(generated.partners).flat().length}`))
            //             console.log(c.green(`- Partnerships: ${generated.partnerships.length}`))
            //             console.log(c.green(`- Documents: ${generated.documents.length}`))
            //         }
            console.log(c.green(`\nDatabase reset completed! ${args.role} user created with email: ${user.email}`))
            console.log(c.green(`Sample partner created with name: ${partner.name}`))
        }
    }
}

seed()
    .then(() => process.exit(0))
    .catch((e) => {
        console.log(c.red((e as Error).message))
        process.exit(1)
    })
