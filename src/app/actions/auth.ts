"use server";

import { signIn, signOut } from "@/auth";

export const signInW3id = async () => {
  await signIn("github");
};

export const signInIBMW3id = async () => {
  await signIn("ibmw3id");
};

export const signOutFormAction = async () => {
  await signOut({ redirectTo: "/login" });
};
