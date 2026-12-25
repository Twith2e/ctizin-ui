// Cached reads: ISR. Every function here is prerendered into the static shell
// and refreshed in the background once its cache life runs out.
// Call revalidateTag("elections") or revalidateTag("offices") after an import
// to refresh sooner.
"use cache";

import { cacheLife, cacheTag } from "next/cache";
import { apiGet } from "./api";
import type { Election, Office, Profile, Review, Term } from "./types";

export async function getElections(): Promise<Election[]> {
  cacheLife("hours");
  cacheTag("elections");
  return (await apiGet<Election[]>("/elections")) ?? [];
}

export async function getElection(slug: string): Promise<Election | null> {
  cacheLife("hours");
  cacheTag("elections", `election:${slug}`);
  return apiGet<Election>(`/elections/${encodeURIComponent(slug)}`);
}

export async function getOffices(): Promise<Office[]> {
  cacheLife("days");
  cacheTag("offices");
  return (await apiGet<Office[]>("/offices")) ?? [];
}

export async function getOffice(slug: string): Promise<Office | null> {
  cacheLife("days");
  cacheTag("offices");
  return apiGet<Office>(`/offices/${encodeURIComponent(slug)}`);
}

export async function getOfficeTerms(slug: string): Promise<Term[]> {
  cacheLife("hours");
  cacheTag("offices", `office:${slug}`);
  return (await apiGet<Term[]>(`/offices/${encodeURIComponent(slug)}/terms`)) ?? [];
}

export async function getProfile(slug: string): Promise<Profile | null> {
  cacheLife("hours");
  cacheTag("people", `person:${slug}`);
  return apiGet<Profile>(`/people/${encodeURIComponent(slug)}`);
}

export async function getReview(): Promise<Review | null> {
  cacheLife("hours");
  cacheTag("review");
  return apiGet<Review>("/review");
}
