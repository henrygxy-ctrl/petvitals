import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { toxicityDatabase, getToxicityById, type ToxicityItem } from "@/data/toxicity";
import { SITE_NAME, SITE_BASE_URL } from "@/lib/constants";
import { ArrowLeft, ExternalLink, Shield, AlertTriangle, Info, CheckCircle, Dog, Cat, BookOpen } from "lucide-react";
import { JsonLdBreadcrumb, JsonLdFAQ, JsonLdWebPage } from "@/components/seo/json-ld";
import { AdUnit } from "@/components/ads/AdUnit";
import { InsuranceCtaBanner } from "@/components/affiliate/insurance-cta";
import { DownloadResourceCard } from "@/components/downloads/resource-card";
import { ContextualHubLinks, type ContextualHubLink } from "@/components/hubs/contextual-hub-links";

const riskLabels: Record<string, string> = {
  safe: "Safe",
  caution: "Caution",
  toxic: "Toxic",
  danger: "Danger",
};

const riskIcons: Record<string, React.ReactNode> = {
  safe: <CheckCircle className="h-7 w-7 text-emerald-500" />,
  caution: <Info className="h-7 w-7 text-amber-500" />,
  toxic: <AlertTriangle className="h-7 w-7 text-orange-500" />,
  danger: <Shield className="h-7 w-7 text-red-500" />,
};

const riskStyles: Record<string, { bg: string; border: string; badge: string }> = {
  safe: {
    bg: "bg-emerald-50 dark:bg-emerald-950/20",
    border: "border-emerald-200 dark:border-emerald-800",
    badge: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
  },
  caution: {
    bg: "bg-amber-50 dark:bg-amber-950/20",
    border: "border-amber-200 dark:border-amber-800",
    badge: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  },
  toxic: {
    bg: "bg-orange-50 dark:bg-orange-950/20",
    border: "border-orange-200 dark:border-orange-800",
    badge: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  },
  danger: {
    bg: "bg-red-50 dark:bg-red-950/20",
    border: "border-red-200 dark:border-red-800",
    badge: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  },
};

const TOXICITY_PAGE_LAST_MODIFIED = "2026-08-31";

const featuredSafetyLinks: Record<string, { id: string; reason: string }[]> = {
  wisteria: [
    { id: "sago-palm", reason: "Another high-risk garden plant" },
    { id: "lilies", reason: "Major toxic plant risk for cats" },
    { id: "azalea", reason: "Common poisonous ornamental shrub" },
    { id: "chocolate", reason: "Common emergency food toxin" },
  ],
  "sesame-seeds": [
    { id: "chocolate", reason: "High-risk food toxin" },
    { id: "grapes", reason: "Unsafe fruit comparison" },
    { id: "xylitol", reason: "Sweetener emergency risk" },
    { id: "wisteria", reason: "Common plant poisoning query" },
  ],
  "sago-palm": [
    { id: "wisteria", reason: "Another toxic garden plant" },
    { id: "lilies", reason: "Major toxic plant risk for cats" },
    { id: "oleander", reason: "Dangerous ornamental plant" },
    { id: "chocolate", reason: "Common emergency food toxin" },
  ],
  chocolate: [
    { id: "xylitol", reason: "Another urgent ingestion risk" },
    { id: "grapes", reason: "Common toxic food search" },
    { id: "onions", reason: "Kitchen toxin for dogs and cats" },
    { id: "sesame-seeds", reason: "Safe seed comparison" },
  ],
};

const targetedToxicityMeta: Record<string, { title: string; description: string }> = {
  lilies: {
    title: "True Lilies and Daylilies: Urgent Cat Poisoning Risk",
    description: "True lilies and daylilies can cause kidney failure in cats. Call an emergency vet after possible exposure. Other plants called lilies carry different risks.",
  },
  xylitol: {
    title: "Xylitol Poisoning in Dogs: What About Cats?",
    description: "Xylitol is an emergency risk for dogs. Cats are not known to react in the same way; check the full product label with your vet.",
  },
  grapes: {
    title: "Grapes and Raisins: Poisoning Risk for Dogs and Cats",
    description: "Grapes and raisins can cause kidney injury in dogs. Evidence in cats is limited. Call a vet or pet poison control after suspected ingestion.",
  },
  "flea-meds-cat": {
    title: "Permethrin Flea Products for Dogs: Poisoning Risk for Cats",
    description: "Dog flea products containing permethrin can severely poison cats. If your cat may have been exposed, call a vet or pet poison control right away.",
  },
  "nail-polish-remover": {
    title: "Nail Polish Remover & Pets: Spills, Licks and What to Do",
    description: "Pet licked nail polish remover or acetone? Call a vet with the label. Learn first steps for spills and fumes, warning signs, and what not to do.",
  },
  incense: {
    title: "Is Incense Safe for Cats and Dogs? Smoke & Ingestion",
    description: "Avoid incense smoke around cats and dogs, especially pets with asthma. Learn warning signs, what to do after exposure, and smoke-free alternatives.",
  },
  "ranch-dressing": {
    title: "Can Dogs Eat Ranch Dressing? Risks for Dogs & Cats",
    description: "Ranch often contains onion or garlic. Check what your dog or cat ate, learn when to call a vet, and why a lick is not the same as a large ingestion.",
  },
  wisteria: {
    title: "Is Wisteria Poisonous to Dogs or Cats?",
    description:
      "Wisteria is poisonous to dogs and cats. Check ASPCA-listed symptoms, plant identification, evidence limits, and what to do after suspected ingestion.",
  },
  "sago-palm": {
    title: "Is Sago Palm Toxic to Dogs or Cats?",
    description:
      "Sago palm is highly toxic to dogs and cats. Learn why seeds are dangerous, poisoning symptoms, emergency steps, and related toxic plants.",
  },
};

const targetedSearchAnswers: Record<
  string,
  {
    title: string;
    intro: string;
    answers: { question: string; answer: string }[];
    links: { href: string; title: string }[];
  }
