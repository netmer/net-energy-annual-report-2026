// ============================================================
// REPORT DATA — รอบ ต.ค.–พ.ย. 2569 (16 ต.ค. – 13 พ.ย. 2569)
// ทุกตัวเลขมีที่มา: git history 13 repos · Firestore (NET-workspace) · Google Search Console API
// ส่วน seo สร้างจากสคริปต์วิเคราะห์ Search Console — ข้อความบรรยายแก้ได้ที่ seoText
// ============================================================
window.REPORT = {
  period: { label: '16 ต.ค. – 13 พ.ย. 2569', short: 'ต.ค.–พ.ย. 2569', start: '2026-10-16', end: '2026-11-13', days: 29, weeks: 4 },

  // ---- งานพัฒนา (git log --all --no-merges ทุก repo ใน E:\Devloper · ไม่นับ stash · ไม่นับ Muscle Bank)
  dev: {
    total: 427, repos: 13, days: 29, prevTotal: 327, prevDays: 42,
    byRepo: [
      { label: 'เว็บไซต์ NET + ERP', sub: 'NET-workspace', n: 231, kind: 'core' },
      { label: 'CP Safety Passport', sub: 'เชื่อม ERP · เลข CP จากระบบ', n: 78, kind: 'core' },
      { label: 'ELMER ระบบน้ำเสีย + งานซ่อม', sub: 'elmer-wastewater', n: 34, kind: 'core' },
      { label: 'NETMER-Flow', sub: 'HR · NETMER STARS', n: 27, kind: 'core' },
      { label: 'NET Play', sub: 'เกม + โพลสดในห้องอบรม', n: 12, kind: 'core' },
      { label: 'ELMER Water Analysis', sub: 'elmer-water-analysis', n: 9, kind: 'core' },
      { label: 'NET × AXTRA SHE Audit', sub: 'cp-axtra-audit', n: 9, kind: 'core' },
      { label: 'Online Inspector', sub: 'online-inspector', n: 9, kind: 'core' },
      { label: 'NET Document Flow', sub: 'ใบเสนอราคา · ใบเสร็จ', n: 7, kind: 'core' },
      { label: 'NET-ID Photo Studio', sub: 'ตัวติดตั้ง', n: 5, kind: 'core' },
      { label: 'อื่น ๆ 3 ระบบ', sub: 'ELMER ใบเสนอราคา/PO · เว็บ ELMER · LINE CSAT', n: 6, kind: 'core' },
    ],
    weeks: [
      { label: '16–22 ต.ค.', n: 124 }, { label: '23–29 ต.ค.', n: 82 },
      { label: '30 ต.ค.–5 พ.ย.', n: 111 }, { label: '6–13 พ.ย.', n: 110 },
    ],
  },

  // ---- ธุรกิจอบรม (Firestore ณ 13 พ.ย. 2569 17:05)
  //  registrations นับตามวันลงทะเบียน · trainingRecords status=completed นับตามวันที่ผ่านการอบรม · trainingSchedules นับตามวันเริ่มรอบ
  biz: {
    asOf: '13 พ.ย. 2569',
    regs: [{ m: 'พ.ค.', v: 917 }, { m: 'มิ.ย.', v: 893 }, { m: 'ก.ค.', v: 906 }, { m: 'ส.ค.', v: 798 }, { m: 'ก.ย.', v: 966 }, { m: 'ต.ค.', v: 849 }, { m: 'พ.ย.*', v: 384, partial: true }],
    trained: [{ m: 'พ.ค.', v: 1207 }, { m: 'มิ.ย.', v: 1051 }, { m: 'ก.ค.', v: 1212 }, { m: 'ส.ค.', v: 1297 }, { m: 'ก.ย.', v: 1375 }, { m: 'ต.ค.', v: 1573 }, { m: 'พ.ย.*', v: 853, partial: true }],
    rounds: [{ m: 'พ.ค.', v: 89 }, { m: 'มิ.ย.', v: 99 }, { m: 'ก.ค.', v: 102 }, { m: 'ส.ค.', v: 94 }, { m: 'ก.ย.', v: 91 }, { m: 'ต.ค.', v: 120 }, { m: 'พ.ย.', v: 98, ahead: true }, { m: 'ธ.ค.', v: 58, ahead: true }],
    sep: { rounds: 91, regs: 966, trained: 1375, companies: 247 },
    oct: { rounds: 120, open: 100, full: 19, courses: 36, inhouse: 51, hybrid: 1, regs: 849, confirmed: 741, regCancelled: 70, pending: 38, trained: 1573, companies: 352, roundsWithCompletions: 53 },
    nov: { rounds: 98, regs: 384, trained: 853, through: '13 พ.ย.' },
    sepMode: [
      { label: 'Public ที่ศูนย์ฯ', value: 43 }, { label: 'Public ออนไลน์', value: 29 },
      { label: 'In-house ที่ลูกค้า', value: 17 }, { label: 'In-house ออนไลน์ + Hybrid', value: 2 },
    ],
    octMode: [
      { label: 'Public ที่ศูนย์ฯ', value: 42 }, { label: 'Public ออนไลน์', value: 26 },
      { label: 'In-house ที่ลูกค้า', value: 46 }, { label: 'In-house ออนไลน์ + Hybrid', value: 6 },
    ],
    octTopTrained: [
      ['G CP · ปลูกจิตสำนึกความปลอดภัย', 534], ['G AIS · ผู้รับเหมา', 204], ['E/EE CP · ไฟฟ้า', 127], ['H AIS · ที่สูง', 102],
      ['E AIS · ไฟฟ้า', 99], ['จป.หัวหน้างาน', 69], ['สถานที่ใช้ LPG', 59], ['ที่สูง (ทั่วไป)', 50], ['SP CP · ที่สูง', 42], ['จป.บริหาร', 38],
    ],
    // สอบออนไลน์ผ่าน QR (examSessions ที่ส่งแล้ว) + คลังข้อสอบ (examTemplates)
    exams: { oct: 905, nov: 1461, octPre: 369, octPost: 536, novPre: 663, novPost: 798, templates: 48, active: 24, draft: 22, retired: 2 },
  },

  // ---- ระบบสถิติเว็บของเรา (analyticsMonthly) — ไม่มีข้อมูล ต.ค.–พ.ย.
  webStats: { aug: 45357, sep: 3165, oct: 0, lastGoodDay: '2 ก.ย. 2569' },

  // ---- SEO (Google Search Console API · 16 ต.ค. – 11 พ.ย. 2569 เทียบ 27 วันก่อนหน้า) — เติมโดยสคริปต์
  seo: {
   "window": {
    "label": "16 ต.ค. – 11 พ.ย. 2569",
    "days": 27
   },
   "prevWindow": {
    "label": "19 ก.ย. – 15 ต.ค. 2569",
    "days": 27
   },
   "recent": {
    "label": "29 ต.ค. – 11 พ.ย.",
    "days": 14
   },
   "totals": {
    "clicks": 2940,
    "impressions": 48639,
    "ctr": 0.0604,
    "position": 6.6
   },
   "prev": {
    "clicks": 2941,
    "impressions": 51558,
    "ctr": 0.057,
    "position": 6.3
   },
   "dailyLabels": [
    "16 ต.ค.",
    "17",
    "18",
    "19",
    "20",
    "21",
    "22",
    "23",
    "24",
    "25",
    "26",
    "27",
    "28",
    "29",
    "30",
    "31",
    "1 พ.ย.",
    "2",
    "3",
    "4",
    "5",
    "6",
    "7",
    "8",
    "9",
    "10",
    "11"
   ],
   "dailyTip": [
    "16 ต.ค. (รอบก่อน 19 ก.ย.)",
    "17 ต.ค. (รอบก่อน 20 ก.ย.)",
    "18 ต.ค. (รอบก่อน 21 ก.ย.)",
    "19 ต.ค. (รอบก่อน 22 ก.ย.)",
    "20 ต.ค. (รอบก่อน 23 ก.ย.)",
    "21 ต.ค. (รอบก่อน 24 ก.ย.)",
    "22 ต.ค. (รอบก่อน 25 ก.ย.)",
    "23 ต.ค. (รอบก่อน 26 ก.ย.)",
    "24 ต.ค. (รอบก่อน 27 ก.ย.)",
    "25 ต.ค. (รอบก่อน 28 ก.ย.)",
    "26 ต.ค. (รอบก่อน 29 ก.ย.)",
    "27 ต.ค. (รอบก่อน 30 ก.ย.)",
    "28 ต.ค. (รอบก่อน 1 ต.ค.)",
    "29 ต.ค. (รอบก่อน 2 ต.ค.)",
    "30 ต.ค. (รอบก่อน 3 ต.ค.)",
    "31 ต.ค. (รอบก่อน 4 ต.ค.)",
    "1 พ.ย. (รอบก่อน 5 ต.ค.)",
    "2 พ.ย. (รอบก่อน 6 ต.ค.)",
    "3 พ.ย. (รอบก่อน 7 ต.ค.)",
    "4 พ.ย. (รอบก่อน 8 ต.ค.)",
    "5 พ.ย. (รอบก่อน 9 ต.ค.)",
    "6 พ.ย. (รอบก่อน 10 ต.ค.)",
    "7 พ.ย. (รอบก่อน 11 ต.ค.)",
    "8 พ.ย. (รอบก่อน 12 ต.ค.)",
    "9 พ.ย. (รอบก่อน 13 ต.ค.)",
    "10 พ.ย. (รอบก่อน 14 ต.ค.)",
    "11 พ.ย. (รอบก่อน 15 ต.ค.)"
   ],
   "dailyClicks": [
    90,
    34,
    101,
    139,
    140,
    146,
    80,
    60,
    40,
    105,
    135,
    140,
    163,
    134,
    92,
    45,
    121,
    167,
    131,
    147,
    139,
    73,
    42,
    92,
    134,
    143,
    107
   ],
   "dailyClicksPrev": [
    59,
    108,
    187,
    164,
    148,
    138,
    81,
    32,
    80,
    130,
    112,
    125,
    115,
    86,
    46,
    96,
    148,
    153,
    141,
    128,
    73,
    38,
    81,
    75,
    111,
    142,
    144
   ],
   "monthly": [
    {
     "m": "พ.ค.",
     "clicks": 1775,
     "impressions": 14384,
     "days": 31,
     "partial": false
    },
    {
     "m": "มิ.ย.",
     "clicks": 2110,
     "impressions": 19570,
     "days": 30,
     "partial": false
    },
    {
     "m": "ก.ค.",
     "clicks": 2441,
     "impressions": 26919,
     "days": 31,
     "partial": false
    },
    {
     "m": "ส.ค.",
     "clicks": 3094,
     "impressions": 48053,
     "days": 31,
     "partial": false
    },
    {
     "m": "ก.ย.",
     "clicks": 3637,
     "impressions": 63228,
     "days": 30,
     "partial": false
    },
    {
     "m": "ต.ค.",
     "clicks": 3221,
     "impressions": 56774,
     "days": 31,
     "partial": false
    },
    {
     "m": "พ.ย.",
     "clicks": 1296,
     "impressions": 20176,
     "days": 11,
     "partial": true
    }
   ],
   "queriesTotal": 1515,
   "pagesTotal": 372,
   "groups": [
    {
     "label": "หน้าหลักสูตรรายตัว",
     "value": 1661
    },
    {
     "label": "หน้าแรก",
     "value": 626
    },
    {
     "label": "หน้าหมวด + หน้าจังหวัด",
     "value": 466
    },
    {
     "label": "CP Passport · ติดต่อ · บทความ · อื่น ๆ",
     "value": 276
    }
   ],
   "groupsPrev": {
    "course": 1517,
    "home": 634,
    "catloc": 564,
    "other": 325
   },
   "devices": [
    {
     "label": "Desktop",
     "value": 1933
    },
    {
     "label": "Mobile",
     "value": 971
    },
    {
     "label": "Tablet",
     "value": 36
    }
   ],
   "byCourse": [
    {
     "course": "ช่างไฟฟ้า ระดับ 1",
     "cat": "ช่างไฟฟ้า & ช่างแอร์",
     "clicks": 297,
     "prevClicks": 263,
     "impressions": 6659,
     "position": 5.4,
     "bestQ": {
      "q": "หลักสูตรช่างไฟฟ้าภายในอาคาร",
      "clicks": 1,
      "impressions": 20,
      "position": 1.8
     },
     "kwCount": 157,
     "topKw": [
      {
       "q": "อบรมช่างไฟฟ้าภายในอาคาร ระดับ 1",
       "clicks": 20,
       "impressions": 254,
       "position": 2.6
      },
      {
       "q": "อบรมไฟฟ้าระดับ 1",
       "clicks": 14,
       "impressions": 154,
       "position": 2.6
      },
      {
       "q": "อบรมไฟฟ้าภายในอาคาร ระดับ 1",
       "clicks": 13,
       "impressions": 117,
       "position": 1.9
      }
     ]
    },
    {
     "course": "สถานที่ใช้ LPG",
     "cat": "กรมธุรกิจพลังงาน",
     "clicks": 268,
     "prevClicks": 229,
     "impressions": 1497,
     "position": 3.8,
     "bestQ": null,
     "kwCount": 33,
     "topKw": [
      {
       "q": "ผู้ปฏิบัติงานสถานที่ใช้ก๊าซปิโตรเลียมเหลว",
       "clicks": 6,
       "impressions": 18,
       "position": 1.3
      },
      {
       "q": "อบรมแก๊ส",
       "clicks": 5,
       "impressions": 12,
       "position": 1.2
      },
      {
       "q": "อบรม ผู้ควบคุมก๊าซ lpg 2569",
       "clicks": 3,
       "impressions": 8,
       "position": 1
      }
     ]
    },
    {
     "course": "สถานที่เก็บรักษาน้ำมัน",
     "cat": "กรมธุรกิจพลังงาน",
     "clicks": 114,
     "prevClicks": 81,
     "impressions": 653,
     "position": 4,
     "bestQ": null,
     "kwCount": 15,
     "topKw": [
      {
       "q": "สถานที่เก็บรักษาน้ำมัน",
       "clicks": 1,
       "impressions": 4,
       "position": 7.8
      },
      {
       "q": "ผู้ปฏิบัติงาน",
       "clicks": 0,
       "impressions": 12,
       "position": 7.2
      },
      {
       "q": "ศูนย์ฝึกอบรมเนเชอรัลฯ จ.นนทบุรี",
       "clicks": 0,
       "impressions": 6,
       "position": 2.2
      }
     ]
    },
    {
     "course": "สถานที่ใช้ NG",
     "cat": "กรมธุรกิจพลังงาน",
     "clicks": 112,
     "prevClicks": 84,
     "impressions": 1027,
     "position": 4.3,
     "bestQ": {
      "q": "ผู้ปฏิบัติงานสถานที่ใช้ก๊าซธรรมชาติ",
      "clicks": 3,
      "impressions": 20,
      "position": 1.7
     },
     "kwCount": 26,
     "topKw": [
      {
       "q": "ผู้ปฏิบัติงานสถานที่ใช้ก๊าซธรรมชาติ",
       "clicks": 3,
       "impressions": 20,
       "position": 1.7
      },
      {
       "q": "ผู้ปฏิบัติงาน",
       "clicks": 0,
       "impressions": 67,
       "position": 8.5
      },
      {
       "q": "net อบรม",
       "clicks": 0,
       "impressions": 28,
       "position": 1
      }
     ]
    },
    {
     "course": "สถานีบริการน้ำมัน",
     "cat": "กรมธุรกิจพลังงาน",
     "clicks": 87,
     "prevClicks": 59,
     "impressions": 786,
     "position": 3.5,
     "bestQ": null,
     "kwCount": 21,
     "topKw": [
      {
       "q": "บัตรผู้ปฏิบัติงานสถานีบริการน้ํามัน",
       "clicks": 1,
       "impressions": 19,
       "position": 4.5
      },
      {
       "q": "ผู้ปฏิบัติงานสถานีบริการน้ํามัน",
       "clicks": 1,
       "impressions": 3,
       "position": 1
      },
      {
       "q": "ผู้ปฏิบัติงาน",
       "clicks": 0,
       "impressions": 42,
       "position": 6.4
      }
     ]
    },
    {
     "course": "G CP",
     "cat": "ผู้รับเหมา CP",
     "clicks": 61,
     "prevClicks": 65,
     "impressions": 787,
     "position": 3.9,
     "bestQ": {
      "q": "อบรมโลตัส",
      "clicks": 10,
      "impressions": 20,
      "position": 1.7
     },
     "kwCount": 30,
     "topKw": [
      {
       "q": "อบรมโลตัส",
       "clicks": 10,
       "impressions": 20,
       "position": 1.7
      },
      {
       "q": "อบรมใหม่",
       "clicks": 1,
       "impressions": 1,
       "position": 1
      },
      {
       "q": "cp safety passport",
       "clicks": 0,
       "impressions": 41,
       "position": 7.4
      }
     ]
    },
    {
     "course": "ความปลอดภัยในงานที่สูง",
     "cat": "งานบนที่สูง",
     "clicks": 61,
     "prevClicks": 82,
     "impressions": 1493,
     "position": 5,
     "bestQ": {
      "q": "อบรมทำงานที่สูง",
      "clicks": 3,
      "impressions": 42,
      "position": 3.6
     },
     "kwCount": 71,
     "topKw": [
      {
       "q": "อบรมที่สูง",
       "clicks": 10,
       "impressions": 160,
       "position": 4.5
      },
      {
       "q": "อบรมทำงานที่สูง",
       "clicks": 3,
       "impressions": 42,
       "position": 3.6
      },
      {
       "q": "อบรมการทำงานบนที่สูง",
       "clicks": 1,
       "impressions": 29,
       "position": 4.4
      }
     ]
    },
    {
     "course": "ก๊าซแอมโมเนีย",
     "cat": "กรมโรงงานอุตสาหกรรม",
     "clicks": 53,
     "prevClicks": 55,
     "impressions": 330,
     "position": 4.1,
     "bestQ": {
      "q": "อบรม ผู้ควบคุมระบบ ทำความ เย็น 2569",
      "clicks": 8,
      "impressions": 29,
      "position": 2.7
     },
     "kwCount": 9,
     "topKw": [
      {
       "q": "อบรม ผู้ควบคุมระบบ ทำความ เย็น 2569",
       "clicks": 8,
       "impressions": 29,
       "position": 2.7
      },
      {
       "q": "อบรม หลักสูตรผู้ควบคุมระบบ ทำความ เย็นที่ใช้แอมโมเนียเป็นสาร ทำความ เย็น",
       "clicks": 0,
       "impressions": 2,
       "position": 3
      },
      {
       "q": "gas ammonia",
       "clicks": 0,
       "impressions": 1,
       "position": 11
      }
     ]
    },
    {
     "course": "E CP",
     "cat": "ผู้รับเหมา CP",
     "clicks": 45,
     "prevClicks": 34,
     "impressions": 499,
     "position": 4.7,
     "bestQ": {
      "q": "อบรมความปลอดภัยเกี่ยวกับไฟฟ้า",
      "clicks": 3,
      "impressions": 20,
      "position": 7.6
     },
     "kwCount": 27,
     "topKw": [
      {
       "q": "อบรม การ ทํา งานเกี่ยวกับไฟฟ้า ออนไลน์",
       "clicks": 5,
       "impressions": 15,
       "position": 1
      },
      {
       "q": "อบรมความปลอดภัยเกี่ยวกับไฟฟ้า",
       "clicks": 3,
       "impressions": 20,
       "position": 7.6
      },
      {
       "q": "อบรมความ ปลอดภัย เกี่ยวกับไฟฟ้า ออนไลน์",
       "clicks": 2,
       "impressions": 4,
       "position": 1
      }
     ]
    },
    {
     "course": "TSM ทบทวน 3 ชั่วโมง",
     "cat": "ADR & TSM",
     "clicks": 37,
     "prevClicks": 40,
     "impressions": 358,
     "position": 5.1,
     "bestQ": null,
     "kwCount": 15,
     "topKw": [
      {
       "q": "ต่ออายุ tsm",
       "clicks": 4,
       "impressions": 8,
       "position": 11.8
      },
      {
       "q": "อบรม ต่ออายุ tsm ออนไลน์",
       "clicks": 1,
       "impressions": 11,
       "position": 3.4
      },
      {
       "q": "อบรมต่ออายุ tsm",
       "clicks": 1,
       "impressions": 8,
       "position": 4.8
      }
     ]
    },
    {
     "course": "จป.หัวหน้างาน",
     "cat": "จป & คปอ",
     "clicks": 33,
     "prevClicks": 31,
     "impressions": 1304,
     "position": 6.4,
     "bestQ": {
      "q": "จป.หัวหน้างาน",
      "clicks": 1,
      "impressions": 139,
      "position": 2.3
     },
     "kwCount": 68,
     "topKw": [
      {
       "q": "จป หัวหน้างาน",
       "clicks": 3,
       "impressions": 100,
       "position": 2.6
      },
      {
       "q": "จป.หัวหน้างาน",
       "clicks": 1,
       "impressions": 139,
       "position": 2.3
      },
      {
       "q": "เซฟตี้ออฟฟิศเชอร์",
       "clicks": 0,
       "impressions": 32,
       "position": 7
      }
     ]
    },
    {
     "course": "TSM 6 ชั่วโมง",
     "cat": "ADR & TSM",
     "clicks": 33,
     "prevClicks": 16,
     "impressions": 691,
     "position": 5,
     "bestQ": {
      "q": "อบรม tsm",
      "clicks": 16,
      "impressions": 251,
      "position": 4.4
     },
     "kwCount": 27,
     "topKw": [
      {
       "q": "อบรม tsm",
       "clicks": 16,
       "impressions": 251,
       "position": 4.4
      },
      {
       "q": "tsm อบรม",
       "clicks": 1,
       "impressions": 13,
       "position": 1.6
      },
      {
       "q": "อบรม tsm ใกล้ ฉัน",
       "clicks": 1,
       "impressions": 5,
       "position": 9.8
      }
     ]
    },
    {
     "course": "ต่ออายุต่อบัตร",
     "cat": "กรมธุรกิจพลังงาน",
     "clicks": 32,
     "prevClicks": 20,
     "impressions": 933,
     "position": 5.7,
     "bestQ": null,
     "kwCount": 8,
     "topKw": [
      {
       "q": "บัตรพลังงาน",
       "clicks": 0,
       "impressions": 27,
       "position": 7
      },
      {
       "q": "ใบประจำต่อ",
       "clicks": 0,
       "impressions": 7,
       "position": 9
      },
      {
       "q": "บัตรกรมธุรกิจพลังงาน",
       "clicks": 0,
       "impressions": 6,
       "position": 7.5
      }
     ]
    },
    {
     "course": "ดับเพลิงขั้นต้น",
     "cat": "การป้องกันและระงับอัคคีภัย",
     "clicks": 28,
     "prevClicks": 48,
     "impressions": 739,
     "position": 6.7,
     "bestQ": {
      "q": "อบรมดับเพลิงขั้นต้น ฟรี 2569",
      "clicks": 19,
      "impressions": 235,
      "position": 3.7
     },
     "kwCount": 31,
     "topKw": [
      {
       "q": "อบรมดับเพลิงขั้นต้น ฟรี 2569",
       "clicks": 19,
       "impressions": 235,
       "position": 3.7
      },
      {
       "q": "อบรมดับเพลิงขั้นต้น 2569",
       "clicks": 3,
       "impressions": 10,
       "position": 4.2
      },
      {
       "q": "อบรมดับเพลิงขั้นต้น",
       "clicks": 0,
       "impressions": 47,
       "position": 19.8
      }
     ]
    }
   ],
   "intentKw": [
    {
     "q": "cp safety passport",
     "clicks": 23,
     "impressions": 237,
     "position": 2.2,
     "course": "/cp-safety-passport"
    },
    {
     "q": "อบรมช่างไฟฟ้าภายในอาคาร ระดับ 1",
     "clicks": 20,
     "impressions": 255,
     "position": 2.6,
     "course": "ช่างไฟฟ้า ระดับ 1"
    },
    {
     "q": "อบรมดับเพลิงขั้นต้น ฟรี 2569",
     "clicks": 19,
     "impressions": 235,
     "position": 3.7,
     "course": "ดับเพลิงขั้นต้น"
    },
    {
     "q": "อบรม tsm",
     "clicks": 16,
     "impressions": 253,
     "position": 4.5,
     "course": "TSM 6 ชั่วโมง"
    },
    {
     "q": "cp passport",
     "clicks": 14,
     "impressions": 134,
     "position": 2.1,
     "course": "/cp-safety-passport"
    },
    {
     "q": "อบรมไฟฟ้าระดับ 1",
     "clicks": 14,
     "impressions": 154,
     "position": 2.6,
     "course": "ช่างไฟฟ้า ระดับ 1"
    },
    {
     "q": "อบรม adr",
     "clicks": 13,
     "impressions": 67,
     "position": 2.6,
     "course": "หน้ารวม/หมวด /courses/adr-tsm"
    },
    {
     "q": "อบรมไฟฟ้าภายในอาคาร ระดับ 1",
     "clicks": 13,
     "impressions": 117,
     "position": 1.9,
     "course": "ช่างไฟฟ้า ระดับ 1"
    },
    {
     "q": "อบรมที่สูง",
     "clicks": 10,
     "impressions": 166,
     "position": 5.1,
     "course": "ความปลอดภัยในงานที่สูง"
    },
    {
     "q": "อบรมโลตัส",
     "clicks": 10,
     "impressions": 20,
     "position": 1.5,
     "course": "G CP"
    },
    {
     "q": "อบรม ผู้ควบคุมระบบ ทำความ เย็น 2569",
     "clicks": 8,
     "impressions": 30,
     "position": 2.9,
     "course": "ก๊าซแอมโมเนีย"
    },
    {
     "q": "อบรมไฟฟ้าภายในอาคาร",
     "clicks": 8,
     "impressions": 105,
     "position": 3.3,
     "course": "ช่างไฟฟ้า ระดับ 1"
    }
   ],
   "brandClicks": 403,
   "attributedClicks": 772,
   "ranking": {
    "low": 4,
    "edge": 3,
    "page1": 19,
    "good": 29
   },
   "coursesVisible": 55,
   "tiers": [
    {
     "course": "B CP",
     "cat": "ผู้รับเหมา CP",
     "clicks": 0,
     "impressions": 76,
     "position": 68.1,
     "recentPos": 39.2,
     "recentImpr": 17,
     "tier": "low",
     "quiet": false
    },
    {
     "course": "ดับเพลิง & อพยพหนีไฟ",
     "cat": "การป้องกันและระงับอัคคีภัย",
     "clicks": 7,
     "impressions": 203,
     "position": 28.5,
     "recentPos": 34.2,
     "recentImpr": 88,
     "tier": "low",
     "quiet": false
    },
    {
     "course": "Trainer -E",
     "cat": "Trainer AIS",
     "clicks": 1,
     "impressions": 34,
     "position": 24.6,
     "recentPos": 8.8,
     "recentImpr": 12,
     "tier": "low",
     "quiet": true
    },
    {
     "course": "forklift",
     "cat": "การฝึกอบรมลูกจ้างซึ่งจะทำหน้าที่เป็นผู้ขับรถยก",
     "clicks": 6,
     "impressions": 294,
     "position": 21.6,
     "recentPos": 25.4,
     "recentImpr": 181,
     "tier": "low",
     "quiet": false
    },
    {
     "course": "อับอากาศ - ผู้ปฏิบัติงาน",
     "cat": "อับอากาศ",
     "clicks": 4,
     "impressions": 218,
     "position": 13.9,
     "recentPos": 13.3,
     "recentImpr": 108,
     "tier": "edge",
     "quiet": false
    },
    {
     "course": "คปอ.",
     "cat": "จป & คปอ",
     "clicks": 0,
     "impressions": 126,
     "position": 11.8,
     "recentPos": 11.7,
     "recentImpr": 71,
     "tier": "edge",
     "quiet": false
    },
    {
     "course": "refresh G AIS",
     "cat": "ผู้รับเหมา AIS",
     "clicks": 1,
     "impressions": 51,
     "position": 11.1,
     "recentPos": 7,
     "recentImpr": 28,
     "tier": "edge",
     "quiet": false
    },
    {
     "course": "E Trainer CP",
     "cat": "Trainer CP",
     "clicks": 1,
     "impressions": 41,
     "position": 9.3,
     "recentPos": 7.8,
     "recentImpr": 26,
     "tier": "page1",
     "quiet": true
    },
    {
     "course": "EC Trainer CP",
     "cat": "Trainer CP",
     "clicks": 0,
     "impressions": 7,
     "position": 8.4,
     "recentPos": 4,
     "recentImpr": 3,
     "tier": "page1",
     "quiet": true
    },
    {
     "course": "ไฟฟ้ากรมสวัสดิ์",
     "cat": "ช่างไฟฟ้า & ช่างแอร์",
     "clicks": 8,
     "impressions": 198,
     "position": 8.1,
     "recentPos": 5.6,
     "recentImpr": 71,
     "tier": "page1",
     "quiet": false
    },
    {
     "course": "A CP",
     "cat": "ผู้รับเหมา CP",
     "clicks": 1,
     "impressions": 37,
     "position": 7.9,
     "recentPos": 9.6,
     "recentImpr": 19,
     "tier": "page1",
     "quiet": true
    },
    {
     "course": "Trainer -G",
     "cat": "Trainer AIS",
     "clicks": 1,
     "impressions": 60,
     "position": 7.3,
     "recentPos": 6,
     "recentImpr": 28,
     "tier": "page1",
     "quiet": false
    },
    {
     "course": "อับอากาศ - ผู้อนุญาต",
     "cat": "อับอากาศ",
     "clicks": 2,
     "impressions": 220,
     "position": 7.1,
     "recentPos": 5.9,
     "recentImpr": 86,
     "tier": "page1",
     "quiet": false
    },
    {
     "course": "อับอากาศ 4 ผู้",
     "cat": "อับอากาศ",
     "clicks": 3,
     "impressions": 323,
     "position": 7.1,
     "recentPos": 7.4,
     "recentImpr": 155,
     "tier": "page1",
     "quiet": false
    },
    {
     "course": "EC CP",
     "cat": "ผู้รับเหมา CP",
     "clicks": 3,
     "impressions": 45,
     "position": 6.6,
     "recentPos": 7.4,
     "recentImpr": 27,
     "tier": "page1",
     "quiet": true
    },
    {
     "course": "T CP",
     "cat": "ผู้รับเหมา CP",
     "clicks": 5,
     "impressions": 63,
     "position": 6.2,
     "recentPos": 4.2,
     "recentImpr": 35,
     "tier": "page1",
     "quiet": false
    },
    {
     "course": "refresh E AIS",
     "cat": "ผู้รับเหมา AIS",
     "clicks": 0,
     "impressions": 74,
     "position": 6.1,
     "recentPos": 6.1,
     "recentImpr": 39,
     "tier": "page1",
     "quiet": false
    },
    {
     "course": "G Trainer CP",
     "cat": "Trainer CP",
     "clicks": 8,
     "impressions": 99,
     "position": 5.8,
     "recentPos": 6.3,
     "recentImpr": 57,
     "tier": "page1",
     "quiet": false
    },
    {
     "course": "R Trainer CP",
     "cat": "Trainer CP",
     "clicks": 1,
     "impressions": 400,
     "position": 5.8,
     "recentPos": 6.1,
     "recentImpr": 265,
     "tier": "page1",
     "quiet": false
    },
    {
     "course": "T AIS",
     "cat": "ผู้รับเหมา AIS",
     "clicks": 5,
     "impressions": 142,
     "position": 5.5,
     "recentPos": 5.7,
     "recentImpr": 69,
     "tier": "page1",
     "quiet": false
    },
    {
     "course": "ผู้ปฏิบัติงาน ถังขนส่งก๊าซธรรมชาติเฉพาะพนักงานรับหรือจ่ายก๊าซธรรมชาติ",
     "cat": "กรมธุรกิจพลังงาน",
     "clicks": 2,
     "impressions": 32,
     "position": 5.2,
     "recentPos": 4.8,
     "recentImpr": 19,
     "tier": "page1",
     "quiet": true
    },
    {
     "course": "H CP",
     "cat": "ผู้รับเหมา CP",
     "clicks": 5,
     "impressions": 104,
     "position": 5.1,
     "recentPos": 5.7,
     "recentImpr": 51,
     "tier": "page1",
     "quiet": false
    },
    {
     "course": "R CP",
     "cat": "ผู้รับเหมา CP",
     "clicks": 3,
     "impressions": 46,
     "position": 4.9,
     "recentPos": 4.6,
     "recentImpr": 25,
     "tier": "page1",
     "quiet": true
    },
    {
     "course": "DDT",
     "cat": "Trainer CP",
     "clicks": 8,
     "impressions": 43,
     "position": 4.5,
     "recentPos": 3.9,
     "recentImpr": 33,
     "tier": "page1",
     "quiet": true
    },
    {
     "course": "SP CP",
     "cat": "ผู้รับเหมา CP",
     "clicks": 9,
     "impressions": 230,
     "position": 4.4,
     "recentPos": 4.9,
     "recentImpr": 157,
     "tier": "page1",
     "quiet": false
    },
    {
     "course": "ความปลอดภัยในการทำงานที่สูงบนหลังคา",
     "cat": "งานบนที่สูง",
     "clicks": 9,
     "impressions": 148,
     "position": 4.3,
     "recentPos": 3.6,
     "recentImpr": 71,
     "tier": "page1",
     "quiet": false
    },
    {
     "course": "Solar Cell",
     "cat": "ความปลอดภัยในงานที่สูง โซล่าเซลล์",
     "clicks": 27,
     "impressions": 460,
     "position": 7.9,
     "recentPos": 7.6,
     "recentImpr": 177,
     "tier": "good",
     "quiet": false
    },
    {
     "course": "จป.บริหาร",
     "cat": "จป & คปอ",
     "clicks": 12,
     "impressions": 542,
     "position": 7.5,
     "recentPos": 6.7,
     "recentImpr": 277,
     "tier": "good",
     "quiet": false
    },
    {
     "course": "ดับเพลิงขั้นต้น",
     "cat": "การป้องกันและระงับอัคคีภัย",
     "clicks": 28,
     "impressions": 739,
     "position": 6.7,
     "recentPos": 6.9,
     "recentImpr": 358,
     "tier": "good",
     "quiet": false
    },
    {
     "course": "จป.หัวหน้างาน",
     "cat": "จป & คปอ",
     "clicks": 33,
     "impressions": 1304,
     "position": 6.4,
     "recentPos": 6.7,
     "recentImpr": 601,
     "tier": "good",
     "quiet": false
    },
    {
     "course": "จป.เทคนิค",
     "cat": "จป & คปอ",
     "clicks": 22,
     "impressions": 721,
     "position": 6.2,
     "recentPos": 7.2,
     "recentImpr": 229,
     "tier": "good",
     "quiet": false
    },
    {
     "course": "ADR - พื้นฐาน+แท๊งค์",
     "cat": "ADR & TSM",
     "clicks": 10,
     "impressions": 214,
     "position": 6.1,
     "recentPos": 6.1,
     "recentImpr": 84,
     "tier": "good",
     "quiet": false
    },
    {
     "course": "ร้านจำหน่ายและโรงเก็บ LPG",
     "cat": "กรมธุรกิจพลังงาน",
     "clicks": 20,
     "impressions": 166,
     "position": 6,
     "recentPos": 5.8,
     "recentImpr": 79,
     "tier": "good",
     "quiet": false
    },
    {
     "course": "การทำงานบนที่สูง เสาส่งสัญญาณ",
     "cat": "งานบนที่สูง",
     "clicks": 13,
     "impressions": 448,
     "position": 5.8,
     "recentPos": 6,
     "recentImpr": 230,
     "tier": "good",
     "quiet": false
    },
    {
     "course": "ADR - พื้นฐาน",
     "cat": "ADR & TSM",
     "clicks": 26,
     "impressions": 1152,
     "position": 5.7,
     "recentPos": 5.6,
     "recentImpr": 564,
     "tier": "good",
     "quiet": false
    },
    {
     "course": "TSM 18 ชั่วโมง",
     "cat": "ADR & TSM",
     "clicks": 26,
     "impressions": 769,
     "position": 5.7,
     "recentPos": 5.9,
     "recentImpr": 366,
     "tier": "good",
     "quiet": false
    },
    {
     "course": "ต่ออายุต่อบัตร",
     "cat": "กรมธุรกิจพลังงาน",
     "clicks": 32,
     "impressions": 933,
     "position": 5.7,
     "recentPos": 5.8,
     "recentImpr": 598,
     "tier": "good",
     "quiet": false
    },
    {
     "course": "ช่างแอร์ ระดับ 1",
     "cat": "ช่างไฟฟ้า & ช่างแอร์",
     "clicks": 28,
     "impressions": 635,
     "position": 5.5,
     "recentPos": 5.6,
     "recentImpr": 319,
     "tier": "good",
     "quiet": false
    },
    {
     "course": "ช่างไฟฟ้า ระดับ 1",
     "cat": "ช่างไฟฟ้า & ช่างแอร์",
     "clicks": 297,
     "impressions": 6659,
     "position": 5.4,
     "recentPos": 5.2,
     "recentImpr": 3077,
     "tier": "good",
     "quiet": false
    },
    {
     "course": "E AIS",
     "cat": "ผู้รับเหมา AIS",
     "clicks": 18,
     "impressions": 296,
     "position": 5.3,
     "recentPos": 5,
     "recentImpr": 163,
     "tier": "good",
     "quiet": false
    },
    {
     "course": "โรยตัว",
     "cat": "งานบนที่สูง",
     "clicks": 27,
     "impressions": 674,
     "position": 5.3,
     "recentPos": 5.4,
     "recentImpr": 355,
     "tier": "good",
     "quiet": false
    },
    {
     "course": "TSM ทบทวน 3 ชั่วโมง",
     "cat": "ADR & TSM",
     "clicks": 37,
     "impressions": 358,
     "position": 5.1,
     "recentPos": 5.1,
     "recentImpr": 167,
     "tier": "good",
     "quiet": false
    },
    {
     "course": "ความปลอดภัยในงานที่สูง",
     "cat": "งานบนที่สูง",
     "clicks": 61,
     "impressions": 1493,
     "position": 5,
     "recentPos": 4.9,
     "recentImpr": 712,
     "tier": "good",
     "quiet": false
    },
    {
     "course": "H AIS",
     "cat": "ผู้รับเหมา AIS",
     "clicks": 11,
     "impressions": 341,
     "position": 5,
     "recentPos": 5.1,
     "recentImpr": 169,
     "tier": "good",
     "quiet": false
    },
    {
     "course": "TSM 6 ชั่วโมง",
     "cat": "ADR & TSM",
     "clicks": 33,
     "impressions": 691,
     "position": 5,
     "recentPos": 5,
     "recentImpr": 335,
     "tier": "good",
     "quiet": false
    },
    {
     "course": "E CP",
     "cat": "ผู้รับเหมา CP",
     "clicks": 45,
     "impressions": 499,
     "position": 4.7,
     "recentPos": 4.5,
     "recentImpr": 293,
     "tier": "good",
     "quiet": false
    },
    {
     "course": "รถขนส่งน้ำมัน",
     "cat": "กรมธุรกิจพลังงาน",
     "clicks": 17,
     "impressions": 149,
     "position": 4.6,
     "recentPos": 4.5,
     "recentImpr": 97,
     "tier": "good",
     "quiet": false
    },
    {
     "course": "สถานที่ใช้ NG",
     "cat": "กรมธุรกิจพลังงาน",
     "clicks": 112,
     "impressions": 1027,
     "position": 4.3,
     "recentPos": 4.6,
     "recentImpr": 591,
     "tier": "good",
     "quiet": false
    },
    {
     "course": "สถานีบรรจุ LPG",
     "cat": "กรมธุรกิจพลังงาน",
     "clicks": 28,
     "impressions": 391,
     "position": 4.2,
     "recentPos": 4.6,
     "recentImpr": 162,
     "tier": "good",
     "quiet": false
    },
    {
     "course": "ก๊าซแอมโมเนีย",
     "cat": "กรมโรงงานอุตสาหกรรม",
     "clicks": 53,
     "impressions": 330,
     "position": 4.1,
     "recentPos": 4.3,
     "recentImpr": 169,
     "tier": "good",
     "quiet": false
    },
    {
     "course": "G AIS",
     "cat": "ผู้รับเหมา AIS",
     "clicks": 22,
     "impressions": 314,
     "position": 4,
     "recentPos": 4,
     "recentImpr": 166,
     "tier": "good",
     "quiet": false
    },
    {
     "course": "สถานที่เก็บรักษาน้ำมัน",
     "cat": "กรมธุรกิจพลังงาน",
     "clicks": 114,
     "impressions": 653,
     "position": 4,
     "recentPos": 3.8,
     "recentImpr": 367,
     "tier": "good",
     "quiet": false
    },
    {
     "course": "G CP",
     "cat": "ผู้รับเหมา CP",
     "clicks": 61,
     "impressions": 787,
     "position": 3.9,
     "recentPos": 4,
     "recentImpr": 430,
     "tier": "good",
     "quiet": false
    },
    {
     "course": "สถานที่ใช้ LPG",
     "cat": "กรมธุรกิจพลังงาน",
     "clicks": 268,
     "impressions": 1497,
     "position": 3.8,
     "recentPos": 3.5,
     "recentImpr": 744,
     "tier": "good",
     "quiet": false
    },
    {
     "course": "สถานีบริการน้ำมัน",
     "cat": "กรมธุรกิจพลังงาน",
     "clicks": 87,
     "impressions": 786,
     "position": 3.5,
     "recentPos": 3.2,
     "recentImpr": 395,
     "tier": "good",
     "quiet": false
    }
   ],
   "locations": [
    [
     "chiangmai",
     38,
     501
    ],
    [
     "hatyai",
     23,
     318
    ],
    [
     "nonthaburi",
     18,
     440
    ],
    [
     "khonkaen",
     8,
     124
    ],
    [
     "online",
     8,
     119
    ],
    [
     "rayong",
     7,
     70
    ]
   ],
   "locationsPrev": [
    [
     "chiangmai",
     45,
     405
    ],
    [
     "hatyai",
     34,
     285
    ],
    [
     "khonkaen",
     20,
     185
    ],
    [
     "nonthaburi",
     14,
     344
    ],
    [
     "online",
     12,
     96
    ],
    [
     "korat",
     9,
     142
    ],
    [
     "phitsanulok",
     4,
     54
    ],
    [
     "rayong",
     3,
     145
    ],
    [
     "suratthani",
     0,
     6
    ]
   ]
  },

  seoText: {
   "headline": "<em>SEO</em> ภาพรวม",
   "headline2": "<em>SEO</em> แยกตามหลักสูตร",
   "headline3": "<em>SEO</em> สถานะการติดอันดับ",
   "insights": [
    "<b>คลิกจาก Google ทรงตัว</b> 109 คลิก/วัน เท่ารอบก่อน · ต.ค. 3,221 คลิก (ก.ย. 3,637 สูงสุด) · 1–11 พ.ย. กลับมา 118 คลิก/วัน",
    "<b>หน้าหลักสูตรได้คลิกเพิ่ม +9%</b> (1,661 จาก 1,517) — 4 หลักสูตรกรมธุรกิจพลังงานโตทุกหน้า +17% ถึง +47%",
    "<b>48 จาก 55 หลักสูตร อันดับเฉลี่ยอยู่หน้าแรก</b> (รอบก่อน 49 จาก 54) · ยังไม่ขึ้นหน้าแรก 4 หลักสูตร"
   ],
   "brandNote": "<b>Google ไม่เปิดเผยคำค้นของ ~74% ของคลิก</b> — ตารางคำค้นจึงครอบคลุมราว 1 ใน 4 ของคลิก ส่วนการนับคลิกต่อหลักสูตรใช้หน้าที่ถูกคลิกจริง จึงครบทุกคลิก · คำค้นชื่อบริษัทคิดเป็น 52% ของคลิกที่เห็นคำค้น",
   "movers": [
    {
     "q": "อบรม จป บริหาร",
     "from": 29.3,
     "to": 12.2,
     "impr": 40,
     "clicks": 1
    },
    {
     "q": "r training",
     "from": 13.4,
     "to": 5.8,
     "impr": 177,
     "clicks": 0
    },
    {
     "q": "ช่างไฟฟ้าอุตสาหกรรม",
     "from": 13,
     "to": 7.2,
     "impr": 29,
     "clicks": 0
    },
    {
     "q": "confined space training",
     "from": 10.1,
     "to": 3.3,
     "impr": 24,
     "clicks": 0
    },
    {
     "q": "อบรม ais",
     "from": 8.1,
     "to": 3.4,
     "impr": 20,
     "clicks": 2
    },
    {
     "q": "ไฟฟ้าภายในอาคาร ระดับ 1",
     "from": 7.2,
     "to": 3.3,
     "impr": 25,
     "clicks": 0
    },
    {
     "q": "อบรม tsm",
     "from": 6.4,
     "to": 4.5,
     "impr": 253,
     "clicks": 16
    }
   ],
   "gaps": [
    {
     "q": "อบรมโฟล์คลิฟท์",
     "pos": 47.2,
     "recent": 41.9,
     "impr": 33,
     "course": "forklift"
    },
    {
     "q": "อบรมดับเพลิงขั้นต้นและซ้อมอพยพหนีไฟ",
     "pos": 45.3,
     "recent": 43.4,
     "impr": 29,
     "course": "ดับเพลิง & อพยพหนีไฟ"
    },
    {
     "q": "อบรมอัคคีภัย",
     "pos": 43.6,
     "recent": 38.7,
     "impr": 29,
     "course": "หน้าหมวดอัคคีภัย"
    },
    {
     "q": "อบรมดับเพลิงและอพยพหนีไฟ",
     "pos": 43.6,
     "recent": 41.1,
     "impr": 26,
     "course": "ดับเพลิง & อพยพหนีไฟ"
    },
    {
     "q": "อบรมหนีไฟ",
     "pos": 41.2,
     "recent": 39.1,
     "impr": 33,
     "course": "ดับเพลิง & อพยพหนีไฟ"
    },
    {
     "q": "ความปลอดภัยออนไลน์ฟรี",
     "pos": 26.1,
     "recent": 29.9,
     "impr": 28,
     "course": "หน้ารวมหลักสูตร"
    },
    {
     "q": "อบรม จป หัวหน้างาน",
     "pos": 25,
     "recent": 23.9,
     "impr": 28,
     "course": "จป.หัวหน้างาน"
    },
    {
     "q": "อบรมดับเพลิงขั้นต้น",
     "pos": 19.8,
     "recent": 18,
     "impr": 47,
     "course": "ดับเพลิงขั้นต้น"
    }
   ],
   "notRankingNotes": [
    "<b>ควรทำก่อน:</b> เติมเนื้อหาหน้า \"ดับเพลิง &amp; อพยพหนีไฟ\" และ \"forklift\" — คำค้นกลุ่มนี้ยังอยู่หน้า 3–5 ทั้งที่มีคนค้นทุกวัน",
    "<b>\"อบรมดับเพลิงขั้นต้น\" ตกจากอันดับ 5.9 → 19.8</b> — แต่ \"อบรมดับเพลิงขั้นต้น ฟรี 2569\" อยู่อันดับ 3.7 และได้คลิกมากที่สุดของหน้านี้ (19 คลิก)",
    "<b>อันดับเป็นค่าเฉลี่ยจากผู้ค้นจริงทุกคน</b> — ผลค้นหาบนเครื่องเรามักดีกว่า เพราะ Google ปรับผลตามประวัติการเข้าเว็บและตำแหน่งของผู้ค้น"
   ],
   "tierRule": "วัดจากอันดับเฉลี่ยของหน้าหลักสูตรใน Search Console (รวมทุกคำค้น รวมคำที่ Google ไม่เปิดเผย) 16 ต.ค. – 11 พ.ย. · ได้คลิกดี = อันดับ ≤ 10 และคลิก ≥ 10 · หน้าแรก = อันดับ ≤ 10 · ขอบหน้าแรก = อันดับ 10–15 · ยังไม่ขึ้นหน้าแรก = อันดับ > 15 · ล่าสุด = 29 ต.ค. – 11 พ.ย."
  },
};
