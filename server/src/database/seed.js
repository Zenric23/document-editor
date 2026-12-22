import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { User } from "../modules/users/user.model.js";

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);

  const users = [
    {
      name: "Demo Owner",
      email: "owner@example.com",
      password: process.env.DEMO_OWNER_PASSWORD,
    },
    {
      name: "Demo Collaborator",
      email: "collaborator@example.com",
      password: process.env.DEMO_COLLABORATOR_PASSWORD,
    },
  ];

  for (const user of users) {
    if (!user.password) {
      throw new Error(`Missing password for ${user.email}`);
    }

    const password = await bcrypt.hash(user.password, 12);

    await User.updateOne(
      { email: user.email },
      {
        $set: {
          name: user.name,
          password,
        },
      },
      { upsert: true },
    );

    console.log(`Seeded ${user.email}`);
  }

  await mongoose.disconnect();
}

seed().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});