> = {
  "nail-polish-remover": {
    title: "Remover Exposure: First Questions to Answer",
    intro: "Swallowed liquid, fumes, and a spill on fur are different exposures. Save the container or a clear ingredient-label photo for your veterinarian.",
    answers: [
      { question: "What if my dog or cat licked nail polish remover?", answer: "Stop access and call your veterinarian or pet poison control with the product, estimated amount, time, and pet weight. Do not induce vomiting or give a home antidote." },
      { question: "Is acetone-free nail polish remover safe for pets?", answer: "Do not treat acetone-free as a pet-safety claim. It identifies one excluded ingredient, not the whole formula. Have the exact label assessed after exposure." },
      { question: "What if nail polish remover spilled on my pet's fur?", answer: "Prevent grooming and contact your veterinarian for product-specific washing instructions. Do not apply more remover to clean the coat. ASPCA recommends prompt, appropriate decontamination after chemical contact." },
      { question: "What should I do about nail polish remover fumes?", answer: "Move the pet away from the source and ventilate safely. Breathing difficulty, collapse, or marked behavior changes need urgent veterinary care. A room smell alone cannot tell you the absorbed dose." },
    ],
    links: [
      { href: "/toxicity/nail-polish", title: "Nail polish is a different product" },
      { href: "/blog/common-household-poisons-pets", title: "Prevent household exposures" },
      { href: "/toxicity/symptoms", title: "Poisoning warning signs" },
    ],
  },
  incense: {
    title: "Incense Smoke, Smudging and Swallowed Sticks",
    intro: "Smoke exposure is not the same as swallowing incense. Ventilation does not establish a safe burning time for a pet, particularly one with respiratory disease.",
    answers: [
      { question: "Is incense bad for cats with asthma?", answer: "Avoid it. VCA identifies incense among irritants to avoid around cats with asthma, and Cornell lists household smoke and vapors as suspected asthma triggers. Follow your cat's veterinary treatment plan." },
      { question: "Can I burn incense or sage around my dog?", answer: "Choose a smoke-free environment instead. Keep pets away from smoke, hot burners, ash, and stored sticks. Natural or herbal wording does not establish a safe exposure." },
      { question: "What if my pet swallowed an incense stick?", answer: "Save the package and call your veterinarian with the amount and time. Ingredients and swallowed material both matter; do not assume an unlit stick is harmless or induce vomiting yourself." },
      { question: "What can I use instead of incense in a pet home?", answer: "Address the odor source with appropriate cleaning and safe ventilation rather than adding smoke. Essential-oil diffusers are a different exposure, not an automatically safe replacement." },
    ],
    links: [
      { href: "/toxicity/essential-oils", title: "Essential oils are a separate risk" },
      { href: "/blog/cat-friendly-cleaning-products", title: "Clean odor sources in cat homes" },
      { href: "/toxicity/symptoms", title: "When symptoms need urgent care" },
    ],
  },
  "ranch-dressing": {
    title: "Ranch Dressing: Ingredients and Amount Matter",
    intro: "Check the exact recipe or bottle for onion, garlic, and chives. Their powdered forms still matter; an ingredient-free recipe cannot be assumed from the name ranch.",
    answers: [
      { question: "Can ranch dressing kill a dog?", answer: "A sufficiently serious onion or garlic exposure can cause life-threatening anemia, but ranch ingestion is not automatically fatal. Risk depends on the recipe, quantity and dog. Call your veterinarian for an exposure assessment." },
      { question: "Is ranch poisonous to cats?", answer: "Ranch containing onion, garlic, or chives is unsafe for cats. Cats are particularly susceptible to Allium-related red-blood-cell damage. Do not feed it or use it to encourage eating." },
      { question: "What if my dog only licked a little ranch?", answer: "A small lick is a different exposure from eating a bowl, but there is no universal safe serving. Save the ingredients, estimate the amount, and ask your vet. Anemia signs can be delayed; looking normal now does not rule out harm." },
      { question: "Are dogs allergic to ranch dressing?", answer: "Do not assume an allergy explains symptoms after ranch ingestion. Onion or garlic toxicity and other ingredient-related problems need assessment. Facial swelling, collapse, or breathing difficulty require urgent care." },
    ],
    links: [
      { href: "/toxicity/onions", title: "Onion and onion-powder risk" },
      { href: "/toxicity/garlic", title: "Garlic toxicity" },
      { href: "/blog/can-dogs-eat-onions", title: "Dog onion exposure guide" },
    ],
  },
  wisteria: {
    title: "Wisteria Poisoning Search Answers",
    intro:
      "These are the quick answers pet owners usually need after finding wisteria vines, seeds, or pods in the yard.",
    answers: [
      {
        question: "Is wisteria poisonous to dogs?",
        answer:
          "Yes. ASPCA lists wisteria as toxic to dogs. Listed signs include vomiting, sometimes with blood, diarrhea, and depression. Contact your veterinarian after suspected ingestion rather than waiting for these signs.",
      },
      {
        question: "Is wisteria toxic to cats?",
        answer:
          "Yes. ASPCA lists wisteria as toxic to cats. If your cat may have eaten it, contact your veterinarian or pet poison control with a plant photo, the part involved, and the estimated amount.",
      },
      {
        question: "What part of wisteria is most dangerous?",
        answer:
          "The ASPCA reference does not rank toxin concentrations by plant part or identify a safe part to feed. Keep the whole plant and fallen material inaccessible, and tell your veterinarian exactly what was chewed or swallowed.",
      },
      {
        question: "What should I do if my pet ate wisteria?",
        answer:
          "Remove access to the plant, note which part was eaten, take a photo if possible, and call your veterinarian or pet poison control. Do not wait for severe symptoms if the amount is unknown.",
      },
    ],
    links: [
      { href: "/toxicity/sago-palm", title: "Sago palm toxicity" },
      { href: "/toxicity/azalea", title: "Azalea toxicity" },
      { href: "/blog/household-plants-toxic-to-cats", title: "Toxic houseplants for cats" },
    ],
  },
  "sago-palm": {
    title: "Sago Palm Poisoning Search Answers",
    intro:
      "Use these answers first if a dog or cat chewed a sago palm, cycad, seed, nut, or leaf.",
    answers: [
      {
        question: "Is sago palm toxic to dogs?",
        answer:
          "Yes. Sago palm is highly toxic to dogs. All parts are risky, but seeds and nuts are especially dangerous and can lead to severe liver injury.",
      },
      {
        question: "Is sago palm toxic to cats?",
        answer:
          "Yes. Sago palm is toxic to cats as well as dogs. Any chewing or ingestion should be treated as urgent, even before severe symptoms appear.",
      },
      {
        question: "How much sago palm is dangerous?",
        answer:
          "There is no safe snack amount. Because the seeds can be highly concentrated, even a small unknown exposure deserves immediate veterinary or poison-control guidance.",
      },
      {
        question: "What should I do if my pet chewed a sago palm?",
        answer:
          "Call a veterinarian or pet poison hotline immediately, bring the plant or a photo, and do not induce vomiting unless a professional tells you to do so.",
      },
    ],
    links: [
      { href: "/toxicity/wisteria", title: "Wisteria toxicity" },
      { href: "/toxicity/lilies", title: "Lily toxicity" },
      { href: "/blog/sago-palm-toxicity-pets", title: "Full sago palm guide" },
    ],
  },
};

