// src/grade_profiles/definition.js
const gradeProfiles = require("./grade_profiles");

module.exports = {
  name: "grade_profiles",
  displayName: "Grade Profiles",
  description:
    "Grades a profile row and returns audit fields, ported from Excel VBA.",

  // This is the function Clay will run
  run: gradeProfiles,

  // Optional sample for Clay's UI
  inputSample: {
    createdAt: "2024-01-01",
    lastverifiedByUserAt: "2024-06-01",
    contacts_1_contactId: "123",
  },

  // Inputs you’ll map from Clay columns
  inputParameterSchema: [
    { name: "createdAt", displayName: "createdAt", type: "text" },
    {
      name: "lastverifiedByUserAt",
      displayName: "lastverifiedByUserAt",
      type: "text",
    },
    {
      name: "contacts_1_contactId",
      displayName: "contacts_1_contactId",
      type: "text",
    },

    { name: "primaryUrl", displayName: "Primary URL", type: "text" },
    { name: "primaryEmail", displayName: "primaryEmail", type: "text" },
    { name: "primaryPhone", displayName: "primaryPhone", type: "text" },

    { name: "logo", displayName: "logo", type: "text" },
    {
      name: "establishedLocationFormattedAddress",
      displayName: "EstablishedLocation Formatted Address",
      type: "text",
    },
    { name: "linkedInUrl", displayName: "LinkedIn URL", type: "text" },

    { name: "facebookUrl", displayName: "Facebook URL", type: "text" },
    { name: "instagramUrl", displayName: "Instagram URL", type: "text" },
    { name: "twitterUrl", displayName: "Twitter URL", type: "text" },
    { name: "locationStatus", displayName: "locationStatus", type: "text" },

    // Optional audit identifiers
    { name: "id", displayName: "id", type: "text" },
    { name: "displayName", displayName: "Display Name", type: "text" },
    { name: "systemUrl", displayName: "_system_url", type: "text" },
    { name: "systemState", displayName: "_system_state", type: "text" },
    { name: "nodeType", displayName: "nodeType", type: "text" },
    {
      name: "assignedResearcherName",
      displayName: "Assigned Researcher Name",
      type: "text",
    },
  ],

  // Outputs that Clay can save into columns
  outputParameterSchema: [
    { name: "id", type: "text" },
    { name: "displayName", type: "text" },
    { name: "systemUrl", type: "text" },
    { name: "systemState", type: "text" },
    { name: "nodeType", type: "text" },
    { name: "assignedResearcherName", type: "text" },

    { name: "baseScore", type: "number" },
    { name: "penaltyT1", type: "number" },
    { name: "penaltyT2", type: "number" },
    { name: "penaltyT3", type: "number" },
    { name: "penaltyT4", type: "number" },
    { name: "penaltyStale", type: "number" },
    { name: "totalPenalty", type: "number" },
    { name: "finalScore", type: "number" },
    { name: "letterGrade", type: "text" },
    { name: "missingFields", type: "text" },
    { name: "daysSinceVerified", type: "text" },
    { name: "notes", type: "text" },
  ],
};
