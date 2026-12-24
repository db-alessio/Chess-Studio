import Image from "next/image";
import { getCountryInfo } from "../opponent-info";

export function CountryFlag({ countryCode }: { countryCode?: string }) {
  const country = getCountryInfo(countryCode);
  if (!country) return null;

  return (
    <span className="country-flag" role="img" aria-label={country.name}>
      <Image
        src={`/flags/${country.alpha2.toLowerCase()}.svg`}
        alt=""
        width={18}
        height={12}
        aria-hidden="true"
      />
    </span>
  );
}
