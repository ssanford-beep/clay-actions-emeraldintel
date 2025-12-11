// src/index.js
const gradeProfilesDefinition = require("./grade_profiles/definition");

module.exports = {
  name: "emeraldintel_action_package",
  description: "Action package with profile grading for EmeraldIntel / Cannabiz Media.",
  actions: [gradeProfilesDefinition],
};
