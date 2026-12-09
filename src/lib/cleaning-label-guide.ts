export type CleaningSurface = "floor" | "bowl" | "litter-box";
export type CleaningJob = "routine" | "mess" | "disinfect";

export type CleaningLabelCard = {
  readonly id: string;
  readonly surface: CleaningSurface;
  readonly title: string;
  readonly scenario: string;
  readonly labelChecks: readonly string[];
  readonly limit: string;
  readonly source: { readonly label: string; readonly href: string };
  readonly checkedAt: "2026-12-09";
};

export const CLEANING_LABEL_CARDS: readonly CleaningLabelCard[] = [
  {
    id: "floor-wood-finish",
    surface: "floor",
    title: "A wood cleaner is not for every wood finish",
    scenario:
      "Illustrative example: You have a Bona Hardwood Floor Cleaner Spray bottle, but you don't know what finish is on the wood.",
    labelChecks: [
      "The U.S. manufacturer page identifies unwaxed, unoiled wood with a polyurethane finish for this spray.",
      "Check the flooring care guide and your bottle for a match. If you can't confirm the finish, stop before applying it.",
    ],
    limit:
      "This is a floor-cleaner example, not a disinfectant claim, a pet-safety endorsement, or permission for a different formula or finish.",
    source: {
      label: "Bona U.S. Hardwood Floor Cleaner Spray directions",
      href: "https://www.bona.com/en-us/products/homeowners/cleaners/wood-floor/hw-clnr-spray-32oz",
    },
    checkedAt: "2026-12-09",
  },
  {
    id: "floor-disinfectant-use-site",
    surface: "floor",
    title: "A disinfectant listing is only the first check",
    scenario:
      "Illustrative example: You're cleaning tile after an accident and find a nearby disinfectant on an EPA list.",
    labelChecks: [
      "Match the EPA Reg. No. on your bottle, then verify the label's use site, floor material, and target organism. Check the floor maker's care instructions too.",
      "Read the exact directions for pre-cleaning, wet contact time, ventilation, any rinse, and when pets can return.",
    ],
    limit:
      "A database match doesn't establish that your tile, grout, or finish tolerates the product, or that this use is on the label.",
    source: {
      label: "U.S. EPA: Selected EPA-Registered Disinfectants",
      href: "https://www.epa.gov/pesticide-registration/selected-epa-registered-disinfectants",
    },
    checkedAt: "2026-12-09",
  },
  {
    id: "bowl-dishwasher-model",
    surface: "bowl",
    title: "Check the bowl, not just the metal",
    scenario:
      "Illustrative example: You're washing a Petmate Stainless Steel Bowl after dinner and want to use the dishwasher.",
    labelChecks: [
      "Petmate lists this exact bowl as dishwasher-safe. Confirm your bowl model and check whether any separate ring, stand, or insert has its own care directions.",
      "Remove leftover food and follow the care instructions for each part.",
    ],
    limit:
      "The maker's directions for the bowl don't automatically cover similar products, accessories, or a particular disinfection cycle.",
    source: {
      label: "Petmate U.S.: Petmate Stainless Steel Bowl",
      href: "https://www.petmate.com/products/petmate-stainless-steel-bowl",
    },
    checkedAt: "2026-12-09",
  },
  {
    id: "bowl-food-contact-label",
    surface: "bowl",
    title: "A bowl needs food-contact directions",
    scenario:
      "Illustrative example: You have a counter disinfectant and wonder whether it can also be used on the inside of a feeding bowl.",
    labelChecks: [
      "Find directions that cover dishes or pet bowls in the product's food-contact section. Check whether that section is for sanitizing or disinfecting.",
      "If those directions cover the intended use, follow the exact pre-cleaning, wet time, and any drinking-water rinse instructions on that label.",
    ],
    limit:
      "Directions for non-food-contact surfaces or a countertop claim don't give permission for use on a bowl. If the label doesn't cover the bowl, don't use it there.",
    source: {
      label: "U.S. EPA: Food-contact and post-rinse label categories",
      href: "https://www.epa.gov/pesticide-registration/disinfectants-emerging-viral-pathogens-evps-list-q",
    },
    checkedAt: "2026-12-09",
  },
  {
    id: "litter-box-hand-wash",
    surface: "litter-box",
    title: "Wash a plain tray away from food prep",
    scenario:
      "Illustrative example: An empty, non-electric litter pan has stuck-on residue and you need somewhere to wash it.",
    labelChecks: [
      "Read the tray maker's directions. For a plain washable tray, keep your cleaning tools separate from those you use on dishes.",
      "Use a dedicated wash tub if possible, rather than washing next to food or dishes. Follow the CDC's precautions for handling litter.",
    ],
    limit:
      "Washing removes residue; it isn't proof of disinfection. If a vet advises disinfection for an illness, ask about that organism and tray material.",
    source: {
      label: "U.S. CDC: Cleaning and Disinfecting Pet Supplies",
      href: "https://www.cdc.gov/healthy-pets/about/cleaning-and-disinfecting-pet-supplies.html",
    },
    checkedAt: "2026-12-09",
  },
  {
    id: "litter-box-electric-parts",
    surface: "litter-box",
    title: "A self-cleaning tray has different rules by part",
    scenario:
      "Illustrative example: You have a Litter-Robot 4 and want to wash it as if it were a single plastic pan.",
    labelChecks: [
      "Whisker's U.S. instructions distinguish the removable globe from the electronic base and controls. They permit mild soap and water for the globe but prohibit spraying or soaking the electronic parts.",
      "Use your model's directions for powering off, disassembly, and drying before reassembly. If a product's instructions conflict with the appliance manual, don't use it on that part.",
    ],
    limit:
      "These directions apply to the Litter-Robot 4 parts named, not every automatic litter box. Permission to wash a part isn't permission to disinfect it.",
    source: {
      label: "Whisker U.S.: Litter-Robot 4 deep cleaning guide",
      href: "https://www.litter-robot.com/support/article/litter-robot-4-deep-cleaning",
    },
    checkedAt: "2026-12-09",
  },
];

