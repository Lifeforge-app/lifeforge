export type CurrencyInfo = {
  name: string
  countryAlpha3: string
  symbol: string
  country: string
}

export const CURRENCIES: Record<string, CurrencyInfo> = {
  AFN: {
    name: 'Afghani',
    countryAlpha3: 'AFG',
    symbol: '؋',
    country: 'AF'
  },
  ALL: {
    name: 'Lek',
    countryAlpha3: 'ALB',
    symbol: 'Lek',
    country: 'AL'
  },
  DZD: {
    name: 'Algerian Dinar',
    countryAlpha3: 'DZA',
    symbol: 'د.ج',
    country: 'DZ'
  },
  USD: {
    name: 'US Dollar',
    countryAlpha3: 'USA',
    symbol: '$',
    country: 'US'
  },
  EUR: {
    name: 'Euro',
    countryAlpha3: 'ESP',
    symbol: '€',
    country: 'ES'
  },
  AOA: {
    name: 'Kwanza',
    countryAlpha3: 'AGO',
    symbol: 'Kz',
    country: 'AO'
  },
  XCD: {
    name: 'East Caribbean Dollar',
    countryAlpha3: 'VCT',
    symbol: '$',
    country: 'VC'
  },
  ARS: {
    name: 'Argentine Peso',
    countryAlpha3: 'ARG',
    symbol: '$',
    country: 'AR'
  },
  AMD: {
    name: 'Armenian Dram',
    countryAlpha3: 'ARM',
    symbol: 'Դ',
    country: 'AM'
  },
  AWG: {
    name: 'Aruban Florin',
    countryAlpha3: 'ABW',
    symbol: 'ƒ',
    country: 'AW'
  },
  AUD: {
    name: 'Australian Dollar',
    countryAlpha3: 'TUV',
    symbol: '$',
    country: 'AU'
  },
  AZN: {
    name: 'Azerbaijanian Manat',
    countryAlpha3: 'AZE',
    symbol: '₼',
    country: 'AZ'
  },
  BSD: {
    name: 'Bahamian Dollar',
    countryAlpha3: 'BHS',
    symbol: '$',
    country: 'BS'
  },
  BHD: {
    name: 'Bahraini Dinar',
    countryAlpha3: 'BHR',
    symbol: 'ب.د',
    country: 'BH'
  },
  BDT: {
    name: 'Taka',
    countryAlpha3: 'BGD',
    symbol: '৳',
    country: 'BD'
  },
  BBD: {
    name: 'Barbados Dollar',
    countryAlpha3: 'BRB',
    symbol: '$',
    country: 'BB'
  },
  BYN: {
    name: 'Belarussian Ruble',
    countryAlpha3: 'BLR',
    symbol: 'Br',
    country: 'BY'
  },
  BZD: {
    name: 'Belize Dollar',
    countryAlpha3: 'BLZ',
    symbol: 'BZ$',
    country: 'BZ'
  },
  XOF: {
    name: 'CFA Franc BCEAO',
    countryAlpha3: 'TGO',
    symbol: 'CFA',
    country: 'TG'
  },
  BMD: {
    name: 'Bermudian Dollar',
    countryAlpha3: 'BMU',
    symbol: '$',
    country: 'BM'
  },
  BTN: {
    name: 'Ngultrum',
    countryAlpha3: 'BTN',
    symbol: '',
    country: 'BT'
  },
  INR: {
    name: 'Indian Rupee',
    countryAlpha3: 'IND',
    symbol: '₹',
    country: 'IN'
  },
  BOB: {
    name: 'Boliviano',
    countryAlpha3: 'BOL',
    symbol: '$b',
    country: 'BO'
  },
  BOV: {
    name: 'Mvdol',
    countryAlpha3: 'BOL',
    symbol: '$b',
    country: 'BO'
  },
  BAM: {
    name: 'Convertible Mark',
    countryAlpha3: 'BIH',
    symbol: 'KM',
    country: 'BA'
  },
  BWP: {
    name: 'Pula',
    countryAlpha3: 'BWA',
    symbol: 'P',
    country: 'BW'
  },
  NOK: {
    name: 'Norwegian Krone',
    countryAlpha3: 'NOR',
    symbol: 'kr',
    country: 'NO'
  },
  BRL: {
    name: 'Brazilian Real',
    countryAlpha3: 'BRA',
    symbol: 'R$',
    country: 'BR'
  },
  BND: {
    name: 'Brunei Dollar',
    countryAlpha3: 'BRN',
    symbol: '$',
    country: 'BN'
  },
  BGN: {
    name: 'Bulgarian Lev',
    countryAlpha3: 'BGR',
    symbol: 'лв',
    country: 'BG'
  },
  BIF: {
    name: 'Burundi Franc',
    countryAlpha3: 'BDI',
    symbol: '₣',
    country: 'BI'
  },
  CVE: {
    name: 'Cabo Verde Escudo',
    countryAlpha3: 'CPV',
    symbol: '$',
    country: 'CV'
  },
  KHR: {
    name: 'Riel',
    countryAlpha3: 'KHM',
    symbol: '៛',
    country: 'KH'
  },
  XAF: {
    name: 'CFA Franc BEAC',
    countryAlpha3: 'GNB',
    symbol: '₣',
    country: 'GN'
  },
  CAD: {
    name: 'Canadian Dollar',
    countryAlpha3: 'CAN',
    symbol: '$',
    country: 'CA'
  },
  KYD: {
    name: 'Cayman Islands Dollar',
    countryAlpha3: 'CYM',
    symbol: '$',
    country: 'KY'
  },
  CLF: {
    name: 'Unidad de Fomento',
    countryAlpha3: 'CHL',
    symbol: 'UF',
    country: 'CL'
  },
  CLP: {
    name: 'Chilean Peso',
    countryAlpha3: 'CHL',
    symbol: '$',
    country: 'CL'
  },
  CNY: {
    name: 'Yuan Renminbi',
    countryAlpha3: 'CHN',
    symbol: '¥',
    country: 'CN'
  },
  COP: {
    name: 'Colombian Peso',
    countryAlpha3: 'COL',
    symbol: '$',
    country: 'CO'
  },
  COU: {
    name: 'Unidad de Valor Real',
    countryAlpha3: 'COL',
    symbol: '$',
    country: 'CO'
  },
  KMF: {
    name: 'Comoro Franc',
    countryAlpha3: 'COM',
    symbol: 'CF',
    country: 'KM'
  },
  CDF: {
    name: 'Congolese Franc',
    countryAlpha3: 'COD',
    symbol: '₣',
    country: 'CD'
  },
  NZD: {
    name: 'New Zealand Dollar',
    countryAlpha3: 'NIU',
    symbol: '$',
    country: 'NZ'
  },
  CRC: {
    name: 'Costa Rican Colon',
    countryAlpha3: 'CRI',
    symbol: '₡',
    country: 'CR'
  },
  HRK: {
    name: 'Kuna',
    countryAlpha3: 'HRV',
    symbol: 'kn',
    country: 'HR'
  },
  CUC: {
    name: 'Peso Convertible',
    countryAlpha3: 'CUB',
    symbol: 'CUC$',
    country: 'CU'
  },
  CUP: {
    name: 'Cuban Peso',
    countryAlpha3: 'CUB',
    symbol: '₱',
    country: 'CU'
  },
  ANG: {
    name: 'Netherlands Antillean Guilder',
    countryAlpha3: 'ANT',
    symbol: 'ƒ',
    country: 'AN'
  },
  CZK: {
    name: 'Czech Koruna',
    countryAlpha3: 'CZE',
    symbol: 'Kč',
    country: 'CZ'
  },
  DKK: {
    name: 'Danish Krone',
    countryAlpha3: 'DNK',
    symbol: 'kr',
    country: 'DK'
  },
  DJF: {
    name: 'Djibouti Franc',
    countryAlpha3: 'DJI',
    symbol: '₣',
    country: 'DJ'
  },
  DOP: {
    name: 'Dominican Peso',
    countryAlpha3: 'DOM',
    symbol: 'RD$',
    country: 'DO'
  },
  EGP: {
    name: 'Egyptian Pound',
    countryAlpha3: 'EGY',
    symbol: '£',
    country: 'EG'
  },
  SVC: {
    name: 'El Salvador Colon',
    countryAlpha3: 'SLV',
    symbol: '$',
    country: 'SV'
  },
  ERN: {
    name: 'Nakfa',
    countryAlpha3: 'ERI',
    symbol: 'Nfk',
    country: 'ER'
  },
  ETB: {
    name: 'Ethiopian Birr',
    countryAlpha3: 'ETH',
    symbol: '',
    country: 'ET'
  },
  FKP: {
    name: 'Falkland Islands Pound',
    countryAlpha3: 'FLK',
    symbol: '£',
    country: 'FK'
  },
  FJD: {
    name: 'Fiji Dollar',
    countryAlpha3: 'FJI',
    symbol: '$',
    country: 'FJ'
  },
  XPF: {
    name: 'CFP Franc',
    countryAlpha3: 'PYF',
    symbol: '₣',
    country: 'PF'
  },
  GMD: {
    name: 'Dalasi',
    countryAlpha3: 'GMB',
    symbol: 'D',
    country: 'GM'
  },
  GEL: {
    name: 'Lari',
    countryAlpha3: 'GEO',
    symbol: 'ლ',
    country: 'GE'
  },
  GHS: {
    name: 'Ghana Cedi',
    countryAlpha3: 'GHA',
    symbol: '¢',
    country: 'GH'
  },
  GIP: {
    name: 'Gibraltar Pound',
    countryAlpha3: 'GIB',
    symbol: '£',
    country: 'GI'
  },
  GTQ: {
    name: 'Quetzal',
    countryAlpha3: 'GTM',
    symbol: 'Q',
    country: 'GT'
  },
  GBP: {
    name: 'Pound Sterling',
    countryAlpha3: 'GBR',
    symbol: '£',
    country: 'GB'
  },
  GNF: {
    name: 'Guinea Franc',
    countryAlpha3: 'GIN',
    symbol: '₣',
    country: 'GN'
  },
  GYD: {
    name: 'Guyana Dollar',
    countryAlpha3: 'GUY',
    symbol: '$',
    country: 'GY'
  },
  HTG: {
    name: 'Gourde',
    countryAlpha3: 'HTI',
    symbol: 'G',
    country: 'HT'
  },
  HNL: {
    name: 'Lempira',
    countryAlpha3: 'HND',
    symbol: 'L',
    country: 'HN'
  },
  HKD: {
    name: 'Hong Kong Dollar',
    countryAlpha3: 'HKG',
    symbol: '$',
    country: 'HK'
  },
  HUF: {
    name: 'Forint',
    countryAlpha3: 'HUN',
    symbol: 'Ft',
    country: 'HU'
  },
  ISK: {
    name: 'Iceland Krona',
    countryAlpha3: 'ISL',
    symbol: 'kr',
    country: 'IS'
  },
  IDR: {
    name: 'Rupiah',
    countryAlpha3: 'IDN',
    symbol: 'Rp',
    country: 'ID'
  },
  XDR: {
    name: 'SDR (Special Drawing Right)',
    countryAlpha3: 'XDR',
    symbol: 'SDR',
    country: 'XD'
  },
  IRR: {
    name: 'Iranian Rial',
    countryAlpha3: 'IRN',
    symbol: '﷼',
    country: 'IR'
  },
  IQD: {
    name: 'Iraqi Dinar',
    countryAlpha3: 'IRQ',
    symbol: 'ع.د',
    country: 'IQ'
  },
  ILS: {
    name: 'New Israeli Sheqel',
    countryAlpha3: 'ISR',
    symbol: '₪',
    country: 'IL'
  },
  JMD: {
    name: 'Jamaican Dollar',
    countryAlpha3: 'JAM',
    symbol: 'J$',
    country: 'JM'
  },
  JPY: {
    name: 'Yen',
    countryAlpha3: 'JPN',
    symbol: '¥',
    country: 'JP'
  },
  JOD: {
    name: 'Jordanian Dinar',
    countryAlpha3: 'JOR',
    symbol: 'د.ا',
    country: 'JO'
  },
  KZT: {
    name: 'Tenge',
    countryAlpha3: 'KAZ',
    symbol: 'лв',
    country: 'KZ'
  },
  KES: {
    name: 'Kenyan Shilling',
    countryAlpha3: 'KEN',
    symbol: 'Sh',
    country: 'KE'
  },
  KPW: {
    name: 'North Korean Won',
    countryAlpha3: 'PRK',
    symbol: '₩',
    country: 'KP'
  },
  KRW: {
    name: 'Won',
    countryAlpha3: 'KOR',
    symbol: '₩',
    country: 'KR'
  },
  KWD: {
    name: 'Kuwaiti Dinar',
    countryAlpha3: 'KWT',
    symbol: 'د.ك',
    country: 'KW'
  },
  KGS: {
    name: 'Som',
    countryAlpha3: 'KGZ',
    symbol: 'лв',
    country: 'KG'
  },
  LAK: {
    name: 'Kip',
    countryAlpha3: 'LAO',
    symbol: '₭',
    country: 'LA'
  },
  LBP: {
    name: 'Lebanese Pound',
    countryAlpha3: 'LBN',
    symbol: '£',
    country: 'LB'
  },
  LSL: {
    name: 'Loti',
    countryAlpha3: 'LSO',
    symbol: 'L',
    country: 'LS'
  },
  ZAR: {
    name: 'Rand',
    countryAlpha3: 'ZAF',
    symbol: 'R',
    country: 'ZA'
  },
  LRD: {
    name: 'Liberian Dollar',
    countryAlpha3: 'LBR',
    symbol: '$',
    country: 'LR'
  },
  LYD: {
    name: 'Libyan Dinar',
    countryAlpha3: 'LBY',
    symbol: 'ل.د',
    country: 'LY'
  },
  CHF: {
    name: 'Swiss Franc',
    countryAlpha3: 'CHE',
    symbol: 'CHF',
    country: 'CH'
  },
  MOP: {
    name: 'Pataca',
    countryAlpha3: 'MAC',
    symbol: 'P',
    country: 'MO'
  },
  MGA: {
    name: 'Malagasy Ariary',
    countryAlpha3: 'MDG',
    symbol: '',
    country: 'MG'
  },
  MWK: {
    name: 'Kwacha',
    countryAlpha3: 'MWI',
    symbol: 'MK',
    country: 'MW'
  },
  MYR: {
    name: 'Malaysian Ringgit',
    countryAlpha3: 'MYS',
    symbol: 'RM',
    country: 'MY'
  },
  MVR: {
    name: 'Rufiyaa',
    countryAlpha3: 'MDV',
    symbol: 'ރ.',
    country: 'MV'
  },
  MRU: {
    name: 'Ouguiya',
    countryAlpha3: 'MRT',
    symbol: 'UM',
    country: 'MR'
  },
  MUR: {
    name: 'Mauritius Rupee',
    countryAlpha3: 'MUS',
    symbol: '₨',
    country: 'MU'
  },
  XUA: {
    name: 'ADB Unit of Account',
    countryAlpha3: 'XUA',
    symbol: 'XUA',
    country: 'XA'
  },
  MXN: {
    name: 'Mexican Peso',
    countryAlpha3: 'MEX',
    symbol: '$',
    country: 'MX'
  },
  MXV: {
    name: 'Mexican Unidad de Inversion (UDI)',
    countryAlpha3: 'MEX',
    symbol: 'MXV',
    country: 'MX'
  },
  MDL: {
    name: 'Moldovan Leu',
    countryAlpha3: 'MDA',
    symbol: 'L',
    country: 'MD'
  },
  MNT: {
    name: 'Tugrik',
    countryAlpha3: 'MNG',
    symbol: ' د.إ',
    country: 'MN'
  },
  MAD: {
    name: 'Moroccan Dirham',
    countryAlpha3: 'MAR',
    symbol: 'د.م.',
    country: 'MA'
  },
  MZN: {
    name: 'Mozambique Metical',
    countryAlpha3: 'MOZ',
    symbol: 'MT',
    country: 'MZ'
  },
  MMK: {
    name: 'Kyat',
    countryAlpha3: 'MMR',
    symbol: 'K',
    country: 'MM'
  },
  NAD: {
    name: 'Namibia Dollar',
    countryAlpha3: 'NAM',
    symbol: '$',
    country: 'NA'
  },
  NPR: {
    name: 'Nepalese Rupee',
    countryAlpha3: 'NPL',
    symbol: '₨',
    country: 'NP'
  },
  NIO: {
    name: 'Cordoba Oro',
    countryAlpha3: 'NIC',
    symbol: 'C$',
    country: 'NI'
  },
  NGN: {
    name: 'Naira',
    countryAlpha3: 'NGA',
    symbol: '₦',
    country: 'NG'
  },
  OMR: {
    name: 'Rial Omani',
    countryAlpha3: 'OMN',
    symbol: '﷼',
    country: 'OM'
  },
  PKR: {
    name: 'Pakistan Rupee',
    countryAlpha3: 'PAK',
    symbol: '₨',
    country: 'PK'
  },
  PAB: {
    name: 'Balboa',
    countryAlpha3: 'PAN',
    symbol: 'B/.',
    country: 'PA'
  },
  PGK: {
    name: 'Kina',
    countryAlpha3: 'PNG',
    symbol: 'K',
    country: 'PG'
  },
  PYG: {
    name: 'Guarani',
    countryAlpha3: 'PRY',
    symbol: 'Gs',
    country: 'PY'
  },
  PEN: {
    name: 'Nuevo Sol',
    countryAlpha3: 'PER',
    symbol: 'S/.',
    country: 'PE'
  },
  PHP: {
    name: 'Philippine Peso',
    countryAlpha3: 'PHL',
    symbol: '₱',
    country: 'PH'
  },
  PLN: {
    name: 'Zloty',
    countryAlpha3: 'POL',
    symbol: 'zł',
    country: 'PL'
  },
  QAR: {
    name: 'Qatari Rial',
    countryAlpha3: 'QAT',
    symbol: '﷼',
    country: 'QA'
  },
  MKD: {
    name: 'Denar',
    countryAlpha3: 'MKD',
    symbol: 'ден',
    country: 'MK'
  },
  RON: {
    name: 'Romanian Leu',
    countryAlpha3: 'ROU',
    symbol: 'lei',
    country: 'RO'
  },
  RUB: {
    name: 'Russian Ruble',
    countryAlpha3: 'RUS',
    symbol: '₽',
    country: 'RU'
  },
  RWF: {
    name: 'Rwanda Franc',
    countryAlpha3: 'RWA',
    symbol: '₣',
    country: 'RW'
  },
  SHP: {
    name: 'Saint Helena Pound',
    countryAlpha3: 'SHN',
    symbol: '£',
    country: 'SH'
  },
  WST: {
    name: 'Tala',
    countryAlpha3: 'WSM',
    symbol: 'T',
    country: 'WS'
  },
  STN: {
    name: 'Dobra',
    countryAlpha3: 'STP',
    symbol: 'Db',
    country: 'ST'
  },
  SAR: {
    name: 'Saudi Riyal',
    countryAlpha3: 'SAU',
    symbol: '﷼',
    country: 'SA'
  },
  RSD: {
    name: 'Serbian Dinar',
    countryAlpha3: 'SRB',
    symbol: 'Дин.',
    country: 'RS'
  },
  SCR: {
    name: 'Seychelles Rupee',
    countryAlpha3: 'SYC',
    symbol: '₨',
    country: 'SC'
  },
  SLL: {
    name: 'Leone',
    countryAlpha3: 'SLE',
    symbol: 'Le',
    country: 'SL'
  },
  SGD: {
    name: 'Singapore Dollar',
    countryAlpha3: 'SGP',
    symbol: '$',
    country: 'SG'
  },
  XSU: {
    name: 'Sucre',
    countryAlpha3: 'SUR',
    symbol: 'S/.',
    country: 'XS'
  },
  SBD: {
    name: 'Solomon Islands Dollar',
    countryAlpha3: 'SLB',
    symbol: '$',
    country: 'SB'
  },
  SOS: {
    name: 'Somali Shilling',
    countryAlpha3: 'SOM',
    symbol: 'S',
    country: 'SO'
  },
  SSP: {
    name: 'South Sudanese Pound',
    countryAlpha3: 'SSD',
    symbol: '£',
    country: 'SS'
  },
  LKR: {
    name: 'Sri Lanka Rupee',
    countryAlpha3: 'LKA',
    symbol: '₨',
    country: 'LK'
  },
  SDG: {
    name: 'Sudanese Pound',
    countryAlpha3: 'SDN',
    symbol: '£',
    country: 'SD'
  },
  SLE: {
    name: 'Sierra Leone Leone',
    countryAlpha3: 'SLL',
    symbol: 'Le',
    country: 'SL'
  },
  SRD: {
    name: 'Surinam Dollar',
    countryAlpha3: 'SUR',
    symbol: '$',
    country: 'SR'
  },
  SZL: {
    name: 'Lilangeni',
    countryAlpha3: 'SWZ',
    symbol: 'L',
    country: 'SZ'
  },
  SEK: {
    name: 'Swedish Krona',
    countryAlpha3: 'SWE',
    symbol: 'kr',
    country: 'SE'
  },
  CHE: {
    name: 'WIR Euro',
    countryAlpha3: 'CHE',
    symbol: '€',
    country: 'CH'
  },
  CHW: {
    name: 'WIR Franc',
    countryAlpha3: 'CHE',
    symbol: 'Fr.',
    country: 'CH'
  },
  SYP: {
    name: 'Syrian Pound',
    countryAlpha3: 'SYR',
    symbol: '£',
    country: 'SY'
  },
  TWD: {
    name: 'New Taiwan Dollar',
    countryAlpha3: 'TWN',
    symbol: 'NT$',
    country: 'TW'
  },
  TJS: {
    name: 'Somoni',
    countryAlpha3: 'TJK',
    symbol: 'ЅМ',
    country: 'TJ'
  },
  TZS: {
    name: 'Tanzanian Shilling',
    countryAlpha3: 'TZA',
    symbol: 'Sh',
    country: 'TZ'
  },
  THB: {
    name: 'Baht',
    countryAlpha3: 'THA',
    symbol: '฿',
    country: 'TH'
  },
  TOP: {
    name: 'Pa’anga',
    countryAlpha3: 'TON',
    symbol: 'T$',
    country: 'TO'
  },
  TTD: {
    name: 'Trinidad and Tobago Dollar',
    countryAlpha3: 'TTO',
    symbol: 'TT$',
    country: 'TT'
  },
  TND: {
    name: 'Tunisian Dinar',
    countryAlpha3: 'TUN',
    symbol: 'د.ت',
    country: 'TN'
  },
  TRY: {
    name: 'Turkish Lira',
    countryAlpha3: 'TUR',
    symbol: '₺',
    country: 'TR'
  },
  TMT: {
    name: 'Turkmenistan New Manat',
    countryAlpha3: 'TKM',
    symbol: 'm',
    country: 'TM'
  },
  UGX: {
    name: 'Uganda Shilling',
    countryAlpha3: 'UGA',
    symbol: 'Sh',
    country: 'UG'
  },
  UAH: {
    name: 'Hryvnia',
    countryAlpha3: 'UKR',
    symbol: '₴',
    country: 'UA'
  },
  AED: {
    name: 'UAE Dirham',
    countryAlpha3: 'ARE',
    symbol: ' د.إ',
    country: 'AE'
  },
  USN: {
    name: 'US Dollar (Next day)',
    countryAlpha3: 'USA',
    symbol: 'US$',
    country: 'US'
  },
  UYI: {
    name: 'Uruguay Peso en Unidades Indexadas (URUIURUI)',
    countryAlpha3: 'URY',
    symbol: '$U',
    country: 'UY'
  },
  UYU: {
    name: 'Peso Uruguayo',
    countryAlpha3: 'URY',
    symbol: '$U',
    country: 'UY'
  },
  UZS: {
    name: 'Uzbekistan Sum',
    countryAlpha3: 'UZB',
    symbol: 'лв',
    country: 'UZ'
  },
  VUV: {
    name: 'Vatu',
    countryAlpha3: 'VUT',
    symbol: 'Vt',
    country: 'VU'
  },
  VEF: {
    name: 'Bolivar',
    countryAlpha3: 'VEN',
    symbol: 'Bs',
    country: 'VE'
  },
  VED: {
    name: 'Bolivar',
    countryAlpha3: 'VEN',
    symbol: 'Bs',
    country: 'VE'
  },
  VND: {
    name: 'Dong',
    countryAlpha3: 'VNM',
    symbol: '₫',
    country: 'VN'
  },
  YER: {
    name: 'Yemeni Rial',
    countryAlpha3: 'YEM',
    symbol: '﷼',
    country: 'YE'
  },
  ZMW: {
    name: 'Zambian Kwacha',
    countryAlpha3: 'ZMB',
    symbol: 'ZK',
    country: 'ZM'
  },
  ZWL: {
    name: 'Zimbabwe Dollar',
    countryAlpha3: 'ZWE',
    symbol: '$',
    country: 'ZW'
  },
  FOK: {
    name: 'Faroese Krona',
    countryAlpha3: 'FRO',
    symbol: 'kr',
    country: 'FO'
  },
  GGP: {
    name: 'Guernsey Pound',
    countryAlpha3: 'GGY',
    symbol: '£',
    country: 'GG'
  },
  IMP: {
    name: 'Manx Pound',
    countryAlpha3: 'IMN',
    symbol: '£',
    country: 'IM'
  },
  JEP: {
    name: 'Jersey Pound',
    countryAlpha3: 'JEY',
    symbol: '£',
    country: 'JE'
  },
  KID: {
    name: 'Kitts and Nevis Dollar',
    countryAlpha3: 'KNA',
    symbol: ' $',
    country: 'KN'
  },
  TVD: {
    name: 'Tuvalu Dollar',
    countryAlpha3: 'TUV',
    symbol: '$',
    country: 'TV'
  },
  VES: {
    name: 'Venezuelan Bolívar',
    countryAlpha3: 'VEN',
    symbol: 'Bs',
    country: 'VE'
  }
}
