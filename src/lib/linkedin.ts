import type { LinkedInProfile } from "@/lib/onboarding";

/**
 * STUB — LinkedIn sign-in.
 *
 * In production this redirects to LinkedIn's OAuth consent page (hosted by LinkedIn,
 * so the "Authorize Scootover" / "Permission granted" frames in Figma are not part of
 * this app). LinkedIn then redirects back to a callback route, which exchanges the code
 * for the member's profile and email.
 *
 * Until that's wired up, we return the sample member from the Figma designs.
 */
export async function signInWithLinkedIn(): Promise<LinkedInProfile> {
  return {
    firstName: "Dina",
    fullName: "Dina Vyapuri",
    email: "dinavyapuri@tecfinder.com",
    photoUrl: "/avatars/linkedin-photo.png",
  };
}

/** Company details imported when a company signs in with LinkedIn. */
export interface LinkedInCompany {
  name: string;
  email: string;
  website: string;
}

/** STUB — company sign-in, as above. Returns the sample company from the Figma designs. */
export async function signInCompanyWithLinkedIn(): Promise<LinkedInCompany> {
  return { name: "Logitech Ireland", email: "Logitech@mail.com", website: "www.logitech.com" };
}