type Guidance = { title: string; steps: readonly string[]; unknown: string };

const BY_SURFACE: Record<CleaningSurface, Record<CleaningJob, Pick<Guidance, "title" | "steps">>> = {
  floor: {
    routine: {
      title: "Match the cleaner to the floor finish",
      steps: [
        "Identify the flooring and finish from the manufacturer's care guide. Match both to the product label.",
        "Remove loose dirt first and use the amount of moisture the flooring maker allows. Keep a dry route open for pets.",
      ],
    },
    mess: {
      title: "Lift the mess before choosing a cleaner",
      steps: [
        "Keep pets out of the work area and remove visible mess. Check whether your flooring has seams or an absorbent finish.",
        "Check that the label names your surface and covers the type of mess. Don't layer cleaners or flood the seams.",
      ],
    },
    disinfect: {
      title: "Find a floor-compatible disinfection method",
      steps: [
        "Look for the EPA Reg. No. and check that the label covers the floor material, location, and target germ. Compare the wet application with the floor maker's care instructions.",
        "Remove any visible soil and follow the applicable pre-cleaning, wet contact time, ventilation, and rinse directions. If the finish can't tolerate that method, stop and choose another labeled method.",
      ],
    },
  },
  bowl: {
    routine: {
      title: "Wash food and water bowls according to their care directions",
      steps: [
        "Remove leftover food and wash with dish soap and water, or use a dishwasher if the instructions allow it and every part going in is dishwasher-safe.",
        "Rinse hand-washed bowls well and dry. CDC advises washing wet-food bowls after each use, and dry-food and water bowls daily.",
      ],
    },
    mess: {
      title: "Remove food film before putting the bowl back",
      steps: [
        "Provide another clean water bowl if the one you're washing is the only one in use. Discard leftovers and check care directions for removable parts.",
        "Wash and rinse all food- and water-contact surfaces. If cracks or damaged parts trap residue you can't remove, use a different bowl.",
      ],
    },
    disinfect: {
      title: "Find directions for disinfection on a food-contact bowl",
      steps: [
        "Check the bowl instructions and the disinfection method. If using a chemical, only proceed if the label directions cover dishes or pet bowls, the surface material, and the intended disinfection use, not just sanitizing.",
        "Follow pre-cleaning, wet contact time, and post-treatment directions, including a potable-water rinse if required. Do not use a non-food-contact product on the bowl.",
      ],
    },
  },
  "litter-box": {
    routine: {
      title: "Scoop daily and follow the tray's washing instructions",
      steps: [
        "Scoop the litter box daily and wash your hands afterward. For a full clean, empty the tray and follow the manufacturer's instructions for washing and drying before refilling.",
        "Use separate cleaning tools and keep the work away from food preparation. If the box has electronics, check which parts can get wet.",
      ],
    },
    mess: {
      title: "Empty the tray and remove visible residue",
      steps: [
        "Provide a clean backup tray before taking the only litter box out of service, if possible. Empty the dirty tray and keep litter out of sinks and food-preparation areas.",
        "Wash the compatible parts using the maker's directions, then dry them before putting the tray back. If illness caused the mess, ask your veterinarian about disinfection.",
      ],
    },
    disinfect: {
      title: "Match the label to the tray and the reason for disinfecting",
      steps: [
        "Empty and pre-clean the tray. Check that the product directions cover the tray's material, intended use and, for a specific illness, the target organism your vet identifies.",
        "Follow the label for wet contact time, ventilation and any rinse. For a self-cleaning box, the instructions must also be compatible with the specific part you're treating.",
      ],
    },
  },
};

const UNKNOWN: Record<CleaningSurface, string> = {
  floor:
    "If you can't confirm the finish or read the use directions, leave the unverified product off the floor. Check the floor care guide or ask its maker before wet cleaning.",
  bowl:
    "If you can't verify that the directions cover your bowl, don't apply the product. Use a clean spare bowl or follow the bowl maker's washing directions.",
  "litter-box":
    "If the directions don't clearly cover the tray or part, do not apply the product there. Follow the manufacturer's cleaning method; ask a vet for illness-specific advice.",
};

export function getCleaningLabelGuidance(
  surface: CleaningSurface,
  job: CleaningJob,
): Guidance & { cards: readonly CleaningLabelCard[] } {
  if (
    (surface !== "floor" && surface !== "bowl" && surface !== "litter-box") ||
    (job !== "routine" && job !== "mess" && job !== "disinfect")
  ) {
    return {
      title: "Choose a surface and task before using a product",
      steps: ["Don't use a product while its label or intended use is unclear."],
      unknown: "Check the exact product label and the surface manufacturer's instructions.",
      cards: [],
    };
  }

  const guidance = BY_SURFACE[surface][job];
  return {
    ...guidance,
    steps: [
      ...guidance.steps,
      "Never mix cleaners. Keep pets away during cleaning and honor the label's return instructions; finish any required rinse and let the area or item dry before pets use it.",
    ],
    unknown: UNKNOWN[surface],
    cards: CLEANING_LABEL_CARDS.filter((card) => card.surface === surface),
  };
}
