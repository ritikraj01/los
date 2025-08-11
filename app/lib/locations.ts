export interface LocationData {
    states: string[];
    cities: Record<string, string[]>;
    branches: Record<string, string[]>;
    pincodes: Record<string, string[]>;
}

export const locationData: LocationData = {
    states: [
        "west_bengal",
        "jharkhand",
        "odisha",
        "bihar",
        "maharashtra",
        "karnataka",
        "tamil_nadu",
        "gujarat"
    ],

    cities: {
        "west_bengal": ["kolkata", "durgapur", "siliguri", "howrah", "asansol"],
        "jharkhand": ["ranchi", "jamshedpur", "dhanbad", "bokaro", "deoghar"],
        "odisha": ["bhubaneswar", "cuttack", "rourkela", "berhampur", "sambalpur"],
        "bihar": ["patna", "gaya", "bhagalpur", "muzaffarpur", "darbhanga"],
        "maharashtra": ["mumbai", "pune", "nagpur", "nashik", "aurangabad"],
        "karnataka": ["bangalore", "mysore", "hubli", "mangalore", "belgaum"],
        "tamil_nadu": ["chennai", "coimbatore", "madurai", "tiruchirappalli", "salem"],
        "gujarat": ["ahmedabad", "surat", "vadodara", "rajkot", "bhavnagar"]
    },

    branches: {
        // West Bengal
        "kolkata": ["ballygunge", "park_street", "salt_lake", "howrah_bridge", "esplanade"],
        "durgapur": ["city_center", "benachity", "bidhannagar", "steel_plant", "junction"],
        "siliguri": ["matigara", "pradhan_nagar", "sevoke", "bagdogra", "junction"],
        "howrah": ["station_area", "shibpur", "santragachi", "liluah", "bally"],
        "asansol": ["sen_raleigh", "burnpur", "kulti", "raniganj", "jamuria"],

        // Jharkhand
        "ranchi": ["main_road", "kanke", "doranda", "hindpiri", "lalpur"],
        "jamshedpur": ["bistupur", "sakchi", "kadma", "jugsalai", "telco"],
        "dhanbad": ["bank_more", "saraidhela", "jharia", "katras", "govindpur"],
        "bokaro": ["sector_4", "sector_12", "chas", "gomia", "chandrapura"],
        "deoghar": ["tower_chowk", "jasidih", "madhupur", "sarwan", "mohanpur"],

        // Odisha
        "bhubaneswar": ["master_canteen", "kharavel_nagar", "jaydev_vihar", "patia", "chandrasekharpur"],
        "cuttack": ["buxi_bazaar", "link_road", "badambadi", "cantonment", "chauliaganj"],
        "rourkela": ["steel_plant", "civil_township", "sector_19", "panposh", "fertilizer"],
        "berhampur": ["bada_bazaar", "gandhi_nagar", "new_bus_stand", "silk_city", "ankuli"],
        "sambalpur": ["ainthapali", "burla", "khetrajpur", "dhanupali", "amlipali"],

        // Bihar
        "patna": ["boring_road", "fraser_road", "kankarbagh", "rajendra_nagar", "danapur"],
        "gaya": ["station_road", "civil_lines", "rampur", "sherghati", "tekari"],
        "bhagalpur": ["tilka_manjhi", "nathnagar", "sultanganj", "kahalgaon", "banka"],
        "muzaffarpur": ["motijheel", "juran_chapra", "kanti", "sitamarhi", "sheohar"],
        "darbhanga": ["laheriasarai", "benipur", "keoti", "singhwara", "kusheshwar"],

        // Maharashtra
        "mumbai": ["andheri", "bandra", "juhu", "powai", "borivali", "thane"],
        "pune": ["koregaon_park", "camp", "kothrud", "wakad", "hinjewadi"],
        "nagpur": ["sitabuldi", "dharampeth", "sadar", "hingna", "kamptee"],
        "nashik": ["college_road", "gangapur_road", "cidco", "satpur", "ambad"],
        "aurangabad": ["cidco", "town_center", "jalna_road", "paithan_road", "waluj"],

        // Karnataka
        "bangalore": ["mg_road", "koramangala", "indiranagar", "jayanagar", "whitefield"],
        "mysore": ["sayyaji_rao_road", "krs_road", "hebbal", "vijayanagar", "gokulam"],
        "hubli": ["vidyanagar", "gokul_road", "old_hubli", "unkal", "rayapur"],
        "mangalore": ["hampankatta", "kadri", "kankanady", "falnir", "kodialbail"],
        "belgaum": ["tilakwadi", "hindwadi", "shahpur", "camp", "udyambag"],

        // Tamil Nadu
        "chennai": ["t_nagar", "anna_nagar", "adyar", "velachery", "tambaram"],
        "coimbatore": ["rs_puram", "race_course", "saibaba_colony", "peelamedu", "gandhipuram"],
        "madurai": ["anna_nagar", "ss_colony", "kk_nagar", "villivakkam", "thiruparankundram"],
        "tiruchirappalli": ["cantonment", "srirangam", "thillai_nagar", "karumandapam", "manachanallur"],
        "salem": ["cherry_road", "gugai", "suramangalam", "fair_lands", "kondalampatti"],

        // Gujarat
        "ahmedabad": ["cg_road", "satellite", "navrangpura", "maninagar", "bopal"],
        "surat": ["adajan", "vesu", "rander", "katargam", "udhna"],
        "vadodara": ["alkapuri", "race_course", "gotri", "fatehgunj", "manjalpur"],
        "rajkot": ["race_course", "kalawad_road", "university_road", "mavdi", "gondal_road"],
        "bhavnagar": ["waghawadi_road", "crescent_circle", "ghogha_circle", "delhi_darwaja", "kumbharwada"]
    },

    pincodes: {
        // West Bengal - Kolkata
        "ballygunge": ["700019", "700020", "700029"],
        "park_street": ["700016", "700017", "700071"],
        "salt_lake": ["700064", "700091", "700098"],
        "howrah_bridge": ["700001", "700069", "700072"],
        "esplanade": ["700013", "700069", "700073"],

        // West Bengal - Durgapur
        "city_center": ["713216", "713214", "713212"],
        "benachity": ["713213", "713214", "713215"],
        "bidhannagar": ["713212", "713213", "713211"],
        "steel_plant": ["713205", "713206", "713207"],
        "junction": ["713201", "713202", "713203"],

        // Jharkhand - Ranchi
        "main_road": ["834001", "834002", "834003"],
        "kanke": ["834006", "834008", "834010"],
        "doranda": ["834002", "834004", "834005"],
        "hindpiri": ["834005", "834006", "834007"],
        "lalpur": ["834001", "834009", "834011"],

        // Jharkhand - Dhanbad
        "bank_more": ["826001", "826002", "826003"],
        "saraidhela": ["826004", "826005", "826006"],
        "jharia": ["828111", "828112", "828113"],
        "katras": ["828114", "828115", "828116"],
        "govindpur": ["826016", "826017", "826018"],

        // Maharashtra - Mumbai
        "andheri": ["400053", "400058", "400059"],
        "bandra": ["400050", "400051", "400052"],
        "juhu": ["400049", "400056", "400061"],
        "powai": ["400076", "400087", "400088"],
        "borivali": ["400091", "400092", "400103"],
        "thane": ["400601", "400602", "400603"],

        // Karnataka - Bangalore
        "mg_road": ["560001", "560002", "560025"],
        "koramangala": ["560034", "560035", "560095"],
        "indiranagar": ["560008", "560038", "560071"],
        "jayanagar": ["560011", "560041", "560069"],
        "whitefield": ["560066", "560067", "560048"],

        // Add sample pincodes for other branches...
        // (You can expand this based on your actual data)
    }
};

// Utility functions
export const getStatesForUser = (userStates: string[]): string[] => {
    return locationData.states.filter(state => userStates.includes(state));
};

export const getCitiesForStates = (states: string[]): string[] => {
    return states.reduce((cities, state) => {
        const stateCities = locationData.cities[state] || [];
        return [...cities, ...stateCities];
    }, [] as string[]);
};

export const getBranchesForCities = (cities: string[]): string[] => {
    return cities.reduce((branches, city) => {
        const cityBranches = locationData.branches[city] || [];
        return [...branches, ...cityBranches];
    }, [] as string[]);
};

export const getPincodesForBranches = (branches: string[]): string[] => {
    return branches.reduce((pincodes, branch) => {
        const branchPincodes = locationData.pincodes[branch] || [];
        return [...pincodes, ...branchPincodes];
    }, [] as string[]);
};

export const getAllPincodesForCities = (cities: string[]): string[] => {
    const branches = getBranchesForCities(cities);
    return getPincodesForBranches(branches);
};

export const getAllPincodesForStates = (states: string[]): string[] => {
    const cities = getCitiesForStates(states);
    return getAllPincodesForCities(cities);
};