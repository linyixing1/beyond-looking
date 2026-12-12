(() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __typeError = (msg) => {
    throw TypeError(msg);
  };
  var __esm = (fn, res, err) => function __init() {
    if (err) throw err[0];
    try {
      return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
    } catch (e) {
      throw err = [e], e;
    }
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __accessCheck = (obj, member, msg) => member.has(obj) || __typeError("Cannot " + msg);
  var __privateAdd = (obj, member, value) => member.has(obj) ? __typeError("Cannot add the same private member more than once") : member instanceof WeakSet ? member.add(obj) : member.set(obj, value);
  var __privateMethod = (obj, member, method) => (__accessCheck(obj, member, "access private method"), method);

  // outputs/beyond-looking-github/chimes/contributions.js
  var contributions_exports = {};
  __export(contributions_exports, {
    MAX_ENTRIES: () => MAX_ENTRIES,
    MAX_NAME_LEN: () => MAX_NAME_LEN,
    SEED_CONTRIBUTIONS: () => SEED_CONTRIBUTIONS,
    TARGET_CELL_PX: () => TARGET_CELL_PX,
    addContribution: () => addContribution,
    contributionsClothText: () => contributionsClothText,
    contributionsGrid: () => contributionsGrid,
    countryKey: () => countryKey,
    loadContributions: () => loadContributions,
    normalizeContribution: () => normalizeContribution,
    resolveCountryName: () => resolveCountryName,
    saveContributions: () => saveContributions,
    wrapContributionNames: () => wrapContributionNames
  });
  function countryKey(raw) {
    return String(raw ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/['’.]/g, "").replace(/[^a-z0-9\s-]/g, " ").replace(/-/g, " ").replace(/\s+/g, " ").trim();
  }
  function resolveCountryName(raw) {
    const key = countryKey(raw);
    if (!key) return null;
    return COUNTRY_LOOKUP.get(key) ?? null;
  }
  function loadContributions() {
    let list = [];
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          list = parsed.map((s) => String(s).trim().replace(/\s+/g, " ")).filter((s) => s.length > 0).slice(0, MAX_ENTRIES);
        }
      }
    } catch {
      list = [];
    }
    const have = new Set(list.map((s) => s.toLowerCase()));
    let changed = false;
    for (const name of SEED_CONTRIBUTIONS) {
      if (list.length >= MAX_ENTRIES) break;
      if (have.has(name.toLowerCase())) continue;
      list.push(name);
      have.add(name.toLowerCase());
      changed = true;
    }
    if (changed || list.length === 0) {
      if (list.length === 0) list = SEED_CONTRIBUTIONS.slice(0, MAX_ENTRIES);
      saveContributions(list);
    }
    return list;
  }
  function saveContributions(list) {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(list.slice(0, MAX_ENTRIES))
      );
    } catch {
    }
  }
  function normalizeContribution(raw) {
    const name = String(raw ?? "").trim().replace(/\s+/g, " ");
    if (!name) return { ok: false, error: "empty" };
    if ([...name].length > MAX_NAME_LEN) return { ok: false, error: "too_long" };
    const canonical = resolveCountryName(name);
    if (!canonical) return { ok: false, error: "not_a_country" };
    return { ok: true, name: canonical };
  }
  function addContribution(raw) {
    const result = normalizeContribution(raw);
    if (!result.ok) return result;
    const list = loadContributions();
    if (list.length >= MAX_ENTRIES) {
      return { ok: false, error: "full", list };
    }
    list.push(result.name);
    saveContributions(list);
    return { ok: true, name: result.name, list };
  }
  function wrapContributionNames(names, gridW) {
    const w = Math.max(2, gridW | 0);
    const rows = [];
    let row = [];
    const flush = () => {
      while (row.length < w) row.push(" ");
      rows.push(row.slice(0, w).join(""));
      row = [];
    };
    const placeWord = (wordChars) => {
      if (!wordChars.length) return;
      if (wordChars.length > w) {
        if (row.length) flush();
        let rest = wordChars.slice();
        while (rest.length > w) {
          rows.push(rest.slice(0, w).join(""));
          rest = rest.slice(w);
        }
        row = rest;
        return;
      }
      const gap = row.length ? 1 : 0;
      if (row.length + gap + wordChars.length <= w) {
        if (gap) row.push(" ");
        row.push(...wordChars);
      } else {
        flush();
        row.push(...wordChars);
      }
    };
    for (const name of names) {
      placeWord(Array.from(name || ""));
    }
    if (row.length || !rows.length) flush();
    while (rows.length < 2) flush();
    return rows;
  }
  function contributionsClothText(names, gridW) {
    return wrapContributionNames(names, gridW).join("");
  }
  function contributionsGrid(names, stageW = 0) {
    const fromWidth = stageW > 40 ? Math.floor(stageW / TARGET_CELL_PX) + 1 : 0;
    const gridW = Math.max(16, fromWidth, 2);
    const rows = wrapContributionNames(names, gridW);
    const gridH = Math.max(2, rows.length);
    while (rows.length < gridH) {
      rows.push(" ".repeat(gridW));
    }
    return {
      gridW,
      gridH,
      writing: "horizontal",
      cloth: rows.join(""),
      font: '"JetBrains Mono", ui-monospace, monospace'
    };
  }
  var STORAGE_KEY, MAX_NAME_LEN, MAX_ENTRIES, TARGET_CELL_PX, SEED_CONTRIBUTIONS, COUNTRY_NAMES, COUNTRY_ALIASES, COUNTRY_LOOKUP;
  var init_contributions = __esm({
    "outputs/beyond-looking-github/chimes/contributions.js"() {
      STORAGE_KEY = "budarina-contributions";
      MAX_NAME_LEN = 40;
      MAX_ENTRIES = 64;
      TARGET_CELL_PX = 12;
      SEED_CONTRIBUTIONS = [
        "Vietnam",
        "China",
        "Japan",
        "Kazakhstan",
        "Russia",
        "France",
        "India",
        "UK",
        "Norway",
        "Italy",
        "USA",
        "Brazil",
        "Iran"
      ];
      COUNTRY_NAMES = [
        "Afghanistan",
        "Albania",
        "Algeria",
        "Andorra",
        "Angola",
        "Antigua and Barbuda",
        "Argentina",
        "Armenia",
        "Australia",
        "Austria",
        "Azerbaijan",
        "Bahamas",
        "Bahrain",
        "Bangladesh",
        "Barbados",
        "Belarus",
        "Belgium",
        "Belize",
        "Benin",
        "Bhutan",
        "Bolivia",
        "Bosnia and Herzegovina",
        "Botswana",
        "Brazil",
        "Brunei",
        "Bulgaria",
        "Burkina Faso",
        "Burundi",
        "Cabo Verde",
        "Cambodia",
        "Cameroon",
        "Canada",
        "Central African Republic",
        "Chad",
        "Chile",
        "China",
        "Colombia",
        "Comoros",
        "Congo",
        "Costa Rica",
        "Croatia",
        "Cuba",
        "Cyprus",
        "Czechia",
        "Denmark",
        "Djibouti",
        "Dominica",
        "Dominican Republic",
        "DR Congo",
        "Ecuador",
        "Egypt",
        "El Salvador",
        "Equatorial Guinea",
        "Eritrea",
        "Estonia",
        "Eswatini",
        "Ethiopia",
        "Fiji",
        "Finland",
        "France",
        "Gabon",
        "Gambia",
        "Georgia",
        "Germany",
        "Ghana",
        "Greece",
        "Grenada",
        "Guatemala",
        "Guinea",
        "Guinea-Bissau",
        "Guyana",
        "Haiti",
        "Honduras",
        "Hungary",
        "Iceland",
        "India",
        "Indonesia",
        "Iran",
        "Iraq",
        "Ireland",
        "Israel",
        "Italy",
        "Ivory Coast",
        "Jamaica",
        "Japan",
        "Jordan",
        "Kazakhstan",
        "Kenya",
        "Kiribati",
        "Kosovo",
        "Kuwait",
        "Kyrgyzstan",
        "Laos",
        "Latvia",
        "Lebanon",
        "Lesotho",
        "Liberia",
        "Libya",
        "Liechtenstein",
        "Lithuania",
        "Luxembourg",
        "Madagascar",
        "Malawi",
        "Malaysia",
        "Maldives",
        "Mali",
        "Malta",
        "Marshall Islands",
        "Mauritania",
        "Mauritius",
        "Mexico",
        "Micronesia",
        "Moldova",
        "Monaco",
        "Mongolia",
        "Montenegro",
        "Morocco",
        "Mozambique",
        "Myanmar",
        "Namibia",
        "Nauru",
        "Nepal",
        "Netherlands",
        "New Zealand",
        "Nicaragua",
        "Niger",
        "Nigeria",
        "North Korea",
        "North Macedonia",
        "Norway",
        "Oman",
        "Pakistan",
        "Palau",
        "Palestine",
        "Panama",
        "Papua New Guinea",
        "Paraguay",
        "Peru",
        "Philippines",
        "Poland",
        "Portugal",
        "Qatar",
        "Romania",
        "Russia",
        "Rwanda",
        "Saint Kitts and Nevis",
        "Saint Lucia",
        "Saint Vincent and the Grenadines",
        "Samoa",
        "San Marino",
        "Sao Tome and Principe",
        "Saudi Arabia",
        "Senegal",
        "Serbia",
        "Seychelles",
        "Sierra Leone",
        "Singapore",
        "Slovakia",
        "Slovenia",
        "Solomon Islands",
        "Somalia",
        "South Africa",
        "South Korea",
        "South Sudan",
        "Spain",
        "Sri Lanka",
        "Sudan",
        "Suriname",
        "Sweden",
        "Switzerland",
        "Syria",
        "Taiwan",
        "Tajikistan",
        "Tanzania",
        "Thailand",
        "Timor-Leste",
        "Togo",
        "Tonga",
        "Trinidad and Tobago",
        "Tunisia",
        "Turkey",
        "Turkmenistan",
        "Tuvalu",
        "Uganda",
        "UK",
        "Ukraine",
        "United Arab Emirates",
        "Uruguay",
        "USA",
        "Uzbekistan",
        "Vanuatu",
        "Vatican City",
        "Venezuela",
        "Vietnam",
        "Yemen",
        "Zambia",
        "Zimbabwe"
      ];
      COUNTRY_ALIASES = {
        // USA (project label)
        us: "USA",
        usa: "USA",
        "u s": "USA",
        "u s a": "USA",
        america: "USA",
        "united states": "USA",
        "united states of america": "USA",
        "the united states": "USA",
        "the united states of america": "USA",
        // UK (project label)
        uk: "UK",
        "u k": "UK",
        gb: "UK",
        britain: "UK",
        "great britain": "UK",
        england: "UK",
        scotland: "UK",
        wales: "UK",
        "northern ireland": "UK",
        "united kingdom": "UK",
        "united kingdom of great britain and northern ireland": "UK",
        "the united kingdom": "UK",
        // Russia (project label)
        russia: "Russia",
        "russian federation": "Russia",
        // Other common aliases / older or official names
        "czech republic": "Czechia",
        czechoslovakia: "Czechia",
        "cote divoire": "Ivory Coast",
        "republic of cote divoire": "Ivory Coast",
        swaziland: "Eswatini",
        "cape verde": "Cabo Verde",
        "democratic republic of the congo": "DR Congo",
        "democratic republic of congo": "DR Congo",
        drcongo: "DR Congo",
        drc: "DR Congo",
        "congo kinshasa": "DR Congo",
        "republic of the congo": "Congo",
        "congo brazzaville": "Congo",
        "republic of congo": "Congo",
        "korea republic of": "South Korea",
        "republic of korea": "South Korea",
        rok: "South Korea",
        "democratic peoples republic of korea": "North Korea",
        dprk: "North Korea",
        "korea dpr": "North Korea",
        burma: "Myanmar",
        "east timor": "Timor-Leste",
        "timor leste": "Timor-Leste",
        holland: "Netherlands",
        "the netherlands": "Netherlands",
        "viet nam": "Vietnam",
        "syrian arab republic": "Syria",
        "iran islamic republic of": "Iran",
        "islamic republic of iran": "Iran",
        persia: "Iran",
        "lao peoples democratic republic": "Laos",
        "lao pdr": "Laos",
        macedonia: "North Macedonia",
        fyrom: "North Macedonia",
        "republic of north macedonia": "North Macedonia",
        uae: "United Arab Emirates",
        "u a e": "United Arab Emirates",
        "holy see": "Vatican City",
        vatican: "Vatican City",
        "the vatican": "Vatican City",
        "state of palestine": "Palestine",
        "palestinian territories": "Palestine",
        "bosnia herzegovina": "Bosnia and Herzegovina",
        bosnia: "Bosnia and Herzegovina",
        "federated states of micronesia": "Micronesia",
        "brunei darussalam": "Brunei",
        turkiye: "Turkey",
        "republic of turkiye": "Turkey",
        "slovak republic": "Slovakia",
        "republic of moldova": "Moldova",
        "united republic of tanzania": "Tanzania",
        "bolivia plurinational state of": "Bolivia",
        "venezuela bolivarian republic of": "Venezuela",
        "saint vincent": "Saint Vincent and the Grenadines",
        "st vincent": "Saint Vincent and the Grenadines",
        "st vincent and the grenadines": "Saint Vincent and the Grenadines",
        "st kitts and nevis": "Saint Kitts and Nevis",
        "st lucia": "Saint Lucia",
        "sao tome": "Sao Tome and Principe",
        "sao tome and principe": "Sao Tome and Principe",
        antigua: "Antigua and Barbuda",
        trinidad: "Trinidad and Tobago",
        png: "Papua New Guinea",
        aotearoa: "New Zealand",
        rsa: "South Africa"
      };
      COUNTRY_LOOKUP = (() => {
        const map = /* @__PURE__ */ new Map();
        for (const name of COUNTRY_NAMES) {
          map.set(countryKey(name), name);
        }
        for (const [alias, canonical] of Object.entries(COUNTRY_ALIASES)) {
          map.set(countryKey(alias), canonical);
        }
        return map;
      })();
    }
  });

  // outputs/beyond-looking-github/chimes/pane-stub.js
  var StubNode = class _StubNode {
    constructor() {
      this.hidden = true;
      this.element = {
        classList: { add() {
        }, remove() {
        }, toggle() {
        } },
        setAttribute() {
        },
        appendChild() {
        },
        style: {}
      };
    }
    addFolder() {
      return new _StubNode();
    }
    addBinding() {
      return this;
    }
    addButton() {
      return this;
    }
    addMonitor() {
      return this;
    }
    addBlade() {
      return this;
    }
    on() {
      return this;
    }
    off() {
      return this;
    }
    refresh() {
    }
    dispose() {
    }
  };
  var Pane = class extends StubNode {
  };

  // outputs/beyond-looking-github/chimes/utils.js
  function smoothstep(edge0, edge1, x) {
    const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
    return t * t * (3 - 2 * t);
  }
  function getPointID(row, col, gridH) {
    return col * gridH + row;
  }

  // outputs/beyond-looking-github/chimes/countries.js
  var COUNTRIES = {
    vietnam: {
      id: "vietnam",
      name: "Vietnam",
      roof: "./roof-vietnam.png",
      buttonIcon: "./selector-vietnam.png",
      writing: "vertical",
      gridW: 62,
      eyebrowNative: "Duy\xEAn",
      eyebrowRoman: "",
      eyebrow: "A chance encounter",
      title: "Vietnam \u2014 moss on temple roofs, rivers full of lantern light",
      aside: "Drift through Hanoi alleys, Hue courtyards, and eaves that curve like boats toward the water.",
      cloth: [
        "\u0110i m\u1ED9t ng\xE0y \u0111\xE0ng h\u1ECDc m\u1ED9t s\xE0ng kh\xF4n \u2014 nh\u01B0ng ch\u1EC9 khi b\u1EA1n ch\u1ECBu m\u1EDF m\u1EAFt tr\u01B0\u1EDBc nh\u1EEFng \u0111i\u1EC1u nh\u1ECF b\xE9 tr\xEAn \u0111\u01B0\u1EDDng",
        "Tr\u0103m l\u1EDDi nghe kh\xF4ng b\u1EB1ng m\u1ED9t l\u1EA7n th\u1EA5y \u2014 v\xE0 m\u1ED9t l\u1EA7n th\u1EA5y kh\xF4ng b\u1EB1ng m\u1ED9t l\u1EA7n t\u1EF1 m\xECnh \u0111i qua",
        "C\xF3 c\xF4ng m\xE0i s\u1EAFt c\xF3 ng\xE0y n\xEAn kim \u2014 th\u1EDDi gian kh\xF4ng ph\u1EA3n b\u1ED9i k\u1EBB n\xE0o bi\u1EBFt ki\xEAn nh\u1EABn v\u1EDBi ch\xEDnh m\xECnh",
        "\u0110\u01B0\u1EDDng \u0111i kh\xF3 kh\xF4ng kh\xF3 v\xEC ng\u0103n s\xF4ng c\xE1ch n\xFAi \u2014 kh\xF3 v\xEC l\xF2ng ng\u01B0\u1EDDi n\u1EEDa mu\u1ED1n \u0111\u1EBFn n\u1EEDa mu\u1ED1n v\u1EC1",
        "Ng\u01B0\u1EDDi ta l\xE0 hoa \u0111\u1EA5t \u2014 \u0111\u1EEBng qu\xEAn r\u1EC5 khi b\u1ECB m\xEA b\u1EDFi h\u01B0\u01A1ng c\u1EE7a ch\xEDnh m\xECnh",
        "M\u1ED9t c\xE2y l\xE0m ch\u1EB3ng n\xEAn non \u2014 s\u1EF1 c\xF4 \u0111\u1ED9c c\xF3 th\u1EC3 s\u1EAFc b\xE9n nh\u01B0ng r\u1EEBng m\u1EDBi t\u1EA1o \u0111\u01B0\u1EE3c b\xF3ng m\xE1t",
        "\u1EDE hi\u1EC1n g\u1EB7p l\xE0nh \u2014 kh\xF4ng ph\u1EA3i v\xEC tr\u1EDDi thi\xEAn v\u1ECB k\u1EBB t\u1ED1t m\xE0 v\xEC l\xF2ng l\xE0nh bi\u1EBFt nh\u1EADn ra l\xE0nh",
        "\u0110\xF3i cho s\u1EA1ch r\xE1ch cho th\u01A1m \u2014 danh d\u1EF1 l\xE0 th\u1EE9 duy nh\u1EA5t kh\xF4ng mua \u0111\u01B0\u1EE3c b\u1EB1ng no \u0111\u1EE7 gi\u1EA3 t\u1EA1o",
        "U\u1ED1ng n\u01B0\u1EDBc nh\u1EDB ngu\u1ED3n \u2014 ng\u01B0\u1EDDi qu\xEAn \u0111i\u1EC3m xu\u1EA5t ph\xE1t s\u1EBD l\u1EA1c c\u1EA3 khi \u0111\xE3 t\u1EDBi n\u01A1i",
        "L\u1EDDi n\xF3i kh\xF4ng \u0111i\u1EC1n \u0111\u01B0\u1EE3c v\xE0o b\u1EE5ng \u2014 v\u1EADy h\xE3y \u0111\u1EC3 h\xE0nh \u0111\u1ED9ng nu\xF4i s\u1ED1ng \u0111i\u1EC1u b\u1EA1n tin",
        "T\u1ED1t g\u1ED7 h\u01A1n t\u1ED1t n\u01B0\u1EDBc s\u01A1n \u2014 b\u1EA3n ch\u1EA5t b\u1EC1n h\u01A1n v\u1EBB ngo\xE0i v\u1ED1n ch\u1EC9 c\u1EA7n m\u1ED9t tr\u1EADn m\u01B0a \u0111\u1EC3 l\u1ED9 ra",
        "G\u1EA7n m\u1EF1c th\xEC \u0111en g\u1EA7n \u0111\xE8n th\xEC r\u1EA1ng \u2014 ch\u1ECDn n\u01A1i \u0111\u1EE9ng t\u1EE9c l\xE0 ch\u1ECDn ph\u1EA7n \xE1nh s\xE1ng c\u1EE7a m\xECnh",
        "C\xF3 ch\xED th\xEC n\xEAn \u2014 \xFD ch\xED kh\xF4ng m\u1EDF \u0111\u01B0\u1EDDng m\u1EDBi m\xE0 m\u1EDF m\u1EAFt \u0111\u1EC3 th\u1EA5y \u0111\u01B0\u1EDDng v\u1ED1n \u0111\xE3 c\xF3",
        "Kh\xF4ng th\u1EA7y \u0111\u1ED1 m\xE0y l\xE0m n\xEAn \u2014 s\u1EF1 khi\xEAm t\u1ED1n tr\u01B0\u1EDBc ng\u01B0\u1EDDi \u0111i tr\u01B0\u1EDBc l\xE0 c\u1EEDa c\u1EE7a s\u1EF1 t\u1EF1 do",
        "H\u1ECDc \u0103n h\u1ECDc n\xF3i h\u1ECDc g\xF3i h\u1ECDc m\u1EDF \u2014 s\u1ED1ng l\xE0 h\u1ECDc c\xE1ch c\u1EA7m v\xE0 h\u1ECDc c\xE1ch bu\xF4ng",
        "\u0110\u01B0\u1EDDng d\xE0i m\u1EDBi bi\u1EBFt ng\u1EF1a hay \u2014 \u0111\u1EEBng v\u1ED9i k\u1EBFt lu\u1EADn v\u1EC1 ai \u0111\xF3 \u1EDF kho\u1EA3ng c\xE1ch c\u1EE7a m\u1ED9t bu\u1ED5i s\xE1ng",
        "Thu\u1EADn bu\u1ED3m xu\xF4i gi\xF3 \u2014 c\u0169ng \u0111\u1EEBng qu\xEAn r\u1EB1ng thu\u1EADn gi\xF3 kh\xF4ng ph\u1EA3i l\xE0 b\xE0i ki\u1EC3m duy nh\u1EA5t c\u1EE7a ng\u01B0\u1EDDi l\xE1i",
        "\u0110\u1EA5t l\xE0nh chim \u0111\u1EADu \u2014 n\u01A1i n\xE0o t\xE2m \u0111\u01B0\u1EE3c ph\xE9p h\u1EA1 xu\u1ED1ng b\xECnh y\xEAn n\u01A1i \u1EA5y th\xE0nh nh\xE0"
      ].join("\u3000")
    },
    china: {
      id: "china",
      name: "China",
      roof: "./roof-china.png",
      buttonIcon: "./selector-china.png",
      writing: "vertical",
      eyebrowNative: "\u7F18\u5206",
      eyebrowRoman: "Yu\xE1nf\xE8n",
      eyebrow: "A destined meeting",
      title: "China \u2014 golden courtyards, silk-road myths, roofs that refuse gravity",
      aside: "Wander forbidden gardens, painted eaves, and stories older than the maps that tried to hold them.",
      cloth: [
        "\u8BFB\u4E07\u5377\u4E66\u4E0D\u5982\u884C\u4E07\u91CC\u8DEF\u2014\u2014\u800C\u771F\u6B63\u7684\u667A\u8005\u662F\u5148\u628A\u4E66\u8BFB\u8FDB\u5FC3\u91CC\u518D\u628A\u8DEF\u8D70\u6210\u81EA\u5DF1\u7684\u7B54\u6848",
        "\u5C71\u9AD8\u6C34\u957F\u8DEF\u5728\u811A\u4E0B\u2014\u2014\u4F60\u4F1A\u53D1\u73B0\u56F0\u4F4F\u4F60\u7684\u4ECE\u6765\u4E0D\u662F\u5C71\u4E0E\u6C34\u800C\u662F\u4F60\u505C\u4E0B\u6765\u7684\u501F\u53E3",
        "\u6D77\u5230\u65E0\u8FB9\u5929\u4F5C\u5CB8\u2014\u2014\u8FB9\u754C\u5F80\u5F80\u662F\u60F3\u8C61\u529B\u7684\u7EC8\u70B9\u800C\u4E0D\u662F\u4E16\u754C\u7684\u7EC8\u70B9",
        "\u884C\u5230\u6C34\u7A77\u5904\u5750\u770B\u4E91\u8D77\u65F6\u2014\u2014\u5C3D\u5934\u5E76\u975E\u7EDD\u5883\u53EA\u662F\u53E6\u4E00\u79CD\u5F00\u59CB\u5728\u5B89\u9759\u91CC\u73B0\u8EAB",
        "\u5343\u91CC\u4E4B\u884C\u59CB\u4E8E\u8DB3\u4E0B\u2014\u2014\u6700\u96BE\u7684\u4E00\u6B65\u4E0D\u662F\u6700\u540E\u4E00\u6B65\u800C\u662F\u4F60\u7EC8\u4E8E\u613F\u610F\u8FC8\u51FA\u7684\u7B2C\u4E00\u6B65",
        "\u4E16\u754C\u662F\u4E00\u672C\u4E66\u4E0D\u65C5\u884C\u7684\u4EBA\u53EA\u8BFB\u4E86\u4E00\u9875\u2014\u2014\u800C\u53EA\u8D70\u4E0D\u601D\u7D22\u7684\u4EBA\u7FFB\u4E86\u5F88\u591A\u9875\u5374\u4EC0\u4E48\u4E5F\u6CA1\u8BFB\u61C2",
        "\u8239\u505C\u5728\u6E2F\u6E7E\u91CC\u6700\u5B89\u5168\u5374\u4E0D\u662F\u9020\u8239\u7684\u76EE\u7684\u2014\u2014\u8212\u9002\u662F\u6682\u505C\u4E0D\u662F\u5F52\u5BBF",
        "\u4EBA\u751F\u8981\u4E48\u5927\u80C6\u5192\u9669\u8981\u4E48\u5728\u5B89\u5168\u548C\u9057\u61BE\u4E4B\u95F4\u53CD\u590D\u6743\u8861\u6700\u7EC8\u4E24\u5934\u843D\u7A7A",
        "\u771F\u6B63\u7684\u53D1\u73B0\u4E4B\u65C5\u4E0D\u5728\u4E8E\u5BFB\u627E\u65B0\u98CE\u666F\u800C\u5728\u4E8E\u62E5\u6709\u65B0\u773C\u775B\u2014\u2014\u540C\u4E00\u7247\u5929\u7A7A\u6362\u4E86\u5FC3\u5883\u4FBF\u662F\u65B0\u4E16\u754C",
        "\u6BCF\u5E74\u53BB\u4E00\u4E2A\u4ECE\u672A\u53BB\u8FC7\u7684\u5730\u65B9\u2014\u2014\u4E0D\u662F\u4E3A\u4E86\u6536\u96C6\u5730\u540D\u800C\u662F\u4E3A\u4E86\u8BA9\u719F\u6089\u7684\u81EA\u5DF1\u611F\u5230\u964C\u751F",
        "\u79BB\u5F00\u6D77\u5CB8\u624D\u770B\u5F97\u89C1\u65B0\u7684\u6D77\u6D0B\u2014\u2014\u6050\u60E7\u5E38\u6253\u626E\u6210\u8C28\u614E\u8BA9\u4F60\u628A\u5CB8\u8FB9\u8BEF\u8BA4\u4F5C\u8FDC\u65B9",
        "\u65C5\u884C\u8BA9\u4EBA\u8C26\u900A\u56E0\u4E3A\u770B\u89C1\u81EA\u5DF1\u6709\u591A\u4E48\u6E3A\u5C0F\u2014\u2014\u6E3A\u5C0F\u4E0D\u662F\u7F9E\u8FB1\u800C\u662F\u56DE\u5230\u771F\u5B9E\u6BD4\u4F8B\u7684\u5F00\u59CB",
        "\u6700\u597D\u7684\u65F6\u523B\u662F\u8E0F\u5165\u672A\u77E5\u4E4B\u5730\u2014\u2014\u56E0\u4E3A\u90A3\u65F6\u4F60\u6682\u4E0D\u88AB\u65E7\u6545\u4E8B\u5B9A\u4E49",
        "\u65C5\u884C\u5148\u593A\u53BB\u4F60\u7684\u8A00\u8BED\u518D\u628A\u4F60\u53D8\u6210\u8BF4\u4E66\u4EBA\u2014\u2014\u6C89\u9ED8\u662F\u7406\u89E3\u7684\u623F\u95F4\u8BDD\u8BED\u662F\u4EE5\u540E\u624D\u6253\u5F00\u7684\u95E8",
        "\u4E0E\u5176\u62B5\u8FBE\u4E0D\u5982\u597D\u597D\u8D76\u8DEF\u2014\u2014\u62B5\u8FBE\u662F\u5730\u56FE\u4E0A\u7684\u70B9\u8D76\u8DEF\u624D\u662F\u751F\u547D\u672C\u8EAB",
        "\u5FC3\u4E4B\u6240\u5411\u7D20\u5C65\u4EE5\u5F80\u2014\u2014\u65B9\u5411\u5BF9\u4E86\u811A\u6B65\u6162\u4E00\u70B9\u4E5F\u4ECD\u7136\u5728\u524D\u8FDB",
        "\u957F\u98CE\u7834\u6D6A\u4F1A\u6709\u65F6\u76F4\u6302\u4E91\u5E06\u6D4E\u6CA7\u6D77\u2014\u2014\u65F6\u8FD0\u4F1A\u6765\u4F46\u5E06\u5FC5\u987B\u4E8B\u5148\u6302\u597D",
        "\u613F\u4F60\u7684\u811A\u6B65\u6BD4\u76EE\u5149\u8D70\u5F97\u66F4\u8FDC\u2014\u2014\u770B\u89C1\u662F\u5F00\u59CB\u62B5\u8FBE\u662F\u8D23\u4EFB"
      ].join("\u3000")
    },
    japan: {
      id: "japan",
      name: "Japan",
      roof: "./roof-japan.png",
      buttonIcon: "./selector-japan.png",
      writing: "vertical",
      eyebrowNative: "\u4E00\u671F\u4E00\u4F1A",
      eyebrowRoman: "Ichigo ichie",
      eyebrow: "One time, one meeting",
      title: "Japan \u2014 red eaves in the mist, stone paths, and patience as architecture",
      aside: "Pass under vermilion gates, cedar shade, and rooms where silence is part of the design.",
      cloth: [
        "\u65C5\u306F\u5230\u7740\u3067\u306F\u306A\u304F\u9053\u305D\u306E\u3082\u306E\u3060\u2014\u2014\u5230\u7740\u3092\u6025\u3050\u8005\u306F\u9053\u304C\u4E0E\u3048\u308B\u667A\u6167\u3092\u53D7\u3051\u53D6\u308B\u4F59\u88D5\u3092\u5931\u3046",
        "\u9060\u304F\u3078\u884C\u3051\u3070\u81EA\u5206\u306B\u51FA\u4F1A\u3046\u2014\u2014\u3060\u304C\u305D\u306E\u81EA\u5206\u306F\u65E5\u5E38\u306E\u4EEE\u9762\u3092\u8131\u3044\u3060\u3042\u3068\u306B\u3060\u3051\u59FF\u3092\u898B\u305B\u308B",
        "\u8FF7\u3046\u8005\u3059\u3079\u3066\u304C\u5931\u308F\u308C\u308B\u308F\u3051\u3067\u306F\u306A\u3044\u2014\u2014\u8FF7\u3044\u3068\u306F\u307E\u3060\u9078\u3076\u81EA\u7531\u304C\u6B8B\u3063\u3066\u3044\u308B\u8A3C\u62E0\u3067\u3082\u3042\u308B",
        "\u4EBA\u751F\u3092\u9003\u308C\u308B\u305F\u3081\u3067\u306F\u306A\u304F\u4EBA\u751F\u306B\u9003\u3052\u3089\u308C\u306A\u3044\u305F\u3081\u306B\u65C5\u3092\u3059\u308B\u2014\u2014\u9003\u3052\u5834\u306E\u306A\u3044\u5834\u6240\u3067\u672C\u6C17\u306E\u751F\u304C\u59CB\u307E\u308B",
        "\u6E2F\u306B\u3044\u308C\u3070\u8239\u306F\u5B89\u5168\u3060\u304C\u305D\u308C\u3067\u306F\u8239\u3092\u9020\u3063\u305F\u610F\u5473\u304C\u306A\u3044\u2014\u2014\u5B89\u5168\u306F\u6761\u4EF6\u3067\u3042\u308A\u76EE\u7684\u3067\u306F\u306A\u3044",
        "\u4E16\u754C\u306F\u4E00\u518A\u306E\u672C\u3060\u65C5\u3092\u305B\u306C\u8005\u306F\u305F\u3060\u4E00\u9801\u3092\u8AAD\u3080\u306E\u307F\u2014\u2014\u3057\u304B\u3057\u8AAD\u3093\u3067\u601D\u7D22\u305B\u306C\u8005\u306F\u9801\u3092\u3081\u304F\u3063\u3066\u3082\u7A7A\u767D\u306E\u307E\u307E",
        "\u5192\u967A\u306F\u305D\u308C\u81EA\u4F53\u304C\u4FA1\u5024\u3067\u3042\u308B\u2014\u2014\u7D50\u679C\u304C\u7D04\u675F\u3055\u308C\u306A\u304F\u3066\u3082\u52C7\u6C17\u306F\u3059\u3067\u306B\u5909\u5316\u3092\u8D77\u3053\u3057\u3066\u3044\u308B",
        "\u65C5\u3092\u3059\u308B\u3053\u3068\u306F\u751F\u304D\u308B\u3053\u3068\u3060\u2014\u2014\u79FB\u52D5\u3067\u306F\u306A\u304F\u6CE8\u610F\u3092\u79FB\u3059\u3053\u3068\u3053\u305D\u304C\u65C5\u306E\u672C\u8CEA\u3060",
        "\u4ED5\u4E8B\u306F\u61D0\u3092\u6E80\u305F\u3057\u5192\u967A\u306F\u9B42\u3092\u6E80\u305F\u3059\u2014\u2014\u7247\u65B9\u3060\u3051\u3067\u306F\u4EBA\u9593\u306F\u98E2\u3048\u308B",
        "\u884C\u304F\u3068\u3053\u308D\u3078\u306F\u5FC3\u3092\u8FBC\u3081\u3066\u884C\u3051\u2014\u2014\u534A\u8EAB\u3067\u6B69\u304F\u5834\u6240\u306F\u3069\u3053\u307E\u3067\u884C\u3063\u3066\u3082\u4ED6\u4EBA\u306E\u571F\u5730\u306E\u307E\u307E\u3060",
        "\u771F\u306E\u767A\u898B\u306E\u65C5\u306F\u65B0\u3057\u3044\u666F\u8272\u3092\u6C42\u3081\u308B\u3053\u3068\u3067\u306F\u306A\u304F\u65B0\u3057\u3044\u76EE\u3092\u6301\u3064\u3053\u3068\u3060\u2014\u2014\u76EE\u304C\u5909\u308F\u308C\u3070\u53E4\u8DEF\u3082\u521D\u898B\u306B\u306A\u308B",
        "\u4EBA\u751F\u306F\u5927\u80C6\u306A\u5192\u967A\u3067\u306A\u3051\u308C\u3070\u4F55\u3082\u306E\u3067\u3082\u306A\u3044\u2014\u2014\u6050\u308C\u3066\u52D5\u304B\u306C\u6642\u9593\u306F\u98A8\u666F\u3067\u3082\u7269\u8A9E\u3067\u3082\u306A\u3044",
        "\u65C5\u306F\u4EBA\u3092\u8B19\u865A\u306B\u3059\u308B\u4E16\u754C\u306E\u5E83\u3055\u3092\u77E5\u308B\u304B\u3089\u2014\u2014\u8B19\u865A\u306F\u81EA\u5206\u3092\u5C0F\u3055\u304F\u3059\u308B\u306E\u3067\u306A\u304F\u6B63\u3057\u3044\u5927\u304D\u3055\u306B\u623B\u3059",
        "\u5CB8\u3092\u898B\u5931\u3046\u52C7\u6C17\u306A\u304F\u3057\u3066\u65B0\u3057\u3044\u6D77\u306F\u898B\u3064\u304B\u3089\u306A\u3044\u2014\u2014\u306A\u3058\u307F\u306E\u5CB8\u8FBA\u306F\u3057\u3070\u3057\u3070\u6ABB\u306E\u5F62\u3092\u3057\u3066\u3044\u308B",
        "\u4E0A\u624B\u306B\u65C5\u3092\u3059\u308B\u3053\u3068\u304C\u5230\u7740\u3059\u308B\u3053\u3068\u306B\u52DD\u308B\u2014\u2014\u7F8E\u3057\u3044\u5230\u7740\u306F\u7F8E\u3057\u3044\u9014\u4E2D\u304B\u3089\u3057\u304B\u751F\u307E\u308C\u306A\u3044",
        "\u5E74\u306B\u4E00\u5EA6\u306F\u884C\u3063\u305F\u3053\u3068\u306E\u306A\u3044\u5834\u6240\u3078\u884C\u3051\u2014\u2014\u672A\u77E5\u306F\u624D\u80FD\u3092\u935B\u3048\u308B\u306E\u3067\u306F\u306A\u304F\u611F\u53D7\u6027\u3092\u8607\u3089\u305B\u308B",
        "\u672A\u77E5\u306E\u5730\u3078\u767A\u3064\u77AC\u9593\u3053\u305D\u4EBA\u751F\u3067\u6700\u3082\u559C\u3070\u3057\u3044\u2014\u2014\u305D\u306E\u77AC\u9593\u3042\u306A\u305F\u306F\u53EF\u80FD\u6027\u305D\u306E\u3082\u306E\u306B\u306A\u308B",
        "\u65C5\u306F\u8A00\u8449\u3092\u596A\u3044\u305D\u3057\u3066\u8A9E\u308A\u90E8\u306B\u3059\u308B\u2014\u2014\u307E\u305A\u6C88\u9ED9\u306B\u8010\u3048\u3089\u308C\u308B\u8005\u3060\u3051\u304C\u672C\u5F53\u306E\u7269\u8A9E\u3092\u6301\u3066\u308B"
      ].join("\u3000")
    },
    // 1 — Kazakhstan (yurt)
    kazakhstan: {
      id: "kazakhstan",
      name: "Kazakhstan",
      roof: "./roof-kazakhstan.png",
      buttonIcon: "./selector-kazakhstan.png",
      writing: "horizontal",
      gridW: 42,
      font: '"JetBrains Mono", "PT Serif", "Georgia", "Times New Roman", serif',
      eyebrowNative: "\u0416\u043E\u043B",
      eyebrowRoman: "Jol",
      eyebrow: "The open road",
      title: "Kazakhstan \u2014 steppe wind, shanyrak light, and a home that moves with you",
      aside: "Cross grass without edge, warm felt interiors, and patterns that outrun every border.",
      cloth: [
        "\u0416\u043E\u043B \u0430\u043B\u044B\u0441 \u0431\u043E\u043B\u0441\u0430 \u0434\u0430 \u0436\u04AF\u0440\u0435\u043A \u0436\u0430\u049B\u044B\u043D \u2014 \u049B\u0430\u0448\u044B\u049B\u0442\u044B\u049B \u0442\u0435\u043A \u0434\u0435\u043D\u0435\u043D\u0456 \u0441\u044B\u043D\u0430\u0439\u0434\u044B \u0436\u04AF\u0440\u0435\u043A\u0442\u0456 \u0435\u043C\u0435\u0441",
        "\u041A\u04E9\u043A \u0430\u0441\u043F\u0430\u043D\u043D\u044B\u04A3 \u0430\u0441\u0442\u044B\u043D\u0434\u0430 \u0431\u04D9\u0440\u0456 \u043C\u04AF\u043C\u043A\u0456\u043D \u2014 \u0448\u0435\u043A\u0430\u0440\u0430 \u043A\u04E9\u0431\u0456\u043D\u0435\u0441\u0435 \u043A\u0430\u0440\u0442\u0430\u0434\u0430 \u0493\u0430\u043D\u0430 \u0431\u0430\u0440 \u0430\u043B \u043E\u0439\u0434\u0430 \u0435\u043C\u0435\u0441",
        "\u0416\u0435\u043B \u0436\u044B\u0440\u043B\u0430\u0439\u0434\u044B \u0434\u0430\u043B\u0430\u0434\u0430 \u2014 \u0442\u044B\u04A3\u0434\u0430\u0439 \u0431\u0456\u043B\u0433\u0435\u043D \u0430\u0434\u0430\u043C\u0493\u0430 \u0436\u0435\u043B \u0435\u0441\u043A\u0435\u0440\u0442\u0443 \u0435\u043C\u0435\u0441 \u04D9\u043D \u0431\u043E\u043B\u0430\u0434\u044B",
        "\u0428\u0430\u04A3\u044B\u0440\u0430\u049B \u0430\u0441\u0442\u044B\u043D\u0434\u0430 \u0436\u044B\u043B\u0443 \u0431\u0430\u0440 \u2014 \u04AF\u0439 \u0434\u0435\u0433\u0435\u043D \u049B\u0430\u0431\u044B\u0440\u0493\u0430 \u0435\u043C\u0435\u0441 \u0431\u0456\u0440-\u0431\u0456\u0440\u0456\u043D \u0441\u0430\u049B\u0442\u0430\u0439\u0442\u044B\u043D \u0448\u0435\u04A3\u0431\u0435\u0440",
        "\u04B0\u0437\u0430\u049B \u0436\u043E\u043B \u2014 \u04B1\u043B\u044B \u0442\u04D9\u0436\u0456\u0440\u0438\u0431\u0435 \u2014 \u049B\u044B\u0441\u049B\u0430 \u0436\u043E\u043B \u044B\u04A3\u0493\u0430\u0439\u043B\u044B \u0431\u0456\u0440\u0430\u049B \u0442\u0435\u0440\u0435\u04A3 \u04E9\u0437\u0433\u0435\u0440\u0456\u0441 \u04D9\u043A\u0435\u043B\u043C\u0435\u0439\u0434\u0456",
        "\u0414\u0430\u043B\u0430 \u043A\u0435\u04A3 \u2014 \u043E\u0439 \u0434\u0430 \u043A\u0435\u04A3 \u2014 \u043A\u0435\u04A3\u0456\u0441\u0442\u0456\u043A \u043A\u04E9\u0440\u0433\u0435\u043D \u0430\u0434\u0430\u043C \u043A\u0456\u0448\u043A\u0435\u043D\u0442\u0430\u0439 \u049B\u043E\u0440\u049B\u044B\u043D\u044B\u0448\u049B\u0430 \u0441\u044B\u0439\u043C\u0430\u0439\u0434\u044B",
        "\u041A\u04E9\u0448\u043F\u0435\u043D\u0434\u0456 \u0436\u0430\u043D \u0435\u0448\u049B\u0430\u0448\u0430\u043D \u0442\u043E\u049B\u0442\u0430\u043C\u0430\u0439\u0434\u044B \u2014 \u0442\u043E\u049B\u0442\u0430\u0439\u0442\u044B\u043D \u0436\u0435\u0440 \u0431\u043E\u043B\u0441\u0430 \u043E\u043B \u0434\u0435\u043C\u0430\u043B\u044B\u0441 \u0442\u043E\u049B\u0442\u0430\u0443 \u0435\u043C\u0435\u0441",
        "\u0416\u04B1\u043B\u0434\u044B\u0437\u0434\u0430\u0440 \u0436\u043E\u043B \u043A\u04E9\u0440\u0441\u0435\u0442\u0435\u0434\u0456 \u2014 \u049B\u0430\u0440\u0430\u04A3\u0493\u044B\u0434\u0430 \u0436\u04AF\u0440\u0433\u0435\u043D\u0434\u0435 \u0493\u0430\u043D\u0430 \u0436\u0430\u0440\u044B\u049B\u0442\u044B\u04A3 \u049B\u04B1\u043D\u044B\u043D \u0442\u04AF\u0441\u0456\u043D\u0435\u0441\u0456\u04A3",
        "\u049A\u043E\u043D\u0430\u049B\u0436\u0430\u0439\u043B\u044B\u049B \u2014 \u0435\u04A3 \u04AF\u043B\u043A\u0435\u043D \u0431\u0430\u0439\u043B\u044B\u049B \u2014 \u0431\u0435\u0440\u0443 \u0430\u0440\u049B\u044B\u043B\u044B \u043A\u0435\u0434\u0435\u0439\u043B\u0435\u043D\u0431\u0435\u0439\u0441\u0456\u04A3 \u049B\u0430\u0439\u0442\u0430 \u0442\u043E\u043B\u0493\u0430\u0441\u044B\u04A3",
        "\u04D8\u0440 \u0442\u0430\u04A3 \u0436\u0430\u04A3\u0430 \u0431\u0430\u0441\u0442\u0430\u043C\u0430 \u2014 \u043A\u0435\u0448\u0435\u0433\u0456 \u049B\u0430\u0442\u0435 \u0431\u04AF\u0433\u0456\u043D\u0433\u0456 \u0442\u0430\u04A3\u0434\u044B \u04B1\u0440\u043B\u0430\u0439 \u0430\u043B\u043C\u0430\u0439\u0434\u044B \u0435\u0433\u0435\u0440 \u0441\u0435\u043D \u0440\u04B1\u049B\u0441\u0430\u0442 \u0431\u0435\u0440\u043C\u0435\u0441\u0435\u04A3",
        "\u0410\u0442\u0442\u044B\u04A3 \u0442\u04B1\u044F\u0493\u044B \u0436\u0435\u0440\u0434\u0456 \u043E\u044F\u0442\u0430\u0434\u044B \u2014 \u04D9\u0440\u0435\u043A\u0435\u0442\u0441\u0456\u0437 \u043D\u0438\u0435\u0442 \u0436\u0435\u0440\u0434\u0456 \u0434\u0435 \u0436\u0430\u043D\u0434\u044B \u0434\u0430 \u043E\u044F\u0442\u043F\u0430\u0439\u0434\u044B",
        "\u0428\u0430\u0439 \u044B\u0441\u0442\u044B\u049B \u0431\u043E\u043B\u0441\u044B\u043D \u0436\u04AF\u0440\u0435\u043A \u0442\u0435 \u2014 \u0436\u044B\u043B\u044B \u0441\u04E9\u0437 \u0441\u0443\u044B\u049B \u0441\u0430\u043F\u0430\u0440\u0434\u044B \u049B\u044B\u0441\u049B\u0430\u0440\u0442\u0430\u0434\u044B",
        "\u0422\u0430\u0443 \u0430\u043B\u044B\u0441 \u043A\u04E9\u0440\u0456\u043D\u0441\u0435 \u0434\u0435 \u0436\u0435\u0442\u0435\u0440\u0441\u0456\u04A3 \u2014 \u0430\u043B\u044B\u0441\u0442\u044B\u049B \u043A\u04E9\u0437\u0434\u0456\u04A3 \u0430\u043B\u0434\u0430\u0443\u044B \u0430\u043B \u0430\u0434\u044B\u043C \u0448\u044B\u043D\u0430\u0439\u044B \u04E9\u043B\u0448\u0435\u043C",
        "\u04AE\u0439\u0456\u04A3 \u049B\u0430\u0439\u0434\u0430 \u0431\u043E\u043B\u0441\u0430 \u0434\u0430 \u043A\u04E9\u043A \u0430\u0441\u043F\u0430\u043D \u0431\u0456\u0440 \u2014 \u0436\u0435\u0440 \u04E9\u0437\u0433\u0435\u0440\u0441\u0435 \u0434\u0435 \u0448\u044B\u043D\u0430\u0439\u044B\u043B\u044B\u049B \u0441\u043E\u043B \u043A\u04AF\u0439\u0456 \u049B\u0430\u043B\u0430\u0434\u044B",
        "\u0416\u0456\u0431\u0435\u043A\u0442\u0435\u0439 \u0436\u0435\u043B \u0435\u0440\u0442\u0435\u04A3\u0434\u0456 \u04D9\u043A\u0435\u043B\u0435\u0434\u0456 \u2014 \u0435\u0440\u0442\u0435\u04A3\u0434\u0456 \u043A\u04AF\u0442\u0443 \u0435\u043C\u0435\u0441 \u043E\u0493\u0430\u043D \u043E\u0440\u044B\u043D \u049B\u0430\u043B\u0434\u044B\u0440\u0443 \u043A\u0435\u0440\u0435\u043A",
        "\u0421\u0430\u043F\u0430\u0440 \u2014 \u0436\u0430\u043D\u043D\u044B\u04A3 \u0430\u0439\u043D\u0430\u0441\u044B \u2014 \u0436\u043E\u043B \u0441\u0435\u043D\u0456 \u043A\u04E9\u0440\u0441\u0435\u0442\u043F\u0435\u0439\u0434\u0456 \u0441\u0435\u043D \u0436\u043E\u043B\u0434\u0430 \u04E9\u0437\u0456\u04A3\u0434\u0456 \u043A\u04E9\u0440\u0435\u0441\u0456\u04A3",
        "\u049A\u0430\u0434\u0430\u043C \u0441\u0430\u0439\u044B\u043D \u0436\u0430\u04A3\u0430 \u04D9\u043D \u2014 \u0431\u0456\u0440 \u04D9\u043D\u0433\u0435 \u0436\u0430\u0431\u044B\u0441\u044B\u043F \u049B\u0430\u043B\u043C\u0430\u0441\u0430\u04A3 \u0493\u0430\u043D\u0430 \u04E9\u043C\u0456\u0440 \u04D9\u0443\u0435\u043D\u0433\u0435 \u0430\u0439\u043D\u0430\u043B\u0430\u0434\u044B",
        "\u041A\u04E9\u043A\u0442\u0435\u043C\u0433\u0456 \u0436\u0435\u043B \u0435\u0440\u043A\u0456\u043D\u0434\u0456\u043A \u04D9\u043A\u0435\u043B\u0435\u0434\u0456 \u2014 \u0435\u0440\u043A\u0456\u043D\u0434\u0456\u043A \u0441\u044B\u0440\u0442\u049B\u044B \u0430\u0448\u044B\u049B \u0436\u0435\u0440 \u0435\u043C\u0435\u0441 \u0456\u0448\u043A\u0456 \u0440\u04B1\u049B\u0441\u0430\u0442"
      ].join("\u3000")
    },
    // 2 — Russia (terem)
    russia: {
      id: "russia",
      name: "Russia",
      roof: "./roof-russia.png",
      buttonIcon: "./selector-russia.png",
      writing: "horizontal",
      gridW: 40,
      font: '"JetBrains Mono", "PT Serif", "Georgia", "Times New Roman", serif',
      eyebrowNative: "\u0421\u0443\u0434\u044C\u0431\u0430",
      eyebrowRoman: "Sud'ba",
      eyebrow: "A fated meeting",
      title: "Russia \u2014 painted terems, lace gables, and snow that keeps the stories",
      aside: "Step under carved eaves, bright courtyards, and rooms that still smell like pine and tea.",
      cloth: [
        "\u0414\u043E\u0440\u043E\u0433\u0430 \u0434\u043B\u0438\u043D\u043D\u0430\u044F \u2014 \u0434\u0443\u0448\u0430 \u043E\u0442\u043A\u0440\u044B\u0442\u0430\u044F: \u0437\u0430\u043A\u0440\u044B\u0442\u043E\u043C\u0443 \u0441\u0435\u0440\u0434\u0446\u0443 \u0434\u0430\u0436\u0435 \u043A\u043E\u0440\u043E\u0442\u043A\u0438\u0439 \u043F\u0443\u0442\u044C \u043A\u0430\u0436\u0435\u0442\u0441\u044F \u0447\u0443\u0436\u043E\u0439 \u0437\u0435\u043C\u043B\u0451\u0439",
        "\u041B\u0435\u0441 \u0448\u0443\u043C\u0438\u0442 \u0441\u0442\u0430\u0440\u044B\u043C\u0438 \u0441\u043A\u0430\u0437\u043A\u0430\u043C\u0438 \u2014 \u043A\u0442\u043E \u0443\u043C\u0435\u0435\u0442 \u0441\u043B\u0443\u0448\u0430\u0442\u044C \u0442\u043E\u0442 \u0441\u043B\u044B\u0448\u0438\u0442 \u043D\u0435 \u0448\u0443\u043C \u0430 \u043F\u0440\u0435\u0434\u0443\u043F\u0440\u0435\u0436\u0434\u0435\u043D\u0438\u0435 \u0438 \u0443\u0442\u0435\u0448\u0435\u043D\u0438\u0435 \u0441\u0440\u0430\u0437\u0443",
        "\u041F\u043E\u0434 \u0440\u0435\u0437\u043D\u044B\u043C \u043E\u043A\u043D\u043E\u043C \u0436\u0438\u0432\u0451\u0442 \u0441\u0432\u0435\u0442 \u2014 \u043A\u0440\u0430\u0441\u043E\u0442\u0430 \u0431\u0435\u0437 \u0442\u0435\u043F\u043B\u0430 \u044D\u0442\u043E \u0443\u0437\u043E\u0440 \u043D\u0430 \u0445\u043E\u043B\u043E\u0434\u0435",
        "\u0417\u0438\u043C\u0430 \u0443\u0447\u0438\u0442 \u0431\u0435\u0440\u0435\u0447\u044C \u0442\u0435\u043F\u043B\u043E \u2014 \u043D\u0435 \u0438\u0437 \u0441\u0442\u0440\u0430\u0445\u0430 \u043F\u0435\u0440\u0435\u0434 \u043C\u043E\u0440\u043E\u0437\u043E\u043C \u0430 \u0438\u0437 \u0443\u0432\u0430\u0436\u0435\u043D\u0438\u044F \u043A \u0442\u043E\u043C\u0443 \u0447\u0442\u043E \u0442\u0440\u0443\u0434\u043D\u043E \u0434\u043E\u0431\u044B\u0442\u044C",
        "\u0422\u0435\u0440\u0435\u043C \u043F\u043E\u043C\u043D\u0438\u0442 \u043F\u0435\u0441\u043D\u0438 \u2014 \u0441\u0442\u0435\u043D\u044B \u0445\u0440\u0430\u043D\u044F\u0442 \u043D\u0435 \u043A\u0430\u043C\u0435\u043D\u044C \u0430 \u0442\u043E \u0447\u0442\u043E \u0432 \u043D\u0438\u0445 \u043E\u0434\u043D\u0430\u0436\u0434\u044B \u0437\u0432\u0443\u0447\u0430\u043B\u043E \u0438\u0441\u043A\u0440\u0435\u043D\u043D\u0435",
        "\u0428\u0430\u0433 \u0437\u0430 \u0448\u0430\u0433\u043E\u043C \u2014 \u043A \u0441\u0438\u043D\u0435\u043C\u0443 \u043D\u0435\u0431\u0443: \u043D\u0435\u0431\u043E \u043D\u0435 \u0431\u043B\u0438\u0436\u0435 \u0434\u043B\u044F \u0441\u043F\u0435\u0448\u0430\u0449\u0438\u0445 \u043E\u043D\u043E \u0431\u043B\u0438\u0436\u0435 \u0434\u043B\u044F \u0432\u043D\u0438\u043C\u0430\u0442\u0435\u043B\u044C\u043D\u044B\u0445",
        "\u0427\u0430\u0439 \u0433\u043E\u0440\u044F\u0447\u0438\u0439 \u2014 \u043F\u0443\u0442\u044C \u043A\u043E\u0440\u043E\u0447\u0435: \u0433\u043E\u0441\u0442\u0435\u043F\u0440\u0438\u0438\u043C\u0441\u0442\u0432\u043E \u0441\u043E\u043A\u0440\u0430\u0449\u0430\u0435\u0442 \u0440\u0430\u0441\u0441\u0442\u043E\u044F\u043D\u0438\u0435 \u0431\u044B\u0441\u0442\u0440\u0435\u0435 \u043B\u043E\u0448\u0430\u0434\u0435\u0439",
        "\u0421\u043D\u0435\u0433 \u043F\u0438\u0448\u0435\u0442 \u0431\u0435\u043B\u044B\u0435 \u043F\u0438\u0441\u044C\u043C\u0430 \u2014 \u0442\u0438\u0448\u0438\u043D\u0430 \u0442\u043E\u0436\u0435 \u0440\u0435\u0447\u044C \u0435\u0441\u043B\u0438 \u0442\u044B \u043D\u0430\u0443\u0447\u0438\u043B\u0441\u044F \u0447\u0438\u0442\u0430\u0442\u044C \u043F\u0443\u0441\u0442\u043E\u0442\u0443",
        "\u0423\u0437\u043E\u0440\u044B \u043D\u0430 \u0434\u0435\u0440\u0435\u0432\u0435 \u2014 \u043A\u0430\u043A \u043C\u043E\u043B\u0438\u0442\u0432\u044B: \u0440\u0435\u043C\u0435\u0441\u043B\u043E \u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442\u0441\u044F \u0441\u0432\u044F\u0449\u0435\u043D\u043D\u044B\u043C \u043A\u043E\u0433\u0434\u0430 \u0432 \u043D\u0435\u0433\u043E \u0432\u043B\u043E\u0436\u0435\u043D\u0430 \u0434\u0443\u0448\u0430",
        "\u0414\u0430\u043B\u0435\u043A\u043E \u043B\u0438 \u0431\u043B\u0438\u0437\u043A\u043E \u2014 \u0438\u0434\u0438: \u0441\u043E\u043C\u043D\u0435\u043D\u0438\u0435 \u0438\u0437\u043C\u0435\u0440\u044F\u0435\u0442 \u0441\u0442\u0440\u0430\u0445 \u0430 \u0448\u0430\u0433 \u0438\u0437\u043C\u0435\u0440\u044F\u0435\u0442 \u0436\u0438\u0437\u043D\u044C",
        "\u0412\u0435\u0442\u0435\u0440 \u043D\u0435\u0441\u0451\u0442 \u043A\u043E\u043B\u043E\u043A\u043E\u043B\u044C\u043D\u044B\u0439 \u0437\u0432\u043E\u043D \u2014 \u0437\u043E\u0432 \u0441\u043B\u044B\u0448\u0435\u043D \u0442\u043E\u043B\u044C\u043A\u043E \u0442\u043E\u043C\u0443 \u043A\u0442\u043E \u0435\u0449\u0451 \u043D\u0435 \u0440\u0435\u0448\u0438\u043B \u0447\u0442\u043E \u0432\u0441\u0451 \u0443\u0436\u0435 \u0437\u043D\u0430\u0435\u0442",
        "\u0421\u043A\u0430\u0437\u043A\u0430 \u043D\u0430\u0447\u0438\u043D\u0430\u0435\u0442\u0441\u044F \u0441 \u043F\u043E\u0440\u043E\u0433\u0430 \u2014 \u0441\u0430\u043C\u043E\u0435 \u0442\u0440\u0443\u0434\u043D\u043E\u0435 \u043D\u0435 \u0447\u0443\u0434\u043E \u0432 \u043A\u043E\u043D\u0446\u0435 \u0430 \u0440\u0435\u0448\u0435\u043D\u0438\u0435 \u043F\u0435\u0440\u0435\u0441\u0442\u0443\u043F\u0438\u0442\u044C",
        "\u0420\u0435\u043A\u0430 \u0437\u043D\u0430\u0435\u0442 \u0432\u0441\u0435 \u0434\u043E\u0440\u043E\u0433\u0438 \u2014 \u043F\u043E\u0442\u043E\u043C\u0443 \u0447\u0442\u043E \u043D\u0438\u043A\u043E\u0433\u0434\u0430 \u043D\u0435 \u0441\u043F\u043E\u0440\u0438\u0442 \u0441 \u0431\u0435\u0440\u0435\u0433\u043E\u043C \u043E\u043D\u0430 \u043F\u0440\u043E\u0441\u0442\u043E \u043F\u0440\u043E\u0434\u043E\u043B\u0436\u0430\u0435\u0442 \u0431\u044B\u0442\u044C \u0440\u0435\u043A\u043E\u0439",
        "\u0412 \u0442\u0438\u0448\u0438\u043D\u0435 \u0441\u043B\u044B\u0448\u043D\u0435\u0435 \u0441\u0435\u0440\u0434\u0446\u0435 \u2014 \u0448\u0443\u043C \u043C\u0438\u0440\u0430 \u043D\u0435 \u0432\u0440\u0430\u0433 \u0442\u0438\u0448\u0438\u043D\u044B \u043E\u043D \u0432\u0441\u0435\u0433\u043E \u043B\u0438\u0448\u044C \u043F\u0440\u043E\u0432\u0435\u0440\u043A\u0430",
        "\u0414\u043E\u043C \u0442\u0430\u043C \u0433\u0434\u0435 \u0436\u0434\u0443\u0442 \u2014 \u0441\u0442\u0435\u043D\u044B \u043C\u043E\u0436\u043D\u043E \u043F\u043E\u0441\u0442\u0440\u043E\u0438\u0442\u044C \u0432\u0435\u0437\u0434\u0435 \u0430 \u043E\u0436\u0438\u0434\u0430\u043D\u0438\u0435 \u0441\u0442\u0440\u043E\u0438\u0442 \u0441\u043C\u044B\u0441\u043B",
        "\u041D\u043E\u0447\u044C \u043A\u043E\u0440\u043E\u0442\u043A\u0430 \u0443 \u043A\u043E\u0441\u0442\u0440\u0430 \u2014 \u043E\u0431\u0449\u043D\u043E\u0441\u0442\u044C \u043F\u0440\u0435\u0432\u0440\u0430\u0449\u0430\u0435\u0442 \u0442\u044C\u043C\u0443 \u0438\u0437 \u0443\u0433\u0440\u043E\u0437\u044B \u0432 \u043A\u043E\u043C\u043D\u0430\u0442\u0443 \u0434\u043B\u044F \u0438\u0441\u0442\u043E\u0440\u0438\u0439",
        "\u0417\u043E\u043B\u043E\u0442\u044B\u0435 \u043A\u0443\u043F\u043E\u043B\u0430 \u0432 \u0442\u0443\u043C\u0430\u043D\u0435 \u2014 \u0432\u0435\u0440\u0430 \u0432\u0438\u0434\u0438\u0442 \u0444\u043E\u0440\u043C\u0443 \u0434\u0430\u0436\u0435 \u043A\u043E\u0433\u0434\u0430 \u044F\u0441\u043D\u043E\u0441\u0442\u044C \u0435\u0449\u0451 \u043D\u0435 \u043F\u0440\u0438\u0448\u043B\u0430",
        "\u041F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u0435 \u043C\u0435\u043D\u044F\u0435\u0442 \u0432\u0437\u0433\u043B\u044F\u0434 \u2014 \u0438 \u0442\u043E\u043B\u044C\u043A\u043E \u0438\u0437\u043C\u0435\u043D\u0451\u043D\u043D\u044B\u043C \u0432\u0437\u0433\u043B\u044F\u0434\u043E\u043C \u0441\u0442\u043E\u0438\u0442 \u0432\u043E\u0437\u0432\u0440\u0430\u0449\u0430\u0442\u044C\u0441\u044F \u0434\u043E\u043C\u043E\u0439"
      ].join("\u3000")
    },
    // 3 — France (mansard)
    france: {
      id: "france",
      name: "France",
      roof: "./roof-france.png",
      buttonIcon: "./selector-france.png",
      writing: "horizontal",
      gridW: 42,
      font: '"JetBrains Mono", "PT Serif", "Georgia", "Times New Roman", serif',
      eyebrowNative: "Hasard",
      eyebrowRoman: "",
      eyebrow: "A fortunate chance",
      title: "France \u2014 slate mansards, iron cresting, and courtyards that teach lingering",
      aside: "Wander zinc roofs, caf\xE9 shadows, and streets where beauty is treated as a daily habit.",
      cloth: [
        "Le voyage forme la jeunesse \u2014 mais c'est le retour qui r\xE9v\xE8le ce que le chemin a vraiment chang\xE9",
        "Partir c'est mourir un peu \u2014 et rena\xEEtre un peu aussi d\xE8s que l'inconnu cesse d'\xEAtre \xE9tranger",
        "Il n'est pas de vent favorable pour celui qui ne sait o\xF9 il va \u2014 la boussole commence dans le d\xE9sir",
        "On ne d\xE9couvre pas de terre nouvelle sans consentir \xE0 perdre de vue le rivage \u2014 la peur du large est souvent la peur de soi",
        "Le bonheur est dans le chemin non dans le but \u2014 l'arriv\xE9e n'est qu'une pause dans une attention plus longue",
        "Voyager c'est apprendre \xE0 se taire \u2014 le silence d'une place \xE9trang\xE8re parle plus juste que mille souvenirs",
        "Les plus beaux voyages sont ceux qu'on n'a pas encore faits \u2014 l'attente aussi est une forme de d\xE9part",
        "Paris vaut bien une messe \u2014 mais une rue vaut parfois toute une religion si l'on sait regarder",
        "Rien ne se perd tout se transforme \u2014 surtout le voyageur qui croit rester le m\xEAme",
        "Il faut voyager pour apprendre \u2014 non les noms des lieux mais la mesure exacte de son ignorance",
        "Le monde est un livre et ceux qui ne voyagent pas n'en lisent qu'une page \u2014 encore faut-il lire vraiment",
        "La fl\xE2nerie est une science \u2014 marcher sans but peut \xEAtre le but le plus honn\xEAte",
        "Qui n'a pas voyag\xE9 n'a lu qu'une page \u2014 qui voyage sans s'\xE9tonner n'a tourn\xE9 que du papier",
        "Chaque d\xE9part est une promesse \u2014 chaque retour un examen de ce qu'on a tenu",
        "L'architecture est une musique fig\xE9e \u2014 les toits de zinc en sont la m\xE9lodie la plus patient",
        "Le hasard fait bien les choses \u2014 quand le c\u0153ur a d\xE9j\xE0 choisi de s'ouvrir",
        "Mieux vaut allumer une chandelle que maudire l'obscurit\xE9 \u2014 le voyageur porte sa propre lumi\xE8re",
        "La route est longue mais le c\u0153ur est l\xE9ger \u2014 pourvu qu'on accepte de ne pas tout comprendre d'avance"
      ].join("\u3000")
    },
    // 4 — India (dome)
    india: {
      id: "india",
      name: "India",
      roof: "./roof-india.png",
      buttonIcon: "./selector-india.png",
      writing: "horizontal",
      gridW: 40,
      font: '"JetBrains Mono", "Noto Sans Devanagari", "Kohinoor Devanagari", "Noto Serif Devanagari", "PT Serif", serif',
      eyebrowNative: "\u0938\u0902\u092F\u094B\u0917",
      eyebrowRoman: "Sanyog",
      eyebrow: "A destined meeting",
      title: "India \u2014 carved domes, temple bells, and courtyards heavy with marigold light",
      aside: "Pass under onion finials, sandstone shade, and stories that refuse a single ending.",
      cloth: [
        "\u092F\u093E\u0924\u094D\u0930\u093E \u0905\u0902\u0924 \u0928\u0939\u0940\u0902 \u0939\u0948 \u2014 \u091C\u094B \u0915\u0947\u0935\u0932 \u092E\u0902\u091C\u093C\u093F\u0932 \u0926\u0947\u0916\u0924\u093E \u0939\u0948 \u0935\u0939 \u0930\u093E\u0939 \u0915\u093E \u091C\u094D\u091E\u093E\u0928 \u0916\u094B \u0926\u0947\u0924\u093E \u0939\u0948",
        "\u0905\u0924\u093F\u0925\u093F \u0926\u0947\u0935\u094B \u092D\u0935 \u2014 \u092E\u0947\u0939\u092E\u093E\u0928 \u092E\u0947\u0902 \u0926\u0947\u0935\u0924\u093E \u0926\u0947\u0916\u0928\u093E \u0938\u093F\u0916\u093E\u0924\u093E \u0939\u0948 \u0915\u093F \u0918\u0930 \u0926\u0940\u0935\u093E\u0930 \u0928\u0939\u0940\u0902 \u0939\u0943\u0926\u092F \u0939\u0948",
        "\u0935\u0938\u0941\u0927\u0948\u0935 \u0915\u0941\u091F\u0941\u092E\u094D\u092C\u0915\u092E\u094D \u2014 \u0926\u0941\u0928\u093F\u092F\u093E \u090F\u0915 \u092A\u0930\u093F\u0935\u093E\u0930 \u0939\u0948 \u091C\u092C \u0926\u0943\u0937\u094D\u091F\u093F \u092D\u092F \u0938\u0947 \u092C\u0921\u093C\u0940 \u0939\u094B",
        "\u0927\u0930\u094D\u092E\u094B \u0930\u0915\u094D\u0937\u0924\u093F \u0930\u0915\u094D\u0937\u093F\u0924\u0903 \u2014 \u091C\u094B \u0938\u0924\u094D\u092F \u0915\u0940 \u0930\u0915\u094D\u0937\u093E \u0915\u0930\u0924\u093E \u0939\u0948 \u0938\u0924\u094D\u092F \u0909\u0938\u0915\u0940 \u0930\u0915\u094D\u0937\u093E \u0915\u0930\u0924\u093E \u0939\u0948",
        "\u0915\u0930\u094D\u092E\u0923\u094D\u092F\u0947\u0935\u093E\u0927\u093F\u0915\u093E\u0930\u0938\u094D\u0924\u0947 \u2014 \u092B\u0932 \u0915\u0940 \u091A\u093F\u0902\u0924\u093E \u091B\u094B\u0921\u093C\u094B \u0915\u0930\u094D\u092E \u092E\u0947\u0902 \u092A\u0942\u0930\u094D\u0923\u0924\u093E \u0922\u0942\u0901\u0922\u094B",
        "\u0938\u0924\u094D\u092F\u092E\u0947\u0935 \u091C\u092F\u0924\u0947 \u2014 \u091D\u0942\u0920 \u0924\u0947\u091C\u093C \u0926\u094C\u0921\u093C \u0938\u0915\u0924\u093E \u0939\u0948 \u092A\u0930 \u0905\u0902\u0924 \u092E\u0947\u0902 \u0938\u0924\u094D\u092F \u0939\u0940 \u0920\u0939\u0930\u0924\u093E \u0939\u0948",
        "\u0926\u0942\u0930 \u0915\u0947 \u0922\u094B\u0932 \u0938\u0941\u0939\u093E\u0935\u0928\u0947 \u2014 \u092A\u093E\u0938 \u0906\u0915\u0930 \u0939\u0940 \u092A\u0924\u093E \u091A\u0932\u0924\u093E \u0939\u0948 \u0915\u093F \u0938\u0902\u0917\u0940\u0924 \u0938\u091A \u0939\u0948 \u092F\u093E \u0938\u093F\u0930\u094D\u092B\u093C \u0917\u0942\u0901\u091C",
        "\u091C\u0948\u0938\u093E \u092C\u094B\u0913\u0917\u0947 \u0935\u0948\u0938\u093E \u0915\u093E\u091F\u094B\u0917\u0947 \u2014 \u092F\u093E\u0924\u094D\u0930\u093E \u092D\u0940 \u090F\u0915 \u092C\u0940\u091C \u0939\u0948 \u091C\u094B \u092D\u0940\u0924\u0930 \u0909\u0917\u0924\u093E \u0939\u0948",
        "\u092E\u0928 \u0915\u0947 \u0939\u093E\u0930\u0947 \u0939\u093E\u0930 \u0939\u0948 \u2014 \u0930\u093E\u0938\u094D\u0924\u093E \u0935\u0939\u0940 \u0906\u0938\u093E\u0928 \u0939\u094B\u0924\u093E \u0939\u0948 \u091C\u093F\u0938\u0947 \u0939\u0943\u0926\u092F \u0928\u0947 \u0938\u094D\u0935\u0940\u0915\u093E\u0930 \u0915\u093F\u092F\u093E",
        "\u0928\u0926\u0940 \u0915\u092D\u0940 \u092A\u0940\u091B\u0947 \u0928\u0939\u0940\u0902 \u092E\u0941\u0921\u093C\u0924\u0940 \u2014 \u092A\u094D\u0930\u0935\u093E\u0939 \u0938\u093F\u0916\u093E\u0924\u093E \u0939\u0948 \u0915\u093F \u0935\u093E\u092A\u0938\u0940 \u0926\u093F\u0936\u093E \u0928\u0939\u0940\u0902 \u0938\u093E\u0939\u0938 \u0939\u0948",
        "\u090F\u0915\u0924\u093E \u092E\u0947\u0902 \u092C\u0932 \u0939\u0948 \u2014 \u0905\u0915\u0947\u0932\u093E \u0926\u0940\u092F\u093E \u0939\u0935\u093E \u092E\u0947\u0902 \u092C\u0941\u091D\u0924\u093E \u0939\u0948 \u0926\u0940\u092A\u092E\u093E\u0932\u093E \u0928\u0939\u0940\u0902",
        "\u091C\u094D\u091E\u093E\u0928 \u0938\u0947 \u092C\u0921\u093C\u093E \u0915\u094B\u0908 \u0927\u0928 \u0928\u0939\u0940\u0902 \u2014 \u092A\u0930 \u092C\u093F\u0928\u093E \u092F\u093E\u0924\u094D\u0930\u093E \u0915\u093E \u091C\u094D\u091E\u093E\u0928 \u0905\u0927\u0942\u0930\u093E \u0930\u0939\u0924\u093E \u0939\u0948",
        "\u0938\u092E\u092F \u0938\u092C\u0915\u093E \u0907\u0932\u093E\u091C \u0939\u0948 \u2014 \u0927\u0948\u0930\u094D\u092F \u0935\u0939 \u0914\u0937\u0927\u093F \u0939\u0948 \u091C\u094B \u091C\u0932\u094D\u0926\u0940 \u0928\u0939\u0940\u0902 \u0926\u093F\u0916\u0924\u0940",
        "\u0906\u0939\u094D\u0935\u093E\u0928 \u0938\u0941\u0928\u094B \u092E\u0902\u0926\u093F\u0930 \u0915\u0940 \u0918\u0902\u091F\u0940 \u0915\u093E \u2014 \u0939\u0930 \u092F\u093E\u0924\u094D\u0930\u093E \u090F\u0915 \u092A\u094D\u0930\u093E\u0930\u094D\u0925\u0928\u093E \u0939\u0948 \u0905\u0917\u0930 \u0927\u094D\u092F\u093E\u0928 \u0939\u094B",
        "\u092A\u0930\u094D\u0935\u0924 \u090A\u0901\u091A\u093E \u0926\u093F\u0916\u0947 \u0924\u094B \u092D\u0940 \u091A\u0922\u093C\u094B \u2014 \u090A\u0901\u091A\u093E\u0908 \u0906\u0901\u0916 \u0915\u093E \u092D\u094D\u0930\u092E \u0915\u0926\u092E \u0938\u091A\u094D\u091A\u093E \u092E\u093E\u092A \u0939\u0948",
        "\u0905\u0902\u0927\u0947\u0930\u0947 \u092E\u0947\u0902 \u092D\u0940 \u0926\u0940\u092F\u093E \u091C\u0932\u093E\u0913 \u2014 \u092D\u092F \u0915\u094B \u0930\u094B\u0936\u0928\u0940 \u0938\u0947 \u091C\u0935\u093E\u092C \u0926\u094B \u0936\u092C\u094D\u0926\u094B\u0902 \u0938\u0947 \u0928\u0939\u0940\u0902",
        "\u0918\u0930 \u0935\u0939\u0940 \u091C\u0939\u093E\u0901 \u0938\u094D\u0935\u093E\u0917\u0924 \u0939\u094B \u2014 \u092A\u0924\u094D\u0925\u0930 \u0915\u0939\u0940\u0902 \u092D\u0940 \u0932\u0917\u093E \u0938\u0915\u0924\u0947 \u0939\u094B \u092A\u094D\u0930\u0924\u0940\u0915\u094D\u0937\u093E \u0905\u0930\u094D\u0925 \u092C\u0928\u093E\u0924\u0940 \u0939\u0948",
        "\u092F\u093E\u0924\u094D\u0930\u093E \u0926\u0943\u0937\u094D\u091F\u093F \u092C\u0926\u0932\u0924\u0940 \u0939\u0948 \u2014 \u0914\u0930 \u092C\u0926\u0932\u0940 \u0926\u0943\u0937\u094D\u091F\u093F \u0938\u0947 \u0939\u0940 \u0918\u0930 \u0932\u094C\u091F\u0928\u093E \u092F\u094B\u0917\u094D\u092F \u0939\u094B\u0924\u093E \u0939\u0948"
      ].join("\u3000")
    },
    // 5 — UK (thatch)
    uk: {
      id: "uk",
      name: "UK",
      roof: "./roof-uk.png",
      buttonIcon: "./selector-uk.png",
      writing: "horizontal",
      gridW: 42,
      font: '"JetBrains Mono", "PT Serif", "Georgia", "Times New Roman", serif',
      eyebrowNative: "Serendipity",
      eyebrowRoman: "",
      eyebrow: "A happy accident",
      title: "UK \u2014 thatched eaves, stone chimneys, and lanes that keep their secrets soft",
      aside: "Duck under reed roofs, garden gates, and weather that makes tea feel like a ceremony.",
      cloth: [
        "The journey is the destination \u2014 arrival is only a pause in a longer kind of attention",
        "Not all those who wander are lost \u2014 some are simply refusing a map that never fit",
        "A ship in harbour is safe but that is not what ships are built for \u2014 comfort is a berth not a life",
        "The world is a book and those who do not travel read only one page \u2014 and often skim that too",
        "Adventure is worthwhile in itself \u2014 even when the ending refuses to promise anything",
        "Leave the shore to find a new ocean \u2014 familiar coasts are sometimes cages wearing kindly names",
        "Travel makes you humble \u2014 not by shrinking you but by returning you to true scale",
        "Better to travel well than to arrive \u2014 a beautiful arrival is born only of a beautiful way",
        "Go once a year somewhere you have never been \u2014 unfamiliarity restores the senses more than novelty",
        "The best moment is stepping into the unknown \u2014 briefly you are not defined by old stories",
        "Home is where they wait for you \u2014 walls can be built anywhere waiting builds meaning",
        "Rain writes soft letters on thatch \u2014 weather is not an obstacle it is part of the sentence",
        "A chimney keeps the stories warm \u2014 smoke is memory leaving the room without forgetting it",
        "Footpaths remember more than roads \u2014 the slow way still knows how to teach",
        "Courage is a cup of tea before the storm \u2014 ordinary bravery often looks like staying kind",
        "Mist hides the hill then returns it \u2014 faith sees form before clarity arrives",
        "Do not measure a place by the weather \u2014 measure it by how you listen when the weather speaks",
        "Travel changes the eye \u2014 and only a changed eye is fit to come home again"
      ].join("\u3000")
    },
    // 6 — Norway (sod roof)
    norway: {
      id: "norway",
      name: "Norway",
      roof: "./roof-norway.png",
      buttonIcon: "./selector-norway.png",
      writing: "horizontal",
      gridW: 40,
      font: '"JetBrains Mono", "PT Serif", "Georgia", "Times New Roman", serif',
      eyebrowNative: "Vandring",
      eyebrowRoman: "",
      eyebrow: "A long walk",
      title: "Norway \u2014 grass roofs, fjord light, and cabins that borrow the hillside",
      aside: "Cross sod eaves, cold clear air, and silence wide enough to hear your own thinking.",
      cloth: [
        "Det er veien som er m\xE5let \u2014 ankomsten er bare et hvilested i en lengre oppmerksomhet",
        "Ut p\xE5 tur aldri sur \u2014 v\xE6ret er ikke fienden det er samtalepartneren",
        "Fjorden husker mer enn kartet \u2014 vannet l\xE6rer deg \xE5 b\xF8ye deg uten \xE5 bryte",
        "Et skip i havn er trygt men det er ikke derfor skip bygges \u2014 trygghet er kai ikke kurs",
        "Verden er en bok den som ikke reiser leser bare \xE9n side \u2014 og ofte uten \xE5 se",
        "G\xE5 dit du ikke har v\xE6rt \u2014 det ukjente gjenoppliver sansene mer enn det underholder",
        "Fjellene ser h\xF8ye ut til du tar steget \u2014 h\xF8yde er \xF8yets bedrag skrittet er m\xE5let",
        "Gras p\xE5 taket husker jorda \u2014 et hjem kan l\xE5ne landskapet uten \xE5 eie det",
        "Stillhet er ogs\xE5 tale \u2014 den som t\xE5ler roen h\xF8rer mer enn den som fyller den",
        "Nordlys skriver p\xE5 himmelen \u2014 skj\xF8nnhet trenger ikke forklaring bare vitne",
        "Ta med deg lyset inn i m\xF8rketiden \u2014 mot er ofte \xE5 holde varmen for andre",
        "En sti i sn\xF8en er en setning \u2014 hvert fotavtrykk er et ord du ikke kan ta tilbake",
        "Vinden renser mer enn den plager \u2014 hvis du lar den v\xE6re del av reisen",
        "Hjem er der noen venter \u2014 vegger kan reises overalt venting bygger mening",
        "Reis for \xE5 bli liten nok \u2014 ydmykhet er riktig st\xF8rrelse ikke selvutslettelse",
        "Det beste \xF8yeblikket er \xE5 tre inn i det ukjente \u2014 da er du midlertidig mulighet",
        "Kabinen er liten verdenen er stor \u2014 det er nettopp derfor kabinen trengs",
        "Reisen endrer blikket \u2014 og bare et endret blikk er verdig til \xE5 komme hjem"
      ].join("\u3000")
    },
    // 7 — Italy (duomo)
    italy: {
      id: "italy",
      name: "Italy",
      roof: "./roof-italy.png",
      buttonIcon: "./selector-italy.png",
      writing: "horizontal",
      gridW: 42,
      font: '"JetBrains Mono", "PT Serif", "Georgia", "Times New Roman", serif',
      eyebrowNative: "",
      eyebrowRoman: "",
      eyebrow: "\u4E2A\u4EBA\u7B80\u5386 \xB7 RESUME",
      title: "\u4E2A\u4EBA\u7F51\u7AD9",
      aside: "",
      cloth: [
        "Il viaggio non \xE8 l'arrivo \u2014 chi corre alla meta perde la sapienza che la strada offre piano",
        "Partire \xE8 un poco morire \u2014 e un poco rinascere quando l'estraneo smette di esserlo",
        "Una nave in porto \xE8 sicura ma non \xE8 per questo che si costruiscono le navi \u2014 il riposo non \xE8 la rotta",
        "Il mondo \xE8 un libro e chi non viaggia ne legge soltanto una pagina \u2014 e spesso di fretta",
        "Meglio viaggiare bene che arrivare \u2014 un bel ritorno nasce solo da un bel cammino",
        "Lascia la riva per vedere un altro mare \u2014 le coste familiari a volte sono gabbie gentili",
        "Il viaggio rende umili \u2014 non rimpicciolisce restituisce la misura vera",
        "La cupola ricorda il cielo \u2014 l'architettura \xE8 preghiera quando qualcuno ci ha messo l'anima",
        "La piazza insegna ad aspettare \u2014 il tempo italiano non \xE8 lento \xE8 presente",
        "Il destino bussa piano \u2014 lo sente solo chi non ha gi\xE0 deciso di sapere tutto",
        "Ogni anno vai dove non sei mai stato \u2014 l'ignoto non allena il talento risveglia i sensi",
        "Il momento pi\xF9 bello \xE8 entrare nell'ignoto \u2014 per un istante non sei la tua vecchia storia",
        "Casa \xE8 dove ti aspettano \u2014 i muri si alzano ovunque l'attesa costruisce il senso",
        "Il marmo parla se sai ascoltare \u2014 la pietra guarda pi\xF9 a lungo di chi passa di corsa",
        "Il caff\xE8 abbrevia la strada \u2014 l'ospitalit\xE0 riduce le distanze pi\xF9 dei cavalli",
        "La nebbia nasconde poi restituisce \u2014 la fede vede la forma prima che arrivi la chiarezza",
        "Cammina con il cuore intero \u2014 un luogo percorso a met\xE0 resta terra di altri",
        "Il viaggio cambia lo sguardo \u2014 e solo con uno sguardo cambiato vale la pena tornare"
      ].join("\u3000")
    },
    // 8 — USA (shingle gable)
    usa: {
      id: "usa",
      name: "USA",
      roof: "./roof-usa.png",
      buttonIcon: "./selector-usa.png",
      writing: "horizontal",
      gridW: 42,
      font: '"JetBrains Mono", "PT Serif", "Georgia", "Times New Roman", serif',
      eyebrowNative: "Happenstance",
      eyebrowRoman: "",
      eyebrow: "A lucky turn",
      title: "USA \u2014 shingled gables, brick chimneys, and porches that keep the afternoon",
      aside: "Pass under dormer light, warm clapboard, and streets that still believe in an open door.",
      cloth: [
        "The journey is the destination \u2014 arrival is only a porch light left on for whoever comes next",
        "Not all those who wander are lost \u2014 some are simply rewriting the map with their feet",
        "A ship in harbour is safe but that is not what ships are built for \u2014 comfort is a berth not a life",
        "The world is a book and those who do not travel read only one page \u2014 and often skim that too",
        "Adventure is worthwhile in itself \u2014 even when the ending refuses to promise anything",
        "Leave the shore to find a new ocean \u2014 familiar coasts are sometimes cages wearing kindly names",
        "Travel makes you humble \u2014 not by shrinking you but by returning you to true scale",
        "Better to travel well than to arrive \u2014 a beautiful arrival is born only of a beautiful way",
        "Go once a year somewhere you have never been \u2014 unfamiliarity restores the senses more than novelty",
        "The best moment is stepping into the unknown \u2014 briefly you are not defined by old stories",
        "Home is where they wait for you \u2014 walls can be built anywhere waiting builds meaning",
        "A chimney keeps the stories warm \u2014 smoke is memory leaving the room without forgetting it",
        "Front porch wisdom travels farther than freeways \u2014 the slow talk still knows how to teach",
        "Courage is a cup of coffee before the storm \u2014 ordinary bravery often looks like staying kind",
        "Mist hides the hill then returns it \u2014 faith sees form before clarity arrives",
        "Do not measure a place by the weather \u2014 measure it by how you listen when the weather speaks",
        "The road teaches what the room cannot \u2014 motion is a kind of honesty",
        "Travel changes the eye \u2014 and only a changed eye is fit to come home again"
      ].join("\u3000")
    },
    // 9 — Brazil (terracotta)
    brazil: {
      id: "brazil",
      name: "Brazil",
      roof: "./roof-brazil.png",
      buttonIcon: "./selector-brazil.png",
      writing: "horizontal",
      gridW: 42,
      font: '"JetBrains Mono", "PT Serif", "Georgia", "Times New Roman", serif',
      eyebrowNative: "Saudade",
      eyebrowRoman: "",
      eyebrow: "A longing that travels",
      title: "Brazil \u2014 terracotta tiles, white acroteria, and cupolas catching the heat",
      aside: "Wander clay roofs, shaded courtyards, and evenings that arrive already dancing.",
      cloth: [
        "A viagem n\xE3o \xE9 a chegada \u2014 quem corre para o destino perde a sabedoria que o caminho oferece devagar",
        "Partir \xE9 morrer um pouco \u2014 e renascer um pouco quando o estranho deixa de ser estranho",
        "Um navio no porto est\xE1 seguro mas n\xE3o \xE9 para isso que se constr\xF3i um navio \u2014 o descanso n\xE3o \xE9 a rota",
        "O mundo \xE9 um livro e quem n\xE3o viaja l\xEA apenas uma p\xE1gina \u2014 e muitas vezes com pressa",
        "Melhor viajar bem do que chegar \u2014 um belo retorno nasce s\xF3 de um belo caminho",
        "Deixe a margem para ver outro mar \u2014 costas familiares \xE0s vezes s\xE3o gaiolas gentis",
        "A viagem torna humilde \u2014 n\xE3o encolhe devolve a medida verdadeira",
        "O telhado de barro lembra a terra \u2014 a casa pode emprestar a paisagem sem possu\xED-la",
        "A pra\xE7a ensina a esperar \u2014 o tempo brasileiro n\xE3o \xE9 lento \xE9 presente",
        "O destino bate baixo \u2014 s\xF3 ouve quem ainda n\xE3o decidiu saber tudo",
        "Todo ano v\xE1 aonde nunca esteve \u2014 o desconhecido n\xE3o treina o talento desperta os sentidos",
        "O melhor momento \xE9 entrar no desconhecido \u2014 por um instante voc\xEA n\xE3o \xE9 a sua velha hist\xF3ria",
        "Casa \xE9 onde esperam por voc\xEA \u2014 paredes se levantam em qualquer lugar a espera constr\xF3i sentido",
        "O calor escreve nas telhas \u2014 o clima n\xE3o \xE9 obst\xE1culo \xE9 parte da frase",
        "O caf\xE9 encurta a estrada \u2014 a hospitalidade reduz dist\xE2ncias mais que cavalos",
        "A n\xE9voa esconde depois devolve \u2014 a f\xE9 v\xEA a forma antes que chegue a clareza",
        "Caminhe com o cora\xE7\xE3o inteiro \u2014 um lugar percorrido pela metade continua terra de outros",
        "A viagem muda o olhar \u2014 e s\xF3 com um olhar mudado vale a pena voltar"
      ].join("\u3000")
    },
    // 10 — Iran (windcatchers)
    iran: {
      id: "iran",
      name: "Iran",
      roof: "./roof-iran.png",
      buttonIcon: "./selector-iran.png",
      writing: "horizontal",
      gridW: 40,
      font: '"JetBrains Mono", "Noto Naskh Arabic", "Noto Sans Arabic", "Geeza Pro", "PT Serif", serif',
      eyebrowNative: "\u062A\u0642\u062F\u06CC\u0631",
      eyebrowRoman: "Taqdir",
      eyebrow: "A written fate",
      title: "Iran \u2014 windcatchers, courtyard shade, and roofs that breathe the desert",
      aside: "Stand under badgir towers, cool terrace light, and patterns that turn heat into quiet.",
      cloth: [
        "\u0633\u0641\u0631 \u062E\u0648\u062F\u0650 \u0645\u0642\u0635\u062F \u0627\u0633\u062A \u2014 \u0631\u0633\u06CC\u062F\u0646 \u0641\u0642\u0637 \u0627\u06CC\u0633\u062A\u06AF\u0627\u0647\u06CC \u062F\u0631 \u062A\u0648\u062C\u0647\u06CC \u0637\u0648\u0644\u0627\u0646\u06CC\u200C\u062A\u0631 \u0627\u0633\u062A",
        "\u0646\u0647 \u0647\u0631 \u06A9\u0647 \u0633\u0631\u06AF\u0631\u062F\u0627\u0646 \u0627\u0633\u062A \u06AF\u0645 \u0634\u062F\u0647 \u2014 \u0628\u0631\u062E\u06CC \u0641\u0642\u0637 \u0646\u0642\u0634\u0647 \u0631\u0627 \u0628\u0627 \u0642\u062F\u0645\u200C\u0647\u0627\u06CC\u0634\u0627\u0646 \u0628\u0627\u0632\u0646\u0648\u06CC\u0633\u06CC \u0645\u06CC\u200C\u06A9\u0646\u0646\u062F",
        "\u06A9\u0634\u062A\u06CC \u062F\u0631 \u0628\u0646\u062F\u0631 \u0627\u0645\u0646 \u0627\u0633\u062A \u0627\u0645\u0627 \u0628\u0631\u0627\u06CC \u0644\u0646\u06AF\u0631 \u0633\u0627\u062E\u062A\u0647 \u0646\u0634\u062F\u0647 \u2014 \u0622\u0633\u0627\u06CC\u0634 \u0627\u0633\u06A9\u0644\u0647 \u0627\u0633\u062A \u0646\u0647 \u0645\u0633\u06CC\u0631",
        "\u062C\u0647\u0627\u0646 \u06A9\u062A\u0627\u0628\u06CC \u0627\u0633\u062A \u0648 \u0622\u0646\u06A9\u0647 \u0633\u0641\u0631 \u0646\u0645\u06CC\u200C\u06A9\u0646\u062F \u062A\u0646\u0647\u0627 \u06CC\u06A9 \u0635\u0641\u062D\u0647 \u0645\u06CC\u200C\u062E\u0648\u0627\u0646\u062F \u2014 \u0622\u0646 \u0647\u0645 \u0627\u063A\u0644\u0628 \u0634\u062A\u0627\u0628\u200C\u0632\u062F\u0647",
        "\u0628\u0647\u062A\u0631 \u0627\u0633\u062A \u062E\u0648\u0628 \u0633\u0641\u0631 \u06A9\u0646\u06CC \u062A\u0627 \u0632\u0648\u062F \u0628\u0631\u0633\u06CC \u2014 \u0631\u0633\u06CC\u062F\u0646\u0650 \u0632\u06CC\u0628\u0627 \u0641\u0642\u0637 \u0627\u0632 \u0631\u0627\u0647 \u0632\u06CC\u0628\u0627 \u0632\u0627\u062F\u0647 \u0645\u06CC\u200C\u0634\u0648\u062F",
        "\u0627\u0632 \u0633\u0627\u062D\u0644 \u062F\u0648\u0631 \u0634\u0648 \u062A\u0627 \u062F\u0631\u06CC\u0627\u06CC\u06CC \u062F\u06CC\u06AF\u0631 \u0628\u0628\u06CC\u0646\u06CC \u2014 \u06A9\u0631\u0627\u0646\u0647\u200C\u0647\u0627\u06CC \u0622\u0634\u0646\u0627 \u06AF\u0627\u0647 \u0642\u0641\u0633\u200C\u0647\u0627\u06CC\u06CC \u0645\u0647\u0631\u0628\u0627\u0646\u200C\u0627\u0646\u062F",
        "\u0633\u0641\u0631 \u0622\u062F\u0645 \u0631\u0627 \u0641\u0631\u0648\u062A\u0646 \u0645\u06CC\u200C\u06A9\u0646\u062F \u2014 \u0646\u0647 \u0628\u0627 \u06A9\u0648\u0686\u06A9\u200C\u06A9\u0631\u062F\u0646 \u0628\u0644\u06A9\u0647 \u0628\u0627 \u0628\u0627\u0632\u06AF\u0631\u062F\u0627\u0646\u062F\u0646 \u0628\u0647 \u0627\u0646\u062F\u0627\u0632\u0647\u200C\u06CC \u0631\u0627\u0633\u062A\u06CC\u0646",
        "\u0628\u0627\u062F\u06AF\u06CC\u0631 \u0647\u0648\u0627\u06CC \u06A9\u0648\u06CC\u0631 \u0631\u0627 \u0631\u0627\u0645 \u0645\u06CC\u200C\u06A9\u0646\u062F \u2014 \u0645\u0639\u0645\u0627\u0631\u06CC \u0648\u0642\u062A\u06CC \u0645\u0642\u062F\u0633 \u0645\u06CC\u200C\u0634\u0648\u062F \u06A9\u0647 \u0631\u0648\u062D \u062F\u0631 \u0622\u0646 \u0646\u0647\u0627\u062F\u0647 \u0634\u0648\u062F",
        "\u062D\u06CC\u0627\u0637 \u0633\u06A9\u0648\u062A \u0645\u06CC\u200C\u0622\u0645\u0648\u0632\u062F \u2014 \u0632\u0645\u0627\u0646 \u0627\u06CC\u0631\u0627\u0646\u06CC \u06A9\u0646\u062F \u0646\u06CC\u0633\u062A \u062D\u0627\u0636\u0631 \u0627\u0633\u062A",
        "\u062A\u0642\u062F\u06CC\u0631 \u0622\u0647\u0633\u062A\u0647 \u0645\u06CC\u200C\u06A9\u0648\u0628\u062F \u2014 \u062A\u0646\u0647\u0627 \u06A9\u0633\u06CC \u0645\u06CC\u200C\u0634\u0646\u0648\u062F \u06A9\u0647 \u0647\u0646\u0648\u0632 \u0648\u0627\u0646\u0645\u0648\u062F \u0646\u06A9\u0631\u062F\u0647 \u0647\u0645\u0647\u200C\u0686\u06CC\u0632 \u0631\u0627 \u0645\u06CC\u200C\u062F\u0627\u0646\u062F",
        "\u0647\u0631 \u0633\u0627\u0644 \u062C\u0627\u06CC\u06CC \u0628\u0631\u0648 \u06A9\u0647 \u0646\u0631\u0641\u062A\u0647\u200C\u0627\u06CC \u2014 \u0646\u0627\u0634\u0646\u0627\u062E\u062A\u0647 \u0627\u0633\u062A\u0639\u062F\u0627\u062F \u0631\u0627 \u062A\u0645\u0631\u06CC\u0646 \u0646\u0645\u06CC\u200C\u062F\u0647\u062F \u062D\u0633\u200C\u0647\u0627 \u0631\u0627 \u0628\u06CC\u062F\u0627\u0631 \u0645\u06CC\u200C\u06A9\u0646\u062F",
        "\u0628\u0647\u062A\u0631\u06CC\u0646 \u0644\u062D\u0638\u0647 \u0648\u0631\u0648\u062F \u0628\u0647 \u0646\u0627\u0634\u0646\u0627\u062E\u062A\u0647 \u0627\u0633\u062A \u2014 \u0628\u0631\u0627\u06CC \u06CC\u06A9 \u0622\u0646 \u062F\u06CC\u06AF\u0631 \u062F\u0627\u0633\u062A\u0627\u0646 \u06A9\u0647\u0646\u0647 \u062E\u0648\u062F \u0646\u06CC\u0633\u062A\u06CC",
        "\u062E\u0627\u0646\u0647 \u062C\u0627\u06CC\u06CC \u0627\u0633\u062A \u06A9\u0647 \u0645\u0646\u062A\u0638\u0631\u062A \u0628\u0627\u0634\u0646\u062F \u2014 \u062F\u06CC\u0648\u0627\u0631 \u0647\u0645\u0647\u200C\u062C\u0627 \u0633\u0627\u062E\u062A\u0647 \u0645\u06CC\u200C\u0634\u0648\u062F \u0627\u0646\u062A\u0638\u0627\u0631 \u0645\u0639\u0646\u0627 \u0645\u06CC\u200C\u0633\u0627\u0632\u062F",
        "\u06AF\u0646\u0628\u062F \u0622\u0633\u0645\u0627\u0646 \u0631\u0627 \u0628\u0647 \u06CC\u0627\u062F \u0645\u06CC\u200C\u0622\u0648\u0631\u062F \u2014 \u0633\u0646\u06AF \u0627\u06AF\u0631 \u06AF\u0648\u0634 \u06A9\u0646\u06CC \u062D\u0631\u0641 \u0645\u06CC\u200C\u0632\u0646\u062F",
        "\u0686\u0627\u06CC \u0631\u0627\u0647 \u0631\u0627 \u06A9\u0648\u062A\u0627\u0647 \u0645\u06CC\u200C\u06A9\u0646\u062F \u2014 \u0645\u0647\u0645\u0627\u0646\u200C\u0646\u0648\u0627\u0632\u06CC \u0641\u0627\u0635\u0644\u0647 \u0631\u0627 \u0628\u06CC\u0634\u062A\u0631 \u0627\u0632 \u0627\u0633\u0628\u200C\u0647\u0627 \u06A9\u0645 \u0645\u06CC\u200C\u06A9\u0646\u062F",
        "\u0645\u0647 \u067E\u0646\u0647\u0627\u0646 \u0645\u06CC\u200C\u06A9\u0646\u062F \u0628\u0639\u062F \u0628\u0627\u0632\u0645\u06CC\u200C\u06AF\u0631\u062F\u0627\u0646\u062F \u2014 \u0627\u06CC\u0645\u0627\u0646 \u067E\u06CC\u0634 \u0627\u0632 \u0631\u0648\u0634\u0646\u06CC \u0634\u06A9\u0644 \u0631\u0627 \u0645\u06CC\u200C\u0628\u06CC\u0646\u062F",
        "\u0628\u0627 \u062F\u0644\u0650 \u062A\u0645\u0627\u0645 \u0631\u0627\u0647 \u0628\u0631\u0648 \u2014 \u062C\u0627\u06CC\u06CC \u06A9\u0647 \u0646\u06CC\u0645\u0647\u200C\u0631\u0627\u0647 \u0631\u0641\u062A\u0647\u200C\u0627\u06CC \u0647\u0646\u0648\u0632 \u0632\u0645\u06CC\u0646 \u062F\u06CC\u06AF\u0631\u0627\u0646 \u0627\u0633\u062A",
        "\u0633\u0641\u0631 \u0646\u06AF\u0627\u0647 \u0631\u0627 \u0639\u0648\u0636 \u0645\u06CC\u200C\u06A9\u0646\u062F \u2014 \u0648 \u0641\u0642\u0637 \u0628\u0627 \u0646\u06AF\u0627\u0647\u06CC \u0639\u0648\u0636\u200C\u0634\u062F\u0647 \u0627\u0631\u0632\u0634 \u062F\u0627\u0631\u062F \u06A9\u0647 \u0628\u0627\u0632\u06AF\u0631\u062F\u06CC"
      ].join("\u3000")
    }
  };
  var COUNTRY_ORDER = [
    "vietnam",
    "china",
    "japan",
    "kazakhstan",
    "russia",
    "france",
    "india",
    "uk",
    "norway",
    "italy",
    "usa",
    "brazil",
    "iran"
  ];
  var DEFAULT_COUNTRY = "italy";
  function neighborsOf(id) {
    const i = COUNTRY_ORDER.indexOf(id);
    if (i < 0) return { left: "vietnam", right: "japan" };
    const n = COUNTRY_ORDER.length;
    return {
      left: COUNTRY_ORDER[(i - 1 + n) % n],
      right: COUNTRY_ORDER[(i + 1) % n]
    };
  }
  function charForCell(text, i, j, gridW, gridH, writing = "horizontal") {
    if (!text || !text.length) return " ";
    let index;
    if (writing === "vertical") {
      const colFromRight = gridW - 1 - i;
      index = colFromRight * gridH + j;
    } else {
      index = j * gridW + i;
    }
    return text[index % text.length] || " ";
  }

  // outputs/beyond-looking-github/chimes/chimes.js
  var COUNTRY_CHIMES = {
    // Lower bronze bells — longer sustain, darker partials
    china: {
      freqs: [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25],
      partials: [
        { ratio: 1, gain: 0.62 },
        { ratio: 1.5, gain: 0.12 },
        { ratio: 2, gain: 0.2 },
        { ratio: 2.76, gain: 0.22 },
        { ratio: 4.07, gain: 0.06 }
      ],
      duration: 1.45,
      attack: 0.018,
      peak: 0.2,
      droop: 0.988,
      noiseDur: 0.05,
      noiseGain: 0.06,
      noiseQ: 2.5,
      noiseMul: 1.6,
      shelfHz: 1200,
      shelfGain: 1,
      minIntervalMs: 70
    },
    // High crystalline furin — short, sparkly, glassy
    japan: {
      freqs: [659.25, 783.99, 880, 987.77, 1046.5, 1174.7, 1318.5, 1568],
      partials: [
        { ratio: 1, gain: 0.45 },
        { ratio: 2, gain: 0.28 },
        { ratio: 3.01, gain: 0.18 },
        { ratio: 4.2, gain: 0.1 },
        { ratio: 6.7, gain: 0.05 }
      ],
      duration: 0.85,
      attack: 4e-3,
      peak: 0.16,
      droop: 0.996,
      noiseDur: 0.025,
      noiseGain: 0.12,
      noiseQ: 8,
      noiseMul: 3.4,
      shelfHz: 2800,
      shelfGain: 6,
      minIntervalMs: 42
    },
    // Warm mid bronze — rounder body, gentle shimmer
    vietnam: {
      freqs: [349.23, 392, 440, 523.25, 587.33, 659.25, 698.46, 784],
      partials: [
        { ratio: 1, gain: 0.58 },
        { ratio: 2, gain: 0.22 },
        { ratio: 2.4, gain: 0.16 },
        { ratio: 3.6, gain: 0.1 },
        { ratio: 5, gain: 0.05 }
      ],
      duration: 1.15,
      attack: 0.01,
      peak: 0.18,
      droop: 0.991,
      noiseDur: 0.035,
      noiseGain: 0.08,
      noiseQ: 4,
      noiseMul: 2.1,
      shelfHz: 1600,
      shelfGain: 3,
      minIntervalMs: 55
    },
    // Kazakhstan — open steppe metal / temir-komuz-ish twang
    kazakhstan: {
      freqs: [311.13, 369.99, 415.3, 466.16, 554.37, 622.25, 739.99, 830.61],
      partials: [
        { ratio: 1, gain: 0.5 },
        { ratio: 1.48, gain: 0.22 },
        { ratio: 2.15, gain: 0.2 },
        { ratio: 3.3, gain: 0.12 },
        { ratio: 4.8, gain: 0.06 }
      ],
      duration: 1.05,
      attack: 6e-3,
      peak: 0.17,
      droop: 0.994,
      noiseDur: 0.03,
      noiseGain: 0.1,
      noiseQ: 5.5,
      noiseMul: 2.6,
      shelfHz: 2e3,
      shelfGain: 4,
      minIntervalMs: 48
    },
    // Russia — deeper church / kolokol bells
    russia: {
      freqs: [196, 246.94, 293.66, 349.23, 392, 466.16, 523.25, 587.33],
      partials: [
        { ratio: 1, gain: 0.65 },
        { ratio: 2, gain: 0.25 },
        { ratio: 3.01, gain: 0.14 },
        { ratio: 4.2, gain: 0.08 },
        { ratio: 5.4, gain: 0.04 }
      ],
      duration: 1.6,
      attack: 0.02,
      peak: 0.22,
      droop: 0.986,
      noiseDur: 0.055,
      noiseGain: 0.05,
      noiseQ: 2.2,
      noiseMul: 1.4,
      shelfHz: 900,
      shelfGain: 0.5,
      minIntervalMs: 75
    },
    // France — bright café carillon / light sparkle
    france: {
      freqs: [392, 440, 523.25, 587.33, 659.25, 783.99, 880, 987.77],
      partials: [
        { ratio: 1, gain: 0.48 },
        { ratio: 2, gain: 0.26 },
        { ratio: 3, gain: 0.16 },
        { ratio: 4.5, gain: 0.1 },
        { ratio: 6, gain: 0.05 }
      ],
      duration: 1,
      attack: 6e-3,
      peak: 0.17,
      droop: 0.993,
      noiseDur: 0.028,
      noiseGain: 0.1,
      noiseQ: 6,
      noiseMul: 2.8,
      shelfHz: 2200,
      shelfGain: 4.5,
      minIntervalMs: 48
    },
    // India — warm temple bronze / ghanta body
    india: {
      freqs: [220, 261.63, 311.13, 349.23, 392, 466.16, 523.25, 622.25],
      partials: [
        { ratio: 1, gain: 0.6 },
        { ratio: 1.5, gain: 0.18 },
        { ratio: 2, gain: 0.2 },
        { ratio: 2.85, gain: 0.14 },
        { ratio: 4.1, gain: 0.06 }
      ],
      duration: 1.35,
      attack: 0.014,
      peak: 0.2,
      droop: 0.989,
      noiseDur: 0.045,
      noiseGain: 0.07,
      noiseQ: 3.2,
      noiseMul: 1.8,
      shelfHz: 1400,
      shelfGain: 2,
      minIntervalMs: 62
    },
    // UK — soft handbell / village peal
    uk: {
      freqs: [293.66, 329.63, 392, 440, 493.88, 587.33, 659.25, 783.99],
      partials: [
        { ratio: 1, gain: 0.55 },
        { ratio: 2, gain: 0.24 },
        { ratio: 2.5, gain: 0.14 },
        { ratio: 3.8, gain: 0.1 },
        { ratio: 5.2, gain: 0.05 }
      ],
      duration: 1.2,
      attack: 0.01,
      peak: 0.18,
      droop: 0.991,
      noiseDur: 0.032,
      noiseGain: 0.08,
      noiseQ: 4.5,
      noiseMul: 2.2,
      shelfHz: 1700,
      shelfGain: 3,
      minIntervalMs: 55
    },
    // Norway — clear cold glass / icy partials
    norway: {
      freqs: [523.25, 587.33, 659.25, 783.99, 880, 987.77, 1174.7, 1318.5],
      partials: [
        { ratio: 1, gain: 0.42 },
        { ratio: 2, gain: 0.3 },
        { ratio: 3.2, gain: 0.16 },
        { ratio: 5, gain: 0.1 },
        { ratio: 7.1, gain: 0.05 }
      ],
      duration: 0.9,
      attack: 4e-3,
      peak: 0.15,
      droop: 0.995,
      noiseDur: 0.022,
      noiseGain: 0.11,
      noiseQ: 7.5,
      noiseMul: 3.2,
      shelfHz: 2600,
      shelfGain: 5.5,
      minIntervalMs: 44
    },
    // Italy — warm mid bronze / campanile ring
    italy: {
      freqs: [246.94, 293.66, 349.23, 392, 466.16, 523.25, 587.33, 698.46],
      partials: [
        { ratio: 1, gain: 0.58 },
        { ratio: 2, gain: 0.24 },
        { ratio: 2.7, gain: 0.15 },
        { ratio: 3.9, gain: 0.1 },
        { ratio: 5.1, gain: 0.05 }
      ],
      duration: 1.4,
      attack: 0.016,
      peak: 0.2,
      droop: 0.988,
      noiseDur: 0.04,
      noiseGain: 0.065,
      noiseQ: 3,
      noiseMul: 1.7,
      shelfHz: 1300,
      shelfGain: 1.5,
      minIntervalMs: 65
    },
    // USA — bright porch / handbell sparkle
    usa: {
      freqs: [392, 440, 523.25, 587.33, 659.25, 783.99, 880, 987.77],
      partials: [
        { ratio: 1, gain: 0.5 },
        { ratio: 2, gain: 0.28 },
        { ratio: 3, gain: 0.14 },
        { ratio: 4.2, gain: 0.08 },
        { ratio: 6, gain: 0.04 }
      ],
      duration: 1.05,
      attack: 8e-3,
      peak: 0.17,
      droop: 0.992,
      noiseDur: 0.028,
      noiseGain: 0.09,
      noiseQ: 5.5,
      noiseMul: 2.4,
      shelfHz: 2200,
      shelfGain: 4,
      minIntervalMs: 50
    },
    // Brazil — warm mid bronze / festa ring
    brazil: {
      freqs: [293.66, 349.23, 392, 466.16, 523.25, 587.33, 698.46, 783.99],
      partials: [
        { ratio: 1, gain: 0.55 },
        { ratio: 2, gain: 0.26 },
        { ratio: 2.8, gain: 0.14 },
        { ratio: 3.7, gain: 0.09 },
        { ratio: 5, gain: 0.05 }
      ],
      duration: 1.25,
      attack: 0.012,
      peak: 0.19,
      droop: 0.989,
      noiseDur: 0.036,
      noiseGain: 0.075,
      noiseQ: 3.5,
      noiseMul: 1.9,
      shelfHz: 1600,
      shelfGain: 2.5,
      minIntervalMs: 58
    },
    // Iran — deep courtyard / metallic windcatcher hum
    iran: {
      freqs: [220, 261.63, 311.13, 349.23, 415.3, 466.16, 523.25, 622.25],
      partials: [
        { ratio: 1, gain: 0.6 },
        { ratio: 1.5, gain: 0.14 },
        { ratio: 2, gain: 0.22 },
        { ratio: 2.9, gain: 0.12 },
        { ratio: 4.5, gain: 0.06 }
      ],
      duration: 1.5,
      attack: 0.02,
      peak: 0.2,
      droop: 0.987,
      noiseDur: 0.045,
      noiseGain: 0.055,
      noiseQ: 2.8,
      noiseMul: 1.5,
      shelfHz: 1100,
      shelfGain: 1.2,
      minIntervalMs: 68
    }
  };
  var FALLBACK = COUNTRY_CHIMES.china;
  var _StringChimes_instances, playBell_fn;
  var StringChimes = class {
    constructor() {
      __privateAdd(this, _StringChimes_instances);
      this.ctx = null;
      this.master = null;
      this.shelf = null;
      this.enabled = true;
      this.volume = 0.28;
      this.countryId = "china";
      this.profile = FALLBACK;
      this.lastStrikeAt = 0;
      this.activeVoices = 0;
      this.maxVoices = 10;
      this.lastParticleId = -1;
      this.prevX = 0;
      this.prevY = 0;
    }
    setCountry(id) {
      this.countryId = id;
      this.profile = COUNTRY_CHIMES[id] || FALLBACK;
      this.lastParticleId = -1;
      if (this.shelf) {
        this.shelf.frequency.value = this.profile.shelfHz;
        this.shelf.gain.value = this.profile.shelfGain;
      }
    }
    async ensure() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return false;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.volume;
        this.shelf = this.ctx.createBiquadFilter();
        this.shelf.type = "highshelf";
        this.shelf.frequency.value = this.profile.shelfHz;
        this.shelf.gain.value = this.profile.shelfGain;
        this.master.connect(this.shelf);
        this.shelf.connect(this.ctx.destination);
      }
      if (this.ctx.state === "suspended") {
        try {
          await this.ctx.resume();
        } catch (_) {
          return false;
        }
      }
      return true;
    }
    setVolume(v) {
      this.volume = Math.max(0, Math.min(1, v));
      if (this.master) this.master.gain.value = this.volume;
    }
    /**
     * @param {{ x: number, y: number, particle?: { id: number }, gridW?: number, intensity?: number, force?: boolean }} opts
     */
    async strike(opts = {}) {
      if (!this.enabled) return;
      const ok = await this.ensure();
      if (!ok || !this.ctx) return;
      const profile = this.profile;
      const now = performance.now();
      const force = !!opts.force;
      if (!force && now - this.lastStrikeAt < profile.minIntervalMs) return;
      if (this.activeVoices >= this.maxVoices) return;
      const particle = opts.particle;
      if (particle && particle.id === this.lastParticleId && !force) return;
      const dx = (opts.x ?? 0) - this.prevX;
      const dy = (opts.y ?? 0) - this.prevY;
      const speed = Math.hypot(dx, dy);
      this.prevX = opts.x ?? this.prevX;
      this.prevY = opts.y ?? this.prevY;
      let intensity = opts.intensity;
      if (intensity == null) {
        intensity = Math.min(1, 0.25 + speed / 40);
      }
      if (!force && intensity < 0.2 && speed < 1.5) return;
      this.lastStrikeAt = now;
      if (particle) this.lastParticleId = particle.id;
      const freqs = profile.freqs;
      const pitchT = particle && opts.gridW > 1 ? particle.id % opts.gridW / (opts.gridW - 1) : Math.random();
      const idx = Math.min(
        freqs.length - 1,
        Math.max(
          0,
          Math.round(pitchT * (freqs.length - 1) + (Math.random() - 0.5))
        )
      );
      const freq = freqs[idx] * (0.985 + Math.random() * 0.03);
      __privateMethod(this, _StringChimes_instances, playBell_fn).call(this, freq, intensity, profile);
    }
  };
  _StringChimes_instances = new WeakSet();
  playBell_fn = function(freq, intensity, profile) {
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const duration = profile.duration * (0.75 + intensity * 0.5);
    const voice = ctx.createGain();
    const peak = profile.peak * (0.55 + intensity * 0.7);
    voice.gain.setValueAtTime(1e-4, t);
    voice.gain.exponentialRampToValueAtTime(Math.max(2e-4, peak), t + profile.attack);
    voice.gain.exponentialRampToValueAtTime(1e-4, t + duration);
    voice.connect(this.master);
    this.activeVoices += 1;
    window.setTimeout(() => {
      this.activeVoices = Math.max(0, this.activeVoices - 1);
    }, (duration + 0.05) * 1e3);
    for (const { ratio, gain } of profile.partials) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      const f0 = freq * ratio;
      osc.frequency.setValueAtTime(f0, t);
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, f0 * profile.droop),
        t + duration
      );
      g.gain.value = gain;
      osc.connect(g);
      g.connect(voice);
      osc.start(t);
      osc.stop(t + duration + 0.02);
    }
    const noiseDur = profile.noiseDur;
    const buffer = ctx.createBuffer(
      1,
      Math.max(1, Math.floor(ctx.sampleRate * noiseDur)),
      ctx.sampleRate
    );
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = "bandpass";
    noiseFilter.frequency.value = freq * profile.noiseMul;
    noiseFilter.Q.value = profile.noiseQ;
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(
      Math.max(1e-4, profile.noiseGain * intensity),
      t
    );
    noiseGain.gain.exponentialRampToValueAtTime(1e-4, t + noiseDur);
    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(voice);
    noise.start(t);
    noise.stop(t + noiseDur + 0.01);
  };
  var chimes = new StringChimes();

  // outputs/beyond-looking-github/chimes/build-entry.js
  var contribApi = null;
  var contribApiPromise = null;
  var CONTRIB_FALLBACK = {
    MAX_NAME_LEN: 40,
    loadContributions: () => [],
    addContribution: () => ({ ok: false, error: "unavailable" }),
    contributionsGrid: (names, stageW = 0) => ({
      gridW: Math.max(
        16,
        names.reduce((m, s) => Math.max(m, Array.from(s || "").length), 0),
        stageW > 40 ? Math.floor(stageW / 12) + 1 : 0,
        2
      ),
      gridH: Math.max(2, names.length),
      writing: "horizontal",
      cloth: "",
      font: '"JetBrains Mono", ui-monospace, monospace'
    })
  };
  function ensureContribApi() {
    if (contribApi) return Promise.resolve(contribApi);
    if (!contribApiPromise) {
      contribApiPromise = Promise.resolve().then(() => Promise.resolve().then(() => (init_contributions(), contributions_exports))).then((mod) => {
        contribApi = mod;
        return mod;
      }).catch((err) => {
        console.error("contributions.js failed to load", err);
        contribApi = CONTRIB_FALLBACK;
        return contribApi;
      });
    }
    return contribApiPromise;
  }
  var AREA_W = 492;
  var AREA_H = 468;
  var STRINGS_PAD = 420;
  var SCENE_MS = 780;
  var LAYER_GAP_MS = 100;
  var CHAR_STAGGER_MS = 20;
  var CHAR_ANIM_MS = 480;
  var DEFAULT_GRID_W = 36;
  var DEFAULT_GRID_H = 40;
  var currentCountryId = DEFAULT_COUNTRY;
  var transitioning = false;
  var romeEntering = false;
  function enterRome() {
    if (romeEntering) return;
    romeEntering = true;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const image = document.querySelector(".rome-reveal__img");
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const mobile = vw <= 760;
    const width = mobile ? vw * 1.04 : Math.min(vw * 0.9, (vh - 132) * 1.294);
    const height = width * 2946 / 3811;
    if (image) {
      Object.assign(image.style, {
        left: (mobile ? -vw * 0.02 : (vw - width) / 2) + "px",
        top: (mobile ? 84 : 92 + (vh - 132 - height) / 2) + "px",
        width: width + "px",
        height: height + "px"
      });
    }
    document.body.classList.add("is-opening");
    window.setTimeout(() => {
      const target = location.protocol === "file:" || location.pathname.includes("/chimes/") ? "../index.html?from=chimes" : "../index.html?from=chimes";
      window.location.href = target;
    }, reduced ? 80 : 2150);
  }
  var countryBinding = null;
  var gridWBinding = null;
  var gridHBinding = null;
  function getCountry() {
    return COUNTRIES[currentCountryId] || COUNTRIES[DEFAULT_COUNTRY];
  }
  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
  function escapeHtml(str) {
    return String(str).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
  }
  function splitTitleChars(text) {
    let i = 0;
    return String(text).split(/(\s+)/).map((token) => {
      if (!token) return "";
      if (/^\s+$/.test(token)) {
        const idx = i++;
        return `<span class="char char--space" style="--i:${idx}" aria-hidden="true">&nbsp;</span>`;
      }
      const chars = Array.from(token).map((ch) => {
        const idx = i++;
        return `<span class="char" style="--i:${idx}" aria-hidden="true">${escapeHtml(ch)}</span>`;
      }).join("");
      return `<span class="word">${chars}</span>`;
    }).join("");
  }
  function applyCountryCopy(country) {
    const eyebrow = document.getElementById("eyebrowText");
    const title = document.getElementById("pageTitle");
    const aside = document.getElementById("pageAside");
    if (title) {
      title.setAttribute("aria-label", country.title);
      title.innerHTML = splitTitleChars(country.title);
    }
    if (aside) aside.textContent = country.aside;
    if (eyebrow) {
      const native = country.eyebrowNative || "";
      const roman = country.eyebrowRoman || "";
      const gloss = country.eyebrow || "";
      if (native) {
        const romanBit = roman ? ` (${escapeHtml(roman)})` : "";
        const glossBit = gloss ? ` ${escapeHtml(gloss)}` : "";
        eyebrow.innerHTML = `<strong>${escapeHtml(native)}</strong>${romanBit}${glossBit}`;
      } else {
        eyebrow.textContent = gloss;
      }
    }
    document.title = "\u4E2A\u4EBA\u7F51\u7AD9";
    requestAnimationFrame(() => layoutAreaAboveCopy());
  }
  function applyClothSettings(country) {
    CONFIG.gridW = country.gridW ?? DEFAULT_GRID_W;
    CONFIG.gridH = country.gridH ?? DEFAULT_GRID_H;
    try {
      gridWBinding?.refresh();
      gridHBinding?.refresh();
    } catch (_) {
    }
  }
  function copyEnterDuration(country) {
    const chars = Array.from(country.title || "").length;
    return LAYER_GAP_MS + chars * CHAR_STAGGER_MS + CHAR_ANIM_MS + LAYER_GAP_MS;
  }
  function updateSideButtons() {
    const { left, right } = neighborsOf(currentCountryId);
    const leftCountry = COUNTRIES[left];
    const rightCountry = COUNTRIES[right];
    const btnLeft = document.getElementById("btnLeft");
    const btnRight = document.getElementById("btnRight");
    const leftIcon = document.getElementById("btnLeftIcon");
    const rightIcon = document.getElementById("btnRightIcon");
    const leftLabel = document.getElementById("btnLeftLabel");
    const rightLabel = document.getElementById("btnRightLabel");
    if (btnLeft && leftCountry) {
      btnLeft.dataset.country = leftCountry.id;
      btnLeft.setAttribute("aria-label", leftCountry.name);
      btnLeft.disabled = transitioning;
      if (leftIcon) leftIcon.src = leftCountry.buttonIcon || leftCountry.roof;
      if (leftLabel) leftLabel.textContent = leftCountry.name;
    }
    if (btnRight && rightCountry) {
      btnRight.dataset.country = rightCountry.id;
      btnRight.setAttribute("aria-label", rightCountry.name);
      btnRight.disabled = transitioning;
      if (rightIcon) rightIcon.src = rightCountry.buttonIcon || rightCountry.roof;
      if (rightLabel) rightLabel.textContent = rightCountry.name;
    }
  }
  function applyCountryVisuals(country) {
    const roofImg = document.getElementById("roofImg");
    const area = document.getElementById("area");
    if (roofImg) roofImg.src = country.roof;
    if (area) area.dataset.country = country.id;
    applyClothSettings(country);
    applyCountryCopy(country);
    chimes.setCountry(country.id);
    updateSideButtons();
  }
  function setCountryImmediate(id) {
    if (!COUNTRIES[id]) return;
    currentCountryId = id;
    CONFIG.country = id;
    try {
      countryBinding?.refresh();
    } catch (_) {
    }
    applyCountryVisuals(getCountry());
    rerender();
  }
  async function transitionTo(id, direction) {
    if (!COUNTRIES[id] || id === currentCountryId || transitioning) return;
    transitioning = true;
    updateSideButtons();
    const scene = document.getElementById("scene");
    const bottom = document.getElementById("bottomCopy");
    const exitX = direction > 0 ? "-110vw" : "110vw";
    const enterX = direction > 0 ? "110vw" : "-110vw";
    const next = COUNTRIES[id];
    if (bottom) {
      bottom.classList.remove("is-entering", "is-in");
      bottom.classList.add("is-leaving");
    }
    if (scene) {
      scene.classList.add("is-animating");
      scene.style.transition = `transform ${SCENE_MS}ms var(--ease-scene), opacity ${SCENE_MS}ms var(--ease-scene)`;
      scene.style.transform = `translateX(${exitX})`;
      scene.style.opacity = "0.25";
    }
    await sleep(SCENE_MS * 0.78);
    setCountryImmediate(id);
    if (scene) {
      scene.style.transition = "none";
      scene.style.transform = `translateX(${enterX})`;
      scene.style.opacity = "0.25";
      void scene.offsetWidth;
      scene.style.transition = `transform ${SCENE_MS}ms var(--ease-scene), opacity ${SCENE_MS}ms var(--ease-scene)`;
      scene.style.transform = "translateX(0)";
      scene.style.opacity = "1";
    }
    if (bottom) {
      bottom.classList.remove("is-leaving");
      bottom.classList.add("is-entering");
      void bottom.offsetWidth;
      bottom.classList.add("is-in");
    }
    await sleep(Math.max(SCENE_MS, copyEnterDuration(next)));
    if (scene) {
      scene.classList.remove("is-animating");
      scene.style.transition = "";
      scene.style.transform = "";
      scene.style.opacity = "";
    }
    if (bottom) {
      bottom.classList.remove("is-entering", "is-in", "is-leaving");
    }
    transitioning = false;
    updateSideButtons();
  }
  function setCountry(id, opts = {}) {
    if (!COUNTRIES[id]) return;
    if (opts.animate === false || id === currentCountryId) {
      setCountryImmediate(id);
      return;
    }
    const from = COUNTRY_ORDER_INDEX(currentCountryId);
    const to = COUNTRY_ORDER_INDEX(id);
    let direction = opts.direction;
    if (direction == null) {
      if (from < 0 || to < 0) direction = 1;
      else {
        const n = 3;
        const forward = (to - from + n) % n;
        const backward = (from - to + n) % n;
        direction = forward <= backward ? 1 : -1;
      }
    }
    transitionTo(id, direction);
  }
  function COUNTRY_ORDER_INDEX(id) {
    return COUNTRY_ORDER.indexOf(id);
  }
  var CONFIG = {
    width: AREA_W,
    height: AREA_H,
    gridW: DEFAULT_GRID_W,
    gridH: DEFAULT_GRID_H,
    gravity: 0.2,
    damping: 0.99,
    iterationsPerFrame: 5,
    compressFactor: 0.02,
    stretchFactor: 1.1,
    mouseSize: 5e3,
    mouseStrength: 4,
    contain: false,
    country: currentCountryId,
    chimes: true,
    chimeVolume: 0.28
  };
  var pane = new Pane({ title: "Play" });
  pane.hidden = true;
  pane.element.classList.add("budarina-pane");
  var fCountry = pane.addFolder({ title: "Destination", expanded: true });
  countryBinding = fCountry.addBinding(CONFIG, "country", {
    label: "Country",
    options: Object.fromEntries(
      Object.values(COUNTRIES).map((c2) => [c2.name, c2.id])
    )
  }).on("change", (ev) => {
    setCountry(ev.value);
  });
  var fCloth = pane.addFolder({ title: "Cloth", expanded: true });
  var fFeel = pane.addFolder({ title: "Motion & sound", expanded: true });
  fCloth.addBinding(CONFIG, "width", {
    step: 1,
    min: 100,
    max: 800,
    label: "Width"
  });
  fCloth.addBinding(CONFIG, "height", {
    step: 1,
    min: 80,
    max: 700,
    label: "Height"
  });
  gridWBinding = fCloth.addBinding(CONFIG, "gridW", {
    step: 1,
    min: 2,
    max: 200,
    label: "Columns"
  });
  gridHBinding = fCloth.addBinding(CONFIG, "gridH", {
    step: 1,
    min: 2,
    max: 100,
    label: "Rows"
  });
  fFeel.addBinding(CONFIG, "gravity", {
    step: 0.05,
    min: 0,
    max: 2,
    label: "Gravity"
  });
  fFeel.addBinding(CONFIG, "damping", {
    step: 1e-3,
    min: 0.5,
    max: 1.02,
    label: "Damping"
  });
  fFeel.addBinding(CONFIG, "iterationsPerFrame", {
    step: 1,
    min: 1,
    max: 20,
    label: "Precision"
  });
  fFeel.addBinding(CONFIG, "stretchFactor", {
    step: 0.01,
    min: 1,
    max: 2,
    label: "Stretch"
  });
  fFeel.addBinding(CONFIG, "compressFactor", {
    step: 0.01,
    min: 0.01,
    max: 1,
    label: "Compress"
  });
  fFeel.addBinding(CONFIG, "mouseSize", {
    step: 1,
    min: 100,
    max: 1e4,
    label: "Touch radius"
  });
  fFeel.addBinding(CONFIG, "mouseStrength", {
    step: 1,
    min: 1,
    max: 10,
    label: "Touch force"
  });
  fFeel.addBinding(CONFIG, "chimes", { label: "Door chimes" }).on(
    "change",
    (ev) => {
      chimes.enabled = ev.value;
    }
  );
  fFeel.addBinding(CONFIG, "chimeVolume", {
    min: 0,
    max: 1,
    step: 0.01,
    label: "Chime volume"
  }).on("change", (ev) => {
    chimes.setVolume(ev.value);
  });
  fFeel.addBinding(CONFIG, "contain", { label: "Keep in bounds" });
  function rerender() {
    if (input) input.unbind();
    cancelAnimationFrame(rafID);
    main();
  }
  fCloth.addButton({ title: "Rebuild cloth" }).on("click", rerender);
  fCloth.on("change", (ev) => {
    if (ev.last) rerender();
  });
  fFeel.on("change", () => {
    if (!c) return;
    c.dispatchEvent(
      new CustomEvent("update", {
        detail: {
          compressFactor: CONFIG.compressFactor,
          stretchFactor: CONFIG.stretchFactor
        }
      })
    );
  });
  function setPaneOpen(open) {
    pane.hidden = !open;
    const btn = document.getElementById("chatBtn");
    if (btn) btn.setAttribute("aria-expanded", open ? "true" : "false");
  }
  document.getElementById("chatBtn")?.addEventListener("click", () => {
    setPaneOpen(pane.hidden);
  });
  var aboutModal = document.getElementById("aboutModal");
  var aboutBtn = document.getElementById("aboutBtn");
  var aboutLastFocus = null;
  function isAboutOpen() {
    return !!(aboutModal && !aboutModal.hidden);
  }
  function mountModal(el) {
    if (el && el.parentElement !== document.body) {
      document.body.appendChild(el);
    }
  }
  function setAboutOpen(open) {
    if (!aboutModal) return;
    const want = !!open;
    if (want === isAboutOpen()) {
      if (want) {
        mountModal(aboutModal);
        const closeBtn = document.getElementById("aboutClose");
        (closeBtn || aboutModal).focus?.();
      }
      return;
    }
    if (want) {
      if (isContributionsView()) window.setView?.("home");
      aboutLastFocus = document.activeElement;
      mountModal(aboutModal);
      aboutModal.hidden = false;
      aboutModal.removeAttribute("hidden");
      aboutModal.setAttribute("aria-hidden", "false");
      aboutBtn?.setAttribute("aria-expanded", "true");
      const closeBtn = document.getElementById("aboutClose");
      (closeBtn || aboutModal).focus?.();
    } else {
      aboutModal.hidden = true;
      aboutModal.setAttribute("hidden", "");
      aboutModal.setAttribute("aria-hidden", "true");
      aboutBtn?.setAttribute("aria-expanded", "false");
      const restore = aboutLastFocus;
      aboutLastFocus = null;
      if (restore && typeof restore.focus === "function") {
        restore.focus();
      } else {
        aboutBtn?.focus?.();
      }
    }
  }
  aboutBtn?.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    setAboutOpen(true);
  });
  document.getElementById("aboutClose")?.addEventListener("click", () => {
    setAboutOpen(false);
  });
  document.getElementById("aboutCloseBg")?.addEventListener("click", () => {
    setAboutOpen(false);
  });
  var contributionsClothHost = document.getElementById("contributionsCloth");
  var contributionsEmpty = document.getElementById("contributionsEmpty");
  var contributionsInput = document.getElementById("contributionsInput");
  var contributionsHint = document.getElementById("contributionsHint");
  var contributionsCloth = null;
  var contributionsRaf = 0;
  var contributionsResizeObs = null;
  var contributionsBuildId = 0;
  var contributionsRebuildQuiet = false;
  mountModal(aboutModal);
  function isContributionsView() {
    return document.getElementById("stage")?.dataset.view === "contributions";
  }
  function setContributionsHint(msg) {
    if (!contributionsHint) return;
    if (!msg) {
      contributionsHint.hidden = true;
      contributionsHint.textContent = "";
      return;
    }
    contributionsHint.hidden = false;
    contributionsHint.textContent = msg;
  }
  function stopContributionsCloth() {
    if (contributionsRaf) {
      cancelAnimationFrame(contributionsRaf);
      contributionsRaf = 0;
    }
    contributionsCloth?.destroy?.();
    contributionsCloth = null;
    if (contributionsClothHost) contributionsClothHost.innerHTML = "";
  }
  function startContributionsLoop() {
    if (contributionsRaf) return;
    let last = performance.now();
    const loop = (now) => {
      contributionsRaf = 0;
      if (!isContributionsView() || !contributionsCloth) return;
      const dt = Math.min(32, now - last);
      last = now;
      contributionsCloth.tick(dt);
      contributionsRaf = requestAnimationFrame(loop);
    };
    contributionsRaf = requestAnimationFrame(loop);
  }
  function refreshContributionsCloth() {
    const buildId = ++contributionsBuildId;
    stopContributionsCloth();
    ensureContribApi().then((api) => {
      if (buildId !== contributionsBuildId) return;
      if (!isContributionsView()) return;
      const names = api.loadContributions();
      const hasNames = names.length > 0;
      if (contributionsEmpty) contributionsEmpty.hidden = hasNames;
      if (!contributionsClothHost || !hasNames) return;
      requestAnimationFrame(() => {
        if (buildId !== contributionsBuildId) return;
        if (!isContributionsView()) return;
        const stage = contributionsClothHost.parentElement;
        const w = stage?.clientWidth || contributionsClothHost.clientWidth;
        const h = stage?.clientHeight || contributionsClothHost.clientHeight;
        if (w < 40 || h < 40) return;
        contributionsRebuildQuiet = true;
        try {
          contributionsCloth = createContributionsCloth(
            contributionsClothHost,
            names,
            w,
            h,
            api.contributionsGrid
          );
        } finally {
          requestAnimationFrame(() => {
            contributionsRebuildQuiet = false;
          });
        }
        if (buildId !== contributionsBuildId) {
          stopContributionsCloth();
          return;
        }
        startContributionsLoop();
      });
    });
  }
  function enterContributionsView() {
    if (isAboutOpen()) setAboutOpen(false);
    setContributionsHint("");
    refreshContributionsCloth();
    contributionsInput?.focus?.();
  }
  document.getElementById("contributionsForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    ensureContribApi().then((api) => {
      const result = api.addContribution(contributionsInput?.value ?? "");
      if (!result.ok) {
        if (result.error === "empty") {
          setContributionsHint("Enter a country name.");
        } else if (result.error === "too_long") {
          setContributionsHint(`Keep it under ${api.MAX_NAME_LEN} characters.`);
        } else if (result.error === "not_a_country") {
          setContributionsHint("Please enter a country name.");
        } else if (result.error === "full") {
          setContributionsHint("The cloth is full \u2014 thank you.");
        } else {
          setContributionsHint("Could not add that name.");
        }
        contributionsInput?.focus?.();
        return;
      }
      setContributionsHint("");
      if (contributionsInput) contributionsInput.value = "";
      refreshContributionsCloth();
      contributionsInput?.focus?.();
    });
  });
  if (contributionsClothHost && typeof ResizeObserver !== "undefined") {
    let resizeTimer = 0;
    contributionsResizeObs = new ResizeObserver(() => {
      if (!isContributionsView() || contributionsRebuildQuiet) return;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (!contributionsRebuildQuiet && isContributionsView()) {
          refreshContributionsCloth();
        }
      }, 120);
    });
    contributionsResizeObs.observe(contributionsClothHost);
  }
  window.addEventListener("keydown", (e) => {
    if (e.key === "`") setPaneOpen(pane.hidden);
    if (e.key === "Escape") {
      if (isAboutOpen()) {
        e.preventDefault();
        setAboutOpen(false);
        return;
      }
      setPaneOpen(false);
    }
  });
  function isPaneEvent(e) {
    return !!(e.target?.closest?.(".tp-dfwv") || e.target?.closest?.(".chat-btn") || e.target?.closest?.(".topbar") || e.target?.closest?.(".country-btn") || e.target?.closest?.(".about") || e.target?.closest?.(".about-btn") || e.target?.closest?.(".contributions") || e.target?.closest?.(".aside-block"));
  }
  var rafID;
  var input;
  var c;
  var dpr = Math.max(1, Math.min(3, window.devicePixelRatio || 1));
  function sizeCanvas(canvas, cssW, cssH) {
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    canvas.style.width = `${cssW}px`;
    canvas.style.height = `${cssH}px`;
  }
  function main() {
    const country = getCountry();
    const width = CONFIG.width;
    const height = CONFIG.height;
    const { gridW, gridH, iterationsPerFrame, compressFactor, stretchFactor } = CONFIG;
    const cellWidth = width / (gridW - 1);
    const cellHeight = height / (gridH - 1);
    const root = document.getElementById("container");
    const pad = STRINGS_PAD;
    const canvasW = AREA_W + pad * 2;
    const canvasH = AREA_H + pad * 2;
    const fontSize = Math.max(9, Math.min(14, cellHeight * 0.95));
    const roofClearance = Math.ceil(fontSize * 0.7);
    const originX = pad + (AREA_W - width) / 2;
    const originY = pad + roofClearance;
    const fullCode = country.cloth;
    const writing = country.writing || "horizontal";
    const charCanvases = {};
    for (const ch of new Set(fullCode)) {
      if (ch === " " || ch === "\u3000") continue;
      const size = Math.ceil(fontSize * 1.35);
      const off = document.createElement("canvas");
      off.width = Math.ceil(size * dpr);
      off.height = Math.ceil(size * dpr);
      off._size = size;
      const octx = off.getContext("2d");
      octx.setTransform(dpr, 0, 0, dpr, 0, 0);
      octx.font = `${fontSize}px ${country.font || '"Songti SC", "STSong", "Noto Serif SC", "Hiragino Mincho ProN", serif'}`;
      octx.textAlign = "center";
      octx.textBaseline = "middle";
      octx.fillStyle = "#2a2620";
      octx.fillText(ch, size / 2, size / 2);
      charCanvases[ch] = off;
    }
    c = document.createElement("canvas");
    root.innerHTML = "";
    root.appendChild(c);
    sizeCanvas(c, canvasW, canvasH);
    const ctx = c.getContext("2d");
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    const particles = [];
    const constraints = [];
    input = new Input({ c, particles, originX, originY, canvasW, canvasH });
    for (let i = 0; i < gridW; i++) {
      for (let j = 0; j < gridH; j++) {
        const x = i * cellWidth;
        const y = j * cellHeight;
        const id = getPointID(j, i, gridH);
        const pinned = j === 0;
        const char = charForCell(fullCode, i, j, gridW, gridH, writing);
        particles.push(new Particle({ x, y, pinned, id, char }));
      }
    }
    for (let i = 0; i < gridW; i++) {
      for (let j = 0; j < gridH; j++) {
        const id = getPointID(j, i, gridH);
        const p = particles[id];
        if (j < gridH - 1) {
          const bottomP = particles[getPointID(j + 1, i, gridH)];
          const constraint = new Constraint({
            p1: p,
            p2: bottomP,
            length: cellHeight,
            id: id + gridW * gridH,
            compressFactor,
            stretchFactor
          });
          constraints.push(constraint);
          p.downConstraint = constraint;
        }
        if (i < gridW - 1) {
          const rightP = particles[getPointID(j, i + 1, gridH)];
          constraints.push(
            new Constraint({
              p1: p,
              p2: rightP,
              length: cellWidth,
              id: id + gridW * gridH * 2,
              compressFactor: 0.6,
              stretchFactor: 4,
              isSpacer: true
            })
          );
        }
      }
    }
    function drawCode() {
      particles.forEach((p) => {
        if (!p.char || p.char === " " || p.char === "\u3000") return;
        const img = charCanvases[p.char];
        if (!img) return;
        let cos = 1;
        let sin = 0;
        const constraint = p.downConstraint;
        if (constraint) {
          const dx = constraint.p2.pos.x - constraint.p1.pos.x;
          const dy = constraint.p2.pos.y - constraint.p1.pos.y;
          const angle = Math.atan2(dy, dx) - Math.PI / 2;
          cos = Math.cos(angle);
          sin = Math.sin(angle);
        }
        const size = img._size;
        const half = size / 2;
        const x = p.pos.x + originX;
        const y = p.pos.y + originY;
        ctx.setTransform(
          cos * dpr,
          sin * dpr,
          -sin * dpr,
          cos * dpr,
          x * dpr,
          y * dpr
        );
        ctx.drawImage(img, -half, -half, size, size);
      });
    }
    let lastDelta = performance.now();
    function runloop(delta) {
      rafID = requestAnimationFrame(runloop);
      const dt = Math.min(32, Math.max(1, delta - lastDelta));
      lastDelta = delta;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, canvasW, canvasH);
      particles.forEach((p) => p.update(dt));
      for (let i = 0; i < iterationsPerFrame; i++) {
        for (let j = 0; j < constraints.length; j++) constraints[j].solve();
      }
      if (CONFIG.contain) particles.forEach((p) => p.contain());
      drawCode();
      if (!romeEntering && input && input.grabbedParticle && input.dragStartX != null) {
        const dragDx = input.dragLastX - input.dragStartX;
        if (Math.abs(dragDx) > width * 0.45) enterRome();
      }
    }
    rafID = requestAnimationFrame(runloop);
  }
  var Input = class {
    constructor({ c: c2, particles, originX, originY, canvasW, canvasH }) {
      this.c = c2;
      this.particles = particles;
      this.originX = originX;
      this.originY = originY;
      this.canvasW = canvasW;
      this.canvasH = canvasH;
      this.mousePos = new Vec2();
      this.grabRadius = 24;
      this.dragStartX = null;
      this.dragLastX = null;
      this.chimeRadiusSq = 55 * 55;
      this.bind();
    }
    localPoint(e) {
      const rect = this.c.getBoundingClientRect();
      return {
        x: (e.clientX - rect.left) / rect.width * this.canvasW - this.originX,
        y: (e.clientY - rect.top) / rect.height * this.canvasH - this.originY
      };
    }
    pointerdown(e) {
      if (isPaneEvent(e)) return;
      const { x, y } = this.localPoint(e);
      this.mousePos.reset(x, y);
      for (const p of this.particles) {
        if (this.mousePos.subtractNew(p.pos).length < this.grabRadius) {
          this.grabbedParticle = p;
          this.dragStartX = x;
          this.dragLastX = x;
          this.grabbedParticle.originalPinnedState = this.grabbedParticle.pinned;
          this.grabbedParticle.pinned = true;
          chimes.strike({
            x,
            y,
            particle: p,
            gridW: CONFIG.gridW,
            intensity: 0.85,
            force: true
          });
          break;
        }
      }
    }
    pointerup(e) {
      if (isPaneEvent(e) && !this.grabbedParticle) return;
      if (this.grabbedParticle) {
        this.grabbedParticle.pinned = this.grabbedParticle.originalPinnedState;
        this.grabbedParticle = null;
      }
      this.dragStartX = null;
      this.dragLastX = null;
    }
    pointermove(e) {
      if (isPaneEvent(e) && !this.grabbedParticle) return;
      const { x, y } = this.localPoint(e);
      this.mousePos.reset(x, y);
      if (this.grabbedParticle) {
        this.grabbedParticle.pos.reset(x, y);
        this.grabbedParticle.oldPos.reset(x, y);
        this.dragLastX = x;
        if (this.dragStartX != null && Math.abs(x - this.dragStartX) > CONFIG.width * 0.45) enterRome();
      }
      let nearest = null;
      let nearestLs = Infinity;
      for (const p of this.particles) {
        const diff = this.mousePos.subtractNew(p.pos);
        const ls = diff.lengthSquared;
        if (ls < CONFIG.mouseSize) {
          const a = diff.angle - Math.PI;
          const strength = smoothstep(CONFIG.mouseSize, -2e3, ls) * CONFIG.mouseStrength / 300;
          p.applyForce(new Vec2(Math.cos(a) * strength, Math.sin(a) * strength));
        }
        if (ls < this.chimeRadiusSq && ls < nearestLs) {
          nearest = p;
          nearestLs = ls;
        }
      }
      if (nearest) {
        const closeness = 1 - nearestLs / this.chimeRadiusSq;
        chimes.strike({
          x,
          y,
          particle: nearest,
          gridW: CONFIG.gridW,
          intensity: 0.2 + closeness * 0.7
        });
      } else {
        chimes.lastParticleId = -1;
      }
    }
    contextmenu(e) {
      e.preventDefault();
    }
    bind() {
      this.pointerdown = this.pointerdown.bind(this);
      this.pointerup = this.pointerup.bind(this);
      this.pointermove = this.pointermove.bind(this);
      this.contextmenu = this.contextmenu.bind(this);
      document.addEventListener("pointerdown", this.pointerdown);
      document.addEventListener("pointerup", this.pointerup);
      document.addEventListener("pointermove", this.pointermove);
      document.addEventListener("contextmenu", this.contextmenu);
    }
    unbind() {
      document.removeEventListener("pointerdown", this.pointerdown);
      document.removeEventListener("pointerup", this.pointerup);
      document.removeEventListener("pointermove", this.pointermove);
      document.removeEventListener("contextmenu", this.contextmenu);
    }
  };
  var Vec2 = class _Vec2 {
    constructor(x = 0, y = 0) {
      this.reset(x, y);
    }
    zero() {
      this.reset(0, 0);
    }
    reset(x = 0, y = 0) {
      this.x = x;
      this.y = y;
    }
    clone() {
      return new _Vec2(this.x, this.y);
    }
    add(v) {
      this.x += v.x;
      this.y += v.y;
      return this;
    }
    subtract(v) {
      this.x -= v.x;
      this.y -= v.y;
      return this;
    }
    subtractNew(v) {
      return this.clone().subtract(v);
    }
    scale(scalar) {
      this.x *= scalar;
      this.y *= scalar;
      return this;
    }
    get lengthSquared() {
      return this.x ** 2 + this.y ** 2;
    }
    get length() {
      return Math.hypot(this.x, this.y);
    }
    get angle() {
      return Math.atan2(this.y, this.x);
    }
    [Symbol.iterator]() {
      const values = [this.x, this.y];
      let i = 0;
      return {
        next() {
          if (i < values.length) return { value: values[i++], done: false };
          return { done: true };
        }
      };
    }
  };
  var Particle = class {
    constructor({ x, y, pinned, id, char } = {}) {
      this.pos = new Vec2(x, y);
      this.oldPos = new Vec2(x, y);
      this.velocity = new Vec2();
      this.acceleration = new Vec2();
      this.pinned = pinned;
      this.id = id;
      this.char = char;
      this.gravityVec = new Vec2();
    }
    contain() {
      if (this.pinned) return;
      const radius = 4;
      if (this.pos.x < radius) {
        this.pos.x = radius;
        this.oldPos.x = this.pos.x + Math.abs(this.oldPos.x - this.pos.x) * 0.8;
      } else if (this.pos.x > CONFIG.width - radius) {
        this.pos.x = CONFIG.width - radius;
        this.oldPos.x = this.pos.x - Math.abs(this.oldPos.x - this.pos.x) * 0.8;
      }
      if (this.pos.y < radius) {
        this.pos.y = radius;
        this.oldPos.y = this.pos.y + Math.abs(this.oldPos.y - this.pos.y) * 0.8;
      } else if (this.pos.y > CONFIG.height - radius) {
        this.pos.y = CONFIG.height - radius;
        this.oldPos.y = this.pos.y - Math.abs(this.oldPos.y - this.pos.y) * 0.8;
      }
    }
    update(delta) {
      if (this.pinned) {
        this.acceleration.zero();
        return;
      }
      this.velocity.reset(
        (this.pos.x - this.oldPos.x) * CONFIG.damping,
        (this.pos.y - this.oldPos.y) * CONFIG.damping
      );
      this.oldPos.reset(...this.pos);
      const dd = delta ** 2;
      this.gravityVec.reset(0, CONFIG.gravity / dd);
      this.applyForce(this.gravityVec);
      this.pos.x += this.velocity.x + this.acceleration.x * dd;
      this.pos.y += this.velocity.y + this.acceleration.y * dd;
      this.acceleration.reset();
    }
    applyForce(v) {
      this.acceleration.add(v);
    }
  };
  var Constraint = class {
    constructor({
      p1,
      p2,
      length,
      id,
      compressFactor,
      stretchFactor,
      isSpacer = false
    }) {
      this.p1 = p1;
      this.p2 = p2;
      this.length = length;
      this.id = id;
      this.isSpacer = isSpacer;
      this.compressFactor = compressFactor;
      this.stretchFactor = stretchFactor;
      this.minLength = length * compressFactor;
      this.maxLength = length * stretchFactor;
      c.addEventListener("update", (e) => {
        const cf = this.isSpacer ? this.compressFactor : e.detail.compressFactor;
        const sf = this.isSpacer ? this.stretchFactor : e.detail.stretchFactor;
        this.minLength = this.length * cf;
        this.maxLength = this.length * sf;
      });
    }
    solve() {
      const dx = this.p2.pos.x - this.p1.pos.x;
      const dy = this.p2.pos.y - this.p1.pos.y;
      const distance = Math.hypot(dx, dy);
      if (distance === 0) return;
      let targetLength = this.length;
      if (distance < this.minLength) targetLength = this.minLength;
      else if (distance > this.maxLength) targetLength = this.maxLength;
      else return;
      const percent = (targetLength - distance) / distance / 2;
      const offsetX = dx * percent;
      const offsetY = dy * percent;
      if (!this.p1.pinned) {
        this.p1.pos.x -= offsetX;
        this.p1.pos.y -= offsetY;
      }
      if (!this.p2.pinned) {
        this.p2.pos.x += offsetX;
        this.p2.pos.y += offsetY;
      }
    }
  };
  function initViews() {
    const stage = document.getElementById("stage");
    const destView = document.getElementById("destinationsView");
    const contribView = document.getElementById("contributionsView");
    const links = document.querySelectorAll("a[data-view]");
    function normalizeView(view) {
      if (view === "destinations" || view === "contributions") return view;
      return "home";
    }
    function setView(view) {
      const next = normalizeView(view);
      const prev = stage.dataset.view || "home";
      if (next === "home" && prev === "destinations") {
        const centered = carousel?.centeredId?.();
        if (centered && centered !== currentCountryId) {
          setCountry(centered, { animate: false });
        }
      }
      if (prev === "contributions" && next !== "contributions") {
        stopContributionsCloth();
      }
      stage.dataset.view = next;
      if (destView) destView.hidden = next !== "destinations";
      if (contribView) contribView.hidden = next !== "contributions";
      links.forEach((a) => {
        a.classList.toggle("is-active", a.dataset.view === next);
      });
      if (next === "destinations") {
        if (isAboutOpen()) setAboutOpen(false);
        carousel?.syncToCountry(currentCountryId);
        carousel?.layout();
      }
      if (next === "contributions") {
        enterContributionsView();
      }
      layoutAreaAboveCopy();
      const hash = next === "home" ? "#home" : `#${next}`;
      if (location.hash !== hash) {
        history.replaceState(null, "", hash);
      }
    }
    links.forEach((a) => {
      a.addEventListener("click", (e) => {
        const view = a.dataset.view;
        if (view === "knowledge" || view === "community") return;
        e.preventDefault();
        setView(view);
      });
    });
    const initial = normalizeView(
      location.hash === "#destinations" ? "destinations" : location.hash === "#contributions" ? "contributions" : "home"
    );
    setView(initial);
    window.setView = setView;
  }
  var AREA_COPY_GAP_PX = 64;
  function layoutAreaAboveCopy() {
    const stage = document.getElementById("stage");
    const area = document.getElementById("area");
    const eyebrow = document.querySelector(".eyebrow");
    const carouselVp = document.getElementById("carouselViewport");
    if (!stage || !area || !eyebrow) return;
    const mobile = window.matchMedia("(max-width: 960px)").matches;
    if (!mobile) {
      area.style.bottom = "";
      area.style.top = "";
      if (carouselVp) {
        carouselVp.style.bottom = "";
        carouselVp.style.top = "";
      }
      return;
    }
    if (stage.dataset.view !== "home") {
      area.style.bottom = "";
      area.style.top = "";
      if (carouselVp) {
        carouselVp.style.bottom = "";
        carouselVp.style.top = "";
      }
      return;
    }
    const stageRect = stage.getBoundingClientRect();
    const eyebrowTop = eyebrow.getBoundingClientRect().top - stageRect.top;
    const bottom = Math.max(0, stageRect.height - eyebrowTop + AREA_COPY_GAP_PX);
    area.style.top = "auto";
    area.style.bottom = `${bottom}px`;
    if (carouselVp && stage.dataset.view !== "destinations") {
      carouselVp.style.top = "auto";
      carouselVp.style.bottom = `${bottom}px`;
    }
  }
  function bindAreaCopyLayout() {
    const run = () => layoutAreaAboveCopy();
    run();
    window.addEventListener("resize", run);
    window.addEventListener("orientationchange", run);
    const copy = document.getElementById("bottomCopy");
    if (copy && typeof ResizeObserver !== "undefined") {
      new ResizeObserver(run).observe(copy);
    }
    document.fonts?.ready?.then?.(run);
  }
  var CAROUSEL_GAP_DESKTOP = 575;
  var CAROUSEL_AREA_DESKTOP = 492;
  var CAROUSEL_SIDE_SCALE = 0.58;
  var CAROUSEL_SNAP_MS = 520;
  function carouselGapPx() {
    const sample = document.querySelector(".carousel__item") || document.getElementById("area");
    const w = sample?.offsetWidth || sample?.getBoundingClientRect?.().width;
    if (!w || !Number.isFinite(w) || w < 8) return CAROUSEL_GAP_DESKTOP;
    return CAROUSEL_GAP_DESKTOP / CAROUSEL_AREA_DESKTOP * w;
  }
  var carousel = null;
  function createCarouselCloth(host, country) {
    if (!host || !country) return null;
    const gridW = country.gridW ?? DEFAULT_GRID_W;
    const gridH = country.gridH ?? DEFAULT_GRID_H;
    const width = AREA_W;
    const height = AREA_H;
    const cellWidth = width / (gridW - 1);
    const cellHeight = height / (gridH - 1);
    const pad = STRINGS_PAD;
    const canvasW = AREA_W + pad * 2;
    const canvasH = AREA_H + pad * 2;
    const fontSize = Math.max(9, Math.min(14, cellHeight * 0.95));
    const roofClearance = Math.ceil(fontSize * 0.7);
    const originX = pad + (AREA_W - width) / 2;
    const originY = pad + roofClearance;
    const fullCode = country.cloth || "";
    const writing = country.writing || "horizontal";
    const font = country.font || '"Songti SC", "STSong", "Noto Serif SC", "Hiragino Mincho ProN", serif';
    const charCanvases = {};
    for (const ch of new Set(fullCode)) {
      if (ch === " " || ch === "\u3000") continue;
      const size = Math.ceil(fontSize * 1.35);
      const off = document.createElement("canvas");
      off.width = Math.ceil(size * dpr);
      off.height = Math.ceil(size * dpr);
      off._size = size;
      const octx = off.getContext("2d");
      octx.setTransform(dpr, 0, 0, dpr, 0, 0);
      octx.font = `${fontSize}px ${font}`;
      octx.textAlign = "center";
      octx.textBaseline = "middle";
      octx.fillStyle = "#2a2620";
      octx.fillText(ch, size / 2, size / 2);
      charCanvases[ch] = off;
    }
    const particles = [];
    const constraints = [];
    for (let i = 0; i < gridW; i++) {
      for (let j = 0; j < gridH; j++) {
        const x = i * cellWidth;
        const y = j * cellHeight;
        const id = getPointID(j, i, gridH);
        const pinned = j === 0;
        const char = charForCell(fullCode, i, j, gridW, gridH, writing);
        particles.push(new Particle({ x, y, pinned, id, char }));
      }
    }
    for (let i = 0; i < gridW; i++) {
      for (let j = 0; j < gridH; j++) {
        const id = getPointID(j, i, gridH);
        const p = particles[id];
        if (j < gridH - 1) {
          const bottomP = particles[getPointID(j + 1, i, gridH)];
          const constraint = new Constraint({
            p1: p,
            p2: bottomP,
            length: cellHeight,
            id: id + gridW * gridH,
            compressFactor: 0.02,
            stretchFactor: 1.1
          });
          constraints.push(constraint);
          p.downConstraint = constraint;
        }
        if (i < gridW - 1) {
          const rightP = particles[getPointID(j, i + 1, gridH)];
          constraints.push(
            new Constraint({
              p1: p,
              p2: rightP,
              length: cellWidth,
              id: id + gridW * gridH * 2,
              compressFactor: 0.6,
              stretchFactor: 4,
              isSpacer: true
            })
          );
        }
      }
    }
    for (let f = 0; f < 70; f++) {
      particles.forEach((p) => p.update(16));
      for (let i = 0; i < 5; i++) {
        for (let j = 0; j < constraints.length; j++) constraints[j].solve();
      }
    }
    const canvas = document.createElement("canvas");
    sizeCanvas(canvas, canvasW, canvasH);
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    host.innerHTML = "";
    host.appendChild(canvas);
    const mousePos = new Vec2();
    const chimeRadiusSq = 55 * 55;
    let active = true;
    function draw() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, canvasW, canvasH);
      particles.forEach((p) => {
        if (!p.char || p.char === " " || p.char === "\u3000") return;
        const img = charCanvases[p.char];
        if (!img) return;
        let cos = 1;
        let sin = 0;
        const constraint = p.downConstraint;
        if (constraint) {
          const dx = constraint.p2.pos.x - constraint.p1.pos.x;
          const dy = constraint.p2.pos.y - constraint.p1.pos.y;
          const angle = Math.atan2(dy, dx) - Math.PI / 2;
          cos = Math.cos(angle);
          sin = Math.sin(angle);
        }
        const size = img._size;
        const half = size / 2;
        const x = p.pos.x + originX;
        const y = p.pos.y + originY;
        ctx.setTransform(
          cos * dpr,
          sin * dpr,
          -sin * dpr,
          cos * dpr,
          x * dpr,
          y * dpr
        );
        ctx.drawImage(img, -half, -half, size, size);
      });
    }
    function tick(dt) {
      if (!active) return;
      particles.forEach((p) => p.update(dt));
      for (let i = 0; i < 4; i++) {
        for (let j = 0; j < constraints.length; j++) constraints[j].solve();
      }
      draw();
    }
    function localPoint(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) return null;
      return {
        x: (clientX - rect.left) / rect.width * canvasW - originX,
        y: (clientY - rect.top) / rect.height * canvasH - originY
      };
    }
    function brush(clientX, clientY, { chime = true } = {}) {
      if (!active) return;
      const pt = localPoint(clientX, clientY);
      if (!pt) return;
      mousePos.reset(pt.x, pt.y);
      let nearest = null;
      let nearestLs = Infinity;
      for (const p of particles) {
        const diff = mousePos.subtractNew(p.pos);
        const ls = diff.lengthSquared;
        if (ls < CONFIG.mouseSize) {
          const a = diff.angle - Math.PI;
          const strength = smoothstep(CONFIG.mouseSize, -2e3, ls) * CONFIG.mouseStrength / 300;
          p.applyForce(new Vec2(Math.cos(a) * strength, Math.sin(a) * strength));
        }
        if (chime && ls < chimeRadiusSq && ls < nearestLs) {
          nearest = p;
          nearestLs = ls;
        }
      }
      if (chime && nearest) {
        const closeness = 1 - nearestLs / chimeRadiusSq;
        chimes.setCountry(country.id);
        chimes.strike({
          x: pt.x,
          y: pt.y,
          particle: nearest,
          gridW,
          intensity: 0.2 + closeness * 0.7
        });
      }
    }
    function containsPoint(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      return clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom;
    }
    draw();
    return {
      countryId: country.id,
      canvas,
      tick,
      brush,
      containsPoint,
      setActive(v) {
        active = v;
      }
    };
  }
  function createContributionsCloth(host, names, cssW, cssH, gridFn) {
    if (!host || !names?.length) return null;
    const width = Math.max(80, cssW);
    const height = Math.max(80, cssH);
    const pad = 56;
    const canvasW = width + pad * 2;
    const canvasH = height + pad * 2;
    const grid = (gridFn || CONTRIB_FALLBACK.contributionsGrid)(names, width);
    const gridW = grid.gridW;
    const gridH = grid.gridH;
    const cellWidth = width / Math.max(1, gridW - 1);
    const cellHeight = height / Math.max(1, gridH - 1);
    const fontSize = Math.max(
      9,
      Math.min(14, Math.min(cellWidth * 0.95, cellHeight * 0.85))
    );
    const originX = pad;
    const originY = pad + Math.ceil(fontSize * 0.35);
    const fullCode = grid.cloth;
    const writing = grid.writing || "horizontal";
    const font = grid.font;
    const charCanvases = {};
    for (const ch of new Set(fullCode)) {
      if (ch === " " || ch === "\u3000") continue;
      const size = Math.ceil(fontSize * 1.35);
      const off = document.createElement("canvas");
      off.width = Math.ceil(size * dpr);
      off.height = Math.ceil(size * dpr);
      off._size = size;
      const octx = off.getContext("2d");
      octx.setTransform(dpr, 0, 0, dpr, 0, 0);
      octx.font = `${fontSize}px ${font}`;
      octx.textAlign = "center";
      octx.textBaseline = "middle";
      octx.fillStyle = "#2a2620";
      octx.fillText(ch, size / 2, size / 2);
      charCanvases[ch] = off;
    }
    const particles = [];
    const constraints = [];
    for (let i = 0; i < gridW; i++) {
      for (let j = 0; j < gridH; j++) {
        const x = i * cellWidth;
        const y = j * cellHeight;
        const id = getPointID(j, i, gridH);
        const pinned = j === 0;
        const char = charForCell(fullCode, i, j, gridW, gridH, writing);
        particles.push(new Particle({ x, y, pinned, id, char }));
      }
    }
    for (let i = 0; i < gridW; i++) {
      for (let j = 0; j < gridH; j++) {
        const id = getPointID(j, i, gridH);
        const p = particles[id];
        if (j < gridH - 1) {
          const bottomP = particles[getPointID(j + 1, i, gridH)];
          const constraint = new Constraint({
            p1: p,
            p2: bottomP,
            length: cellHeight,
            id: id + gridW * gridH,
            compressFactor: 0.02,
            stretchFactor: 1.1
          });
          constraints.push(constraint);
          p.downConstraint = constraint;
        }
        if (i < gridW - 1) {
          const rightP = particles[getPointID(j, i + 1, gridH)];
          constraints.push(
            new Constraint({
              p1: p,
              p2: rightP,
              length: cellWidth,
              id: id + gridW * gridH * 2,
              compressFactor: 0.6,
              stretchFactor: 4,
              isSpacer: true
            })
          );
        }
      }
    }
    for (let f = 0; f < 70; f++) {
      particles.forEach((p) => p.update(16));
      for (let i = 0; i < 5; i++) {
        for (let j = 0; j < constraints.length; j++) constraints[j].solve();
      }
    }
    const canvas = document.createElement("canvas");
    sizeCanvas(canvas, canvasW, canvasH);
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    host.innerHTML = "";
    host.appendChild(canvas);
    const mousePos = new Vec2();
    let destroyed = false;
    function draw() {
      if (destroyed) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, canvasW, canvasH);
      particles.forEach((p) => {
        if (!p.char || p.char === " " || p.char === "\u3000") return;
        const img = charCanvases[p.char];
        if (!img) return;
        let cos = 1;
        let sin = 0;
        const constraint = p.downConstraint;
        if (constraint) {
          const dx = constraint.p2.pos.x - constraint.p1.pos.x;
          const dy = constraint.p2.pos.y - constraint.p1.pos.y;
          const angle = Math.atan2(dy, dx) - Math.PI / 2;
          cos = Math.cos(angle);
          sin = Math.sin(angle);
        }
        const size = img._size;
        const half = size / 2;
        const x = p.pos.x + originX;
        const y = p.pos.y + originY;
        ctx.setTransform(
          cos * dpr,
          sin * dpr,
          -sin * dpr,
          cos * dpr,
          x * dpr,
          y * dpr
        );
        ctx.drawImage(img, -half, -half, size, size);
      });
    }
    function tick(dt) {
      if (destroyed) return;
      particles.forEach((p) => p.update(dt));
      for (let i = 0; i < 4; i++) {
        for (let j = 0; j < constraints.length; j++) constraints[j].solve();
      }
      draw();
    }
    function localPoint(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) return null;
      return {
        x: (clientX - rect.left) / rect.width * canvasW - originX,
        y: (clientY - rect.top) / rect.height * canvasH - originY
      };
    }
    function brush(clientX, clientY) {
      if (destroyed) return;
      const pt = localPoint(clientX, clientY);
      if (!pt) return;
      mousePos.reset(pt.x, pt.y);
      for (const p of particles) {
        const diff = mousePos.subtractNew(p.pos);
        const ls = diff.lengthSquared;
        if (ls < CONFIG.mouseSize) {
          const a = diff.angle - Math.PI;
          const strength = smoothstep(CONFIG.mouseSize, -2e3, ls) * CONFIG.mouseStrength / 300;
          p.applyForce(new Vec2(Math.cos(a) * strength, Math.sin(a) * strength));
        }
      }
    }
    function onPointerMove(e) {
      brush(e.clientX, e.clientY);
    }
    canvas.addEventListener("pointermove", onPointerMove);
    draw();
    return {
      canvas,
      tick,
      brush,
      destroy() {
        destroyed = true;
        canvas.removeEventListener("pointermove", onPointerMove);
        host.innerHTML = "";
      }
    };
  }
  function initCarousel() {
    const root = document.getElementById("carousel");
    const track = document.getElementById("carouselTrack");
    if (!root || !track) return;
    const n = COUNTRY_ORDER.length;
    const items = [];
    const cloths = [];
    track.innerHTML = "";
    COUNTRY_ORDER.forEach((id) => {
      const country = COUNTRIES[id];
      const el = document.createElement("article");
      el.className = "carousel__item";
      el.dataset.country = id;
      el.setAttribute("role", "option");
      el.setAttribute("aria-label", country.name);
      el.innerHTML = `
      <div class="carousel__area">
        <div class="shadow" aria-hidden="true">
          <img class="shadow__layer shadow__layer--sharp" src="./shadow.svg" alt="" />
          <img class="shadow__layer shadow__layer--soft" src="./shadow.svg" alt="" />
          <img class="shadow__layer shadow__layer--softer" src="./shadow.svg" alt="" />
          <img class="shadow__layer shadow__layer--softest" src="./shadow.svg" alt="" />
        </div>
        <div class="strings carousel__strings" aria-hidden="true"></div>
        <div class="roof" aria-hidden="true">
          <img src="${country.roof}" alt="" draggable="false" />
        </div>
      </div>
    `;
      track.appendChild(el);
      const cloth = createCarouselCloth(
        el.querySelector(".carousel__strings"),
        country
      );
      if (cloth) cloths.push(cloth);
      items.push(el);
    });
    let index = COUNTRY_ORDER.indexOf(currentCountryId);
    if (index < 0) index = COUNTRY_ORDER.indexOf(DEFAULT_COUNTRY);
    let animRaf = 0;
    let simRaf = 0;
    let lastSim = performance.now();
    let dragging = false;
    let pointerId = null;
    let startX = 0;
    let startIndex = 0;
    let moved = false;
    let lastX = 0;
    let lastT = 0;
    let velocity = 0;
    function wrapDelta(d) {
      let x = d;
      while (x > n / 2) x -= n;
      while (x < -n / 2) x += n;
      return x;
    }
    function scaleFor(absD) {
      if (absD <= 1) {
        return 1 - absD * (1 - CAROUSEL_SIDE_SCALE);
      }
      const extra = Math.min(1, absD - 1);
      return CAROUSEL_SIDE_SCALE * (1 - extra * 0.15);
    }
    function layout() {
      items.forEach((el, i) => {
        const d = wrapDelta(i - index);
        const x = d * carouselGapPx();
        const absD = Math.abs(d);
        const s = scaleFor(absD);
        el.style.transform = `translate3d(${x}px, 0, 0) scale(${s})`;
        el.style.zIndex = String(Math.round(100 - absD * 20));
        el.classList.toggle("is-center", absD < 0.35);
        el.setAttribute("aria-selected", absD < 0.35 ? "true" : "false");
        el.style.opacity = absD > 1.65 ? "0" : "1";
        el.style.pointerEvents = absD > 1.65 ? "none" : "auto";
        if (cloths[i]) cloths[i].setActive(absD <= 1.65);
      });
    }
    function nearestIndex(v) {
      let best = Math.round(v);
      best = (best % n + n) % n;
      return best;
    }
    function syncToCountry(id) {
      const i = COUNTRY_ORDER.indexOf(id);
      if (i >= 0) index = i;
      layout();
    }
    function animateTo(target, duration = CAROUSEL_SNAP_MS) {
      cancelAnimationFrame(animRaf);
      let delta = wrapDelta(target - index);
      const from = index;
      const to = from + delta;
      const t0 = performance.now();
      function frame(now) {
        const t = Math.min(1, (now - t0) / duration);
        const ease = 1 - Math.pow(1 - t, 3);
        index = from + (to - from) * ease;
        if (index > n * 2 || index < -n) {
          index = (index % n + n) % n;
        }
        layout();
        if (t < 1) {
          animRaf = requestAnimationFrame(frame);
        } else {
          index = nearestIndex(to);
          layout();
        }
      }
      animRaf = requestAnimationFrame(frame);
    }
    function isDestinationsView() {
      return document.getElementById("stage")?.dataset.view === "destinations";
    }
    function simLoop(now) {
      simRaf = requestAnimationFrame(simLoop);
      if (!isDestinationsView()) {
        lastSim = now;
        return;
      }
      const dt = Math.min(32, Math.max(1, now - lastSim));
      lastSim = now;
      for (const cloth of cloths) cloth.tick(dt);
    }
    simRaf = requestAnimationFrame(simLoop);
    function brushFromEvent(e) {
      if (!isDestinationsView() || moved) return;
      for (let i = cloths.length - 1; i >= 0; i--) {
        const cloth = cloths[i];
        if (!cloth) continue;
        const d = Math.abs(wrapDelta(i - index));
        if (d > 1.65) continue;
        if (cloth.containsPoint(e.clientX, e.clientY)) {
          cloth.brush(e.clientX, e.clientY);
          return;
        }
      }
    }
    function onPointerDown(e) {
      if (e.button != null && e.button !== 0) return;
      dragging = true;
      moved = false;
      pointerId = e.pointerId;
      startX = e.clientX;
      startIndex = index;
      lastX = e.clientX;
      lastT = performance.now();
      velocity = 0;
      cancelAnimationFrame(animRaf);
      root.classList.add("is-dragging");
      try {
        root.setPointerCapture(pointerId);
      } catch (_) {
      }
    }
    function onPointerMove(e) {
      if (dragging && e.pointerId === pointerId) {
        const dx = e.clientX - startX;
        if (Math.abs(dx) > 4) moved = true;
        if (moved) {
          const now = performance.now();
          const dt = Math.max(1, now - lastT);
          const vx = (e.clientX - lastX) / dt;
          velocity = velocity * 0.65 + vx * 0.35;
          velocity = Math.max(-2.2, Math.min(2.2, velocity));
          lastX = e.clientX;
          lastT = now;
          index = startIndex - dx / carouselGapPx();
          layout();
          return;
        }
      }
      brushFromEvent(e);
    }
    function onPointerUp(e) {
      if (!dragging || e.pointerId !== pointerId) return;
      dragging = false;
      root.classList.remove("is-dragging");
      try {
        root.releasePointerCapture(pointerId);
      } catch (_) {
      }
      pointerId = null;
      if (!moved) {
        const hit = e.target?.closest?.(".carousel__item");
        if (hit) {
          const id = hit.dataset.country;
          const hitIndex = COUNTRY_ORDER.indexOf(id);
          if (hit.classList.contains("is-center") && id) {
            setCountry(id, { animate: false });
            window.setView?.("home");
            return;
          }
          if (hitIndex >= 0) {
            animateTo(hitIndex);
            return;
          }
        }
        animateTo(nearestIndex(index));
        moved = false;
        return;
      }
      const gap = carouselGapPx();
      const flickIndex = Math.max(
        -0.55,
        Math.min(0.55, -velocity * 140 / gap)
      );
      const releaseNearest = Math.round(index);
      let target = Math.round(index + flickIndex);
      target = Math.max(releaseNearest - 1, Math.min(releaseNearest + 1, target));
      const dragged = index - startIndex;
      if (Math.abs(dragged) < 0.2 && Math.abs(flickIndex) < 0.22) {
        target = Math.round(startIndex);
      }
      target = (target % n + n) % n;
      animateTo(target);
      moved = false;
      velocity = 0;
    }
    root.addEventListener("pointerdown", onPointerDown);
    root.addEventListener("pointermove", onPointerMove);
    root.addEventListener("pointerup", onPointerUp);
    root.addEventListener("pointercancel", onPointerUp);
    root.addEventListener(
      "wheel",
      (e) => {
        if (!isDestinationsView()) return;
        e.preventDefault();
        const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        cancelAnimationFrame(animRaf);
        index += delta / carouselGapPx();
        layout();
        clearTimeout(root._wheelSnap);
        root._wheelSnap = setTimeout(() => {
          animateTo(nearestIndex(index));
        }, 80);
      },
      { passive: false }
    );
    root.addEventListener("keydown", (e) => {
      if (!isDestinationsView()) return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        animateTo(Math.round(index) - 1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        animateTo(Math.round(index) + 1);
      } else if (e.key === "Enter") {
        e.preventDefault();
        const id = COUNTRY_ORDER[nearestIndex(index)];
        if (id) {
          setCountry(id, { animate: false });
          window.setView?.("home");
        }
      }
    });
    layout();
    carousel = {
      layout,
      syncToCountry,
      animateTo,
      centeredId: () => COUNTRY_ORDER[nearestIndex(index)]
    };
  }
  main();
  applyClothSettings(getCountry());
  applyCountryCopy(getCountry());
  chimes.setCountry(getCountry().id);
  updateSideButtons();
  initCarousel();
  initViews();
  bindAreaCopyLayout();
  document.getElementById("btnLeft")?.addEventListener("click", () => {
    const id = document.getElementById("btnLeft")?.dataset.country;
    if (id) setCountry(id, { direction: -1 });
  });
  document.getElementById("btnRight")?.addEventListener("click", () => {
    const id = document.getElementById("btnRight")?.dataset.country;
    if (id) setCountry(id, { direction: 1 });
  });
})();