const plantEvidence: Record<string, {
  identity: string;
  botanicalUrl: string;
  identification: string;
  facts: { claim: string; boundary: string; source: string }[];
}> = {
  wisteria: {
    identity: "Wisteria spp. (Fabaceae); the botanical guide below shows Chinese wisteria, Wisteria sinensis.",
    botanicalUrl: "https://plants.ces.ncsu.edu/plants/wisteria-sinensis/",
    identification: "Chinese wisteria is a woody climbing vine with compound leaves, hanging flower clusters, and velvety, bean-like pods. A photo alone cannot confirm an exposure or its severity.",
    facts: [
      { claim: "ASPCA lists toxicity to dogs and cats, with lectin and wisterin glycoside.", boundary: "The reference does not provide a pet-specific safe dose or rank plant parts by toxin concentration.", source: "https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/wisteria" },
      { claim: "Listed signs are vomiting, sometimes bloody, diarrhea, and depression.", boundary: "Signs are not a diagnostic test. An apparently well pet still needs an exposure assessment.", source: "https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/wisteria" },
    ],
  },
  "sago-palm": {
    identity: "Cycas revoluta (Cycadaceae), a cycad rather than a true palm.",
    botanicalUrl: "https://plants.ces.ncsu.edu/plants/cycas-revoluta/",
    identification: "Stiff, glossy fronds form a rosette around a trunk; reproductive structures are cones, not flowers. Coontie and cardboard palm are also hazardous, not safe substitutes.",
    facts: [
      { claim: "ASPCA identifies cycasin and lists liver damage, liver failure, and bleeding among possible outcomes.", boundary: "This is an urgent ingestion risk, not a prediction that every exposed animal will have the same outcome.", source: "https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/sago-palm" },
      { claim: "Pet Poison Helpline warns that any part can poison pets, especially seeds or nuts.", boundary: "Do not calculate a safe snack amount or wait for visible illness before seeking veterinary help.", source: "https://www.petpoisonhelpline.com/poison/sago-palm/" },
    ],
  },
};

const toxicityArticleBridges: Record<
  string,
  { title: string; href: string; description: string; label?: string }[]
> = {
  wisteria: [
    {
      title: "Is wisteria poisonous to dogs?",
      href: "/blog/is-wisteria-poisonous-to-dogs",
      description: "Dog-specific symptoms, seed and pod risks, yard cleanup, and emergency steps.",
      label: "Dog guide",
    },
    {
      title: "Is wisteria toxic to cats?",
      href: "/blog/is-wisteria-toxic-to-cats",
      description: "Cat-specific exposure risks, plant parts, symptoms, and prevention for gardens.",
      label: "Cat guide",
    },
    {
      title: "Does pet insurance cover poisoning?",
      href: "/blog/does-pet-insurance-cover-poisoning",
      description: "How accidental toxin ingestion may be handled by accident-only and illness plans.",
      label: "Cost guide",
    },
    {
      title: "Household plants toxic to cats",
      href: "/blog/household-plants-toxic-to-cats",
      description: "Compare wisteria with lilies, sago palm, pothos, philodendron, and other plant risks.",
      label: "Plant cluster",
    },
  ],
  "sago-palm": [
    {
      title: "Sago palm toxicity in pets",
      href: "/blog/sago-palm-toxicity-pets",
      description: "Full emergency guide for dogs and cats, including seeds, liver injury, and first steps.",
      label: "Full guide",
    },
    {
      title: "Does pet insurance cover poisoning?",
      href: "/blog/does-pet-insurance-cover-poisoning",
      description: "Use this before choosing coverage for toxin ingestion and emergency hospitalization risk.",
      label: "Cost guide",
    },
    {
      title: "Emergency vet cost",
      href: "/insurance/emergency-vet-cost",
      description: "Plan for urgent exam, diagnostics, hospitalization, and intensive treatment costs.",
      label: "Commercial",
    },
    {
      title: "Household plants toxic to cats",
      href: "/blog/household-plants-toxic-to-cats",
      description: "See the broader toxic plant cluster for cat homes and indoor plant choices.",
      label: "Plant cluster",
    },
  ],
  chocolate: [
    {
      title: "Dog chocolate toxicity",
      href: "/blog/dog-chocolate-toxicity",
      description: "Dose risk, symptoms, chocolate types, and when chocolate exposure becomes urgent.",
      label: "Dog guide",
    },
    {
      title: "Does pet insurance cover poisoning?",
      href: "/blog/does-pet-insurance-cover-poisoning",
      description: "Chocolate ingestion can become an accident claim when coverage is already active.",
      label: "Cost guide",
    },
    {
      title: "Emergency vet cost",
      href: "/insurance/emergency-vet-cost",
      description: "Compare emergency exam, monitoring, hospitalization, and treatment planning.",
      label: "Commercial",
    },
  ],
  grapes: [
    {
      title: "Can dogs eat grapes?",
      href: "/blog/can-dogs-eat-grapes",
      description: "Dog-specific grape and raisin toxicity guide with emergency next steps.",
      label: "Dog guide",
    },
    {
      title: "Common household poisons",
      href: "/blog/common-household-poisons-pets",
      description: "Compare grapes with xylitol, chocolate, medications, plants, and cleaners.",
      label: "Poison cluster",
    },
    {
      title: "Does pet insurance cover poisoning?",
      href: "/blog/does-pet-insurance-cover-poisoning",
      description: "Understand poisoning coverage before a costly ingestion event happens.",
      label: "Cost guide",
    },
  ],
  xylitol: [
    {
      title: "Common household poisons",
      href: "/blog/common-household-poisons-pets",
      description: "Where xylitol hides and how to reduce kitchen, purse, pantry, and bathroom risks.",
      label: "Poison cluster",
    },
    {
      title: "Does pet insurance cover poisoning?",
      href: "/blog/does-pet-insurance-cover-poisoning",
      description: "Review accident coverage, emergency care, poison fees, and waiting periods.",
      label: "Cost guide",
    },
    {
      title: "Pet insurance waiting period",
      href: "/blog/pet-insurance-waiting-period-explained",
      description: "Coverage usually needs to be active before the toxin exposure happens.",
      label: "Insurance",
    },
  ],
  lilies: [
    {
      title: "Lily toxicity in cats",
      href: "/blog/lily-toxicity-cats",
      description: "Cat kidney risk, exposure steps, and why lily contact deserves immediate action.",
      label: "Cat guide",
    },
    {
      title: "Household plants toxic to cats",
      href: "/blog/household-plants-toxic-to-cats",
      description: "Build a safer indoor plant list around lilies, sago palm, pothos, and philodendron.",
      label: "Plant cluster",
    },
    {
      title: "Does pet insurance cover poisoning?",
      href: "/blog/does-pet-insurance-cover-poisoning",
      description: "Coverage questions to ask before toxin ingestion, hospitalization, or emergency treatment.",
      label: "Cost guide",
    },
  ],
  onions: [
    {
      title: "Can dogs eat onions?",
      href: "/blog/can-dogs-eat-onions",
      description: "Allium toxicity, cooked onion risk, symptoms, and safer kitchen habits.",
      label: "Dog guide",
    },
    {
      title: "Common household poisons",
      href: "/blog/common-household-poisons-pets",
      description: "Kitchen, medication, cleaner, and plant risks that commonly trigger emergency calls.",
      label: "Poison cluster",
    },
  ],
  "sesame-seeds": [
    {
      title: "Common household poisons",
      href: "/blog/common-household-poisons-pets",
      description: "Compare safe seeds with dangerous foods such as grapes, xylitol, onions, and chocolate.",
      label: "Food cluster",
    },
    {
      title: "Pet-friendly cleaning products",
      href: "/blog/pet-friendly-cleaning-products",
      description: "A broader home safety path for readers checking multiple everyday exposures.",
      label: "Home safety",
    },
  ],
  "essential-oils": [
    {
      title: "Are essential-oil cleaners safe for cats?",
      href: "/blog/are-essential-oil-cleaners-safe-for-cats",
      description: "Cat-specific cleaner and diffuser risks from tea tree, eucalyptus, citrus, pine, and more.",
      label: "Cat guide",
    },
    {
      title: "Disinfectants safe for cats",
      href: "/blog/disinfectants-safe-for-cats",
      description: "Choose lower-residue disinfecting routines without relying on essential-oil cleaners.",
      label: "Cleaning",
    },
  ],
};

