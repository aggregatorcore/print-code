const OTHER_COUNTRIES = [
  "Afghanistan",
  "Australia",
  "Bangladesh",
  "Belgium",
  "Bhutan",
  "Brazil",
  "Canada",
  "China",
  "France",
  "Germany",
  "Indonesia",
  "Italy",
  "Japan",
  "Kuwait",
  "Malaysia",
  "Nepal",
  "Netherlands",
  "Oman",
  "Pakistan",
  "Philippines",
  "Qatar",
  "Russia",
  "Saudi Arabia",
  "Singapore",
  "South Africa",
  "South Korea",
  "Spain",
  "Sri Lanka",
  "Switzerland",
  "Thailand",
  "Turkey",
  "United Arab Emirates",
  "United Kingdom",
  "United States",
  "Vietnam",
].sort((a, b) => a.localeCompare(b));

/** India first; others A–Z */
export const COUNTRIES: readonly string[] = ["India", ...OTHER_COUNTRIES];

export const DEFAULT_COUNTRY = "India";

/** States + Union Territories of India (common official names). */
export const INDIAN_STATES: readonly string[] = [
  "Andaman and Nicobar Islands",
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chandigarh",
  "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Lakshadweep",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
];

/**
 * Representative cities per state/UT — extend anytime.
 */
const BY: Record<string, readonly string[]> = {
  "Andaman and Nicobar Islands": ["Port Blair"],
  "Andhra Pradesh": [
    "Visakhapatnam",
    "Vijayawada",
    "Guntur",
    "Tirupati",
    "Nellore",
    "Rajahmundry",
    "Kurnool",
  ],
  "Arunachal Pradesh": ["Itanagar", "Pasighat", "Tawang"],
  Assam: ["Guwahati", "Silchar", "Dibrugarh", "Jorhat"],
  Bihar: ["Patna", "Gaya", "Bhagalpur", "Muzaffarpur", "Darbhanga"],
  Chandigarh: ["Chandigarh"],
  Chhattisgarh: ["Raipur", "Bhilai", "Bilaspur", "Korba"],
  "Dadra and Nagar Haveli and Daman and Diu": ["Silvassa", "Daman", "Diu"],
  Delhi: ["New Delhi", "Central Delhi", "Dwarka"],
  Goa: ["Panaji", "Margao", "Vasco da Gama"],
  Gujarat: [
    "Ahmedabad",
    "Surat",
    "Vadodara",
    "Rajkot",
    "Bhavnagar",
    "Jamnagar",
  ],
  Haryana: ["Gurugram", "Faridabad", "Panipat", "Ambala", "Rohtak", "Hisar"],
  "Himachal Pradesh": ["Shimla", "Dharamshala", "Manali", "Solan"],
  "Jammu and Kashmir": ["Srinagar", "Jammu", "Anantnag"],
  Jharkhand: ["Ranchi", "Jamshedpur", "Dhanbad", "Bokaro"],
  Karnataka: ["Bengaluru", "Mysuru", "Mangaluru", "Hubballi", "Belagavi"],
  Kerala: ["Kochi", "Thiruvananthapuram", "Kozhikode", "Thrissur"],
  Ladakh: ["Leh", "Kargil"],
  Lakshadweep: ["Kavaratti"],
  "Madhya Pradesh": ["Bhopal", "Indore", "Gwalior", "Jabalpur", "Ujjain"],
  Maharashtra: [
    "Mumbai",
    "Pune",
    "Nagpur",
    "Nashik",
    "Thane",
    "Chhatrapati Sambhaji Nagar",
    "Solapur",
  ],
  Manipur: ["Imphal"],
  Meghalaya: ["Shillong", "Tura"],
  Mizoram: ["Aizawl"],
  Nagaland: ["Kohima", "Dimapur"],
  Odisha: ["Bhubaneswar", "Cuttack", "Rourkela", "Puri"],
  Puducherry: ["Puducherry", "Karaikal"],
  Punjab: ["Ludhiana", "Amritsar", "Jalandhar", "Patiala"],
  Rajasthan: ["Jaipur", "Jodhpur", "Udaipur", "Kota", "Ajmer"],
  Sikkim: ["Gangtok"],
  "Tamil Nadu": [
    "Chennai",
    "Coimbatore",
    "Madurai",
    "Tiruchirappalli",
    "Salem",
  ],
  Telangana: ["Hyderabad", "Warangal", "Nizamabad"],
  Tripura: ["Agartala"],
  "Uttar Pradesh": [
    "Lucknow",
    "Kanpur",
    "Varanasi",
    "Agra",
    "Prayagraj",
    "Ghaziabad",
    "Noida",
    "Bareilly",
  ],
  Uttarakhand: ["Dehradun", "Haridwar", "Rishikesh", "Roorkee"],
  "West Bengal": ["Kolkata", "Siliguri", "Durgapur", "Asansol", "Howrah"],
};

export function getIndianCitiesForState(stateName: string): readonly string[] {
  const raw = BY[stateName];
  const list = raw ? [...raw] : [];
  return list.sort((a, b) => a.localeCompare(b));
}

const ROW_SEP = "\t";

/** One row per state×city pair; value is `state ROW_SEP city`. Label is readable. */
export function getIndianCityDropdownRows(): readonly {
  value: string;
  label: string;
  state: string;
  city: string;
}[] {
  const rows: {
    value: string;
    label: string;
    state: string;
    city: string;
  }[] = [];

  const nameCount = new Map<string, number>();
  for (const st of INDIAN_STATES) {
    for (const c of getIndianCitiesForState(st)) {
      nameCount.set(c, (nameCount.get(c) ?? 0) + 1);
    }
  }

  for (const st of INDIAN_STATES) {
    for (const city of getIndianCitiesForState(st)) {
      const ambiguous = (nameCount.get(city) ?? 0) > 1;
      rows.push({
        state: st,
        city,
        value: `${st}${ROW_SEP}${city}`,
        label: ambiguous ? `${city} — ${st}` : `${city}`,
      });
    }
  }

  rows.sort((a, b) => {
    const n = a.city.localeCompare(b.city, "en-IN");
    if (n !== 0) return n;
    return a.state.localeCompare(b.state, "en-IN");
  });
  return rows;
}

/** Parse `{ value }` from dropdown into state + city. */
export function parseIndianCityDropdownValue(encoded: string): {
  state: string;
  city: string;
} | null {
  const i = encoded.indexOf(ROW_SEP);
  if (i <= 0) return null;
  return {
    state: encoded.slice(0, i).trim(),
    city: encoded.slice(i + ROW_SEP.length).trim(),
  };
}
