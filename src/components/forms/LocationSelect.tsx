import { useMemo } from "react";
import { Country, State, City } from "country-state-city";
import { SearchableSelect, type SearchOption, normalizeSearch } from "@/components/ui/searchable-select";

const countries = Country.getAllCountries();
const countryOptions = countries.map(c => ({ value: c.name, label: c.name, keywords: `${c.isoCode} ${c.isoCode === "GB" ? "UK Britain" : c.isoCode === "US" ? "USA America" : ""}` }));
const findCountry = (name?: string) => countries.find(c => normalizeSearch(c.name) === normalizeSearch(name || "") || c.isoCode.toLowerCase() === name?.toLowerCase());
const findState = (country: string, name?: string) => State.getStatesOfCountry(country).find(s => normalizeSearch(s.name) === normalizeSearch(name || "") || s.isoCode.toLowerCase() === name?.toLowerCase());
export type SelectedLocation = { city: string; state: string; country: string };
type LocationOption = SearchOption & { location?: SelectedLocation; countryCode?: string; stateCode?: string };
let globalCities: LocationOption[] | undefined;
let globalLinkedCities: LocationOption[] | undefined;
const countryNames = new Map(countries.map(c => [c.isoCode, c.name]));
const stateNames = new Map<string, Map<string, string>>();
function stateName(countryCode: string, stateCode: string) {
  let names = stateNames.get(countryCode);
  if (!names) {
    names = new Map(State.getStatesOfCountry(countryCode).map(s => [s.isoCode, s.name]));
    stateNames.set(countryCode, names);
  }
  return names.get(stateCode) ?? "";
}
const cityOptions = (cities: ReturnType<typeof City.getAllCities>, linked = false): LocationOption[] => {
  const seen = new Set<string>();
  const result: LocationOption[] = [];
  for (const city of cities) {
    // A city name alone is not a unique location (e.g. Springfield).
    const key = linked ? JSON.stringify([city.countryCode, city.stateCode, city.name]) : city.name;
    if (seen.has(key)) continue;
    seen.add(key);
    const location = linked ? { city: city.name, state: stateName(city.countryCode, city.stateCode), country: countryNames.get(city.countryCode) ?? "" } : undefined;
    result.push({
      value: key,
      label: city.name,
      keywords: `${city.countryCode} ${city.stateCode} ${location?.state ?? ""} ${location?.country ?? ""}`,
      customMatchText: linked ? city.name : undefined,
      location, countryCode: city.countryCode, stateCode: city.stateCode,
    });
  }
  return result.sort((a, b) => a.label.localeCompare(b.label));
};

type Props = { id?: string; className?: string; value: string; onValueChange: (value: string) => void; country?: string; state?: string; required?: boolean; disabled?: boolean; placeholder?: string; };

/** Keep legacy values selectable even when absent from the bundled location dataset. */
function preserveValue(options: readonly SearchOption[], value: string): readonly SearchOption[] {
  return value && !options.some(o => o.value === value) ? [{ value, label: value }, ...options] : options;
}
export function CountrySelect(props: Props) {
  const options = useMemo(() => preserveValue(countryOptions, props.value), [props.value]);
  return <SearchableSelect {...props} loadOnScroll options={options} placeholder={props.placeholder ?? "Select country"} allowClear />;
}
export function StateSelect({ country, ...props }: Props) {
  const options = useMemo(() => { const c = findCountry(country); return c ? State.getStatesOfCountry(c.isoCode).map(s => ({ value: s.name, label: s.name, keywords: s.isoCode })) : []; }, [country]);
  return <SearchableSelect {...props} loadOnScroll options={preserveValue(options, props.value)} placeholder={props.placeholder ?? "Select state"} allowClear allowCustom />;
}
/** Linked forms receive the selected location in one update; city-only forms keep their original string API. */
export function CitySelect({ country, state, onLocationChange, ...props }: Props & { onLocationChange?: (location: SelectedLocation) => void }) {
  const linked = Boolean(onLocationChange);
  const options = useMemo(() => {
    const c = findCountry(country);
    if (!c) {
      if (linked) { globalLinkedCities ??= cityOptions(City.getAllCities(), true); return globalLinkedCities; }
      globalCities ??= cityOptions(City.getAllCities()); return globalCities;
    }
    const s = findState(c.isoCode, state);
    return cityOptions(s ? City.getCitiesOfState(c.isoCode, s.isoCode) : City.getCitiesOfCountry(c.isoCode) ?? [], linked);
  }, [country, state, linked]);
  // Keep existing values untouched until the user explicitly selects a location.
  // Without a saved state, do not assume which of several same-name cities it is.
  const selected = useMemo(() => {
    if (!linked || !country || !state || !props.value) return props.value;
    const c = findCountry(country);
    const s = c && findState(c.isoCode, state);
    return options.find(o => o.countryCode === c?.isoCode && o.stateCode === s?.isoCode && o.location?.city === props.value)?.value ?? props.value;
  }, [linked, country, state, props.value, options]);
  const withLegacy = useMemo(() => linked ? options : preserveValue(options, selected), [linked, options, selected]);
  return <SearchableSelect {...props} loadOnScroll value={selected} displayLabel={linked ? props.value : undefined} options={withLegacy} placeholder={props.placeholder ?? "Select city"} allowClear allowCustom
    onValueChange={value => {
      if (!onLocationChange) { props.onValueChange(value); return; }
      const match = options.find(o => o.value === value)?.location;
      if (match) { onLocationChange(match); return; }
      // A custom city or a cleared selection has no reliable region to infer.
      props.onValueChange(value);
    }} />;
}