function sourceNameFromUrl(url: string) {
  if (url.includes("aspca.org")) return "ASPCA Poison Control";
  if (url.includes("petpoisonhelpline.com")) return "Pet Poison Helpline";
  if (url.includes("vcahospitals.com")) return "VCA Animal Hospitals";
  if (url.includes("fda.gov")) return "FDA Animal & Veterinary";
  if (url.includes("akc.org")) return "American Kennel Club";
  if (url.includes("petmd.com")) return "PetMD";

  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function buildToxicityPageTitle(item: ToxicityItem) {
  return targetedToxicityMeta[item.id]?.title || buildPetVerdictTitle(item);
}

function buildToxicityPageDescription(item: ToxicityItem) {
  return targetedToxicityMeta[item.id]?.description
    ? truncateMetaDescription(targetedToxicityMeta[item.id].description)
    : buildToxicityDescription(item);
}

export async function generateStaticParams() {
  return toxicityDatabase.map((item) => ({
    item: item.id,
  }));
}

function lookupItem(slug: string): ToxicityItem | undefined {
  const byId = getToxicityById(slug);
  if (byId) return byId;
  // Also check aliases
  return toxicityDatabase.find((item) =>
    item.aliases.some((a) => a.toLowerCase() === slug.toLowerCase())
  );
}

function isSafeForPet(item: ToxicityItem, pet: "dogs" | "cats") {
  const configuredSafe = pet === "dogs" ? item.safeForDog : item.safeForCat;

  if (
    configuredSafe &&
    item.safeForDog &&
    item.safeForCat &&
    (item.riskLevel === "toxic" || item.riskLevel === "danger")
  ) {
    return false;
  }

  return configuredSafe;
}

function unsafeTitleLabel(item: ToxicityItem) {
  return item.riskLevel === "danger" ? "Dangerous" : "Poisonous";
}

function buildPetVerdictTitle(item: ToxicityItem) {
  const dogSafe = isSafeForPet(item, "dogs");
  const catSafe = isSafeForPet(item, "cats");

  if (item.riskLevel === "caution") {
    if (dogSafe && catSafe) return `${item.name}: Safe in Moderation for Dogs & Cats?`;
    if (!dogSafe && !catSafe) return `${item.name}: Use Caution for Dogs & Cats?`;
    if (dogSafe) return `${item.name}: Safe for Dogs, Use Caution for Cats?`;
    return `${item.name}: Use Caution for Dogs, Safe for Cats?`;
  }

  const unsafe = unsafeTitleLabel(item);

  if (dogSafe && catSafe) return `${item.name}: Safe for Dogs & Cats?`;
  if (!dogSafe && !catSafe) return `${item.name}: ${unsafe} for Dogs & Cats?`;
  if (dogSafe) return `${item.name}: Safe for Dogs, ${unsafe} for Cats?`;
  return `${item.name}: ${unsafe} for Dogs, Safe for Cats?`;
}

function safetyAnswer(item: ToxicityItem, pet: "dogs" | "cats") {
  if (item.petNotes?.[pet]) return item.petNotes[pet].answer;
  const isSafe = isSafeForPet(item, pet);
  const petLabel = pet === "dogs" ? "dogs" : "cats";

  if (isSafe) {
    return item.safeAmount
      ? `${item.name} is generally considered safe for ${petLabel} when offered appropriately. ${item.safeAmount}`
      : `${item.name} is generally considered safe for ${petLabel}, but portions and preparation still matter.`;
  }

  if (item.riskLevel === "caution") {
    return `Use caution with ${item.name} for ${petLabel}. ${item.description}`;
  }

  return `${item.name} is poisonous or toxic to ${petLabel}. ${item.description}`;
}

function petSafetyQuestion(item: ToxicityItem, pet: "dogs" | "cats") {
  const petLabel = pet === "dogs" ? "dogs" : "cats";
  const isSafe = isSafeForPet(item, pet);

  if (item.petNotes?.[pet]) return `What is the risk of ${item.name} for ${petLabel}?`;
  if (isSafe) return `Is ${item.name} safe for ${petLabel}?`;
  if (item.riskLevel === "caution") return `Can ${petLabel} have ${item.name}?`;
  if (pet === "dogs") return `Is ${item.name} poisonous to dogs?`;
  return `Is ${item.name} toxic to cats?`;
}

function truncateMetaDescription(description: string) {
  const normalized = description.replace(/\s+/g, " ").trim();
  if (normalized.length <= 155) return normalized;
  const cutoff = normalized.lastIndexOf(" ", 152);
  return `${normalized.slice(0, cutoff > 100 ? cutoff : 152).trimEnd()}...`;
}

function buildToxicityDescription(item: ToxicityItem) {
  const dogSafe = isSafeForPet(item, "dogs");
  const catSafe = isSafeForPet(item, "cats");

  if (item.riskLevel === "caution") {
    if (dogSafe && catSafe) {
      return truncateMetaDescription(
        `Can dogs and cats have ${item.name}? Use caution with portions, preparation, and individual sensitivity. ${item.description}`
      );
    }

    if (!dogSafe && !catSafe) {
      return truncateMetaDescription(
        `Can dogs or cats have ${item.name}? Use caution: ${item.description} Learn symptoms and what to do.`
      );
    }

    if (dogSafe) {
      return truncateMetaDescription(
        `Can dogs have ${item.name}, and is it risky for cats? ${item.description}`
      );
    }

    return truncateMetaDescription(
      `Can cats have ${item.name}, and is it risky for dogs? ${item.description}`
    );
  }

  if (dogSafe && catSafe) {
    return truncateMetaDescription(
      `Can dogs and cats have ${item.name}? ${item.description}`
    );
  }

  if (!dogSafe && !catSafe) {
    return truncateMetaDescription(
      `Is ${item.name} toxic to dogs or cats? ${item.description} Learn symptoms and what to do.`
    );
  }

  if (dogSafe) {
    return truncateMetaDescription(
      `Is ${item.name} safe for dogs but toxic to cats? ${item.description}`
    );
  }

  return truncateMetaDescription(
    `Is ${item.name} toxic to dogs but safe for cats? ${item.description}`
  );
}

function buildToxicityFaq(item: ToxicityItem) {
  const baseFaq = [
    {
      question: petSafetyQuestion(item, "dogs"),
      answer: safetyAnswer(item, "dogs"),
    },
    {
      question: petSafetyQuestion(item, "cats"),
      answer: safetyAnswer(item, "cats"),
    },
    {
      question: `What symptoms can ${item.name} cause in pets?`,
      answer: item.symptoms || `Pet reactions to ${item.name} can vary. Contact your veterinarian if your pet shows unusual symptoms after exposure.`,
    },
    {
      question: `What should I do if my pet ate ${item.name}?`,
      answer: item.action || "Contact your veterinarian for guidance, especially if your pet ate a large amount or has symptoms.",
    },
  ];

  const baseQuestions = new Set(baseFaq.map((entry) => entry.question.toLowerCase()));
  const targetedFaq =
    targetedSearchAnswers[item.id]?.answers
      .filter((entry) => !baseQuestions.has(entry.question.toLowerCase()))
      .map((entry) => ({
        question: entry.question,
        answer: entry.answer,
      })) || [];

  return [...baseFaq, ...targetedFaq];
}

function quickPetVerdict(item: ToxicityItem, pet: "dogs" | "cats") {
  if (item.petNotes?.[pet]) return item.petNotes[pet].label;
  const isSafe = isSafeForPet(item, pet);
  if (isSafe && item.riskLevel === "safe") return "Generally safe";
  if (item.riskLevel === "caution") return "Use caution";
  if (isSafe) return "Generally safe";
  if (item.riskLevel === "danger") return "Emergency risk";
  return "Unsafe";
}

function quickText(value: string | undefined, fallback: string) {
  const normalized = (value || "").replace(/\s+/g, " ").trim();
  if (!normalized) return fallback;
  if (normalized.length <= 120) return normalized;
  const cutoff = normalized.lastIndexOf(" ", 117);
  return `${normalized.slice(0, cutoff > 80 ? cutoff : 117).trimEnd()}...`;
}

function quickToxicityQuestion(item: ToxicityItem, pet: "dogs" | "cats") {
  if (item.riskLevel === "caution") return `Can ${pet} have ${item.name}?`;
  return `Is ${item.name} toxic to ${pet}?`;
}

function quickToxicityAnswer(item: ToxicityItem, pet: "dogs" | "cats") {
  if (item.petNotes?.[pet]) return item.petNotes[pet].answer;
  const isSafe = isSafeForPet(item, pet);
  const petLabel = pet === "dogs" ? "dogs" : "cats";

  if (isSafe && item.riskLevel === "safe") {
    return item.safeAmount
      ? `No. ${item.name} is generally safe for ${petLabel} when prepared appropriately. Keep portions small: ${item.safeAmount}.`
      : `No. ${item.name} is generally safe for ${petLabel} when prepared appropriately and offered in reasonable amounts.`;
  }

  if (isSafe) {
    return `Usually no, but use caution. ${item.name} may still cause problems for ${petLabel} depending on amount, preparation, or sensitivity.`;
  }

  if (item.riskLevel === "danger") {
    return `Yes. Treat ${item.name} as an emergency risk for ${petLabel}. Call your veterinarian or a pet poison hotline right away after exposure.`;
  }

  if (item.riskLevel === "toxic") {
    return `Yes. ${item.name} is toxic to ${petLabel} and should be avoided. Contact a veterinarian if your pet ate it or has symptoms.`;
  }

  return `Avoid it unless your veterinarian says otherwise. ${item.name} may cause problems for ${petLabel}, especially after larger exposures.`;
}

function quickUrgencyAnswer(item: ToxicityItem) {
  if (item.riskLevel === "danger") {
    return `Urgent: ${item.name} can be a serious poisoning risk. Do not wait for symptoms after a suspected exposure.`;
  }

  if (item.riskLevel === "toxic") {
    return `Call for guidance if your pet ate ${item.name}, especially if the amount is unknown, your pet is small, or symptoms appear.`;
  }

  if (item.riskLevel === "caution") {
    return `Monitor closely and call your veterinarian if your pet ate a large amount or develops vomiting, diarrhea, weakness, or unusual behavior.`;
  }

  return `Not usually urgent when prepared appropriately, but monitor your pet and avoid overfeeding or unsafe preparation.`;
}

function petSafetyBadgeLabel(item: ToxicityItem, pet: "Dogs" | "Cats", isSafe: boolean) {
  const note = item.petNotes?.[pet === "Dogs" ? "dogs" : "cats"];
  if (note) return `${pet}: ${note.label}`;
  if (item.riskLevel === "caution") {
    return isSafe ? `Use Caution for ${pet}` : `Not Recommended for ${pet}`;
  }

  return isSafe ? `Safe for ${pet}` : `Unsafe for ${pet}`;
}

function petSafetyBadgeClass(item: ToxicityItem, pet: "dogs" | "cats", isSafe: boolean) {
  if (item.petNotes?.[pet] || item.riskLevel === "caution") {
    return "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400";
  }

  return isSafe
    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
    : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400";
}

function petSafetyTone(item: ToxicityItem, pet: "dogs" | "cats", isSafe: boolean): "safe" | "caution" | "danger" {
  if (item.petNotes?.[pet] || item.riskLevel === "caution") return "caution";
  return isSafe ? "safe" : "danger";
}

function buildToxicityHubLinks(
  item: ToxicityItem,
  dogIsSafe: boolean,
  catIsSafe: boolean
): ContextualHubLink[] {
  const links: ContextualHubLink[] = [
    {
      title: "Dog Toxicity Guide",
      href: "/toxicity/dogs",
      label: dogIsSafe ? "Dog safety" : "Dog poisoning",
      description: `Compare ${item.name} with common dog food, plant, medication, and household toxicity risks.`,
    },
    {
      title: "Cat Toxicity Guide",
      href: "/toxicity/cats",
      label: catIsSafe ? "Cat safety" : "Cat poisoning",
      description: `See cat-specific guidance for ${item.name}, plants, cleaners, foods, and medication risks.`,
    },
  ];

  if (item.category === "household") {
    links.push({
      title: "Pet-Safe Cleaning Hub",
      href: "/pet-safe-cleaning",
      label: "Cleaner safety",
      description: "Check safer cleaning routines, floor residue risks, and cat-safe disinfectant guidance.",
    });
  }

  if (item.riskLevel === "toxic" || item.riskLevel === "danger") {
    links.push({
      title: "Vet Cost Hub",
      href: "/vet-costs",
      label: "Emergency planning",
      description: "Plan for emergency exams, toxin ingestion care, hospitalization, and insurance decisions.",
    });
  }

  return links;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ item: string }>;
}): Promise<Metadata> {
  const { item: slug } = await params;
  const item = lookupItem(slug);
  if (!item) return { title: "Not Found" };

  const title = buildToxicityPageTitle(item);
  const description = buildToxicityPageDescription(item);

  return {
    title: `${title} | ${SITE_NAME}`,
    description,
    alternates: { canonical: `${SITE_BASE_URL}/toxicity/${item.id}` },
    openGraph: {
      title,
      description,
      url: `${SITE_BASE_URL}/toxicity/${item.id}`,
      siteName: SITE_NAME,
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function ToxicityItemPage({
  params,
}: {
  params: Promise<{ item: string }>;
}) {
  const { item: slug } = await params;
  const item = lookupItem(slug);

  if (!item) {
    notFound();
  }

  const style = riskStyles[item.riskLevel];
  const faqQuestions = buildToxicityFaq(item);
  const dogIsSafe = isSafeForPet(item, "dogs");
  const catIsSafe = isSafeForPet(item, "cats");
  const pageTitle = buildToxicityPageTitle(item);
  const pageDescription = buildToxicityPageDescription(item);
  const toxicityHubLinks = buildToxicityHubLinks(item, dogIsSafe, catIsSafe);
  const featuredRelatedItems = (featuredSafetyLinks[item.id] || [])
    .map((link) => {
      const linkedItem = getToxicityById(link.id);
      return linkedItem ? { item: linkedItem, reason: link.reason } : null;
    })
    .filter((link): link is { item: ToxicityItem; reason: string } => Boolean(link));
  const featuredRelatedIds = new Set(featuredRelatedItems.map((link) => link.item.id));
  const targetedAnswerBlock = targetedSearchAnswers[item.id];
  const evidence = plantEvidence[item.id];
  const articleBridgeLinks = toxicityArticleBridges[item.id] || [];

  const relatedItems = toxicityDatabase
    .filter(
      (i) =>
        i.id !== item.id &&
        !featuredRelatedIds.has(i.id) &&
        (i.category === item.category || i.tags.some((t) => item.tags.includes(t)))
    )
    .slice(0, 6);

  return (
    <>
      <JsonLdFAQ questions={faqQuestions} />
      <JsonLdBreadcrumb
        items={[
          { name: "Home", url: SITE_BASE_URL },
          { name: "Toxicity Checker", url: `${SITE_BASE_URL}/toxicity` },
          { name: item.name, url: `${SITE_BASE_URL}/toxicity/${item.id}` },
        ]}
      />
      <JsonLdWebPage
        name={pageTitle}
        url={`${SITE_BASE_URL}/toxicity/${item.id}`}
        description={pageDescription}
        dateModified={item.updated || TOXICITY_PAGE_LAST_MODIFIED}
        keywords={Array.from(new Set([...item.tags, ...item.aliases])).slice(0, 18)}
        about={{
          name: item.name,
          description: item.description,
          alternateName: item.aliases,
        }}
        citations={item.sources?.map((url) => ({
          name: sourceNameFromUrl(url),
          url,
        }))}
      />
      <div className="min-h-screen flex flex-col">
        <header className="border-b">
          <div className="max-w-4xl mx-auto px-4 h-14 flex items-center gap-2">
            <Link
              href="/toxicity"
              className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Search
            </Link>
            <span className="ml-2 font-bold tracking-tight">PetVitals</span>
          </div>
        </header>

        <main className="flex-1 py-8 sm:py-12">
          <div className="max-w-4xl mx-auto px-4">
            {/* Hero card */}
            <div
              className={`rounded-xl border-2 ${style.border} ${style.bg} p-6 sm:p-8`}
            >
              <div className="flex items-start gap-4">
                <div className="shrink-0 mt-1">{riskIcons[item.riskLevel]}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 flex-wrap">
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                      {item.name}
                    </h1>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${style.badge}`}
                    >
                      {riskLabels[item.riskLevel]}
                    </span>
                  </div>
                  <p className="text-muted-foreground mt-2 leading-relaxed">
                    {item.description}
                  </p>

                  {/* Pet safety badges */}
                  <div className="flex flex-wrap gap-3 mt-3">
                    <div
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${petSafetyBadgeClass(item, "dogs", dogIsSafe)}`}
                    >
                      <Dog className="h-3.5 w-3.5" />
                      {petSafetyBadgeLabel(item, "Dogs", dogIsSafe)}
                    </div>
                    <div
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${petSafetyBadgeClass(item, "cats", catIsSafe)}`}
                    >
                      <Cat className="h-3.5 w-3.5" />
                      {petSafetyBadgeLabel(item, "Cats", catIsSafe)}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <section className="mt-4 rounded-xl border bg-card p-5">
              <div className="flex items-start gap-3">
                <Info className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <div>
                  <h2 className="text-lg font-bold">
                    Quick Answer: Is {item.name} Toxic to Dogs or Cats?
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Use this short answer first, then read symptoms and what to do next.
                  </p>
                </div>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <h3 className="text-sm font-semibold">{quickToxicityQuestion(item, "dogs")}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    {quickToxicityAnswer(item, "dogs")}
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-semibold">{quickToxicityQuestion(item, "cats")}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    {quickToxicityAnswer(item, "cats")}
                  </p>
                </div>
              </div>
              <div className="mt-4 grid gap-4 border-t pt-4 sm:grid-cols-2">
                <div>
                  <h3 className="text-sm font-semibold">Symptoms to watch for</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    {quickText(item.symptoms, "No common symptoms are expected when this item is prepared and used appropriately.")}
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-semibold">What should I do now?</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    {quickText(item.action, quickUrgencyAnswer(item))}
                  </p>
                </div>
              </div>
            </section>

            {targetedAnswerBlock && (
              <section className="mt-4 rounded-xl border bg-card p-5">
                <div className="flex items-start gap-3">
                  <BookOpen className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                  <div>
                    <h2 className="text-lg font-bold">{targetedAnswerBlock.title}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {targetedAnswerBlock.intro}
                    </p>
                  </div>
                </div>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {targetedAnswerBlock.answers.map((entry) => (
                    <div key={entry.question}>
                      <h3 className="text-sm font-semibold">{entry.question}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                        {entry.answer}
                      </p>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex flex-wrap gap-2 border-t pt-4">
                  {targetedAnswerBlock.links.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="rounded-full border px-3 py-1 text-xs font-medium text-muted-foreground hover:border-primary/40 hover:text-primary"
                    >
                      {link.title}
                    </Link>
                  ))}
                </div>
              </section>
            )}

            <section className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <QuickSafetyFact
                label="Dogs"
                value={quickPetVerdict(item, "dogs")}
                tone={petSafetyTone(item, "dogs", dogIsSafe)}
              />
              <QuickSafetyFact
                label="Cats"
                value={quickPetVerdict(item, "cats")}
                tone={petSafetyTone(item, "cats", catIsSafe)}
              />
              <QuickSafetyFact
                label="Risk level"
                value={riskLabels[item.riskLevel]}
                tone={item.riskLevel === "safe" ? "safe" : item.riskLevel === "caution" ? "caution" : "danger"}
              />
              <QuickSafetyFact
                label="Symptoms"
                value={quickText(item.symptoms, "No common symptoms expected when used appropriately.")}
                tone={item.symptoms ? "caution" : "safe"}
              />
              <QuickSafetyFact
                label="What to do now"
                value={quickText(item.action, "Use small portions and monitor for unusual signs.")}
                tone={item.riskLevel === "safe" ? "safe" : "danger"}
              />
            </section>

            <ContextualHubLinks
              title="Explore Related Safety Hubs"
              description="Use these hub pages for broader dog, cat, cleaner, and emergency planning guidance."
              links={toxicityHubLinks}
              className="mt-8"
            />

            {articleBridgeLinks.length > 0 && (
              <section className="mt-6 rounded-xl border bg-card p-5">
                <div className="mb-4 flex items-start gap-3">
                  <BookOpen className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                  <div>
                    <h2 className="text-lg font-bold">More Detailed Guides</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Continue with related articles, prevention pages, and emergency cost guides.
                    </p>
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {articleBridgeLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="rounded-lg border p-4 transition-colors hover:border-primary/40"
                    >
                      {link.label && (
                        <span className="text-xs font-semibold uppercase tracking-wide text-primary">
                          {link.label}
                        </span>
                      )}
                      <h3 className="mt-1 text-sm font-semibold">{link.title}</h3>
                      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                        {link.description}
                      </p>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* Ad placement */}
            <div className="mt-6">
              <AdUnit format="rectangle" />
            </div>

            {/* Details grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
              {/* Symptoms */}
              {item.symptoms && (
                <div className="p-5 rounded-xl border bg-card">
                  <h2 className="font-semibold text-sm uppercase tracking-wide text-muted-foreground mb-3">
                    Symptoms to Watch For
                  </h2>
                  <p className="text-sm leading-relaxed">{item.symptoms}</p>
                </div>
              )}

              {/* Action */}
              {item.action && (
                <div className="p-5 rounded-xl border bg-card">
                  <h2 className="font-semibold text-sm uppercase tracking-wide text-muted-foreground mb-3">
                    What to Do
                  </h2>
                  <p className="text-sm leading-relaxed">{item.action}</p>
                </div>
              )}

              {/* Safe amount */}
              {item.safeAmount && (
                <div className="p-5 rounded-xl border bg-card">
                  <h2 className="font-semibold text-sm uppercase tracking-wide text-muted-foreground mb-3">
                    Safe Amount
                  </h2>
                  <p className="text-sm leading-relaxed">{item.safeAmount}</p>
                </div>
              )}

              {/* Benefits */}
              {item.benefits && (
                <div className="p-5 rounded-xl border bg-card">
                  <h2 className="font-semibold text-sm uppercase tracking-wide text-muted-foreground mb-3">
                    Benefits
                  </h2>
                  <p className="text-sm leading-relaxed">{item.benefits}</p>
                </div>
              )}
            </div>

            {/* Insurance CTA — relevant for toxic/danger items */}
            {(item.riskLevel === "toxic" || item.riskLevel === "danger") && (
              <>
                <InsuranceCtaBanner />
                <DownloadResourceCard variant="poison" />
              </>
            )}

            {featuredRelatedItems.length > 0 && (
              <section className="mt-8 rounded-xl border bg-card p-5">
                <div className="flex items-center gap-2 mb-4">
                  <BookOpen className="h-5 w-5 text-primary" />
                  <h2 className="font-bold text-lg">Related Pet Safety Checks</h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {featuredRelatedItems.map(({ item: featuredItem, reason }) => {
                    const rs = riskStyles[featuredItem.riskLevel];
                    return (
                      <Link
                        key={featuredItem.id}
                        href={`/toxicity/${featuredItem.id}`}
                        className={`block rounded-lg border p-4 ${rs.border} ${rs.bg} hover:opacity-90 transition-opacity`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm">{featuredItem.name}</span>
                          <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium shrink-0 ${rs.badge}`}>
                            {riskLabels[featuredItem.riskLevel]}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">{reason}</p>
                      </Link>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Tags */}
            <div className="mt-6 flex flex-wrap gap-1.5">
              <span className="text-xs text-muted-foreground mr-1 self-center">
                Tags:
              </span>
              {item.tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/toxicity?q=${encodeURIComponent(tag)}`}
                  className="text-xs px-2 py-0.5 rounded-full bg-muted hover:bg-muted/80 text-muted-foreground transition-colors"
                >
                  {tag}
                </Link>
              ))}
            </div>

            {/* Sources */}
            {evidence && (
              <section id="evidence-and-identification" className="mt-8 space-y-4">
                <h2 className="text-lg font-bold">Plant Identity, Evidence and Limits</h2>
                <p className="text-sm leading-relaxed"><strong>Plant identity:</strong> {evidence.identity}</p>
                <p className="text-sm leading-relaxed text-muted-foreground">{evidence.identification}{" "}
                  <a href={evidence.botanicalUrl} target="_blank" rel="noopener noreferrer" className="text-primary underline">NC State Extension botanical description and real plant photos</a>.
                </p>
                <div className="overflow-x-auto rounded-lg border">
                  <table className="w-full table-fixed break-words text-sm">
                    <caption className="px-4 py-3 text-left font-semibold">Source checks: October 6, 2026</caption>
                    <thead className="bg-muted/60"><tr>
                      <th scope="col" className="px-4 py-3 text-left">What the source establishes</th>
                      <th scope="col" className="px-4 py-3 text-left">What it does not establish</th>
                    </tr></thead>
                    <tbody>{evidence.facts.map((fact) => (
                      <tr key={fact.claim} className="border-t">
                        <td className="px-4 py-3 align-top">{fact.claim}{" "}<a href={fact.source} target="_blank" rel="noopener noreferrer" className="text-primary underline">{sourceNameFromUrl(fact.source)}</a>.</td>
                        <td className="px-4 py-3 align-top">{fact.boundary}</td>
                      </tr>
                    ))}</tbody>
                  </table>
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">Public-source editorial checks are not a clinical review of this page. No named veterinarian has reviewed this guide. <Link href="/about#professional-review" className="underline">Review and correction policy</Link>.</p>
              </section>
            )}
            {item.sources && item.sources.length > 0 && (
              <div className="mt-6 p-5 rounded-xl border bg-card">
                <h2 className="font-semibold text-sm uppercase tracking-wide text-muted-foreground mb-3">
                  Clinical References
                </h2>
                <ul className="space-y-1.5">
                  {item.sources.map((url, i) => (
                    <li key={i}>
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex max-w-full items-start gap-1 text-sm text-primary hover:underline"
                        title={url}
                      >
                        <ExternalLink className="mt-1 h-3 w-3 shrink-0" />
                        <span className="min-w-0 break-all">{sourceNameFromUrl(url)}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <section className="mt-10">
              <h2 className="font-bold text-lg mb-4">Quick Answers</h2>
              <div className="space-y-3">
                {faqQuestions.map((faq) => (
                  <details key={faq.question} className="rounded-lg border bg-card">
                    <summary className="px-5 py-4 cursor-pointer text-sm font-medium list-none">
                      {faq.question}
                    </summary>
                    <div className="px-5 pb-4 text-sm text-muted-foreground leading-relaxed">
                      {faq.answer}
                    </div>
                  </details>
                ))}
              </div>
            </section>

            {/* Related items */}
            {relatedItems.length > 0 && (
              <div className="mt-10">
                <h2 className="font-bold text-lg mb-4">Related Items</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {relatedItems.map((rel) => {
                    const rs = riskStyles[rel.riskLevel];
                    return (
                      <Link
                        key={rel.id}
                        href={`/toxicity/${rel.id}`}
                        className={`block p-4 rounded-lg border ${rs.border} ${rs.bg} hover:opacity-90 transition-opacity`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm truncate">
                            {rel.name}
                          </span>
                          <span
                            className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium shrink-0 ${rs.badge}`}
                          >
                            {riskLabels[rel.riskLevel]}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                          {rel.description}
                        </p>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Back to search + disclaimer */}
            <div className="mt-10 text-center">
              <Link
                href="/toxicity"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
              >
                <ArrowLeft className="h-4 w-4" />
                Search all 500+ items
              </Link>
            </div>

            <div className="mt-6 p-4 rounded-lg bg-muted/50 text-xs text-muted-foreground leading-relaxed">
              <strong>Disclaimer:</strong> This information is for educational
              purposes only and is not a substitute for professional veterinary
              advice. If you suspect your pet has ingested something toxic,
              contact your veterinarian or the ASPCA Animal Poison Control
              Center (888-426-4435) immediately.
            </div>
          </div>
        </main>

        <footer className="border-t py-6 text-center text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()} PetVitals. Always consult your
          veterinarian.
        </footer>
      </div>
    </>
  );
}

function QuickSafetyFact({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: "safe" | "caution" | "danger";
}) {
  const toneClass =
    tone === "safe"
      ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/20 dark:text-emerald-300"
      : tone === "caution"
        ? "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950/20 dark:text-amber-300"
        : "border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/20 dark:text-red-300";

  return (
    <div className={`rounded-xl border p-4 ${toneClass}`}>
      <p className="text-xs font-semibold uppercase tracking-wide opacity-80">{label}</p>
      <p className="mt-2 text-sm font-semibold leading-snug">{value}</p>
    </div>
  );
}
