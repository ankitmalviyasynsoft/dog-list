#!/usr/bin/env node
/**
 * Read-only validator and analyzer for dogs.json.
 * Usage: node .agents/skills/dogs-mentor-workflow/scripts/verify-dogs-json.mjs <path-to-dogs.json>
 */

import fs from "node:fs";
import path from "node:path";

const targetPath = process.argv[2];

if (!targetPath) {
  console.error("Usage: node verify-dogs-json.mjs <path-to-dogs.json>");
  process.exit(1);
}

const resolved = path.resolve(targetPath);
const raw = fs.readFileSync(resolved, "utf-8");
const data = JSON.parse(raw);

if (typeof data !== "object" || data === null || Array.isArray(data)) {
  console.error("Invalid format: root must be a JSON object mapping breed -> string[].");
  process.exit(1);
}

const breeds = Object.keys(data);
let totalSubBreeds = 0;
let breedsWithSubBreeds = 0;
const nonLowercaseBreeds = [];
const nonLowercaseSubBreeds = [];
const duplicateSubBreeds = [];
const sharedSubBreedMap = new Map();

for (const [breed, subBreeds] of Object.entries(data)) {
  if (!Array.isArray(subBreeds)) {
    console.error(`Invalid sub-breeds for "${breed}": expected array.`);
    process.exit(1);
  }
  if (breed !== breed.toLowerCase()) {
    nonLowercaseBreeds.push(breed);
  }
  if (subBreeds.length > 0) {
    breedsWithSubBreeds += 1;
  }
  totalSubBreeds += subBreeds.length;

  const seen = new Set();
  for (const sub of subBreeds) {
    if (typeof sub !== "string") {
      console.error(`Invalid sub-breed value under "${breed}": expected string.`);
      process.exit(1);
    }
    if (sub !== sub.toLowerCase()) {
      nonLowercaseSubBreeds.push(`${breed} -> ${sub}`);
    }
    const normalized = sub.trim().toLowerCase();
    if (seen.has(normalized)) {
      duplicateSubBreeds.push(`${breed} -> ${sub}`);
    }
    seen.add(normalized);

    if (!sharedSubBreedMap.has(normalized)) {
      sharedSubBreedMap.set(normalized, []);
    }
    sharedSubBreedMap.get(normalized).push(breed);
  }
}

const sharedAcrossBreeds = [...sharedSubBreedMap.entries()]
  .filter(([, list]) => list.length > 1)
  .map(([name, list]) => ({ subBreed: name, breeds: list }));

console.log(
  JSON.stringify(
    {
      file: resolved,
      totalBreeds: breeds.length,
      breedsWithSubBreeds,
      breedsWithoutSubBreeds: breeds.length - breedsWithSubBreeds,
      totalSubBreeds,
      nonLowercaseBreeds,
      nonLowercaseSubBreeds,
      duplicateSubBreedsWithinSameBreed: duplicateSubBreeds,
      sharedSubBreedNamesAcrossDifferentBreeds: sharedAcrossBreeds,
    },
    null,
    2
  )
);
