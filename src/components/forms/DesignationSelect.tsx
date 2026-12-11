import { useMemo } from "react";
import { SearchableSelect } from "@/components/ui/searchable-select";

// Shared starter catalog; extend this once for Leads and Contacts.
export const DESIGNATIONS = [
  "Account Manager", "Accountant", "Administrator", "Advisor", "Analyst", "Architect", "Assistant Manager", "Associate", "Bank Manager", "Banker", "Branch Manager", "Broker", "Business Analyst", "Business Development Executive", "Business Development Manager", "Business Owner", "CEO", "CFO", "Chairperson", "Chief Operating Officer", "Chief Technology Officer", "Consultant", "Counsellor", "Customer Service Executive", "Data Analyst", "Developer", "Director", "Doctor", "Engineer", "Executive", "Finance Manager", "Founder", "General Manager", "HR Executive", "HR Manager", "Head of Department", "IT Manager", "Loan Officer", "Managing Director", "Marketing Executive", "Marketing Manager", "Operations Manager", "Partner", "Principal", "Product Manager", "Project Manager", "Recruiter", "Relationship Manager", "Sales Executive", "Sales Manager", "Software Engineer", "Student", "Teacher", "Team Lead", "Technical Lead", "Vice President",
].sort((a, b) => a.localeCompare(b));
const defaults = DESIGNATIONS.map(value => ({ value, label: value }));
export function DesignationSelect(props: { id?: string; className?: string; value: string; onValueChange: (value: string) => void; required?: boolean; disabled?: boolean }) {
  const options = useMemo(() => props.value && !DESIGNATIONS.includes(props.value) ? [{ value: props.value, label: props.value }, ...defaults] : defaults, [props.value]);
  return <SearchableSelect {...props} options={options} placeholder="Select designation" allowClear allowCustom />;
}
