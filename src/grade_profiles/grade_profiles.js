// src/grade_profiles/grade_profiles.js

module.exports = async (inputs, context) => {
  try {
    // === Helper functions ===
    const isBlank = (v) =>
      v === null || v === undefined || String(v).trim() === "";

    const parseDate = (v) => {
      if (!v) return null;
      const d = new Date(v);
      return isNaN(d.getTime()) ? null : d;
    };

    const daysBetween = (d1, d2) => {
      const msPerDay = 24 * 60 * 60 * 1000;
      const t1 = Date.UTC(d1.getFullYear(), d1.getMonth(), d1.getDate());
      const t2 = Date.UTC(d2.getFullYear(), d2.getMonth(), d2.getDate());
      return Math.floor((t2 - t1) / msPerDay);
    };

    const sameDay = (d1, d2) => {
      return (
        d1.getFullYear() === d2.getFullYear() &&
        d1.getMonth() === d2.getMonth() &&
        d1.getDate() === d2.getDate()
      );
    };

    // === Inputs (wire these up in Clay) ===
    const createdAt = inputs.createdAt;
    const lastverifiedByUserAt = inputs.lastverifiedByUserAt;

    const contacts_1_contactId = inputs.contacts_1_contactId;

    const primaryUrl = inputs.primaryUrl;
    const primaryEmail = inputs.primaryEmail;
    const primaryPhone = inputs.primaryPhone;

    const logo = inputs.logo;
    const establishedLocationFormattedAddress =
      inputs.establishedLocationFormattedAddress;
    const linkedInUrl = inputs.linkedInUrl;

    const facebookUrl = inputs.facebookUrl;
    const instagramUrl = inputs.instagramUrl;
    const twitterUrl = inputs.twitterUrl;
    const locationStatus = inputs.locationStatus;

    // Optional audit fields
    const id = inputs.id;
    const displayName = inputs.displayName;
    const systemUrl = inputs.systemUrl;
    const systemState = inputs.systemState;
    const nodeType = inputs.nodeType;
    const assignedResearcherName = inputs.assignedResearcherName;

    // === Constants (same as VBA) ===
    const T1_Weight = 10;
    const T2_Weight = 7;
    const T3_Weight = 5;
    const T4_Weight = 3;
    const AdditionalStalePenalty = 15;

    // === Scoring variables ===
    let baseScore = 100;
    let penaltyT1 = 0;
    let penaltyT2 = 0;
    let penaltyT3 = 0;
    let penaltyT4 = 0;
    let penaltyStale = 0;

    let totalPenalty = 0;
    let finalScore = 0;
    let letterGrade = "";
    let missingFields = "";
    let notes = "";

    const currentDate = new Date();

    const createdAtDate = parseDate(createdAt);
    const lastVerifiedDate = parseDate(lastverifiedByUserAt);

    let verifiedToday = false;
    let daysDiff = 0;

    if (lastVerifiedDate) {
      if (sameDay(lastVerifiedDate, currentDate)) {
        verifiedToday = true;
      } else {
        daysDiff = daysBetween(lastVerifiedDate, currentDate);
      }
    } else {
      // Blank / invalid => treat as stale (>= 8 days)
      daysDiff = 8;
    }

    let penaltyFactorT12 = 0;
    let penaltyFactorT34 = 0;

    if (verifiedToday) {
      penaltyFactorT12 = 0;
      penaltyFactorT34 = 0;
      notes += "Verified Today; missing field penalties waived. ";
    } else {
      if (daysDiff > 7) {
        penaltyFactorT12 = daysDiff / 8.0;
        penaltyFactorT34 = daysDiff / 14.0;
      } else {
        penaltyFactorT12 = 0;
        penaltyFactorT34 = 0;
      }
    }

    // New profile check (<30 days old and never verified)
    if (createdAtDate && !lastVerifiedDate) {
      const ageDays = daysBetween(createdAtDate, currentDate);
      if (ageDays < 30) {
        notes += "New profile (<30 days) needing review. ";
      }
    }

    // ----- Tier 1 -----
    if (isBlank(contacts_1_contactId) && !verifiedToday && daysDiff > 7) {
      penaltyT1 = T1_Weight * penaltyFactorT12;
      missingFields += "contacts_1_contactId, ";
    }

    // ----- Tier 2 -----
    if (isBlank(primaryUrl) && !verifiedToday && daysDiff > 7) {
      penaltyT2 += T2_Weight * penaltyFactorT12;
      missingFields += "Primary URL, ";
    }

    if (isBlank(primaryEmail) && !verifiedToday && daysDiff > 7) {
      penaltyT2 += T2_Weight * penaltyFactorT12;
      missingFields += "primaryEmail, ";
    }

    if (isBlank(primaryPhone) && !verifiedToday && daysDiff > 7) {
      penaltyT2 += T2_Weight * penaltyFactorT12;
      missingFields += "primaryPhone, ";
    }

    // ----- Tier 3 -----
    if (isBlank(logo) && !verifiedToday && daysDiff > 7) {
      penaltyT3 += T3_Weight * penaltyFactorT34;
      missingFields += "logo, ";
    }

    if (
      isBlank(establishedLocationFormattedAddress) &&
      !verifiedToday &&
      daysDiff > 7
    ) {
      penaltyT3 += T3_Weight * penaltyFactorT34;
      missingFields += "EstablishedLocation Formatted Address, ";
    }

    if (isBlank(linkedInUrl) && !verifiedToday && daysDiff > 7) {
      penaltyT3 += T3_Weight * penaltyFactorT34;
      missingFields += "LinkedIn URL, ";
    }

    // ----- Tier 4 -----
    if (isBlank(facebookUrl) && !verifiedToday && daysDiff > 7) {
      penaltyT4 += T4_Weight * penaltyFactorT34;
      missingFields += "Facebook URL, ";
    }

    if (isBlank(instagramUrl) && !verifiedToday && daysDiff > 7) {
      penaltyT4 += T4_Weight * penaltyFactorT34;
      missingFields += "Instagram URL, ";
    }

    if (isBlank(twitterUrl) && !verifiedToday && daysDiff > 7) {
      penaltyT4 += T4_Weight * penaltyFactorT34;
      missingFields += "Twitter URL, ";
    }

    if (isBlank(locationStatus) && !verifiedToday && daysDiff > 7) {
      penaltyT4 += T4_Weight * penaltyFactorT34;
      missingFields += "locationStatus, ";
    }

    // Extra stale penalty
    if (!verifiedToday && lastVerifiedDate && daysDiff > 180) {
      penaltyStale = AdditionalStalePenalty;
      notes +=
        "lastverifiedByUserAt > 6 months; additional penalty applied. ";
    }

    // Final score
    totalPenalty =
      penaltyT1 + penaltyT2 + penaltyT3 + penaltyT4 + penaltyStale;
    finalScore = baseScore - totalPenalty;
    if (finalScore < 0) finalScore = 0;

    // Force A if verified within last 30 days
    if (lastVerifiedDate) {
      const daysSinceVerify = daysBetween(lastVerifiedDate, currentDate);
      if (daysSinceVerify <= 30) {
        finalScore = 100;
        notes += "Verified within last 30 days; forced A. ";
      }
    }

    // Letter grade
    if (finalScore >= 90) {
      letterGrade = "A";
    } else if (finalScore >= 80) {
      letterGrade = "B";
    } else if (finalScore >= 70) {
      letterGrade = "C";
    } else if (finalScore >= 60) {
      letterGrade = "D";
    } else if (finalScore >= 30) {
      letterGrade = "F";
    } else {
      letterGrade = "F-";
    }

    if (missingFields.endsWith(", ")) {
      missingFields = missingFields.slice(0, -2);
    }

    const daysSinceVerified = lastVerifiedDate ? daysDiff : "Not Verified";

    return context.success({
      data: {
        id,
        displayName,
        systemUrl,
        systemState,
        nodeType,
        assignedResearcherName,

        baseScore,
        penaltyT1,
        penaltyT2,
        penaltyT3,
        penaltyT4,
        penaltyStale,
        totalPenalty,
        finalScore,
        letterGrade,
        missingFields,
        daysSinceVerified,
        notes,
      },
      textPreview: `Grade: ${letterGrade} (score ${finalScore.toFixed(2)})`,
      successType: context.status.SUCCESS,
    });
  } catch (err) {
    return context.fail({
      message: `Error grading profile: ${err.message || err}`,
      errorType: context.status.ERROR,
    });
  }
};
