"use client";

import { useLanguage } from "@/components/LanguageProvider";
import { localizeService } from "@/data/localization";
import { getCategoryForService } from "@/data/marketplace-categories";
import {
  budgetOptions,
  budgetPeriodOptions,
  businessFormOptions,
  employeeOptions,
  optionLabel,
  revenueOptions,
  startOptions,
  systemOptions,
  verificationOptions,
} from "@/data/marketplace-options";
import { getServiceById } from "@/data/services";
import { jobCityName } from "@/lib/marketplace/display";
import type { Job } from "@/lib/marketplace/types";

/** The structured facts of a job. Contact details only when allowed. */
export function JobFacts({ job, showContact = false }: { job: Job; showContact?: boolean }) {
  const { locale, t } = useLanguage();
  const services = job.services.map((id) => { const service = getServiceById(id); return service ? localizeService(service, locale).name : id; });
  const followUps = job.services.flatMap((id) => getCategoryForService(id)?.followUps ?? [])
    .filter((question) => job.followUps[question.id])
    .map((question) => ({ label: question.label[locale], value: question.options.find((option) => option.value === job.followUps[question.id])?.label[locale] ?? job.followUps[question.id] }));
  const facts: Array<[string, string]> = [
    [t("Tjänster", "Services"), services.join(", ") || "–"],
    [t("Ort", "City"), jobCityName(job, locale) || "–"],
    [t("Bolagsform", "Company form"), optionLabel(businessFormOptions, job.businessForm, locale)],
    [t("Omsättning", "Turnover"), optionLabel(revenueOptions, job.revenue, locale)],
    [t("Verifikationer", "Transactions"), optionLabel(verificationOptions, job.verificationsPerMonth, locale)],
    [t("Anställda", "Employees"), optionLabel(employeeOptions, job.employees, locale)],
    [t("System", "Software"), optionLabel(systemOptions, job.currentSystem, locale)],
    [t("Önskad start", "Preferred start"), optionLabel(startOptions, job.desiredStart, locale)],
    [t("Budget", "Budget"), job.budget === "unspecified" ? optionLabel(budgetOptions, job.budget, locale) : `${optionLabel(budgetOptions, job.budget, locale)} ${optionLabel(budgetPeriodOptions, job.budgetPeriod, locale)}`],
    ...followUps.map((item): [string, string] => [item.label, item.value]),
  ];
  if (job.attachments.length) facts.push([t("Bilagor (filnamn)", "Attachments (file names)"), job.attachments.join(", ")]);
  if (showContact) {
    facts.push([t("Kontaktperson", "Contact person"), [job.contact.name, job.contact.companyName].filter(Boolean).join(", ") || "–"]);
    facts.push([t("E-post och telefon", "Email and phone"), [job.contact.email, job.contact.phone].filter(Boolean).join(" · ") || "–"]);
  }
  return (
    <dl className="job-facts">
      {facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
    </dl>
  );
}
