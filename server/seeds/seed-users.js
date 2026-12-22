/*
=========================================
Seed Demo Users

Run with: node seeds/seed-users.js

Creates the 5 demo accounts from the
project's original RBAC design — one
per role, all under the fictional
"Nova Manufacturing Pvt. Ltd." company
used throughout planning.

All accounts share the password below —
change it after first login in a real
deployment.
=========================================
*/

import dotenv from "dotenv";

dotenv.config();

import mongoose from "mongoose";

import User from "../src/modules/users/user.model.js";
import { USER_ROLES } from "../src/common/constants/index.js";

const DEMO_PASSWORD = "Password@123";

const DEMO_USERS = [

    {
        fullName: "Nova Admin",
        employeeId: "EMP-ADMIN-001",
        email: "admin@novamanufacturing.com",
        password: DEMO_PASSWORD,
        role: USER_ROLES.ADMIN,
        department: "Administration"
    },

    {
        fullName: "Nova Supply Chain Manager",
        employeeId: "EMP-SCM-001",
        email: "manager@novamanufacturing.com",
        password: DEMO_PASSWORD,
        role: USER_ROLES.SUPPLY_CHAIN_MANAGER,
        department: "Supply Chain"
    },

    {
        fullName: "Nova Procurement Officer",
        employeeId: "EMP-PROC-001",
        email: "procurement@novamanufacturing.com",
        password: DEMO_PASSWORD,
        role: USER_ROLES.PROCUREMENT_OFFICER,
        department: "Procurement"
    },

    {
        fullName: "Nova Warehouse Manager",
        employeeId: "EMP-WH-001",
        email: "warehouse@novamanufacturing.com",
        password: DEMO_PASSWORD,
        role: USER_ROLES.WAREHOUSE_MANAGER,
        department: "Warehouse"
    },

    {
        fullName: "Nova Employee",
        employeeId: "EMP-GEN-001",
        email: "employee@novamanufacturing.com",
        password: DEMO_PASSWORD,
        role: USER_ROLES.EMPLOYEE,
        department: "General"
    }

];

const seedUsers = async () => {

    try {

        await mongoose.connect(process.env.MONGODB_URI);

        console.log("🍃 Connected to MongoDB for seeding");

        for (const demoUser of DEMO_USERS) {

            const existing =
                await User.findOne({ email: demoUser.email });

            if (existing) {

                console.log(

                    `⏭️  Skipping ${demoUser.email} — already exists`

                );

                continue;

            }

            /*
            =====================================
            Create Via .create() So The Pre-Save
            Hook Hashes The Password
            =====================================
            */

            await User.create(demoUser);

            console.log(

                `✅ Created ${demoUser.role} — ${demoUser.email}`

            );

        }

        console.log("\n======================================");
        console.log("🎉 Seeding complete");
        console.log(`🔑 Password for all demo accounts: ${DEMO_PASSWORD}`);
        console.log("======================================\n");

        process.exit(0);

    }

    catch (error) {

        console.error("❌ Seeding failed");
        console.error(error);

        process.exit(1);

    }

};

seedUsers();
