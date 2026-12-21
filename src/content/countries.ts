// ISO 3166-1 country codes. Names come from the browser in English, so the list stays
// correct without a large hand-typed table.
const CODES = 'AF AX AL DZ AS AD AO AI AG AR AM AW AU AT AZ BS BH BD BB BY BE BZ BJ BM BT BO BA BW BR BN BG BF BI CV KH CM CA KY CF TD CL CN CO KM CG CD CK CR CI HR CU CW CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FK FO FJ FI FR GF PF GA GM GE DE GH GI GR GL GD GP GU GT GG GN GW GY HT HN HK HU IS IN ID IR IQ IE IM IL IT JM JP JE JO KZ KE KI KP KR XK KW KG LA LV LB LS LR LY LI LT LU MO MG MW MY MV ML MT MH MQ MR MU YT MX FM MD MC MN ME MS MA MZ MM NA NR NP NL NC NZ NI NE NG NU MK MP NO OM PK PW PS PA PG PY PE PH PL PT PR QA RE RO RU RW BL SH KN LC MF PM VC WS SM ST SA SN RS SC SL SG SX SK SI SB SO ZA SS ES LK SD SR SE CH SY TW TJ TZ TH TL TG TK TO TT TN TR TM TC TV UG UA AE GB US UY UZ VU VA VE VN VG VI WF EH YE ZM ZW'.split(' ');

let cache: string[] | null = null;
export function countryNames(): string[] {
  if (cache) return cache;
  let names: string[];
  try {
    const dn = new Intl.DisplayNames(['en-GB'], { type: 'region' });
    names = CODES.map((c) => dn.of(c) ?? c);
  } catch { names = CODES; }
  cache = [...new Set(names)].sort((a, b) => a.localeCompare(b, 'en-GB'));
  return cache;
}
