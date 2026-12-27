'use client';

import { useState, useEffect, useRef } from 'react';
import { createClient } from '@supabase/supabase-js';
import StikerRekEditor from './components/StikerRekEditor';
import WaCepat from './components/WaCepat';
import OurVidCodes from './components/OurVidCodes';

// Memanggil kunci rahasia yang sudah disuntikkan Vercel secara otomatis
// Data diambil lewat server Hub sendiri (/api/hub-db), bukan langsung ke Supabase.
// Server hanya melayani setelah PIN benar, jadi data tidak bisa diintip dari luar.
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_hub';
const supabase = typeof window !== 'undefined'
  ? createClient(`${window.location.origin}/api/hub-db/`, supabaseKey, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } })
  : null;

// Data Generator berdasarkan Jadwal Angsuran Rumah NED DEAN BARUS
const generateAngsuranData = () => {
  const data = [];
  let startDate = new Date('2022-10-25');

  for (let i = 1; i <= 240; i++) {
    let amount = "0";
    if (i >= 1 && i <= 12) amount = "2,721,798.00";
    else if (i >= 13 && i <= 24) amount = "2,857,887.90";
    else if (i >= 25 && i <= 36) amount = "3,000,782.30";
    else if (i >= 37 && i <= 48) amount = "3,150,821.41";
    else if (i >= 49 && i <= 60) amount = "3,308,362.48";
    else if (i >= 61 && i <= 239) amount = "4,064,640.85";
    else if (i === 240) amount = "4,064,642.33";

    const fullDate = startDate.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: '2-digit' }).replace(/ /g, '-');
    const monthYear = startDate.toLocaleDateString('en-GB', { month: 'short', year: '2-digit' }).replace(/ /g, '-');

    data.push({
      no: i,
      tanggal: fullDate,
      monthYear: monthYear,
      totalBayar: amount
    });
    
    startDate.setMonth(startDate.getMonth() + 1);
  }
  return data;
};

// Link download langsung ePSXe (Mediafire)
const EPSXE_DOWNLOAD_LINK = 'https://download2262.mediafire.com/m9jvdk1q387gjPvz297XbI06x0ta5CQA3ogBm6rFoBRg3iOXfeEg7pu6tKJXJyzh8IeoAt0-1SdRvoFccAnyFBiXfEefkTzqdHDkg3GSqoemTcpkkP9aZ0oasfVvrBbzQ4-S037tMTSRS_Keu2-w87zlX5dY4uwsMGiP2mLjUfwk/y2ze58to38d6va8/ePSXe.apk';

// Link download aplikasi emulator PurplePad (Google Drive)
const PURPLEPAD_DOWNLOAD_LINK = 'https://drive.google.com/file/d/1kfYb8NfZQjBhe2QHcIdUsfo0ekrr8cAE/view?usp=drivesdk';

// Template board PurplePad, dipakai di PS 1 dan PSP (platform: 'PS 1' / 'PSP')
const buatTeksPurplePad = (platform, daftarGame) => `Download PurplePad
Informasi: ini adalah emulator, sebuah aplikasi di Android yang berfungsi menjalankan game-game ${platform}
Link: ${PURPLEPAD_DOWNLOAD_LINK}
Saran, Tidak tap langsung. Copy linknya dan Paste ke browser seperti chrome, opera dsb

Instal PurplePad
1. Tap hasil download PurplePad.apk dan Install
2. Kalau muncul kolom App Scan Recommend, tap 'More Details' ( https://prnt.sc/RURvncLd7qo1 )
3. Lalu tap 'Instal without scanning' ( https://prnt.sc/yZUtFb4JUMBX )
Sebagai gambaran, Aplikasi ini tidak ada di playstore, jadi itu semacam peringatan saja dari google karena kita instal aplikasi diluar playstore.

Download Game ${platform}
Pastikan PurplePad sudah di Instal, Langkah selanjutnya adalah
1. Copy link game dibawah ini

${daftarGame}2. Buka aplikasi PurplePad
3. Tap icon download, ( https://prnt.sc/R4uXw9CKxRqA )
4. Copy link-nya di kolom yang tersedia ( https://prnt.sc/9D4clkFwIgOM )
5. Lalu Tap Download
6. Setelah Download, balik ke dashboard PurplePad, tap scan file
7. Selamat bermain`;

const GAME_PS1_DATA = [
  {
    "no": 1,
    "nama": "Disney Pixar Toys Story",
    "link": "https://www.mediafire.com/file/irdy26d742ipsck/Disney-Pixar_Toy_Story_2_-_Buzz_Lightyear_to_the_Rescue%2521_%2528USA%2529.bin/file",
    "download": "https://download853.mediafire.com/bne0p42e92pgQIEgqEze0nE8iivTLq4bj2gyj1n0W6mTXvnU5VnNsGggvuPqEoiahB75MkUn5TAjJPLZv_oqPFgscEroz_k_e78RrnSe_ZOXeklHuhHsNHwB-bCdnurfHFBuN-rd3T0niwp3551kjWjnCSBJYvOimmr649wbvCXE/irdy26d742ipsck/Disney-Pixar+Toy+Story+2+-+Buzz+Lightyear+to+the+Rescue%21+%28USA%29.bin",
    "platform": "Mediafire",
    "tipe": "File BIN",
    "jumlah": "-",
    "status": "OK",
    "keterangan": ""
  },
  {
    "no": 2,
    "nama": "Harvest Moon - Back to Nature",
    "link": "https://www.mediafire.com/file/v3qfdwcnttvcyhh/Harvest_Moon_-_Back_to_Nature_%2528_Indonesia_%2529_.bin/file",
    "download": "https://download1346.mediafire.com/112ki4hk9vagunru0e0kDjysWeSMBw_puGmFkLN7XukrsIpgYsi__C3rInRgKhHUhkBLOu7M78LwCPrvcoK1JOevknjBeHbRNEANSp2QszkybsMENmqpB8Ov1OzNzr9WUZXmoOptIVFaKB4wyRi8YDqitpFIxfAEQPXBC7l_20zs/v3qfdwcnttvcyhh/Harvest+Moon+-+Back+to+Nature+%28+Indonesia+%29+.bin",
    "platform": "Mediafire",
    "tipe": "File BIN",
    "jumlah": "-",
    "status": "OK",
    "keterangan": ""
  },
  {
    "no": 3,
    "nama": "Nascar Rumble",
    "link": "https://www.mediafire.com/file/q172fhpvc8xqj8w/NASCAR_Rumble_%2528USA%2529.bin/file",
    "download": "https://download1580.mediafire.com/n7ehebf1g2agO9Y6p53WYY-59qR6ek9H3ML3TLZQSdHBRI--Y_CylWWmWLk0h1jXZlL1VFMgo3sDG6ib1S9_CI2lkK7UYZZZOdIPHZY05cTlo6z8PbiZCaCgCBintf9di1b5fqQqeu8hVDvb5He-c1goQKC4k2T0Z3Q_Iloihvwl/q172fhpvc8xqj8w/NASCAR+Rumble+%28USA%29.bin",
    "platform": "Mediafire",
    "tipe": "File BIN",
    "jumlah": "-",
    "status": "OK",
    "keterangan": ""
  },
  {
    "no": 4,
    "nama": "Pepsi Man",
    "link": "https://drive.google.com/drive/folders/186fcpz7Jn4hAmVX_CcozCuCMvMAEHVuT?usp=sharing",
    "platform": "Google Drive",
    "tipe": "Folder",
    "jumlah": "8",
    "status": "OK",
    "keterangan": "8 Files"
  },
  {
    "no": 5,
    "nama": "Metal Slug X",
    "link": "https://www.mediafire.com/file/lqv4xoci5rotuzp/Metal_Slug_X.bin/file",
    "download": "https://download2353.mediafire.com/kzwt8fec7f7g6zR9C7BZrRaosw4eE8qn5YzZObB17l7LXIH3OUZnJctKMSmuCK67DSYGGhvT0oyEDlIKLDEzQx6no7J7-yX8GZ5cgoKAZvRjUgTeBByKT7hZ4dkPvHNqCkQceAsCIbxILU2YTd0LqXIhoEBTcemuFl9__PHLS061/lqv4xoci5rotuzp/Metal+Slug+X.bin",
    "platform": "Mediafire",
    "tipe": "File BIN",
    "jumlah": "-",
    "status": "OK",
    "keterangan": ""
  },
  {
    "no": 6,
    "nama": "Gallop",
    "link": "https://drive.google.com/drive/folders/1ZaqbYqRo_ruw8YDKOgHA1VqvE-SLVuVv?usp=sharing",
    "platform": "Google Drive",
    "tipe": "Folder",
    "jumlah": "2",
    "status": "OK",
    "keterangan": "2 Files"
  },
  {
    "no": 7,
    "nama": "Tony Hawk",
    "link": "https://www.mediafire.com/file/ss16373lufhxstk/Tony_Hawk%2527s_Pro_Skater.bin/file",
    "download": "https://download1527.mediafire.com/0majcjvxh3pgOpv0PJzdhzsLakuJ68d5TKRuy_X9t6R4zAZpLj2LwYdkbRAiDQrmJbeFfb9pwIE2dds6Cjeq1iUb62F2KKcoxMUyc1pmqCeyr9pq5xLX_ifbwbOF12YpO7s8o0i3mDhgkXFHfifK1AFsJpZObcHo1hrUJpz5aCSF/ss16373lufhxstk/Tony+Hawk%5C%27s+Pro+Skater.bin",
    "platform": "Mediafire",
    "tipe": "File BIN",
    "jumlah": "-",
    "status": "OK",
    "keterangan": ""
  },
  {
    "no": 8,
    "nama": "Vigilante 2nd Offense",
    "link": "https://drive.google.com/drive/folders/1XGFg4pRvEbgUWvFbw6T0JpFeSLUMpKzb?usp=sharing",
    "platform": "Google Drive",
    "tipe": "Folder",
    "jumlah": "17",
    "status": "OK",
    "keterangan": "17 Files"
  },
  {
    "no": 9,
    "nama": "Gran Turismo",
    "link": "https://www.mediafire.com/file/k4h1kjc2kgjvw8b/Gran_Turismo_%2528v1.1%2529.bin/file",
    "download": "https://download1650.mediafire.com/kjelibnwifxgPGawKLY2DmNl92hch9X_kNVRE2N93W-MBTXXctXW9QrmGEecr7ukRDvkA9fM5zIB26AJtt-wrWVCUUbILPPDr50AaVfqRO7I4O7Uc9sUNrMQ7SjthmXnQNRPt8SeWW7Was1wENM39scUGstQ8iU_pjfZvKneGY-D/k4h1kjc2kgjvw8b/Gran+Turismo+%28v1.1%29.bin",
    "platform": "Mediafire",
    "tipe": "File BIN",
    "jumlah": "-",
    "status": "OK",
    "keterangan": ""
  },
  {
    "no": 10,
    "nama": "Gran Turismo 2",
    "link": "https://www.mediafire.com/file/prv9pjy7ayslxge/Gran_Turismo_2_.bin/file",
    "download": "https://download1475.mediafire.com/1orp26zy0t1gIb9mMqhq2qUYdhIHiWj0dcVKrpHJ3nqaU3I5jG4kM098-6SIHayPP_iPkJ4uI5lYgJgiqlTXtXEeMDzYitSqgjY5aVQj2pKUrGMQWFq-azila21kQ5xLAoXO8emknJBL4o2_B9EyH81jZDwmCC6LK8wFCO7lf-in/prv9pjy7ayslxge/Gran+Turismo+2+.bin",
    "platform": "Mediafire",
    "tipe": "File BIN",
    "jumlah": "-",
    "status": "OK",
    "keterangan": ""
  },
  {
    "no": 11,
    "nama": "Jackie Chan Stuntmaster",
    "link": "https://www.mediafire.com/file/knmb2vu9bx56pcp/Jackie_Chan_Stuntmaster.bin/file",
    "download": "https://download1507.mediafire.com/n9i8kkicp7agMr5iroaimsbR99HZX6vHD0iggvLzKlba_FgwIz0pv6Vs4rsTfyavUBTiCFStFMo_Kor7Emo5Y543SQLT2bMPyETmICoDwQjTn18oSE8wn2lKIypgUdPKwWG3bLeyDelRiOW81S4IhX-6Qn0VA_q-cmDdquNAw5rE/knmb2vu9bx56pcp/Jackie+Chan+Stuntmaster.bin",
    "platform": "Mediafire",
    "tipe": "File BIN",
    "jumlah": "-",
    "status": "OK",
    "keterangan": ""
  },
  {
    "no": 12,
    "nama": "Super Shot Soccer",
    "link": "https://www.mediafire.com/folder/gw2nhqf157rwr/SUPER_SHOT_SOCCER",
    "platform": "Mediafire",
    "tipe": "Folder",
    "jumlah": "7",
    "status": "OK",
    "keterangan": "7 Files"
  },
  {
    "no": 13,
    "nama": "Tenchu",
    "link": "https://www.mediafire.com/file/9rzoovjtlzztdsr/Tenchu_-_Stealth_Assassins.bin/file",
    "download": "https://download1335.mediafire.com/ow3ema7ui2ugo2upYHX3eK9WjkbsYgr1MbGBSomjtQFo_tRKuM6d1zLBjcgFhecM6oKgV--L9CrPEFjJc02xafI3Z7RjUTSGi3HQSgrPDzjIs5Q--OEMB-sElwqZcDLg-y2Fx6Hn1H_P82ZNBXEi6oHBMgRV3XBKp90thKuggMdA/9rzoovjtlzztdsr/Tenchu+-+Stealth+Assassins.bin",
    "platform": "Mediafire",
    "tipe": "File BIN",
    "jumlah": "-",
    "status": "OK",
    "keterangan": ""
  },
  {
    "no": 14,
    "nama": "CTR",
    "link": "https://www.mediafire.com/file/5lq44sn40n2rpjr/CTR_-_Crash_Team_Racing.bin/file",
    "download": "https://download1510.mediafire.com/othzbpqx5nogVlfhgAVmAi16hcbwaCNrStA6XtIS0UM0-y4p05JIw9L2O4mJDbER9f-H7djAWiLjYGss9rTUU0vVVncw40OSUN_C1VQTXfI7UODZO1FNZaXwquD-qB-_goFcvC4UplBWP8umlrNRqTSr5Tf2wDPsYzpzLLxYDR-R/5lq44sn40n2rpjr/CTR+-+Crash+Team+Racing.bin",
    "platform": "Mediafire",
    "tipe": "File BIN",
    "jumlah": "-",
    "status": "OK",
    "keterangan": ""
  },
  {
    "no": 15,
    "nama": "GTA",
    "link": "https://drive.google.com/drive/folders/1CT-mRU02_tm11_BrWs8BxbIZcp2tbM5Z?usp=sharing",
    "platform": "Google Drive",
    "tipe": "Folder",
    "jumlah": "",
    "status": "OK",
    "keterangan": ""
  },
  {
    "no": 16,
    "nama": "GTA 2",
    "link": "https://www.mediafire.com/file/y5v9fuhqipx6lzc/Grand_Theft_Auto_2.bin/file",
    "download": "https://download1348.mediafire.com/fguedwxsv2ygq9bkCn-9SfeY9n8ott87pPM4V_ELZDu_6hW8_Wz0IGKJ3xFHNZvtaoz7kzbFjy1BDWrg2bJlcyWBc6L0lE4yvJYkkkk_p95z0BYMW2toZtTU9fCmXd_iz4mNvJVRrFLClAxoYLcqk8rxtyvnES584-9DdfD8VihK/y5v9fuhqipx6lzc/Grand+Theft+Auto+2.bin",
    "platform": "Mediafire",
    "tipe": "File BIN",
    "jumlah": "-",
    "status": "OK",
    "keterangan": ""
  },
  {
    "no": 17,
    "nama": "Naruto - Shinobi no Sato no Jintori Gassen",
    "link": "https://www.mediafire.com/file/b81cvq9x1aw0jxf/Naruto_-_Shinobi_no_Sato_no_Jintori_Gassen_.bin/file",
    "download": "https://download1336.mediafire.com/xiwqla4aqmsghGRjsQs4rfDhUpFr3VMabcIWTGQ52ML8l6rjRzXA2U7Hj7GAGPuKPWyHgy0PRndG_UJZDvswoQBePsnf4uzALlFRDA-lbm9bECftyuE-IvwU9P-Pcaf-6jn1ZuXeg2jGO0mf8HPQEA7EFqKEjQFjxzsrLNigDYcV/b81cvq9x1aw0jxf/Naruto+-+Shinobi+no+Sato+no+Jintori+Gassen+.bin",
    "platform": "Mediafire",
    "tipe": "File BIN",
    "jumlah": "-",
    "status": "OK",
    "keterangan": ""
  },
  {
    "no": 18,
    "nama": "WWF SmackDown! 2",
    "link": "https://www.mediafire.com/file/exwiz57hn7mazws/WWF_SmackDown%2521_2_.bin/file",
    "download": "https://download1077.mediafire.com/v8b01vof8tmgyoqfaWxPEeHHkcPBlzqErXRBSYQU2h5-P_FKMboIvO7RHzdqaqyA5dpIo-s7-38UETObsaBax9aLo33N1KITrA8DrHJzkSjJuBtrX2kxZrcrLn33wTnDdU1p1jJX4KKdAQu7enHmGboecVbPNYab7KPnaxpJSn1r/exwiz57hn7mazws/WWF+SmackDown%21+2+.bin",
    "platform": "Mediafire",
    "tipe": "File BIN",
    "jumlah": "-",
    "status": "OK",
    "keterangan": ""
  },
  {
    "no": 19,
    "nama": "Celebrity Death Match MTV",
    "link": "https://www.mediafire.com/file/71tx1phikn2btca/MTV_Celebrity_Deathmatch.bin/file",
    "download": "https://download1474.mediafire.com/lcx21b88xyggO--5SwZLWtAU7uTYVMLJ72jbv0-lOhZJ3j1Z7xx5S1NDSZp-kMyCleKQKPmPmVwWNOnudxa96DxpW7ThMlTpiLZsnpaWiM0XszJbett2nv3h-M5NtNiU_P38kaXhRL4GrzFXNrUWXUdaNlwz4ilby3Eqmw0cpvCS/71tx1phikn2btca/MTV+Celebrity+Deathmatch.bin",
    "platform": "Mediafire",
    "tipe": "File BIN",
    "jumlah": "-",
    "status": "OK",
    "keterangan": ""
  },
  {
    "no": 20,
    "nama": "DIGIMON WORLD",
    "link": "https://www.mediafire.com/file/wl5y7ece4xmdyz5/Digimon_World.bin/file",
    "download": "https://download1077.mediafire.com/lzgkt0t1v3ggZPR1u_-7mSuxsF5MDf-o1KDTNmgjvnmEb2LGKvfQ3IOTxkCJ2nJJDRg8mykbRt9juD-BxfBvmJHEAJP7DtGwTojebU5hXUwFz0xlq3lg_7YMrb_6f9G_ffEfWGpG-UqkR2gYZx97cQnjP1sFb5mwLl0IRuydA34f/wl5y7ece4xmdyz5/Digimon+World.bin",
    "platform": "Mediafire",
    "tipe": "File BIN",
    "jumlah": "-",
    "status": "OK",
    "keterangan": ""
  },
  {
    "no": 21,
    "nama": "My Disney Kitchen",
    "link": "https://www.mediafire.com/file/5h33xayp0cjyg6v/My_Disney_Kitchen.bin/file",
    "download": "https://download948.mediafire.com/24p1juajud7gBbfRGtxbwrAwsWB_k4oNWPv81lp7JFXL5Rk_i2jkAq6or_8toXNUIMlz65rEs2j45UdZdN05rKwuSFcuAY9nJ3fMLrj-nsJVdAKwfXgyksBPqY7kZzkOCNiPLRd4sVPIOa1E06atDDZL9KdycCzTEIBG2h07zWtx/5h33xayp0cjyg6v/My+Disney+Kitchen.bin",
    "platform": "Mediafire",
    "tipe": "File BIN",
    "jumlah": "-",
    "status": "Duplikat",
    "keterangan": ""
  },
  {
    "no": 22,
    "nama": "Crash Bandicoot",
    "link": "https://www.mediafire.com/file/0qs8sxt0uots935/Crash_Bandicoot.bin/file",
    "download": "https://download843.mediafire.com/3lap8hxj860gtA3SSf0SN8FPPbCfu5EncliEk8_bOpobMVeoRwpAtBPuk_sfk1sH9IfxQGISUXaQL2gJsT-HKYBTCYw7Vj9AA5FGdUx5rK3tmuR6zZn0E-ojlURf9h_R7AVlyQMwoDokFbTQY9_rLhcGMfzM8Op9cSihbH7W_fnQ/0qs8sxt0uots935/Crash+Bandicoot.bin",
    "platform": "Mediafire",
    "tipe": "File BIN",
    "jumlah": "-",
    "status": "Duplikat",
    "keterangan": ""
  },
  {
    "no": 23,
    "nama": "TARZAN",
    "link": "https://drive.google.com/drive/folders/1JOKLXBkePolMTbMcOMTPOVJ3JkVghowt?usp=sharing",
    "platform": "Google Drive",
    "tipe": "Folder",
    "jumlah": "2",
    "status": "OK",
    "keterangan": "2 Files"
  },
  {
    "no": 24,
    "nama": "WINNING ELEVEN 2002",
    "link": "https://www.mediafire.com/file/s5z41ct7nq57awl/World_Soccer_Winning_Eleven_2002_%2528Japan%2529_%2528Track_1%2529_%255BEnglish%255D.bin/file",
    "download": "https://download1475.mediafire.com/6ofy8cs7etagG2WzISB-paRZFi2q7DJnSJ3BxZtD1Yb5P_FpJA4FfFNwlc665BYVNZr75tsuD8HGn-8tOCExAWs2FdXep7QMWyp5LplD4bRzmhHKQAE0ODU-i5iB2ZoUgU0EfrVTbRjwUJc6AbXOmDtKGMem1uBTzI-v9h-a-MEX/s5z41ct7nq57awl/World+Soccer+Winning+Eleven+2002+%28Japan%29+%28Track+1%29+%5BEnglish%5D.bin",
    "platform": "Mediafire",
    "tipe": "File BIN",
    "jumlah": "-",
    "status": "OK",
    "keterangan": ""
  },
  {
    "no": 25,
    "nama": "SARGES HEROE'S 2",
    "link": "https://www.mediafire.com/file/iqotdjswd3s5zk1/Army_Men_-_Sarge%2527s_Heroes.bin/file",
    "download": "https://download947.mediafire.com/hpzykybvld7gQd0NLY5o1SHfD2dbYdjMCQrNXPtabTq450ARRzwP6CdIWTUGAsqP9CmmkLMNHwAUaXtv73mLBwwPWMJUYvSTJAvg5w5byKGnrR9UAtloYQqguzkvAWuESTODn38r7NCnCS_vdkVn_gh9_--CGQrqF6w4wNTXPQSG/iqotdjswd3s5zk1/Army+Men+-+Sarge%5C%27s+Heroes.bin",
    "platform": "Mediafire",
    "tipe": "File BIN",
    "jumlah": "-",
    "status": "OK",
    "keterangan": ""
  },
  {
    "no": 26,
    "nama": "SPYRO THE DRAGON",
    "link": "https://www.mediafire.com/file/vo0b95gyobdavkt/Spyro_the_Dragon.bin/file",
    "download": "https://download1072.mediafire.com/pbe3h0ky5yigP0OgwAfbtClo62_--MPvqSaTj2NsqvAEmZTY0yrJreKBXMpAzy6Nr0djbFseSsfjhIpehsN3zKh7QuZM9BEg6hYX7mNN8PAuC-m94rsU2Yrx4vMk5-gETt04j3taSG44WdtPTlWVTEZpZ8k3j8rnYvtxJuTqCUrW/vo0b95gyobdavkt/Spyro+the+Dragon.bin",
    "platform": "Mediafire",
    "tipe": "File BIN",
    "jumlah": "-",
    "status": "OK",
    "keterangan": ""
  },
  {
    "no": 27,
    "nama": "SYPHON FILTER",
    "link": "https://www.mediafire.com/file/dux3r5ud0gj1a3i/Syphon_Filter.bin/file",
    "download": "https://download1511.mediafire.com/al6wwchkudlgIGFrtcuoOJYYkbDOzCQUc0m4eWfi5DP7usNN3TgVCETV253y-vOPb4H7zwTzP5ykABXyae_sDAWMcA82-EASCbOoZeywI8SGgwvp1tUd9aKd5E50BJnFgvm3XLkSn31I12FT2s68z7QHwZc95_7VVZeSia0vM7PF/dux3r5ud0gj1a3i/Syphon+Filter.bin",
    "platform": "Mediafire",
    "tipe": "File BIN",
    "jumlah": "-",
    "status": "OK",
    "keterangan": ""
  },
  {
    "no": 28,
    "nama": "FINAL FANTASY TACTICS",
    "link": "https://www.mediafire.com/file/1vn3401rrw3c05f/Final_Fantasy_Tactics.bin/file",
    "download": "https://download850.mediafire.com/s4pgnt2zskagW8e1eGX9Wz_AGDGJF3QjJzHb8dSD1sbQmgVVUakqRnDbuzMtBN7jc8ZbXKkzIdgeAtPvo85iRVlyaqs-nO96aDUBjRrGQ05mb_4Z3oxhJLRSr5aVcIS5BWnv6X8v4rulRQl7S8d9OGzOn8uZm_ctf2jBjCqDu6wa/1vn3401rrw3c05f/Final+Fantasy+Tactics.bin",
    "platform": "Mediafire",
    "tipe": "File BIN",
    "jumlah": "-",
    "status": "OK",
    "keterangan": ""
  },
  {
    "no": 29,
    "nama": "SUIKODEN II",
    "link": "https://www.mediafire.com/file/4oi4heo8yud7sd5/Suikoden_II.bin/file",
    "download": "https://download1584.mediafire.com/x5e1c3x83ohggfrVMCID6Hmt3oR3rLWNKo1caLqqcALo1HwVlCIGGviDSAy9E6StkOOw_1JuLLrZmmwlJxGtWTEWsFk9OZ2Z8Thv3b1q1FiQg4NPsc3TG-0N4Ejk9jd75FYYChGZU1Jt1Uk2L6oJ7d_f0cASYi-DmcwAsCPxdqo3/4oi4heo8yud7sd5/Suikoden+II.bin",
    "platform": "Mediafire",
    "tipe": "File BIN",
    "jumlah": "-",
    "status": "OK",
    "keterangan": ""
  },
  {
    "no": 30,
    "nama": "PACMAN",
    "link": "https://drive.google.com/drive/folders/1Z6J-UKfx6JYlN6tlL-Rmscbdy_8LyxtP?usp=sharing",
    "platform": "Google Drive",
    "tipe": "Folder",
    "jumlah": "23",
    "status": "OK",
    "keterangan": "23 Files"
  },
  {
    "no": 31,
    "nama": "Yugioh Forbidden Memories",
    "link": "https://www.mediafire.com/file/xhmkn054ibowyey/Yu-Gi-Oh_Forbidden_Memories.bin/file",
    "download": "https://download2284.mediafire.com/63d7w22is7dgRe9O3R9vxcWvsqKXe_WyolS4T4KTTMxhzhjDnySu6pA498ePDScrI_l-WJiA-txQ6lYOnqLzeOiFtSG-sEpx9EtGVCRcsV9yoVbqaZzTsarzNxvdHl_AxwS12TrI0YbZsbMyTQ8nShgkr3k-F67IhcdJpio16avF/xhmkn054ibowyey/Yu-Gi-Oh+Forbidden+Memories.bin",
    "platform": "Mediafire",
    "tipe": "File BIN",
    "jumlah": "-",
    "status": "OK",
    "keterangan": ""
  },
  {
    "no": 32,
    "nama": "Road Rash Jailbreak",
    "link": "https://www.mediafire.com/file/bozabg9b2qykav0/Road_Rash_-_Jailbreak.bin/file",
    "download": "https://download1585.mediafire.com/bz9x4s5oroxgqC-3_OwSireXRMfmD3D8XVgC9aBKVKVxuWXHs4BRAv_hyxniZ6Y7Jlqb85hN3GrSAG4kIMsLeljpPb06WgTVBiL23xmn81Mt1FHBvBWDOLaJxtYrqPSsoTAVMPLfnDEscj4oSf4kb8nqX9-UTycP0TymCQpbkFhx/bozabg9b2qykav0/Road+Rash+-+Jailbreak.bin",
    "platform": "Mediafire",
    "tipe": "File BIN",
    "jumlah": "-",
    "status": "OK",
    "keterangan": ""
  },
  {
    "no": 33,
    "nama": "Worms Armageddon",
    "link": "https://www.mediafire.com/file/ga2ume05yg1rm17/Worms_Armageddon.bin/file",
    "download": "https://download1472.mediafire.com/xqspyseurdjglJvvA45Kr5oBupFnjOkO_Rn8cU7wmC1AgY73yN2abK32osaWGh-HsmiakULvXpOfXMiunm9CSvXymQ36FvNtC2YLwD7_oAweguTR5ZcgFbS2YDZmdARiNk2e_Cmh3r3Ddwx0vYsjlK5gFMklUgJNVVA4Y1I0d1k7/ga2ume05yg1rm17/Worms+Armageddon.bin",
    "platform": "Mediafire",
    "tipe": "File BIN",
    "jumlah": "-",
    "status": "OK",
    "keterangan": ""
  },
  {
    "no": 34,
    "nama": "Pink Panther Pinkadelic Pursuit",
    "link": "https://drive.google.com/drive/folders/1HQY722hlRDrp6e5tLuwqX40zekJv5Sps?usp=sharing",
    "platform": "Google Drive",
    "tipe": "Folder",
    "jumlah": "23",
    "status": "OK",
    "keterangan": "23 Files"
  },
  {
    "no": 35,
    "nama": "Bomberman World",
    "link": "https://www.mediafire.com/file/xg5k0f4ihvjkexp/Bomberman_World.bin/file",
    "download": "https://download1638.mediafire.com/qydhcx1pyuzgVh17MXNC8rm6vPNZSDJ8ZTz5LIDNnUKxVu6f5CgHCfJSkTLKIQPe5q6tcesEipHTI3r487exI0GdKeQnO4XwfKhMCLSlBkgUrCYk6YtIx3pCKWGp7Ys3i9hMumy4ahz2kUavkvPUHqvUm-UpkBoALFMgOaWU3SRO/xg5k0f4ihvjkexp/Bomberman+World.bin",
    "platform": "Mediafire",
    "tipe": "File BIN",
    "jumlah": "-",
    "status": "OK",
    "keterangan": ""
  },
  {
    "no": 36,
    "nama": "Resident Evil 3 Nemesis",
    "link": "https://www.mediafire.com/file/mtik3vqaallx8nx/Resident_Evil_3_-_Nemesis_.bin/file",
    "download": "https://download850.mediafire.com/888qgtvkvdsg-3-OAvb1OHWVXytAVgik5JIqKLAN-gwQ44ZZL3oeng6ls4vxBlsQJLqgBO-7Yahg-LbHzuNpSERY2LWvhQ9iAg_mVOja7b2epCoS2-FYcSFkMTJnaCQh2rGJcOX3YSGdYLG7KJJBqVrka2p3uIvo9o8SpsKM6XDf/mtik3vqaallx8nx/Resident+Evil+3+-+Nemesis+.bin",
    "platform": "Mediafire",
    "tipe": "File BIN",
    "jumlah": "-",
    "status": "OK",
    "keterangan": ""
  },
  {
    "no": 37,
    "nama": "Inspector Gadget",
    "link": "https://drive.google.com/drive/folders/1fZ5YJjplAPH4zfsreIgKvnZ0EhCvNbpM?usp=sharing",
    "platform": "Google Drive",
    "tipe": "Folder",
    "jumlah": "12",
    "status": "OK",
    "keterangan": "12 Files"
  },
  {
    "no": 38,
    "nama": "Monkey Magic",
    "link": "https://www.mediafire.com/file/2qphwziijdpvkww/Monkey_Magic.bin/file",
    "download": "https://download1479.mediafire.com/suqbdzy28tugO4RPJFUG_likSbIsPCr6e9UTAE1O4DC88WMctebfPlLONl52FiBDibQjTcjIZOVX8tLHsMczrJEO9dK_Lf6ZM6Ip61CDIThx_DuEZv0zqtjd6A9vtY5GEykLJadrtFrq2LbDrIjZa6eT_QpJ2a_mkdJ0D0SCRzBq/2qphwziijdpvkww/Monkey+Magic.bin",
    "platform": "Mediafire",
    "tipe": "File BIN",
    "jumlah": "-",
    "status": "OK",
    "keterangan": ""
  },
  {
    "no": 39,
    "nama": "Resident Evil",
    "link": "https://www.mediafire.com/file/rsy92xota4uehj5/Resident_Evil_%2528USA%2529.bin/file",
    "download": "https://download1531.mediafire.com/k9tpd0modwtg7351amzEhVFdDekHaqjokmC9qHZSUoyvDK4AEd76yZ27_sL4oZJj60gKHTwcA-09jgr1pfrvmiZuS37WlTxeA3YjAkYSQ3AWD3yhP_TcZI2-TfiqjbHej5UknKNdp0JNrjtKAqJpIwORjhCEAQdRhU3Bg8JT3R1C/rsy92xota4uehj5/Resident+Evil+%28USA%29.bin",
    "platform": "Mediafire",
    "tipe": "File BIN",
    "jumlah": "-",
    "status": "OK",
    "keterangan": ""
  },
  {
    "no": 40,
    "nama": "Tintin",
    "link": "https://www.mediafire.com/file/m36ot3befthv88g/Tintin_-_Destination_Adventure.bin/file",
    "download": "https://download1346.mediafire.com/h69l9pxsttfgrjSNXaSJhwYk43ADAtvHGKaIvLdK3-5uczB4qDcTX__bFyj5GI5b-JbWV5UjPpPscrWVlkjVvb9xlTRf__UC_YrpkLzQUk5JxPgw26uf8VgKKLSOHizeqmtay3uu9LmHPesXO8CH3IOa1g9KI5cvi-PRgyOfBiSf/m36ot3befthv88g/Tintin+-+Destination+Adventure.bin",
    "platform": "Mediafire",
    "tipe": "File BIN",
    "jumlah": "-",
    "status": "OK",
    "keterangan": ""
  },
  {
    "no": 41,
    "nama": "Dark Omen",
    "link": "https://drive.google.com/file/d/1wP6XWCeC8AaylzpqsdSRkZ7PCFOaacig/view?usp=sharing",
    "platform": "Google Drive",
    "tipe": "File BIN",
    "jumlah": "-",
    "status": "OK",
    "keterangan": ""
  },
  {
    "no": 42,
    "nama": "Lilo & Stitch",
    "link": "https://www.mediafire.com/file/spz6z3lnfpwcy4q/Disney%2527s_Lilo_%2526_Stitch.bin/file",
    "download": "https://download938.mediafire.com/x57rzbwp1ucgPWEzkqnbCUAZj7ngWB84OCxSj7Mtc3WcntwRpNGnnxCbpdjpXBHLJRwnOrcAjP54-nuN1LXZh7E7x70op2JfQsyygKiqJCvelOcrZZf2v8ff_MfRVPz69du01N_PQzu6wxxy3IT_-OugEi7gJ9zTk7nCvA-TVvo9/spz6z3lnfpwcy4q/Disney%5C%27s+Lilo+%26+Stitch.bin",
    "platform": "Mediafire",
    "tipe": "File BIN",
    "jumlah": "-",
    "status": "OK",
    "keterangan": ""
  },
  {
    "no": 43,
    "nama": "Disney Pooh's Party Game",
    "link": "https://drive.google.com/drive/folders/1_JEPBhd_Wz-V1qrhDgGbxxIqn1y4UDHK?usp=sharing",
    "platform": "Google Drive",
    "tipe": "Folder",
    "jumlah": "2",
    "status": "OK",
    "keterangan": "2 Files"
  },
  {
    "no": 44,
    "nama": "Dynasty Warriors",
    "link": "https://drive.google.com/file/d/1CnKKcDdd6Qmr8IgtolqUzF6TvsQRvLLP/view?usp=sharing",
    "platform": "Google Drive",
    "tipe": "File BIN",
    "jumlah": "-",
    "status": "OK",
    "keterangan": ""
  },
  {
    "no": 45,
    "nama": "3Xtreme",
    "link": "https://drive.google.com/drive/folders/1X9qKD6Z0lon7n-7b68HE9TwrBKZyEqnY?usp=sharing",
    "platform": "Google Drive",
    "tipe": "Folder",
    "jumlah": "2",
    "status": "OK",
    "keterangan": "2 Files"
  },
  {
    "no": 46,
    "nama": "Chocoboco Racing",
    "link": "https://drive.google.com/file/d/16u_f2L_oORHKpUl_iigdYjAWAfa4XZ4-/view?usp=sharing",
    "platform": "Google Drive",
    "tipe": "File BIN",
    "jumlah": "-",
    "status": "OK",
    "keterangan": ""
  },
  {
    "no": 47,
    "nama": "Tomba!",
    "link": "https://drive.google.com/file/d/16YIPK7XGidUPVH-ZGtrUrRmeRx46_8gY/view?usp=sharing",
    "platform": "Google Drive",
    "tipe": "File BIN",
    "jumlah": "-",
    "status": "OK",
    "keterangan": ""
  },
  {
    "no": 48,
    "nama": "Tomba!2",
    "link": "https://drive.google.com/drive/folders/1KU_1ZEs0aRepFGc4avelkYrOqCDefAxu?usp=sharing",
    "platform": "Google Drive",
    "tipe": "Folder",
    "jumlah": "",
    "status": "OK",
    "keterangan": ""
  },
  {
    "no": 49,
    "nama": "Hercs Adventures",
    "link": "https://drive.google.com/file/d/1ZiZNkiLWY_qwB-RS1SRYYgiDLDUA0EtS/view?usp=sharing",
    "platform": "Google Drive",
    "tipe": "File BIN",
    "jumlah": "-",
    "status": "OK",
    "keterangan": ""
  },
  {
    "no": 50,
    "nama": "Digimon Rumble",
    "link": "https://drive.google.com/file/d/1pggNuR5yg74zYScibj3RDPtjmTOtmtIj/view?usp=sharing",
    "platform": "Google Drive",
    "tipe": "File BIN",
    "jumlah": "-",
    "status": "OK",
    "keterangan": ""
  },
  {
    "no": 51,
    "nama": "Command & Conquer red alert",
    "link": "https://drive.google.com/drive/folders/13pT74wSJNSmIHXVTm8uoSmhMNSdTQAsO?usp=sharing",
    "platform": "Google Drive",
    "tipe": "Folder",
    "jumlah": "2",
    "status": "OK",
    "keterangan": "2 Files"
  },
  {
    "no": 52,
    "nama": "Tenchu 2",
    "link": "https://drive.google.com/file/d/1Oy9RiltCupJtQY5FpPLb9KX5OOWifIev/view?usp=sharing",
    "platform": "Google Drive",
    "tipe": "File BIN",
    "jumlah": "-",
    "status": "OK",
    "keterangan": ""
  },
  {
    "no": 53,
    "nama": "Hot Wheels",
    "link": "https://drive.google.com/drive/folders/18fVlHMWbQ2QlGAWGSJWvo6hb8FM25DNJ?usp=sharing",
    "platform": "Google Drive",
    "tipe": "Folder",
    "jumlah": "",
    "status": "OK",
    "keterangan": ""
  },
  {
    "no": 54,
    "nama": "Crash Bandicoot 2",
    "link": "https://drive.google.com/file/d/1wVGF7F06rfTsTr9OYH0bl2MFOn2i7zbh/view?usp=sharing",
    "platform": "Google Drive",
    "tipe": "File BIN",
    "jumlah": "-",
    "status": "OK",
    "keterangan": ""
  },
  {
    "no": 55,
    "nama": "Ms Pacman",
    "link": "https://drive.google.com/drive/folders/1GvBlPYW9EVLNAt-puqmKsilHDgoo8bta?usp=sharing",
    "platform": "Google Drive",
    "tipe": "Folder",
    "jumlah": "8",
    "status": "OK",
    "keterangan": "8 Files"
  },
  {
    "no": 56,
    "nama": "Twisted Metal 4",
    "link": "https://drive.google.com/drive/folders/1OxhLNg0jVoelK8ezzOqv0WnyLyQWiopH?usp=sharing",
    "platform": "Google Drive",
    "tipe": "Folder",
    "jumlah": "24",
    "status": "OK",
    "keterangan": "24 Files"
  },
  {
    "no": 57,
    "nama": "Big Ol Bass 2",
    "link": "https://drive.google.com/file/d/1h6y9yrQ5kKSzWI2xBccWVw989fvo7PNw/view?usp=sharing",
    "platform": "Google Drive",
    "tipe": "File BIN",
    "jumlah": "-",
    "status": "OK",
    "keterangan": ""
  },
  {
    "no": 58,
    "nama": "Spiderman",
    "link": "https://drive.google.com/file/d/1cTg7yS3BBt76xZdA2xQ-k5rpF7AfVSz3/view?usp=sharing",
    "platform": "Google Drive",
    "tipe": "File BIN",
    "jumlah": "-",
    "status": "OK",
    "keterangan": ""
  },
  {
    "no": 59,
    "nama": "Spyro 3",
    "link": "https://drive.google.com/file/d/1HeamgmN4vB-wV1sIEjCVf5rSf1myT753/view?usp=sharing",
    "platform": "Google Drive",
    "tipe": "File BIN",
    "jumlah": "-",
    "status": "OK",
    "keterangan": ""
  },
  {
    "no": 60,
    "nama": "Tekken 3",
    "link": "https://drive.google.com/drive/folders/1yOgmz0JVq2eBvYh9cK53SJQcNMWcui5W",
    "platform": "Google Drive",
    "tipe": "Folder",
    "jumlah": "-",
    "status": "OK",
    "keterangan": "Semua file di folder"
  }
];

const GAME_APK_DATA = [
  {
    "no": 1,
    "nama": "Bully Rockstar",
    "link": "https://drive.google.com/file/d/1N4PEzgQeCdN-UVWHucC7NnptY-14x0ZH/view?usp=sharing",
    "ukuran": "1.98 GB",
    "ukuran_gb": "1.98",
    "platform": "Google Drive",
    "tipe": "APK / Game File",
    "status": "OK",
    "jumlah": "",
    "keterangan": ""
  },
  {
    "no": 2,
    "nama": "Monopoly",
    "link": "https://drive.google.com/file/d/1nhJq4DHW6u3Z2e4bCzgFj3lnbwQuBf02/view?usp=sharing",
    "ukuran": "579 MB",
    "ukuran_gb": "0.565",
    "platform": "Google Drive",
    "tipe": "APK / Game File",
    "status": "OK",
    "jumlah": "",
    "keterangan": ""
  },
  {
    "no": 3,
    "nama": "My Time at Portia",
    "link": "https://drive.google.com/file/d/18MBLqpZV91Zk_qHaU455ZZ5aDLAPJ8fq/view?usp=sharing",
    "ukuran": "1.07 GB",
    "ukuran_gb": "1.07",
    "platform": "Google Drive",
    "tipe": "APK / Game File",
    "status": "OK",
    "jumlah": "",
    "keterangan": ""
  }
];

const GAME_PSP_DATA = [
  {
    "no": 1,
    "nama": "Silent Hill",
    "link": "https://drive.google.com/file/d/19tLzTL5Hr-9Q6-JK-a4ODxWa5wl0zJvB/view?usp=sharing",
    "ukuran": "767 MB",
    "ukuran_gb": "0.749",
    "platform": "Google Drive",
    "konsol": "PSP",
    "status": "OK",
    "jumlah": "",
    "keterangan": ""
  },
  {
    "no": 2,
    "nama": "Def Jam",
    "link": "https://drive.google.com/file/d/1Fo35ce-hzzI8h3kFOvKdZVPFryNF2o76/view?usp=sharing",
    "ukuran": "1.5 GB",
    "ukuran_gb": "1.5",
    "platform": "Google Drive",
    "konsol": "PSP",
    "status": "OK",
    "jumlah": "",
    "keterangan": ""
  },
  {
    "no": 3,
    "nama": "Asphalt - Urban GT 2",
    "link": "https://drive.google.com/file/d/1G-7S2vuzcWUIBQW7dxJQsyDTTWOPMMT2/view?usp=sharing",
    "ukuran": "843 MB",
    "ukuran_gb": "0.823",
    "platform": "Google Drive",
    "konsol": "PSP",
    "status": "OK",
    "jumlah": "",
    "keterangan": ""
  },
  {
    "no": 4,
    "nama": "Harvest Moon Boy & Girl",
    "link": "https://drive.google.com/file/d/1RUAPJwE-LlXXP9sFMIJnTLEypR4eU5JE/view?usp=sharing",
    "ukuran": "325 MB",
    "ukuran_gb": "0.317",
    "platform": "Google Drive",
    "konsol": "PSP",
    "status": "OK",
    "jumlah": "",
    "keterangan": ""
  },
  {
    "no": 5,
    "nama": "Harry Potter & The Goblet Of Fire",
    "link": "https://drive.google.com/file/d/1gGWvWAWa-gyNEqAKkflEoMzdX6vRx3f5/view?usp=sharing",
    "ukuran": "391 MB",
    "ukuran_gb": "0.382",
    "platform": "Google Drive",
    "konsol": "PSP",
    "status": "OK",
    "jumlah": "",
    "keterangan": ""
  },
  {
    "no": 6,
    "nama": "Ben10",
    "link": "https://drive.google.com/file/d/1lxCA30IqE72gTSVvqR5dWg100T7qKWiM/view?usp=sharing",
    "ukuran": "653 MB",
    "ukuran_gb": "0.638",
    "platform": "Google Drive",
    "konsol": "PSP",
    "status": "OK",
    "jumlah": "",
    "keterangan": ""
  },
  {
    "no": 7,
    "nama": "Fifa 14",
    "link": "https://drive.google.com/file/d/1W1too1tyTE5k-PyoeyeBdUjWTzTzDQqP/view?usp=sharing",
    "ukuran": "1.2 GB",
    "ukuran_gb": "1.2",
    "platform": "Google Drive",
    "konsol": "PSP",
    "status": "OK",
    "jumlah": "",
    "keterangan": ""
  },
  {
    "no": 8,
    "nama": "Dragon Ball Z Budokai",
    "link": "https://drive.google.com/file/d/10swqNiN6IE3gJpVhnc5eLzWbBvdNOp7x/view?usp=sharing",
    "ukuran": "827 MB",
    "ukuran_gb": "0.808",
    "platform": "Google Drive",
    "konsol": "PSP",
    "status": "OK",
    "jumlah": "",
    "keterangan": ""
  },
  {
    "no": 9,
    "nama": "Fifa Street 2",
    "link": "https://drive.google.com/file/d/1drk3orl6c54v5PTx3ZiBEZEjfU1_YhfS/view?usp=sharing",
    "ukuran": "861 MB",
    "ukuran_gb": "0.841",
    "platform": "Google Drive",
    "konsol": "PSP",
    "status": "OK",
    "jumlah": "",
    "keterangan": ""
  },
  {
    "no": 10,
    "nama": "Lego Batman",
    "link": "https://drive.google.com/file/d/1o981aBdXxYnIGoYRfX0DGL9sMFIry4Aq/view?usp=sharing",
    "ukuran": "1.06 GB",
    "ukuran_gb": "1.06",
    "platform": "Google Drive",
    "konsol": "PSP",
    "status": "OK",
    "jumlah": "",
    "keterangan": ""
  },
  {
    "no": 11,
    "nama": "NBA 2k12",
    "link": "https://drive.google.com/file/d/1Av9LZTte6-iWarqgr9OXdOghmbBnop-w/view?usp=sharing",
    "ukuran": "1.4 GB",
    "ukuran_gb": "1.4",
    "platform": "Google Drive",
    "konsol": "PSP",
    "status": "OK",
    "jumlah": "",
    "keterangan": ""
  },
  {
    "no": 12,
    "nama": "GTA Vice City",
    "link": "https://drive.google.com/file/d/1VVrtyOOTsAiz5rBt6Ys4yAC8QT5jBhvs/view?usp=sharing",
    "ukuran": "1.58 GB",
    "ukuran_gb": "1.58",
    "platform": "Google Drive",
    "konsol": "PSP",
    "status": "OK",
    "jumlah": "",
    "keterangan": ""
  },
  {
    "no": 13,
    "nama": "God of War Ghost of Sparta",
    "link": "https://drive.google.com/file/d/1h1tdwfvdmqJQRWHqj1jRhf2KQkNEwsHP/view?usp=sharing",
    "ukuran": "1.63 GB",
    "ukuran_gb": "1.63",
    "platform": "Google Drive",
    "konsol": "PSP",
    "status": "OK",
    "jumlah": "",
    "keterangan": ""
  },
  {
    "no": 14,
    "nama": "Tekken 6",
    "link": "https://drive.google.com/file/d/1JbFBurcRZxjG6Z8PP0cvIwvnQ7vy2K3u/view?usp=sharing",
    "ukuran": "816 MB",
    "ukuran_gb": "0.797",
    "platform": "Google Drive",
    "konsol": "PSP",
    "status": "OK",
    "jumlah": "",
    "keterangan": ""
  },
  {
    "no": 15,
    "nama": "Metal Slug Anthology",
    "link": "https://drive.google.com/file/d/1V2thXFfHyXiM_TU_PMc31WRNdP_WKV24/view?usp=sharing",
    "ukuran": "1.24 GB",
    "ukuran_gb": "1.24",
    "platform": "Google Drive",
    "konsol": "PSP",
    "status": "OK",
    "jumlah": "",
    "keterangan": ""
  }
];



// Fungsi Pintar untuk mengubah link Google Drive menjadi Direct Image Link
const parseImageUrl = (url) => {
  if (!url) return '';
  let match = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (!match) match = url.match(/id=([a-zA-Z0-9_-]+)/);
  if (!match) match = url.match(/\/d\/([a-zA-Z0-9_-]+)/);
  if (match && match[1]) {
    return `https://lh3.googleusercontent.com/d/${match[1]}`;
  }
  return url;
};

// --- KOMPONEN KHUSUS KARTU GALLERY (Dipakai Gemini & ChatGPT - Desain Pinterest / Midjourney Clean UI) ---
function GalleryCard({ p, onDelete, copyToClipboard, copySuccess, copyLabel = "Copy Prompt" }) {
  const [activeSlide, setActiveSlide] = useState(0);
  const images = [p.image1, p.image2, p.image3].filter(img => img && img.trim() !== '');

  const nextSlide = (e) => {
    e.stopPropagation();
    setActiveSlide((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  const prevSlide = (e) => {
    e.stopPropagation();
    setActiveSlide((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  return (
    <div className="relative w-full aspect-[3/4] rounded-2xl overflow-hidden group shadow-lg bg-slate-900 animate-fadeIn cursor-pointer">
      
      {/* Gambar Utama */}
      {images.length > 0 ? (
        <img 
          src={parseImageUrl(images[activeSlide])} 
          alt={p.title} 
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
          onError={(e) => { e.target.src = `https://via.placeholder.com/600x800/1e293b/475569?text=Image+Error`; }} 
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center text-slate-700 text-xs font-mono">No Image Provided</div>
      )}

      {/* Overlay Gelap (Hanya Muncul Saat di-Hover) */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-3 sm:p-4">
        
        {/* Bagian Atas: Judul & Tombol Hapus */}
        <div className="flex justify-between items-start gap-2">
          <h3 className="font-bold text-white text-sm sm:text-base leading-snug drop-shadow-md line-clamp-2">
            {p.title}
          </h3>
          <button 
            onClick={(e) => { e.stopPropagation(); onDelete(p.id); }} 
            className="p-1.5 bg-black/40 hover:bg-red-500/80 text-white/70 hover:text-white rounded-full backdrop-blur-sm transition-colors shrink-0" 
            title="Hapus"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        {/* Bagian Tengah: Panah Navigasi Gambar */}
        <div className="flex-1 flex items-center justify-between -mx-1 sm:-mx-2">
          {images.length > 1 ? (
            <>
              <button onClick={prevSlide} className="p-1.5 bg-black/30 hover:bg-black/80 text-white rounded-full backdrop-blur-sm transition-transform active:scale-90 shadow-lg">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" /></svg>
              </button>
              <button onClick={nextSlide} className="p-1.5 bg-black/30 hover:bg-black/80 text-white rounded-full backdrop-blur-sm transition-transform active:scale-90 shadow-lg">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" /></svg>
              </button>
            </>
          ) : <div></div>}
        </div>

        {/* Bagian Bawah: Indikator Gambar & Tombol Copy Prompt Ramping */}
        <div className="flex flex-col items-center gap-3">
          
          {/* Indikator Titik (Dots) Kalau ada > 1 gambar */}
          {images.length > 1 && (
            <div className="flex gap-1.5 drop-shadow-md">
              {images.map((_, i) => (
                <div key={i} className={`h-1 rounded-full transition-all duration-300 ${i === activeSlide ? 'w-4 bg-white' : 'w-1.5 bg-white/40'}`} />
              ))}
            </div>
          )}
          
          <button 
            onClick={(e) => { e.stopPropagation(); copyToClipboard(p.prompt_text, p.id); }}
            className={`flex items-center justify-center gap-2 px-5 py-2.5 rounded-full font-bold text-xs sm:text-sm transition-all transform active:scale-95 shadow-[0_4px_14px_rgba(0,0,0,0.3)] ${
              copySuccess === p.id 
                ? 'bg-emerald-500 text-white' 
                : 'bg-white/95 hover:bg-white text-slate-900'
            }`}
          >
            {copySuccess === p.id ? (
              <>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                Copied!
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                {copyLabel}
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
}
// Alias untuk backward compatibility
const PromptCard = GalleryCard;

export default function Dashboard() {
  const [view, setView] = useState('locked');
  const [currentDate, setCurrentDate] = useState('');
  const [currentMonthId, setCurrentMonthId] = useState('');
  const [proofs, setProofs] = useState({});
  const [isSyncing, setIsSyncing] = useState(true);
  const fileInputRef = useRef(null);

  const [pinCode, setPinCode] = useState('');
  const [pinError, setPinError] = useState(false);
  const [unlocked, setUnlocked] = useState(false);

  const [transactions, setTransactions] = useState([]);
  const [descInput, setDescInput] = useState('');
  const [amountInput, setAmountInput] = useState('');
  const [typeInput, setTypeInput] = useState('pendapatan');
  const [nominalHarianInput, setNominalHarianInput] = useState('');
  const [nominalHarianValue, setNominalHarianValue] = useState(0);

  // === STATE UNTUK GEMINI (sebelumnya Prompt) ===
  const [prompts, setPrompts] = useState([]); // keep old for backward compat
  const [geminiPrompts, setGeminiPrompts] = useState([]);
  const [showGeminiForm, setShowGeminiForm] = useState(false);
  const [geminiForm, setGeminiForm] = useState({ title: '', image1: '', image2: '', image3: '', text: '' });
  const [copySuccess, setCopySuccess] = useState(null);
  const [geminiCopySuccess, setGeminiCopySuccess] = useState(null);

  // Alias state lama biar gak error di tempat lain (sync)
  const showPromptForm = showGeminiForm;
  const setShowPromptForm = setShowGeminiForm;
  const promptForm = geminiForm;
  const setPromptForm = setGeminiForm;

  // === STATE UNTUK CHAT GPT (konsep sama dengan Gemini) ===
  const [chatGptPrompts, setChatGptPrompts] = useState([]);
  const [showChatGptForm, setShowChatGptForm] = useState(false);
  const [chatGptForm, setChatGptForm] = useState({ title: '', image1: '', image2: '', image3: '', text: '' });
  const [chatGptCopySuccess, setChatGptCopySuccess] = useState(null);

  // === STATE BARU UNTUK GAME PS1 - TIDAK MENGGANGGU STATE LAMA ===
  const [selectedGameIds, setSelectedGameIds] = useState({});
  const [gameCopySuccess, setGameCopySuccess] = useState(false);
  const [gameSearch, setGameSearch] = useState('');

  // === STATE BARU UNTUK GAME APK - COPY KONSEP PS1 ===
  const [selectedApkIds, setSelectedApkIds] = useState({});
  const [apkCopySuccess, setApkCopySuccess] = useState(false);
  const [apkSearch, setApkSearch] = useState('');
  const [apkBoardFormat, setApkBoardFormat] = useState('email');

  // === STATE BARU UNTUK GAME PSP - COPY KONSEP PS1, DIBAWAH PS1 ===
  const [selectedPspIds, setSelectedPspIds] = useState({});
  const [pspCopySuccess, setPspCopySuccess] = useState(false);
  const [pspSearch, setPspSearch] = useState('');
  const [pspBoardFormat, setPspBoardFormat] = useState('email');

  const angsuranData = generateAngsuranData();

  useEffect(() => {
    const now = new Date();
    const today = now.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
    setCurrentDate(today);
    setCurrentMonthId(now.toLocaleDateString('en-GB', { month: 'short', year: '2-digit' }).replace(/ /g, '-'));

    const fetchData = async () => {
      if (!supabase) { setIsSyncing(false); return; }
      
      const { data: proofData } = await supabase.from('angsuran_rumah').select('*');
      if (proofData) {
        const loadedProofs = {};
        proofData.forEach(item => { loadedProofs[item.no_angsuran] = item.link_bukti; });
        setProofs(loadedProofs);
      }

      const { data: trxData } = await supabase.from('transaksi_keuangan').select('*').order('id', { ascending: false });
      if (trxData) setTransactions(trxData);

      // --- FETCH GEMINI (coba table baru dulu, fallback ke prompts_gallery lama) ---
      let gData = null;
      try {
        const resGemini = await supabase.from('gemini_gallery').select('*').order('id', { ascending: false });
        if (resGemini.data && resGemini.data.length > 0) gData = resGemini.data;
      } catch (e) {}
      if (!gData) {
        const { data: promptData } = await supabase.from('prompts_gallery').select('*').order('id', { ascending: false });
        if (promptData) gData = promptData;
      }
      if (gData) {
        setGeminiPrompts(gData);
        setPrompts(gData); // backward compat
      }

      // --- FETCH CHATGPT ---
      try {
        const { data: chatData } = await supabase.from('chatgpt_gallery').select('*').order('id', { ascending: false });
        if (chatData) setChatGptPrompts(chatData);
      } catch (e) {
        // table belum ada, biarin kosong
      }

      setIsSyncing(false);
    };

    // Ambil data setelah PIN benar (server menolak sebelum itu)
    if (unlocked) fetchData();
  }, [unlocked]);

  const handleNumClick = (num) => {
    if (pinCode.length < 6) { setPinCode(prev => prev + num); setPinError(false); }
  };

  const handleDelete = () => {
    setPinCode(prev => prev.slice(0, -1)); setPinError(false);
  };

  useEffect(() => {
    if (pinCode.length === 6) {
      // PIN dicek di server, bukan di kode halaman
      fetch('/api/hub-login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pin: pinCode }) })
        .then(r => r.ok)
        .catch(() => false)
        .then(ok => {
          if (ok) {
            setTimeout(() => { setView('home'); setPinCode(''); setUnlocked(true); }, 150);
          } else {
            setPinError(true);
            setTimeout(() => { setPinCode(''); setPinError(false); }, 600);
          }
        });
    }
  }, [pinCode]);

  const handleSaveProof = async (no) => {
    const currentLink = proofs[no] || '';
    const input = prompt("Masukkan URL Lightshot / Bukti Transaksi:", currentLink);
    if (input !== null) {
      const newLink = input.trim();
      setProofs({ ...proofs, [no]: newLink });
      if (supabase) await supabase.from('angsuran_rumah').upsert({ no_angsuran: no, link_bukti: newLink });
    }
  };

  const handleAmountChange = (e) => {
    const rawValue = e.target.value.replace(/[^0-9]/g, '');
    if (rawValue) {
      setAmountInput(rawValue.replace(/\B(?=(\d{3})+(?!\d))/g, "."));
    } else setAmountInput('');
  };

  // === KALKULATOR HARIAN KE TANGGAL 25 ===
  const handleHarianAmountChange = (e) => {
    const rawValue = e.target.value.replace(/[^0-9]/g, '');
    if (rawValue) {
      const formatted = rawValue.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
      setNominalHarianInput(formatted);
      setNominalHarianValue(parseFloat(rawValue));
    } else {
      setNominalHarianInput('');
      setNominalHarianValue(0);
    }
  };

  const calculateSisaHariKe25 = () => {
    const now = new Date();
    const day = now.getDate();
    const month = now.getMonth();
    const year = now.getFullYear();
    
    let sisaHari;
    let targetDate;
    
    if (day <= 25) {
      sisaHari = 25 - day;
      targetDate = new Date(year, month, 25);
    } else {
      const daysInCurrentMonth = new Date(year, month + 1, 0).getDate();
      sisaHari = (daysInCurrentMonth - day) + 25;
      targetDate = new Date(year, month + 1, 25);
    }
    return { sisaHari, targetDate, today: now };
  };

  const { sisaHari: sisaHariKe25, targetDate: targetTanggal25 } = calculateSisaHariKe25();
  const batasPerHari = sisaHariKe25 > 0 ? nominalHarianValue / sisaHariKe25 : nominalHarianValue;

  const handleAddTransaction = async (e) => {
    e.preventDefault();
    if (!descInput.trim() || !amountInput) return;
    const newTrx = { id: Date.now(), deskripsi: descInput.trim(), nominal: parseFloat(amountInput.replace(/\./g, '')), tipe: typeInput, status_lunas: false };
    setTransactions([newTrx, ...transactions]);
    setDescInput(''); setAmountInput('');
    if (supabase) await supabase.from('transaksi_keuangan').insert([newTrx]);
  };

  const handleDeleteTransaction = async (id) => {
    setTransactions(transactions.filter(t => t.id !== id));
    if (supabase) await supabase.from('transaksi_keuangan').delete().eq('id', id);
  };

  const handleToggleLunas = async (id, currentStatus) => {
    const newStatus = !currentStatus;
    setTransactions(transactions.map(t => t.id === id ? { ...t, status_lunas: newStatus } : t));
    if (supabase) await supabase.from('transaksi_keuangan').update({ status_lunas: newStatus }).eq('id', id);
  };

  const handleResetCentang = async () => {
    if (!confirm("Reset semua centang pengeluaran menjadi belum dibayar?")) return;
    setTransactions(transactions.map(t => t.tipe === 'pengeluaran' ? { ...t, status_lunas: false } : t));
    if (supabase) await supabase.from('transaksi_keuangan').update({ status_lunas: false }).eq('tipe', 'pengeluaran');
  };

  const handleClearAllTransactions = async () => {
    if (!confirm("Hapus SEMUA data transaksi untuk bulan ini? (Data tidak bisa dikembalikan)")) return;
    setTransactions([]);
    if (supabase) await supabase.from('transaksi_keuangan').delete().gt('id', 0);
  };

  const totalPendapatan = transactions.filter(t => t.tipe === 'pendapatan').reduce((acc, curr) => acc + Number(curr.nominal), 0);
  const totalPengeluaran = transactions.filter(t => t.tipe === 'pengeluaran').reduce((acc, curr) => acc + Number(curr.nominal), 0);
  const sisaSaldo = totalPendapatan - totalPengeluaran;
  const formatRupiah = (num) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(num);

  const handleExportPDF = () => {
    const generatePDF = () => {
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF();
      doc.setFontSize(16); doc.text("Laporan Pendapatan & Pengeluaran", 14, 15);
      doc.setFontSize(10); doc.setTextColor(100); doc.text(`Tanggal Cetak: ${currentDate}`, 14, 22);

      const sortedTrx = [...transactions].sort((a, b) => {
        if (a.tipe === 'pendapatan' && b.tipe === 'pengeluaran') return -1;
        if (a.tipe === 'pengeluaran' && b.tipe === 'pendapatan') return 1;
        return b.id - a.id; 
      });

      const tableData = sortedTrx.map((t, index) => [
        index + 1, t.tipe.toUpperCase(), t.deskripsi,
        t.tipe === 'pendapatan' ? `+ ${formatRupiah(t.nominal)}` : `- ${formatRupiah(t.nominal)}`,
        t.tipe === 'pengeluaran' ? (t.status_lunas ? 'Lunas' : 'Belum') : '-'
      ]);

      doc.autoTable({
        startY: 28, head: [['No', 'Tipe', 'Deskripsi', 'Nominal', 'Status']], body: tableData,
        theme: 'striped', headStyles: { fillColor: [79, 70, 229] }, styles: { fontSize: 9 }, alternateRowStyles: { fillColor: [245, 247, 250] }
      });

      const finalY = doc.lastAutoTable.finalY || 28;
      doc.setFontSize(11);
      doc.setTextColor(16, 185, 129); doc.text(`Total Pendapatan: ${formatRupiah(totalPendapatan)}`, 14, finalY + 10);
      doc.setTextColor(239, 68, 68); doc.text(`Total Pengeluaran: ${formatRupiah(totalPengeluaran)}`, 14, finalY + 16);
      doc.setTextColor(99, 102, 241); doc.text(`Sisa Saldo Bersih: ${formatRupiah(sisaSaldo)}`, 14, finalY + 22);
      doc.save(`Cashflow_Ned_${currentMonthId}.pdf`);
    };

    if (window.jspdf) generatePDF();
    else {
      const script1 = document.createElement('script'); script1.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
      const script2 = document.createElement('script'); script2.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.5.31/jspdf.plugin.autotable.min.js';
      script1.onload = () => document.body.appendChild(script2);
      script2.onload = () => generatePDF();
      document.body.appendChild(script1);
    }
  };

  const scrollToCurrentMonth = () => {
    if (currentMonthId) {
      const element = document.getElementById(`row-${currentMonthId}`);
      if (element) element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleExportData = () => {
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(proofs));
    const linkElement = document.createElement('a'); linkElement.setAttribute('href', dataUri); linkElement.setAttribute('download', 'Backup_Angsuran_Ned.json'); linkElement.click();
  };

  const handleImportData = (e) => {
    const file = e.target.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const importedProofs = JSON.parse(event.target.result); setProofs(importedProofs);
        if (supabase) {
          const upsertData = Object.keys(importedProofs).map(key => ({ no_angsuran: parseInt(key), link_bukti: importedProofs[key] }));
          await supabase.from('angsuran_rumah').upsert(upsertData);
        }
        alert("Data berhasil dipulihkan!");
      } catch (err) { alert("Gagal membaca file backup."); }
    };
    reader.readAsText(file); e.target.value = null;
  };

  // === HANDLER GEMINI ===
  const handleAddGemini = async (e) => {
    e.preventDefault();
    if (!geminiForm.title.trim() || !geminiForm.text.trim()) return;

    const newEntry = {
      id: Date.now(), title: geminiForm.title.trim(), image1: geminiForm.image1.trim(), image2: geminiForm.image2.trim(), image3: geminiForm.image3.trim(), prompt_text: geminiForm.text.trim()
    };
    setGeminiPrompts([newEntry, ...geminiPrompts]);
    setPrompts([newEntry, ...prompts]);
    setGeminiForm({ title: '', image1: '', image2: '', image3: '', text: '' });
    setShowGeminiForm(false);

    if (supabase) {
      try { await supabase.from('gemini_gallery').insert([newEntry]); } catch {}
      // simpan juga ke prompts_gallery lama biar gak hilang
      try { await supabase.from('prompts_gallery').insert([newEntry]); } catch {}
    }
  };

  const handleDeleteGemini = async (id) => {
    if (!confirm("Hapus item Gemini ini?")) return;
    setGeminiPrompts(geminiPrompts.filter(p => p.id !== id));
    setPrompts(prompts.filter(p => p.id !== id));
    if (supabase) {
      await supabase.from('gemini_gallery').delete().eq('id', id);
      await supabase.from('prompts_gallery').delete().eq('id', id);
    }
  };

  // backward compat alias
  const handleAddPrompt = handleAddGemini;
  const handleDeletePrompt = handleDeleteGemini;

  // === HANDLER CHAT GPT (konsep sama persis) ===
  const handleAddChatGpt = async (e) => {
    e.preventDefault();
    if (!chatGptForm.title.trim() || !chatGptForm.text.trim()) return;

    const newEntry = {
      id: Date.now(), title: chatGptForm.title.trim(), image1: chatGptForm.image1.trim(), image2: chatGptForm.image2.trim(), image3: chatGptForm.image3.trim(), prompt_text: chatGptForm.text.trim()
    };
    setChatGptPrompts([newEntry, ...chatGptPrompts]);
    setChatGptForm({ title: '', image1: '', image2: '', image3: '', text: '' });
    setShowChatGptForm(false);

    if (supabase) {
      try { await supabase.from('chatgpt_gallery').insert([newEntry]); } catch {}
    }
  };

  const handleDeleteChatGpt = async (id) => {
    if (!confirm("Hapus item Chat GPT ini?")) return;
    setChatGptPrompts(chatGptPrompts.filter(p => p.id !== id));
    if (supabase) {
      await supabase.from('chatgpt_gallery').delete().eq('id', id);
    }
  };

  // copy handler yang support kedua gallery
  const handleCopyGemini = (text, id) => {
    copyToClipboard(text, id);
    setGeminiCopySuccess(id);
    setTimeout(() => setGeminiCopySuccess(null), 2000);
  };
  const handleCopyChatGpt = (text, id) => {
    copyToClipboard(text, id);
    setChatGptCopySuccess(id);
    setTimeout(() => setChatGptCopySuccess(null), 2000);
  };

  const copyToClipboard = (text, id) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopySuccess(id); setTimeout(() => setCopySuccess(null), 2000);
    });
  };

  // === LOGIC BARU GAME PS1 - TIDAK MENGGANGGU SUPABASE LAMA ===
  const filteredGames = GAME_PS1_DATA.filter(g => 
    g.nama.toLowerCase().includes(gameSearch.toLowerCase()) ||
    g.platform.toLowerCase().includes(gameSearch.toLowerCase())
  );
  const selectedGamesList = GAME_PS1_DATA.filter(g => selectedGameIds[g.no]);

  const toggleGameSelection = (no) => {
    setSelectedGameIds(prev => ({
      ...prev,
      [no]: !prev[no]
    }));
  };

  const [boardFormat, setBoardFormat] = useState('email'); // email | whatsapp | purplepad

  const getJumlahFileDisplay = (g) => {
    const j = (g.jumlah || '').toString().trim();
    if (!j || j === '-' ) {
      // cek keterangan kalau ada angka
      if (g.keterangan && g.keterangan.toLowerCase().includes('file')) return g.keterangan;
      return '1';
    }
    return j;
  };

  const isMultiFile = (g) => {
    const j = getJumlahFileDisplay(g);
    const num = parseInt(j);
    if (!isNaN(num) && num > 1) return true;
    if (j.toLowerCase().includes('file')) {
      const m = j.match(/(\d+)/);
      if (m && parseInt(m[1]) > 1) return true;
    }
    return false;
  };

  // Template board untuk emulator PurplePad
  const generatePurplePadText = () => {
    let daftarGame = '';
    if (selectedGamesList.length === 0) {
      daftarGame = `Judul: (Belum ada game dipilih - centang game di tabel bawah)
Link: -
`;
    } else {
      selectedGamesList.forEach(g => {
        daftarGame += `Judul: ${g.nama}
Link: ${g.link}
Jumlah File: ${getJumlahFileDisplay(g)}
`;
        if (isMultiFile(g)) {
          daftarGame += `Download 1 per 1 file game ini.
`;
        }
        daftarGame += `
`;
      });
    }

    return buatTeksPurplePad('PS 1', daftarGame);
  };

  const generateBoardFullText = (format = boardFormat) => {
    if (format === 'purplepad') return generatePurplePadText();
    const isWA = format === 'whatsapp';
    // helper untuk format WA
    const bold = (t) => isWA ? `*${t}*` : t;
    const italic = (t) => isWA ? `_${t}_` : t;

    let text = '';
    text += `${italic('Instruksi: Copy link yang kami kirim ke web browser yang bukan bawaan HP [ dihimbau untuk tidak tap langsung ya ]')}

${bold('Download & Install ePSXe')}
Informasi: ini adalah emulator, sebuah aplikasi di Android yang berfungsi menjalankan game-game PS 1
Link: ${EPSXE_DOWNLOAD_LINK}

${bold('Download Game PS 1')}
Informasi: ini adalah game PS1, setelah selesai proses download, langsung buka aplikasi ePSXe yang sudah di instal sebelumnya dan buka game nya dari aplikasi tersebut

`;
    if (selectedGamesList.length === 0) {
      text += `Judul: (Belum ada game dipilih - centang game di tabel bawah)
Link: -
Jumlah File: -

`;
    } else {
      selectedGamesList.forEach(g => {
        const jumlah = getJumlahFileDisplay(g);
        text += `Judul: ${g.nama}
Link: ${g.link}
Jumlah File: ${jumlah}
`;
        if (isMultiFile(g)) {
          text += `Download 1 per 1 file game ini, hasil download nya disarankan ditempatkan dalam 1 folder agar terlihat rapi.
`;
        }
        text += `
`;
      });
    }

    text += `${bold('Cara Menjalankan Game nya')}
1. Buka aplikasi ePSXe [ yang sudah di instal ]
2. Tap jalankan permainan
3. Scan game-nya atau cari file yang sudah didownload di aplikasi tersebut
4. Game auto muncul dan langsung bisa dimainkan

${bold('Tambahan informasi untuk Full Screen:')}
1. Buka aplikasi ePSXe
2. Buka menu Preferences
3. Buka Touchscreen Gamepad
4. Buka Gamepad Skin Editor Landscape
5. Silahkan edit sesuai keinginan`;

    return text;
  };

  const handleCopyBoard = () => {
    const fullText = generateBoardFullText(boardFormat);
    navigator.clipboard.writeText(fullText).then(() => {
      setGameCopySuccess(true);
      setTimeout(() => setGameCopySuccess(false), 2500);
    });
  };

  // === LOGIC BARU GAME APK - COPY KONSEP PS1 TAPI BOARD BEDA ===
  const filteredApk = GAME_APK_DATA.filter(g => 
    g.nama.toLowerCase().includes(apkSearch.toLowerCase()) ||
    g.platform.toLowerCase().includes(apkSearch.toLowerCase()) ||
    g.ukuran.toLowerCase().includes(apkSearch.toLowerCase())
  );
  const selectedApkList = GAME_APK_DATA.filter(g => selectedApkIds[g.no]);

  const toggleApkSelection = (no) => {
    setSelectedApkIds(prev => ({
      ...prev,
      [no]: !prev[no]
    }));
  };

  const generateApkBoardFullText = (format = apkBoardFormat) => {
    const isWA = format === 'whatsapp';
    const bold = (t) => isWA ? `*${t}*` : t;
    const italic = (t) => isWA ? `_${t}_` : t;

    let text = '';
    text += `${italic('Instruksi: Copy link yang kami kirim ke web browser yang bukan bawaan HP [ dihimbau untuk tidak tap langsung ya ]')}

${bold('Download Game Android')}

`;
    if (selectedApkList.length === 0) {
      text += `Judul: (Belum ada game dipilih - centang game di tabel bawah)
Link: -
Size: -

`;
    } else {
      selectedApkList.forEach(g => {
        text += `Judul: ${g.nama}
Link: ${g.link}
Size: ${g.ukuran}

`;
      });
    }

    text += `${bold('Cara Instal Game Android')}
1. Tap file apk [ hasil download game-nya ]
2. Ikuti proses instal
3. Beres, langsung main`;

    return text;
  };

  const handleCopyApkBoard = () => {
    const fullText = generateApkBoardFullText(apkBoardFormat);
    navigator.clipboard.writeText(fullText).then(() => {
      setApkCopySuccess(true);
      setTimeout(() => setApkCopySuccess(false), 2500);
    });
  };

  // === LOGIC BARU GAME PSP - COPY PS1 TAPI BOARD PPSSPP GOLD ===
  const filteredPsp = GAME_PSP_DATA.filter(g => 
    g.nama.toLowerCase().includes(pspSearch.toLowerCase()) ||
    g.platform.toLowerCase().includes(pspSearch.toLowerCase()) ||
    g.ukuran.toLowerCase().includes(pspSearch.toLowerCase())
  );
  const selectedPspList = GAME_PSP_DATA.filter(g => selectedPspIds[g.no]);

  const togglePspSelection = (no) => {
    setSelectedPspIds(prev => ({
      ...prev,
      [no]: !prev[no]
    }));
  };

  // Template board PurplePad untuk game PSP
  const generatePspPurplePadText = () => {
    let daftarGame = '';
    if (selectedPspList.length === 0) {
      daftarGame = `Judul: (Belum ada game dipilih - centang game di tabel bawah)
Link: -
`;
    } else {
      selectedPspList.forEach(g => {
        daftarGame += `Judul: ${g.nama}
Link: ${g.link}
Size: ${g.ukuran}

`;
      });
    }
    return buatTeksPurplePad('PSP', daftarGame);
  };

  const generatePspBoardFullText = (format = pspBoardFormat) => {
    if (format === 'purplepad') return generatePspPurplePadText();
    const isWA = format === 'whatsapp';
    const bold = (t) => isWA ? `*${t}*` : t;
    const italic = (t) => isWA ? `_${t}_` : t;

    let text = '';
    text += `${italic('Instruksi: Copy link yang kami kirim ke web browser yang bukan bawaan HP [ dihimbau untuk tidak tap langsung ya ]')}

${bold('Download PPSSPP Gold')}
Informasi: ini adalah emulator, sebuah aplikasi di Android yang berfungsi menjalankan game-game PSP
Link: https://drive.google.com/file/d/1nUjdFZNjMwJMJSdNEeX-FI5kCk5HEwHG/view?usp=sharing

${bold('Download Game PSP')}
Informasi: ini adalah game PSP, setelah selesai proses download, langsung buka aplikasi PPSSPP Gold yang sudah di instal sebelumnya dan buka game nya dari aplikasi tersebut

`;
    if (selectedPspList.length === 0) {
      text += `Judul: (Belum ada game dipilih - centang game di tabel bawah)
Link: -
Size: -

`;
    } else {
      selectedPspList.forEach(g => {
        text += `Judul: ${g.nama}
Link: ${g.link}
Size: ${g.ukuran}

`;
      });
    }

    text += `${bold('Cara Menjalankan Game nya')}
1. Buka aplikasi PPSSPP Gold
2. Pilih menu Games
3. Pilih Browse
4. Cari hasil download game di tempat penyimpanan Hp
5. Selesai, selamat bermain`;

    return text;
  };

  const handleCopyPspBoard = () => {
    const fullText = generatePspBoardFullText(pspBoardFormat);
    navigator.clipboard.writeText(fullText).then(() => {
      setPspCopySuccess(true);
      setTimeout(() => setPspCopySuccess(false), 2500);
    });
  };

  // 0. LOCK SCREEN
  if (view === 'locked') {
    return (
      <div className="fixed inset-0 w-screen h-screen bg-[#0B0F19] text-slate-300 font-sans selection:bg-indigo-500/30 flex items-center justify-center overflow-hidden">
        <div className="flex flex-col items-center justify-center w-full max-w-sm px-4">
          <div className="mb-2 text-slate-400">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8V7z" /></svg>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-slate-100 mb-0.5 tracking-tight">Ned Private Hub</h3>
          <p className="text-xs sm:text-sm text-slate-500 mb-6 text-center font-medium">Your PIN contains 6 digits.</p>
          <div className="flex gap-4 mb-8 h-5 items-center justify-center">
            {[...Array(6)].map((_, i) => (
              <div key={i} className={`w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full transition-all duration-300 ${pinError ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]' : i < pinCode.length ? 'bg-indigo-400 shadow-[0_0_8px_rgba(129,140,248,0.5)]' : 'bg-slate-800'}`}></div>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-x-5 gap-y-3 sm:gap-x-7 sm:gap-y-4 w-full max-w-[260px] sm:max-w-[290px] justify-items-center">
             {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(num => (
                <button key={num} onClick={() => handleNumClick(num)} className="w-16 h-16 sm:w-18 sm:h-18 rounded-full bg-slate-800/40 hover:bg-slate-700/60 active:bg-slate-700 active:scale-95 flex items-center justify-center transition-all border-none text-2xl sm:text-3xl font-medium text-slate-200 shadow-sm">{num}</button>
             ))}
             <button onClick={handleDelete} className="w-16 h-16 sm:w-18 sm:h-18 rounded-full flex items-center justify-center bg-transparent active:bg-slate-800/30 text-slate-400 hover:text-slate-200 transition-all active:scale-95 border-none">
               <svg className="w-6 h-6 sm:w-7 sm:h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M3 12l6.414 6.414a2 2 0 001.414.586H19a2 2 0 002-2V7a2 2 0 00-2-2h-8.172a2 2 0 00-1.414.586L3 12z" /></svg>
             </button>
             <button onClick={() => handleNumClick('0')} className="w-16 h-16 sm:w-18 sm:h-18 rounded-full bg-slate-800/40 hover:bg-slate-700/60 active:bg-slate-700 active:scale-95 flex items-center justify-center transition-all border-none text-2xl sm:text-3xl font-medium text-slate-200 shadow-sm">0</button>
             <button onClick={() => { setPinCode(''); setPinError(false); }} className="w-16 h-16 sm:w-18 sm:h-18 rounded-full flex items-center justify-center bg-transparent active:bg-slate-800/30 text-xs sm:text-sm font-bold text-slate-400 hover:text-slate-200 transition-all active:scale-95 uppercase tracking-widest border-none">Clear</button>
          </div>
        </div>
      </div>
    );
  }

  // 1. HOME
  if (view === 'home') {
    return (
      <div className="flex flex-col items-center justify-start pt-32 sm:pt-40 min-h-[100dvh] bg-[#0B0F19] text-slate-300 font-sans selection:bg-indigo-500/30">
        <div className="w-16 h-16 mb-6 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center shadow-xl shadow-indigo-500/20">
          <span className="text-white font-bold text-3xl leading-none">N</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-bold text-slate-100 mb-12 tracking-tight">Ned Private Hub</h1>
        
        <div className="flex flex-col gap-4">
          <button onClick={() => setView('finansial')} className="flex items-center gap-4 px-8 py-5 bg-[#111827] hover:bg-slate-800 border border-slate-700/60 rounded-2xl transition-all duration-300 shadow-lg hover:shadow-indigo-500/10 hover:-translate-y-1 group w-72 justify-start">
            <svg className="w-8 h-8 text-indigo-400 group-hover:text-indigo-300 transition-colors shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            <span className="text-xl font-medium text-slate-200 group-hover:text-white transition-colors">Finansial</span>
          </button>

          {/* GENERATE IMAGE - berisi sub menu Gemini & Chat GPT */}
          <button onClick={() => setView('generate_image')} className="flex items-center gap-4 px-8 py-5 bg-[#111827] hover:bg-slate-800 border border-slate-700/60 rounded-2xl transition-all duration-300 shadow-lg hover:shadow-purple-500/10 hover:-translate-y-1 group w-72 justify-start">
            <svg className="w-8 h-8 text-purple-400 group-hover:text-purple-300 transition-colors shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
            <span className="text-xl font-medium text-slate-200 group-hover:text-white transition-colors">Generate Image</span>
          </button>

          {/* MENU BARU SHOPEE - TIDAK GANGGU YANG LAMA */}
          <button onClick={() => setView('shopee')} className="flex items-center gap-4 px-8 py-5 bg-[#111827] hover:bg-slate-800 border border-slate-700/60 rounded-2xl transition-all duration-300 shadow-lg hover:shadow-orange-500/10 hover:-translate-y-1 group w-72 justify-start">
            <svg className="w-8 h-8 text-orange-400 group-hover:text-orange-300 transition-colors shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
            <span className="text-xl font-medium text-slate-200 group-hover:text-white transition-colors">Shopee</span>
          </button>
        </div>
      </div>
    );
  }

  // 2. FINANSIAL MENU
  if (view === 'finansial') {
    return (
      <div className="flex flex-col items-center justify-start pt-24 sm:pt-32 min-h-[100dvh] bg-[#0B0F19] text-slate-300 font-sans selection:bg-indigo-500/30 relative px-4">
        <button onClick={() => setView('home')} className="absolute top-6 left-4 sm:top-12 sm:left-12 flex items-center text-slate-400 hover:text-slate-200 transition-colors px-4 py-2 rounded-lg hover:bg-slate-800/50">
          <svg className="w-5 h-5 mr-1 sm:mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          <span className="text-sm sm:text-base">Kembali</span>
        </button>

        <div className="w-16 h-16 mb-6 rounded-2xl bg-[#111827] border border-slate-700/60 flex items-center justify-center shadow-xl shadow-indigo-500/10 text-indigo-400">
          <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
        </div>
        <h1 className="text-3xl sm:text-5xl font-bold text-slate-100 mb-8 sm:mb-12 tracking-tight">Finansial</h1>
        
        <div className="flex flex-col gap-4 w-full max-w-xs sm:max-w-sm">
          <button onClick={() => setView('angsuran')} className="flex items-center gap-4 px-6 py-5 bg-[#111827] hover:bg-slate-800 border border-slate-700/60 rounded-2xl transition-all duration-300 shadow-lg hover:shadow-indigo-500/10 hover:-translate-y-1 group justify-start">
            <svg className="w-7 h-7 text-indigo-400 group-hover:text-indigo-300 transition-colors shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
            <span className="text-lg font-medium text-slate-200 group-hover:text-white transition-colors">Angsuran Rumah</span>
          </button>
          <button onClick={() => setView('transaksi')} className="flex items-center gap-4 px-6 py-5 bg-[#111827] hover:bg-slate-800 border border-slate-700/60 rounded-2xl transition-all duration-300 shadow-lg hover:shadow-indigo-500/10 hover:-translate-y-1 group justify-start">
            <svg className="w-7 h-7 text-emerald-400 group-hover:text-emerald-300 transition-colors shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 14l6-6m-5.5.5h.01m4.99 5h.01M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16l4-2 4 2 4-2 4 2z" /></svg>
            <span className="text-lg font-medium text-slate-200 group-hover:text-white transition-colors">Pendapatan & Pengeluaran</span>
          </button>
        </div>
      </div>
    );
  }

  // 2b. GENERATE IMAGE MENU (sub menu: Gemini & Chat GPT)
  if (view === 'generate_image') {
    return (
      <div className="flex flex-col items-center justify-start pt-24 sm:pt-32 min-h-[100dvh] bg-[#0B0F19] text-slate-300 font-sans selection:bg-indigo-500/30 relative px-4">
        <button onClick={() => setView('home')} className="absolute top-6 left-4 sm:top-12 sm:left-12 flex items-center text-slate-400 hover:text-slate-200 transition-colors px-4 py-2 rounded-lg hover:bg-slate-800/50">
          <svg className="w-5 h-5 mr-1 sm:mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          <span className="text-sm sm:text-base">Kembali</span>
        </button>

        <div className="w-16 h-16 mb-6 rounded-2xl bg-[#111827] border border-slate-700/60 flex items-center justify-center shadow-xl shadow-purple-500/10 text-purple-400">
          <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
        </div>
        <h1 className="text-3xl sm:text-5xl font-bold text-slate-100 mb-8 sm:mb-12 tracking-tight">Generate Image</h1>

        <div className="flex flex-col gap-4 w-full max-w-xs sm:max-w-sm">
          <button onClick={() => setView('gemini')} className="flex items-center gap-4 px-6 py-5 bg-[#111827] hover:bg-slate-800 border border-slate-700/60 rounded-2xl transition-all duration-300 shadow-lg hover:shadow-blue-500/10 hover:-translate-y-1 group justify-start">
            <svg className="w-7 h-7 text-blue-400 group-hover:text-blue-300 transition-colors shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" /></svg>
            <span className="text-lg font-medium text-slate-200 group-hover:text-white transition-colors">Gemini</span>
          </button>
          <button onClick={() => setView('chatgpt')} className="flex items-center gap-4 px-6 py-5 bg-[#111827] hover:bg-slate-800 border border-slate-700/60 rounded-2xl transition-all duration-300 shadow-lg hover:shadow-emerald-500/10 hover:-translate-y-1 group justify-start">
            <svg className="w-7 h-7 text-emerald-400 group-hover:text-emerald-300 transition-colors shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
            <span className="text-lg font-medium text-slate-200 group-hover:text-white transition-colors">Chat GPT</span>
          </button>
        </div>
      </div>
    );
  }

  // 3. GEMINI GALLERY (dulu Prompt Gallery - Masonry-style Grid)
  if (view === 'gemini' || view === 'prompt_gallery') {
    return (
      <div className="flex flex-col h-[100dvh] bg-[#0B0F19] text-slate-300 font-sans selection:bg-blue-500/30 overflow-hidden">
        <header className="shrink-0 py-6 sm:py-8 px-4 bg-[#0B0F19] border-b-2 border-[#05070B] flex flex-col items-center justify-center relative z-30 shadow-md">
          <button onClick={() => setView('generate_image')} className="absolute left-4 top-6 sm:left-12 sm:top-1/2 sm:-translate-y-1/2 p-2 sm:p-3 rounded-full bg-slate-800/50 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition-colors border border-slate-700/50">
            <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          </button>
          <h2 className="text-lg sm:text-2xl font-bold text-slate-100 text-center flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse"></span>Gemini Gallery</h2>
          <p className="text-[10px] sm:text-sm text-slate-500 mt-1 text-center">Library referensi visual & Gemini prompt</p>
          <button onClick={() => setShowGeminiForm(!showGeminiForm)} className="absolute right-4 top-6 sm:right-12 sm:top-1/2 sm:-translate-y-1/2 p-2 sm:px-4 sm:py-2 rounded-full sm:rounded-lg bg-blue-600/20 hover:bg-blue-600/40 text-blue-400 transition-colors border border-blue-500/50 flex items-center gap-2">
            <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" /></svg>
            <span className="hidden sm:inline text-sm font-medium">Tambah Gemini</span>
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-4 sm:p-8 custom-scrollbar w-full">
          <div className="w-full max-w-[1600px] mx-auto">
            {showGeminiForm && (
              <form onSubmit={handleAddGemini} className="max-w-3xl mx-auto w-full bg-[#111827] border border-slate-800 rounded-2xl p-6 mb-10 shadow-xl flex flex-col animate-fadeIn">
                <input type="text" placeholder="Nama / Judul Gemini Prompt" required value={geminiForm.title} onChange={(e) => setGeminiForm({...geminiForm, title: e.target.value})} className="w-full border border-slate-700 text-sm rounded-lg px-4 py-3 outline-none focus:border-blue-500 font-bold mb-5" style={{ backgroundColor: '#0B0F19', color: '#e2e8f0' }} />
                <div className="flex flex-col gap-3 mb-5">
                  <input type="text" placeholder="Link Gambar 1 (Google Drive / URL)" value={geminiForm.image1} onChange={(e) => setGeminiForm({...geminiForm, image1: e.target.value})} className="w-full border border-slate-700 text-xs rounded-lg px-4 py-2.5 outline-none focus:border-blue-500" style={{ backgroundColor: '#0B0F19', color: '#94a3b8' }} />
                  <input type="text" placeholder="Link Gambar 2 (Google Drive / URL)" value={geminiForm.image2} onChange={(e) => setGeminiForm({...geminiForm, image2: e.target.value})} className="w-full border border-slate-700 text-xs rounded-lg px-4 py-2.5 outline-none focus:border-blue-500" style={{ backgroundColor: '#0B0F19', color: '#94a3b8' }} />
                  <input type="text" placeholder="Link Gambar 3 (Google Drive / URL)" value={geminiForm.image3} onChange={(e) => setGeminiForm({...geminiForm, image3: e.target.value})} className="w-full border border-slate-700 text-xs rounded-lg px-4 py-2.5 outline-none focus:border-blue-500" style={{ backgroundColor: '#0B0F19', color: '#94a3b8' }} />
                </div>
                <textarea placeholder="Masukkan text prompt Gemini di sini..." required value={geminiForm.text} onChange={(e) => setGeminiForm({...geminiForm, text: e.target.value})} className="w-full min-h-[140px] border border-slate-700 text-sm rounded-lg px-4 py-3 outline-none focus:border-blue-500 resize-none leading-relaxed mb-5" style={{ backgroundColor: '#0B0F19', color: '#cbd5e1' }}></textarea>
                <div className="flex justify-end gap-3">
                  <button type="button" onClick={() => setShowGeminiForm(false)} className="px-6 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-medium transition-colors">Batal</button>
                  <button type="submit" className="px-6 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition-colors shadow-lg shadow-blue-500/20">Simpan Gemini</button>
                </div>
              </form>
            )}

            {geminiPrompts.length === 0 && !showGeminiForm ? (
              <div className="text-center py-20 text-slate-500 flex flex-col items-center">
                <svg className="w-16 h-16 mb-4 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                <p>Belum ada Gemini prompt yang disimpan.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6 pb-20">
                {geminiPrompts.map((p, idx) => (
                   <GalleryCard key={p.id} p={p} index={idx} onDelete={handleDeleteGemini} copyToClipboard={handleCopyGemini} copySuccess={geminiCopySuccess || copySuccess} copyLabel="Copy Gemini" />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // 3b. CHAT GPT GALLERY - konsep sama dengan Gemini
  if (view === 'chatgpt') {
    return (
      <div className="flex flex-col h-[100dvh] bg-[#0B0F19] text-slate-300 font-sans selection:bg-emerald-500/30 overflow-hidden">
        <header className="shrink-0 py-6 sm:py-8 px-4 bg-[#0B0F19] border-b-2 border-[#05070B] flex flex-col items-center justify-center relative z-30 shadow-md">
          <button onClick={() => setView('generate_image')} className="absolute left-4 top-6 sm:left-12 sm:top-1/2 sm:-translate-y-1/2 p-2 sm:p-3 rounded-full bg-slate-800/50 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition-colors border border-slate-700/50">
            <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          </button>
          <h2 className="text-lg sm:text-2xl font-bold text-slate-100 text-center flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>Chat GPT Gallery</h2>
          <p className="text-[10px] sm:text-sm text-slate-500 mt-1 text-center">Library referensi visual & Chat GPT prompt</p>
          <button onClick={() => setShowChatGptForm(!showChatGptForm)} className="absolute right-4 top-6 sm:right-12 sm:top-1/2 sm:-translate-y-1/2 p-2 sm:px-4 sm:py-2 rounded-full sm:rounded-lg bg-emerald-600/20 hover:bg-emerald-600/40 text-emerald-400 transition-colors border border-emerald-500/50 flex items-center gap-2">
            <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" /></svg>
            <span className="hidden sm:inline text-sm font-medium">Tambah Chat GPT</span>
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-4 sm:p-8 custom-scrollbar w-full">
          <div className="w-full max-w-[1600px] mx-auto">
            {showChatGptForm && (
              <form onSubmit={handleAddChatGpt} className="max-w-3xl mx-auto w-full bg-[#111827] border border-slate-800 rounded-2xl p-6 mb-10 shadow-xl flex flex-col animate-fadeIn">
                <input type="text" placeholder="Nama / Judul Chat GPT Prompt" required value={chatGptForm.title} onChange={(e) => setChatGptForm({...chatGptForm, title: e.target.value})} className="w-full border border-slate-700 text-sm rounded-lg px-4 py-3 outline-none focus:border-emerald-500 font-bold mb-5" style={{ backgroundColor: '#0B0F19', color: '#e2e8f0' }} />
                <div className="flex flex-col gap-3 mb-5">
                  <input type="text" placeholder="Link Gambar 1 (Google Drive / URL)" value={chatGptForm.image1} onChange={(e) => setChatGptForm({...chatGptForm, image1: e.target.value})} className="w-full border border-slate-700 text-xs rounded-lg px-4 py-2.5 outline-none focus:border-emerald-500" style={{ backgroundColor: '#0B0F19', color: '#94a3b8' }} />
                  <input type="text" placeholder="Link Gambar 2 (Google Drive / URL)" value={chatGptForm.image2} onChange={(e) => setChatGptForm({...chatGptForm, image2: e.target.value})} className="w-full border border-slate-700 text-xs rounded-lg px-4 py-2.5 outline-none focus:border-emerald-500" style={{ backgroundColor: '#0B0F19', color: '#94a3b8' }} />
                  <input type="text" placeholder="Link Gambar 3 (Google Drive / URL)" value={chatGptForm.image3} onChange={(e) => setChatGptForm({...chatGptForm, image3: e.target.value})} className="w-full border border-slate-700 text-xs rounded-lg px-4 py-2.5 outline-none focus:border-emerald-500" style={{ backgroundColor: '#0B0F19', color: '#94a3b8' }} />
                </div>
                <textarea placeholder="Masukkan text prompt Chat GPT di sini..." required value={chatGptForm.text} onChange={(e) => setChatGptForm({...chatGptForm, text: e.target.value})} className="w-full min-h-[140px] border border-slate-700 text-sm rounded-lg px-4 py-3 outline-none focus:border-emerald-500 resize-none leading-relaxed mb-5" style={{ backgroundColor: '#0B0F19', color: '#cbd5e1' }}></textarea>
                <div className="flex justify-end gap-3">
                  <button type="button" onClick={() => setShowChatGptForm(false)} className="px-6 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-medium transition-colors">Batal</button>
                  <button type="submit" className="px-6 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium transition-colors shadow-lg shadow-emerald-500/20">Simpan Chat GPT</button>
                </div>
              </form>
            )}

            {chatGptPrompts.length === 0 && !showChatGptForm ? (
              <div className="text-center py-20 text-slate-500 flex flex-col items-center">
                <svg className="w-16 h-16 mb-4 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                <p>Belum ada Chat GPT prompt yang disimpan.</p>
                <p className="text-[11px] mt-2 opacity-60">Konsep sama persis dengan Gemini</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6 pb-20">
                {chatGptPrompts.map((p, idx) => (
                   <GalleryCard key={p.id} p={p} index={idx} onDelete={handleDeleteChatGpt} copyToClipboard={handleCopyChatGpt} copySuccess={chatGptCopySuccess} copyLabel="Copy ChatGPT" />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // 4. TRANSAKSI
  if (view === 'transaksi') {
    return (
      <div className="flex flex-col h-[100dvh] bg-[#0B0F19] text-slate-300 font-sans selection:bg-indigo-500/30 overflow-hidden">
        <header className="shrink-0 py-6 sm:py-8 px-4 bg-[#0B0F19] border-b-2 border-[#05070B] flex flex-col items-center justify-center relative z-30 shadow-md">
          <button onClick={() => setView('finansial')} className="absolute left-4 top-6 sm:left-12 sm:top-1/2 sm:-translate-y-1/2 p-2 sm:p-3 rounded-full bg-slate-800/50 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition-colors border border-slate-700/50">
            <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          </button>
          <h2 className="text-lg sm:text-2xl font-bold text-slate-100 text-center">Pendapatan & Pengeluaran</h2>
          <p className="text-[10px] sm:text-sm text-slate-500 mt-1 text-center">Kalkulator cashflow bulanan otomatis</p>
        </header>
        <div className="flex-1 p-3 sm:p-8 overflow-hidden flex flex-col w-full max-w-4xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4 shrink-0">
            <div className="bg-[#111827] border border-emerald-800/40 rounded-xl p-4 flex flex-col justify-between shadow-lg">
              <span className="text-xs font-medium uppercase tracking-wider" style={{ color: '#34d399' }}>Total Pendapatan</span>
              <span className="text-lg sm:text-xl font-bold font-mono mt-2" style={{ color: '#10b981' }}>{formatRupiah(totalPendapatan)}</span>
            </div>
            <div className="bg-[#111827] border border-red-800/40 rounded-xl p-4 flex flex-col justify-between shadow-lg">
              <span className="text-xs font-medium uppercase tracking-wider" style={{ color: '#f87171' }}>Total Pengeluaran</span>
              <span className="text-lg sm:text-xl font-bold font-mono mt-2" style={{ color: '#ef4444' }}>{formatRupiah(totalPengeluaran)}</span>
            </div>
            <div className="bg-[#111827] border border-indigo-800/40 rounded-xl p-4 flex flex-col justify-between shadow-lg">
              <span className="text-xs font-medium uppercase tracking-wider" style={{ color: '#818cf8' }}>Sisa Saldo Bersih</span>
              <span className="text-lg sm:text-xl font-bold font-mono mt-2" style={{ color: sisaSaldo >= 0 ? '#818cf8' : '#ef4444' }}>{formatRupiah(sisaSaldo)}</span>
            </div>
          </div>

          {/* BOARD KALKULATOR HARIAN KE TANGGAL 25 - REVISI ELEGAN KECIL */}
          <div className="bg-[#111827] border border-slate-800/50 rounded-lg p-2.5 mb-3 shrink-0 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1.5">
                <div className="w-4 h-4 rounded-md bg-indigo-500/15 border border-indigo-500/20 flex items-center justify-center">
                  <svg className="w-2.5 h-2.5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                </div>
                <span className="text-[10px] font-medium text-slate-300 tracking-wide">Kalkulator Harian • Tgl 25</span>
              </div>
              <span className="text-[8px] text-slate-500 bg-[#0B0F19] border border-slate-800 px-1.5 py-0.5 rounded-full">Hari ini: {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</span>
            </div>
            
            <div className="grid grid-cols-3 gap-2">
              {/* Nominal Hari Ini */}
              <div className="bg-[#0B0F19]/80 border border-slate-800/50 rounded-md p-2 flex flex-col">
                <label className="text-[8px] font-medium text-slate-500 uppercase tracking-wider mb-1">Nominal Hari ini</label>
                <div className="relative flex items-center">
                  <span className="absolute left-2.5 text-[10px] font-medium text-slate-400 pointer-events-none">Rp</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="0"
                    value={nominalHarianInput}
                    onChange={handleHarianAmountChange}
                    className="w-full bg-[#111827] border border-slate-700/40 text-slate-100 text-[11px] font-mono rounded-md pl-7 pr-2 py-1.5 outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/10 transition-all placeholder:text-slate-700"
                  />
                </div>
                <span className="text-[7px] text-slate-600 mt-1">sisa di bank</span>
              </div>

              {/* Sisa Hari */}
              <div className="bg-[#0B0F19]/80 border border-slate-800/50 rounded-md p-2 flex flex-col justify-between">
                <label className="text-[8px] font-medium text-slate-500 uppercase tracking-wider">Sisa Hari ke Tgl 25</label>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="text-[14px] font-semibold font-mono text-indigo-300 leading-none">{sisaHariKe25}</span>
                  <span className="text-[8px] text-slate-500">hari</span>
                </div>
                <span className="text-[7px] text-slate-600 mt-1 leading-tight">
                  Target {targetTanggal25.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                </span>
              </div>

              {/* Batas Per Hari */}
              <div className="bg-[#0B0F19]/80 border border-indigo-500/20 rounded-md p-2 flex flex-col justify-between">
                <label className="text-[8px] font-medium text-indigo-300/70 uppercase tracking-wider">Batas / Hari</label>
                <div className="flex flex-col mt-0.5">
                  <span className="text-[11px] font-semibold font-mono text-white leading-tight truncate">
                    {nominalHarianValue > 0 ? formatRupiah(Math.floor(batasPerHari)) : 'Rp 0'}
                  </span>
                  <span className="text-[7px] text-slate-500 mt-0.5 leading-tight truncate">
                    {nominalHarianValue > 0 && sisaHariKe25 > 0 ? `${sisaHariKe25} hari` : 'isi nominal'}
                  </span>
                </div>
              </div>
            </div>

            {nominalHarianValue > 0 && (
              <div className="mt-2 flex gap-1.5 items-start">
                <div className="w-3 h-3 rounded-full bg-indigo-500/20 flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-[7px] text-indigo-400">i</span>
                </div>
                <p className="text-[8px] leading-[1.4] text-slate-500">
                  <span className="text-slate-400">{formatRupiah(nominalHarianValue)}</span> ÷ {sisaHariKe25} hari = <span className="text-white font-medium">{formatRupiah(Math.floor(batasPerHari))}/hari</span> sampai tgl 25.
                </p>
              </div>
            )}
          </div>

          <form onSubmit={handleAddTransaction} className="bg-[#111827] border border-slate-800 rounded-xl p-4 mb-4 shrink-0 flex flex-col sm:flex-row gap-3">
            <select value={typeInput} onChange={(e) => setTypeInput(e.target.value)} className="border border-slate-700 text-sm font-semibold rounded-lg px-3 py-2.5 outline-none focus:border-indigo-500" style={{ backgroundColor: '#0B0F19', color: typeInput === 'pendapatan' ? '#10b981' : '#ef4444' }}>
              <option value="pendapatan" style={{ color: '#10b981', backgroundColor: '#0B0F19', fontWeight: 'bold' }}>Pendapatan (+)</option>
              <option value="pengeluaran" style={{ color: '#ef4444', backgroundColor: '#0B0F19', fontWeight: 'bold' }}>Pengeluaran (-)</option>
            </select>
            <input type="text" placeholder="Deskripsi (contoh: Gaji / Belanja)" value={descInput} onChange={(e) => setDescInput(e.target.value)} className="flex-1 bg-[#0B0F19] border border-slate-700 text-slate-200 text-sm rounded-lg px-4 py-2.5 outline-none focus:border-indigo-500" required />
            <input type="text" inputMode="numeric" placeholder="Nominal (Rp)" value={amountInput} onChange={handleAmountChange} className="w-full sm:w-44 bg-[#0B0F19] border border-slate-700 text-slate-200 text-sm rounded-lg px-4 py-2.5 outline-none focus:border-indigo-500 font-mono" required />
            <button type="submit" className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-5 py-2.5 rounded-lg transition-colors shadow-md shadow-indigo-500/20">Simpan</button>
          </form>
          <div className="flex-1 bg-[#111827] rounded-xl border border-slate-800/80 shadow-2xl flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto custom-scrollbar relative">
              <table className="w-full text-left border-collapse">
                <thead className="bg-[#111827] sticky top-0 z-20 shadow-[0_1px_0_0_rgba(30,41,59,0.6)]">
                  <tr>
                    <th className="py-3 px-4 text-xs font-semibold text-slate-400 uppercase bg-[#111827]">Tipe</th>
                    <th className="py-3 px-4 text-xs font-semibold text-slate-400 uppercase bg-[#111827]">Deskripsi</th>
                    <th className="py-3 px-4 text-xs font-semibold text-slate-400 uppercase text-right bg-[#111827]">Nominal (Rp)</th>
                    <th className="py-3 px-4 text-xs font-semibold text-slate-400 uppercase text-center w-24 bg-[#111827]">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40 bg-[#111827]">
                  {transactions.length === 0 ? (
                    <tr><td colSpan="4" className="text-center py-12 text-slate-500 text-sm">Belum ada data.</td></tr>
                  ) : (
                    [...transactions].sort((a, b) => {
                      if (a.tipe === 'pendapatan' && b.tipe === 'pengeluaran') return -1;
                      if (a.tipe === 'pengeluaran' && b.tipe === 'pendapatan') return 1;
                      return b.id - a.id; 
                    }).map((t) => (
                      <tr key={t.id} className="hover:bg-slate-800/30 transition-colors">
                        <td className="py-3 px-4 text-xs">
                          <span className={`inline-flex px-2 py-0.5 rounded font-medium text-[10px] uppercase border ${t.tipe === 'pengeluaran' && t.status_lunas ? 'opacity-50' : ''}`} style={t.tipe === 'pendapatan' ? { backgroundColor: 'rgba(16, 185, 129, 0.2)', color: '#34d399', borderColor: 'rgba(16, 185, 129, 0.3)' } : { backgroundColor: 'rgba(239, 68, 68, 0.2)', color: '#f87171', borderColor: 'rgba(239, 68, 68, 0.3)' }}>{t.tipe}</span>
                        </td>
                        <td className={`py-3 px-4 text-sm font-medium ${t.tipe === 'pengeluaran' && t.status_lunas ? 'text-slate-500 line-through' : 'text-slate-200'}`}>{t.deskripsi}</td>
                        <td className={`py-3 px-4 text-sm font-mono text-right font-semibold ${t.tipe === 'pengeluaran' && t.status_lunas ? 'opacity-50' : ''}`} style={{ color: t.tipe === 'pendapatan' ? '#34d399' : '#f87171' }}>{t.tipe === 'pendapatan' ? '+' : '-'} {formatRupiah(t.nominal)}</td>
                        <td className="py-3 px-4 text-center">
                          <div className="flex justify-center items-center gap-2">
                            {t.tipe === 'pengeluaran' && (
                              <button onClick={() => handleToggleLunas(t.id, t.status_lunas)} className={`p-1.5 rounded-lg transition-colors border ${t.status_lunas ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50 shadow-[0_0_8px_rgba(16,185,129,0.3)]' : 'bg-slate-800/40 text-slate-500 border-slate-700/50 hover:bg-slate-700'}`}>
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={t.status_lunas ? 3 : 2} d="M5 13l4 4L19 7" /></svg>
                              </button>
                            )}
                            <button onClick={() => handleDeleteTransaction(t.id)} className="p-1.5 rounded-lg transition-colors border" style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#f87171', borderColor: 'rgba(239, 68, 68, 0.3)' }}>
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <div className="shrink-0 bg-slate-900/50 border-t border-slate-800/60 px-4 py-3 flex flex-col sm:flex-row justify-between items-center gap-3 sm:gap-0">
              <button onClick={handleExportPDF} className="w-full sm:w-auto px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-medium rounded-lg transition-colors shadow-lg shadow-indigo-500/20 flex items-center justify-center gap-2">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg> Save as PDF
              </button>
              <div className="flex gap-2 w-full sm:w-auto justify-center">
                <button onClick={handleResetCentang} className="flex-1 sm:flex-none px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] sm:text-[11px] font-medium rounded-lg border border-slate-700 transition-colors">Reset Centang</button>
                <button onClick={handleClearAllTransactions} className="flex-1 sm:flex-none px-3 py-2 bg-red-950/30 hover:bg-red-900/50 text-red-400 text-[10px] sm:text-[11px] font-medium rounded-lg border border-red-900/50 transition-colors">Hapus Semua Data</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 5. ANGSURAN RUMAH
  if (view === 'angsuran') {
    return (
      <div className="flex flex-col h-[100dvh] bg-[#0B0F19] text-slate-300 font-sans selection:bg-indigo-500/30 overflow-hidden">
        <header className="shrink-0 py-6 sm:py-8 px-4 sm:px-0 bg-[#0B0F19] border-b-2 border-[#05070B] flex flex-col items-center justify-center relative z-30 shadow-md">
          <button onClick={() => setView('finansial')} className="absolute left-4 top-6 sm:left-12 sm:top-1/2 sm:-translate-y-1/2 p-2 sm:p-3 rounded-full bg-slate-800/50 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition-colors border border-slate-700/50">
            <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          </button>
          <h2 className="text-lg sm:text-2xl font-bold text-slate-100 text-center mt-1 sm:mt-0">Jadwal Angsuran Rumah</h2>
          <p className="text-[10px] sm:text-sm text-slate-500 mt-1 text-center">Monitoring progres cicilan jangka panjang</p>
          <div className="mt-4 sm:mt-5 flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-4">
            <div className="flex flex-wrap items-center justify-center gap-2">
              <div className="flex items-center space-x-1.5 sm:space-x-2 bg-emerald-900/20 px-2 sm:px-4 py-1 sm:py-1.5 rounded-full border border-emerald-800/50">
                 <span className="text-[10px] sm:text-xs text-emerald-500/70 uppercase tracking-wider">Klien</span>
                 <div className="h-3 w-px bg-emerald-800/50"></div>
                 <span className="text-xs sm:text-sm font-semibold text-emerald-400">NED DEAN BARUS</span>
              </div>
              {currentDate && (
                <button onClick={scrollToCurrentMonth} className="flex items-center space-x-1.5 sm:space-x-2 bg-indigo-900/20 hover:bg-indigo-900/40 px-2 sm:px-4 py-1 sm:py-1.5 rounded-full border border-indigo-800/50 transition-colors cursor-pointer" title="Klik untuk melompat ke cicilan bulan ini">
                   <span className="text-[10px] sm:text-xs text-indigo-400/70 uppercase tracking-wider">Hari Ini</span>
                   <div className="h-3 w-px bg-indigo-800/50"></div>
                   <span className="text-xs sm:text-sm font-semibold text-indigo-300">{currentDate}</span>
                </button>
              )}
            </div>
            <div className="flex gap-1.5 sm:gap-2">
              <button onClick={handleExportData} title="Backup Data (Download)" className="p-1 sm:p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-400 rounded-md sm:rounded-lg border border-slate-700 transition-colors"><svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg></button>
              <button onClick={() => fileInputRef.current.click()} title="Restore Data (Upload)" className="p-1 sm:p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-400 rounded-md sm:rounded-lg border border-slate-700 transition-colors"><svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg></button>
              <input type="file" accept=".json" ref={fileInputRef} onChange={handleImportData} className="hidden" />
            </div>
          </div>
        </header>

        <div className="flex-1 p-3 sm:p-12 overflow-hidden flex flex-col w-full">
          <div className="w-full max-w-4xl mx-auto flex-1 bg-[#111827] rounded-xl sm:rounded-2xl border border-slate-800/80 shadow-2xl flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto overflow-x-auto custom-scrollbar relative">
              <table className="w-full text-left border-collapse min-w-[300px]">
                <thead className="bg-[#111827] sticky top-0 z-20 shadow-[0_1px_0_0_rgba(30,41,59,0.6)]">
                  <tr>
                    <th className="py-3 sm:py-5 pl-2 sm:pl-6 pr-1 sm:pr-3 text-[9px] sm:text-xs font-semibold text-slate-400 uppercase bg-[#111827]">No.</th>
                    <th className="px-1 sm:px-4 py-3 sm:py-5 text-[9px] sm:text-xs font-semibold text-slate-400 uppercase bg-[#111827]">Tanggal</th>
                    <th className="px-1 sm:px-4 py-3 sm:py-5 text-[9px] sm:text-xs font-semibold text-slate-400 uppercase text-right bg-[#111827]">Total (Rp)</th>
                    <th className="py-3 sm:py-5 px-1 sm:px-4 text-[9px] sm:text-xs font-semibold text-slate-400 uppercase text-center bg-[#111827]">Bukti</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40 bg-[#111827]">
                  {angsuranData.map((row) => {
                    const isCurrentMonth = row.monthYear === currentMonthId;
                    const hasProof = Boolean(proofs[row.no] && proofs[row.no].trim() !== "");
                    const isPast = row.no <= 45;
                    const pastTextStyle = isPast && !isCurrentMonth ? { color: '#475569' } : {};
                    
                    return (
                      <tr key={row.no} id={`row-${row.monthYear}`} className={`transition-colors duration-300 group ${isCurrentMonth ? 'bg-slate-800/80 shadow-inner border-l-2 sm:border-l-4 border-indigo-500' : (isPast ? 'bg-transparent' : 'hover:bg-slate-800/30')}`}>
                        <td className={`whitespace-nowrap py-3 sm:py-4 pl-2 sm:pl-6 pr-1 sm:pr-3 text-[11px] sm:text-sm font-medium ${isCurrentMonth ? 'text-indigo-400' : (!isPast ? 'text-slate-500 group-hover:text-slate-300' : '')}`} style={pastTextStyle}>{String(row.no).padStart(3, '0')}</td>
                        <td className={`whitespace-nowrap px-1 sm:px-4 py-3 sm:py-4 text-[11px] sm:text-sm ${isCurrentMonth ? 'text-slate-100 font-semibold' : (!isPast ? 'text-slate-300 group-hover:text-slate-200' : '')}`} style={pastTextStyle}>{row.tanggal}{isCurrentMonth && <span className="ml-1 sm:ml-2 inline-flex items-center px-1 sm:px-2 py-0.5 rounded text-[8px] sm:text-[10px] font-medium bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">CUR</span>}</td>
                        <td className={`whitespace-nowrap px-1 sm:px-4 py-3 sm:py-4 text-[11px] sm:text-sm tracking-tighter sm:tracking-normal font-mono text-right ${isCurrentMonth ? 'text-indigo-300 font-semibold' : (!isPast ? 'text-slate-200 group-hover:text-white' : '')}`} style={pastTextStyle}>{row.totalBayar}</td>
                        <td className="whitespace-nowrap py-3 sm:py-4 px-1 sm:px-4 text-center">
                          <div className="flex items-center justify-center gap-1 sm:gap-2">
                            <button onClick={() => handleSaveProof(row.no)} title="Input/Edit Link Bukti" className={`p-1 sm:p-2 rounded-md sm:rounded-lg transition-colors border ${isPast && !hasProof ? 'bg-slate-800/20 border-slate-700/30 hover:bg-slate-800/40' : 'bg-slate-800/50 hover:bg-slate-700 border-slate-700/50 text-slate-300'}`} style={isPast && !hasProof ? { color: '#475569' } : {}}>
                              <svg className="w-3.5 h-3.5 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                            </button>
                            {hasProof ? (
                              <a href={proofs[row.no]} target="_blank" rel="noopener noreferrer" title="Lihat Bukti" className="p-1 sm:p-2 rounded-md sm:rounded-lg transition-colors hover:opacity-80" style={{ backgroundColor: 'rgba(99, 102, 241, 0.15)', borderColor: 'rgba(99, 102, 241, 0.4)', borderWidth: '1px', color: '#818cf8' }}>
                                <svg className="w-3.5 h-3.5 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                              </a>
                            ) : (
                              <span className="p-1 sm:p-2 rounded-md sm:rounded-lg bg-slate-800/20 border border-slate-700/30 cursor-not-allowed" title="Belum ada bukti" style={{ color: '#475569' }}>
                                <svg className="w-3.5 h-3.5 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
                              </span>
                            )}
                            {(hasProof || isPast) ? (
                              <div title={isPast && !hasProof ? "Lunas (Data Historis)" : "Lunas / Bukti Tersimpan"} className="p-1 sm:p-2 rounded-md sm:rounded-lg" style={{ backgroundColor: 'rgba(16, 185, 129, 0.15)', borderColor: 'rgba(16, 185, 129, 0.4)', borderWidth: '1px', color: '#10b981', boxShadow: '0 0 10px rgba(16, 185, 129, 0.2)' }}>
                                <svg className="w-3.5 h-3.5 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                              </div>
                            ) : (
                              <div title="Menunggu" className="p-1 sm:p-2 rounded-md sm:rounded-lg bg-slate-800/20 border border-slate-700/30" style={{ color: '#475569' }}>
                                <svg className="w-3.5 h-3.5 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="shrink-0 bg-slate-900/50 border-t border-slate-800/60 px-4 sm:px-8 py-3 sm:py-4 flex flex-col sm:flex-row justify-between items-center gap-2 sm:gap-0">
                <span className="text-[10px] sm:text-xs text-slate-500">240 bulan angsuran</span>
                <span className="text-[10px] sm:text-xs font-medium text-blue-400 flex items-center">
                  <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-blue-500 mr-1.5 sm:mr-2 animate-pulse"></span>
                  {isSyncing ? "Menghubungkan Cloud..." : "Tersinkronisasi ke Cloud"}
                </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 1.5 SHOPEE MENU - BARU TIDAK GANGGU SUPABASE
  if (view === 'shopee') {
    return (
      <div className="flex flex-col items-center justify-start pt-24 sm:pt-32 min-h-[100dvh] bg-[#0B0F19] text-slate-300 font-sans selection:bg-orange-500/30 relative px-4">
        <button onClick={() => setView('home')} className="absolute top-6 left-4 sm:top-12 sm:left-12 flex items-center text-slate-400 hover:text-slate-200 transition-colors px-4 py-2 rounded-lg hover:bg-slate-800/50">
          <svg className="w-5 h-5 mr-1 sm:mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          <span className="text-sm sm:text-base">Kembali</span>
        </button>

        <div className="w-16 h-16 mb-6 rounded-2xl bg-[#111827] border border-slate-700/60 flex items-center justify-center shadow-xl shadow-orange-500/10 text-orange-400">
          <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
        </div>
        <h1 className="text-3xl sm:text-5xl font-bold text-slate-100 mb-8 sm:mb-12 tracking-tight">Shopee</h1>
        
        <div className="flex flex-col gap-4 w-full max-w-xs sm:max-w-sm">
          <button onClick={() => setView('game_ps1')} className="flex items-center gap-4 px-6 py-5 bg-[#111827] hover:bg-slate-800 border border-slate-700/60 rounded-2xl transition-all duration-300 shadow-lg hover:shadow-orange-500/10 hover:-translate-y-1 group justify-start">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center text-white font-bold text-sm shrink-0">PS1</div>
            <div className="flex flex-col items-start">
              <span className="text-base font-medium text-slate-200 group-hover:text-white transition-colors">Game PS1 for Android</span>
              <span className="text-[11px] text-slate-500">{GAME_PS1_DATA.length} game • Auto board</span>
            </div>
          </button>

          <button onClick={() => setView('game_psp')} className="flex items-center gap-4 px-6 py-5 bg-[#111827] hover:bg-slate-800 border border-slate-700/60 rounded-2xl transition-all duration-300 shadow-lg hover:shadow-blue-500/10 hover:-translate-y-1 group justify-start">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center text-white font-bold text-sm shrink-0">PSP</div>
            <div className="flex flex-col items-start">
              <span className="text-base font-medium text-slate-200 group-hover:text-white transition-colors">Game PSP for Android</span>
              <span className="text-[11px] text-slate-500">{GAME_PSP_DATA.length} game • PPSSPP Gold</span>
            </div>
          </button>

          <button onClick={() => setView('game_apk')} className="flex items-center gap-4 px-6 py-5 bg-[#111827] hover:bg-slate-800 border border-slate-700/60 rounded-2xl transition-all duration-300 shadow-lg hover:shadow-emerald-500/10 hover:-translate-y-1 group justify-start">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center text-white font-bold text-sm shrink-0">APK</div>
            <div className="flex flex-col items-start">
              <span className="text-base font-medium text-slate-200 group-hover:text-white transition-colors">Game APK</span>
              <span className="text-[11px] text-slate-500">{GAME_APK_DATA.length} game • Auto board</span>
            </div>
          </button>

          <button onClick={() => setView('stiker_rek')} className="flex items-center gap-4 px-6 py-5 bg-[#111827] hover:bg-slate-800 border border-slate-700/60 rounded-2xl transition-all duration-300 shadow-lg hover:shadow-purple-500/10 hover:-translate-y-1 group justify-start">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-sm shrink-0">REK</div>
            <div className="flex flex-col items-start">
              <span className="text-base font-medium text-slate-200 group-hover:text-white transition-colors">Sticker Rek Whatsapp</span>
              <span className="text-[11px] text-slate-500">Editor sticker rekening • Simpan PNG</span>
            </div>
          </button>

          <button onClick={() => setView('ourvid_codes')} className="flex items-center gap-4 px-6 py-5 bg-[#111827] hover:bg-slate-800 border border-slate-700/60 rounded-2xl transition-all duration-300 shadow-lg hover:shadow-amber-500/10 hover:-translate-y-1 group justify-start">
            <div className="w-10 h-10 rounded-xl bg-[#F7D876] flex items-center justify-center text-[#3F4126] font-bold text-[11px] shrink-0">OV</div>
            <div className="flex flex-col items-start">
              <span className="text-base font-medium text-slate-200 group-hover:text-white transition-colors">Kode OurVid</span>
              <span className="text-[11px] text-slate-500">Buat & kelola kode aktivasi aplikasi</span>
            </div>
          </button>
        </div>

        {/* CHAT WHATSAPP CEPAT - ketik nomor lalu langsung buka chat WA */}
        <WaCepat />
      </div>
    );
  }

  // 5c. KODE AKTIVASI OURVID
  if (view === 'ourvid_codes') {
    return (
      <div className="flex flex-col min-h-screen font-sans" style={{ background: '#0d1117' }}>
        <header className="py-5 sm:py-7 px-4 flex flex-col items-center justify-center relative" style={{ borderBottom: '1px solid #21262d' }}>
          <button onClick={() => setView('shopee')} aria-label="Kembali" className="absolute left-4 top-6 sm:left-12 sm:top-1/2 sm:-translate-y-1/2 p-2 sm:p-3 rounded-full bg-slate-800/50 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition-colors border border-slate-700/50">
            <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          </button>
          <h2 className="text-lg sm:text-2xl font-bold text-slate-100 text-center">Kode OurVid</h2>
          <p className="text-[10px] sm:text-sm text-slate-500 mt-1 text-center">Kode aktivasi aplikasi OurVid • maks. HP per kode</p>
        </header>
        <main className="flex-1 px-4 py-6 sm:py-8">
          <OurVidCodes />
        </main>
      </div>
    );
  }

  // 5b. STICKER REK WHATSAPP - EDITOR
  if (view === 'stiker_rek') {
    return (
      <div className="flex flex-col min-h-[100dvh] bg-[#0B0F19] text-slate-300 font-sans selection:bg-orange-500/30">
        <header className="shrink-0 py-5 sm:py-7 px-4 bg-[#0B0F19] border-b-2 border-[#05070B] flex flex-col items-center justify-center relative z-30 shadow-md">
          <button onClick={() => setView('shopee')} className="absolute left-4 top-6 sm:left-12 sm:top-1/2 sm:-translate-y-1/2 p-2 sm:p-3 rounded-full bg-slate-800/50 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition-colors border border-slate-700/50">
            <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          </button>
          <h2 className="text-lg sm:text-2xl font-bold text-slate-100 text-center">Sticker Rek Whatsapp</h2>
          <p className="text-[10px] sm:text-sm text-slate-500 mt-1 text-center">Editor sticker rekening • Simpan PNG</p>
        </header>
        <main className="flex-1 px-4 py-6 sm:py-8">
          <StikerRekEditor />
        </main>
      </div>
    );
  }

  // 6. GAME PS1 FOR ANDROID - BARU - TABEL MIRIP ANGSURAN + BOARD OTOMATIS
  if (view === 'game_ps1') {
    return (
      <div className="flex flex-col h-[100dvh] bg-[#0B0F19] text-slate-300 font-sans selection:bg-orange-500/30 overflow-hidden">
        <header className="shrink-0 py-5 sm:py-7 px-4 bg-[#0B0F19] border-b-2 border-[#05070B] flex flex-col items-center justify-center relative z-30 shadow-md">
          <button onClick={() => setView('shopee')} className="absolute left-4 top-6 sm:left-12 sm:top-1/2 sm:-translate-y-1/2 p-2 sm:p-3 rounded-full bg-slate-800/50 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition-colors border border-slate-700/50">
            <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          </button>
          <h2 className="text-lg sm:text-2xl font-bold text-slate-100 text-center mt-1 sm:mt-0">Game PS1 for Android</h2>
          <p className="text-[10px] sm:text-sm text-slate-500 mt-1 text-center">{GAME_PS1_DATA.length} game ready • Centang untuk masuk board</p>
        </header>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-3 sm:p-8 flex flex-col gap-4 w-full max-w-5xl mx-auto">
          
          {/* BOARD INFORMASI - KECIL + EMAIL/WA SWITCH + JUMLAH FILE */}
          <div className="bg-[#111827] rounded-xl sm:rounded-2xl border border-slate-800/80 shadow-2xl flex flex-col overflow-hidden">
            <div className="px-3 sm:px-4 py-2.5 bg-slate-900/50 border-b border-slate-800/60 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                <span className="text-[10px] font-semibold text-slate-300 uppercase tracking-wider">Board Informasi Pembeli</span>
                <span className="ml-2 px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-orange-500/20 text-orange-300 border border-orange-500/30">{selectedGamesList.length} dipilih</span>
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <div className="flex items-center bg-[#0B0F19] border border-slate-700/60 rounded-lg p-0.5">
                  <button onClick={() => setBoardFormat('email')} className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-all ${boardFormat==='email' ? 'bg-white text-slate-900 shadow' : 'text-slate-500 hover:text-slate-300'}`}>Email</button>
                  <button onClick={() => setBoardFormat('whatsapp')} className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-all ${boardFormat==='whatsapp' ? 'bg-emerald-500 text-white shadow' : 'text-slate-500 hover:text-slate-300'}`}>WhatsApp</button>
                  <button onClick={() => setBoardFormat('purplepad')} className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-all ${boardFormat==='purplepad' ? 'bg-purple-600 text-white shadow' : 'text-slate-500 hover:text-slate-300'}`}>PurplePad</button>
                </div>
                <button 
                  onClick={handleCopyBoard}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-lg font-bold text-[10px] transition-all transform active:scale-95 shadow-md ml-auto sm:ml-0 ${gameCopySuccess ? 'bg-emerald-500 text-white' : 'bg-white text-slate-900 hover:bg-slate-100'}`}
                >
                  {gameCopySuccess ? (
                    <>
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                      Tercopy!
                    </>
                  ) : (
                    <>
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                      Copy {boardFormat==='whatsapp' ? 'WA' : boardFormat==='purplepad' ? 'PurplePad' : 'Email'}
                    </>
                  )}
                </button>
              </div>
            </div>

            {boardFormat === 'purplepad' ? (
            <div className="p-3 sm:p-4 text-[10px] sm:text-[11px] leading-[1.6] text-slate-300 bg-[#0B0F19] break-words font-sans whitespace-pre-wrap">
              {generatePurplePadText().split(/(https?:\/\/\S+)/g).map((bagian, i) => (
                /^https?:\/\//.test(bagian)
                  ? <a key={i} href={bagian} target="_blank" rel="noopener noreferrer" className="text-purple-300 hover:text-purple-200 underline break-all">{bagian}</a>
                  : <span key={i}>{bagian}</span>
              ))}
            </div>
            ) : (
            <div className="p-3 sm:p-4 text-[10px] sm:text-[11px] leading-[1.5] text-slate-300 bg-[#0B0F19] break-words font-sans">
              <div className="space-y-3">
                <div>
                  <p className={`${boardFormat==='email' ? 'italic text-slate-300' : 'text-slate-300'} text-[10px]`}>{boardFormat==='whatsapp' ? '_Instruksi: Copy link yang kami kirim ke web browser yang bukan bawaan HP [ dihimbau untuk tidak tap langsung ya ]_' : 'Instruksi: Copy link yang kami kirim ke web browser yang bukan bawaan HP [ dihimbau untuk tidak tap langsung ya ]'}</p>
                </div>

                <div className="border border-slate-800/60 rounded-lg p-2.5 bg-[#111827]">
                  <p className={`${boardFormat==='email' ? 'font-bold' : ''} text-orange-300 mb-0.5 text-[11px]`}>{boardFormat==='whatsapp' ? '*Download & Install ePSXe*' : 'Download & Install ePSXe'}</p>
                  <p className="text-slate-500 text-[9px] mb-1.5">Informasi: ini adalah emulator, sebuah aplikasi di Android yang berfungsi menjalankan game-game PS 1</p>
                  <p className="text-slate-300 text-[10px]">Link: <a href={EPSXE_DOWNLOAD_LINK} target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:text-indigo-300 underline break-all text-[10px]">{EPSXE_DOWNLOAD_LINK}</a></p>
                </div>

                <div className="border border-slate-800/60 rounded-lg p-2.5 bg-[#111827]">
                  <p className={`${boardFormat==='email' ? 'font-bold' : ''} text-emerald-300 mb-0.5 text-[11px]`}>{boardFormat==='whatsapp' ? '*Download Game PS 1*' : 'Download Game PS 1'}</p>
                  <p className="text-slate-500 text-[9px] mb-2">Informasi: ini adalah game PS1, setelah selesai proses download, langsung buka aplikasi ePSXe yang sudah di instal sebelumnya dan buka game nya dari aplikasi tersebut</p>
                  
                  {selectedGamesList.length === 0 ? (
                    <div className="py-3 text-center border border-dashed border-slate-700/60 rounded-lg">
                      <p className="text-slate-500 text-[10px] italic">Belum ada game dipilih</p>
                      <p className="text-slate-600 text-[9px] mt-0.5">Centang game di tabel bawah</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {selectedGamesList.map((g) => {
                        const jumlah = getJumlahFileDisplay(g);
                        const multi = isMultiFile(g);
                        return (
                          <div key={g.no} className="bg-[#0B0F19] border border-slate-800/40 rounded-md p-2">
                            <p className="text-slate-200 font-semibold text-[10px]">Judul: <span className="text-white font-bold">{g.nama}</span></p>
                            <p className="text-slate-400 mt-0.5 break-all text-[9px]">Link: <a href={g.link} target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:text-indigo-300 underline">{g.link}</a></p>
                            <p className="text-slate-400 mt-0.5 text-[9px]">Jumlah File: <span className="text-slate-200 font-medium">{jumlah}</span></p>
                            {multi && (
                              <p className="mt-1 text-[8px] text-amber-300/80 bg-amber-500/10 border border-amber-500/20 rounded px-1.5 py-0.5">Download 1 per 1 file game ini, hasil download nya disarankan ditempatkan dalam 1 folder agar terlihat rapi.</p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div>
                  <p className={`${boardFormat==='email' ? 'font-bold' : ''} text-slate-100 text-[11px]`}>{boardFormat==='whatsapp' ? '*Cara Menjalankan Game nya*' : 'Cara Menjalankan Game nya'}</p>
                  <ol className="list-decimal ml-4 mt-0.5 space-y-0 text-slate-500 text-[10px]">
                    <li>Buka aplikasi ePSXe [ yang sudah di instal ]</li>
                    <li>Tap jalankan permainan</li>
                    <li>Scan game-nya atau cari file yang sudah didownload di aplikasi tersebut</li>
                    <li>Game auto muncul dan langsung bisa dimainkan</li>
                  </ol>
                </div>

                <div>
                  <p className={`${boardFormat==='email' ? 'font-bold' : ''} text-slate-100 text-[11px]`}>{boardFormat==='whatsapp' ? '*Tambahan informasi untuk Full Screen*' : 'Tambahan informasi untuk Full Screen'}</p>
                  <ol className="list-decimal ml-4 mt-0.5 space-y-0 text-slate-500 text-[10px]">
                    <li>Buka aplikasi ePSXe</li>
                    <li>Buka menu Preferences</li>
                    <li>Buka Touchscreen Gamepad</li>
                    <li>Buka Gamepad Skin Editor Landscape</li>
                    <li>Silahkan edit sesuai keinginan</li>
                  </ol>
                </div>
              </div>
            </div>
            )}
          </div>

          {/* TABEL GAME - STYLE MIRIP ANGSURAN */}
          <div className="bg-[#111827] rounded-xl sm:rounded-2xl border border-slate-800/80 shadow-2xl flex flex-col overflow-hidden">
            <div className="px-4 sm:px-6 py-3 bg-slate-900/50 border-b border-slate-800/60 flex flex-col sm:flex-row justify-between items-center gap-2">
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <span className="text-[11px] text-slate-500 whitespace-nowrap">{filteredGames.length} game</span>
                <div className="relative flex-1 sm:w-64">
                  <input 
                    type="text" 
                    placeholder="Cari game..." 
                    value={gameSearch} 
                    onChange={(e) => setGameSearch(e.target.value)}
                    className="w-full bg-[#0B0F19] border border-slate-700 text-slate-200 text-xs rounded-lg pl-8 pr-3 py-1.5 outline-none focus:border-orange-500"
                  />
                  <svg className="w-3.5 h-3.5 absolute left-2.5 top-2 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {selectedGamesList.length > 0 && (
                  <button onClick={() => setSelectedGameIds({})} className="text-[10px] px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 border border-slate-700">Clear ({selectedGamesList.length})</button>
                )}
                <span className="text-[10px] text-slate-500 hidden sm:inline">Centang untuk kirim ke pembeli</span>
              </div>
            </div>

            <div className="overflow-x-auto custom-scrollbar">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead className="bg-[#111827] sticky top-0 z-10">
                  <tr>
                    <th className="py-3 pl-4 pr-2 text-[10px] font-semibold text-slate-400 uppercase bg-[#111827]">No.</th>
                    <th className="py-3 px-2 text-[10px] font-semibold text-slate-400 uppercase bg-[#111827] text-center w-12">Pilih</th>
                    <th className="py-3 px-3 text-[10px] font-semibold text-slate-400 uppercase bg-[#111827]">Nama Game</th>
                    <th className="py-3 px-3 text-[10px] font-semibold text-slate-400 uppercase bg-[#111827] text-center">Link</th>
                    <th className="py-3 px-3 text-[10px] font-semibold text-slate-400 uppercase bg-[#111827] text-center">Download</th>
                    <th className="py-3 px-3 text-[10px] font-semibold text-slate-400 uppercase bg-[#111827] text-center">Platform</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40 bg-[#111827]">
                  {filteredGames.map((g) => {
                    const isSelected = !!selectedGameIds[g.no];
                    return (
                      <tr key={g.no} className={`transition-colors ${isSelected ? 'bg-orange-500/10 border-l-2 border-orange-500' : 'hover:bg-slate-800/30'}`}>
                        <td className={`whitespace-nowrap py-3 pl-4 pr-2 text-[11px] font-medium ${isSelected ? 'text-orange-300' : 'text-slate-500'}`}>{String(g.no).padStart(2, '0')}</td>
                        <td className="whitespace-nowrap py-3 px-2 text-center">
                          <button 
                            onClick={() => toggleGameSelection(g.no)}
                            className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${isSelected ? 'bg-orange-500 border-orange-500 text-white shadow-[0_0_10px_rgba(249,115,22,0.4)]' : 'bg-slate-800/50 border-slate-700 hover:border-slate-600 text-transparent'}`}
                          >
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                          </button>
                        </td>
                        <td className={`px-3 py-3 text-[12px] sm:text-[13px] font-medium max-w-[200px] truncate ${isSelected ? 'text-white' : 'text-slate-200'}`} title={g.nama}>{g.nama}</td>
                        <td className="px-3 py-3 text-center">
                          <a href={g.link} target="_blank" rel="noopener noreferrer" className="inline-flex p-1.5 rounded-lg bg-slate-800/50 hover:bg-indigo-500/20 border border-slate-700/50 hover:border-indigo-500/30 text-slate-400 hover:text-indigo-400 transition-colors" title="Buka Link">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                          </a>
                        </td>
                        <td className="px-3 py-3 text-center">
                          {g.download ? (
                            <a href={g.download} target="_blank" rel="noopener noreferrer" className="inline-flex p-1.5 rounded-lg bg-slate-800/50 hover:bg-emerald-500/20 border border-slate-700/50 hover:border-emerald-500/30 text-slate-400 hover:text-emerald-400 transition-colors" title="Download langsung">
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5m0 0l5-5m-5 5V4" /></svg>
                            </a>
                          ) : (
                            <span className="text-[11px] text-slate-600">-</span>
                          )}
                        </td>
                        <td className="px-3 py-3 text-center">
                          <span className={`inline-flex px-2 py-0.5 rounded text-[9px] font-bold uppercase border ${g.platform === 'Mediafire' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'}`}>{g.platform}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="shrink-0 bg-slate-900/50 border-t border-slate-800/60 px-4 py-3 flex justify-between items-center">
              <span className="text-[10px] text-slate-500">Total {GAME_PS1_DATA.length} game PS1 • Mirip jadwal angsuran</span>
              <span className="text-[10px] text-orange-400 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse"></span>
                {selectedGamesList.length} terpilih siap copy
              </span>
            </div>
          </div>

        </div>
      </div>
    );
  }



  // 6.5 GAME PSP FOR ANDROID - BARU DIBAWAH PS1
  if (view === 'game_psp') {
    return (
      <div className="flex flex-col h-[100dvh] bg-[#0B0F19] text-slate-300 font-sans selection:bg-blue-500/30 overflow-hidden">
        <header className="shrink-0 py-5 sm:py-7 px-4 bg-[#0B0F19] border-b-2 border-[#05070B] flex flex-col items-center justify-center relative z-30 shadow-md">
          <button onClick={() => setView('shopee')} className="absolute left-4 top-6 sm:left-12 sm:top-1/2 sm:-translate-y-1/2 p-2 sm:p-3 rounded-full bg-slate-800/50 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition-colors border border-slate-700/50">
            <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          </button>
          <h2 className="text-lg sm:text-2xl font-bold text-slate-100 text-center mt-1 sm:mt-0">Game PSP for Android</h2>
          <p className="text-[10px] sm:text-sm text-slate-500 mt-1 text-center">{GAME_PSP_DATA.length} game ready • PPSSPP Gold</p>
        </header>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-3 sm:p-8 flex flex-col gap-4 w-full max-w-5xl mx-auto">
          
          {/* BOARD PSP - KECIL + EMAIL/WA */}
          <div className="bg-[#111827] rounded-xl sm:rounded-2xl border border-slate-800/80 shadow-2xl flex flex-col overflow-hidden">
            <div className="px-3 sm:px-4 py-2.5 bg-slate-900/50 border-b border-slate-800/60 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></div>
                <span className="text-[10px] font-semibold text-slate-300 uppercase tracking-wider">Board Informasi Pembeli - PSP</span>
                <span className="ml-2 px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30">{selectedPspList.length} dipilih</span>
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <div className="flex items-center bg-[#0B0F19] border border-slate-700/60 rounded-lg p-0.5">
                  <button onClick={() => setPspBoardFormat('email')} className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-all ${pspBoardFormat==='email' ? 'bg-white text-slate-900 shadow' : 'text-slate-500 hover:text-slate-300'}`}>Email</button>
                  <button onClick={() => setPspBoardFormat('whatsapp')} className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-all ${pspBoardFormat==='whatsapp' ? 'bg-blue-500 text-white shadow' : 'text-slate-500 hover:text-slate-300'}`}>WhatsApp</button>
                  <button onClick={() => setPspBoardFormat('purplepad')} className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-all ${pspBoardFormat==='purplepad' ? 'bg-purple-600 text-white shadow' : 'text-slate-500 hover:text-slate-300'}`}>PurplePad</button>
                </div>
                <button 
                  onClick={handleCopyPspBoard}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-lg font-bold text-[10px] transition-all transform active:scale-95 shadow-md ml-auto sm:ml-0 ${pspCopySuccess ? 'bg-emerald-500 text-white' : 'bg-white text-slate-900 hover:bg-slate-100'}`}
                >
                  {pspCopySuccess ? (
                    <>
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                      Tercopy!
                    </>
                  ) : (
                    <>
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                      Copy {pspBoardFormat==='whatsapp' ? 'WA' : pspBoardFormat==='purplepad' ? 'PurplePad' : 'Email'}
                    </>
                  )}
                </button>
              </div>
            </div>

            {pspBoardFormat === 'purplepad' ? (
            <div className="p-3 sm:p-4 text-[10px] sm:text-[11px] leading-[1.6] text-slate-300 bg-[#0B0F19] break-words font-sans whitespace-pre-wrap">
              {generatePspPurplePadText().split(/(https?:\/\/\S+)/g).map((bagian, i) => (
                /^https?:\/\//.test(bagian)
                  ? <a key={i} href={bagian} target="_blank" rel="noopener noreferrer" className="text-purple-300 hover:text-purple-200 underline break-all">{bagian}</a>
                  : <span key={i}>{bagian}</span>
              ))}
            </div>
            ) : (
            <div className="p-3 sm:p-4 text-[10px] sm:text-[11px] leading-[1.5] text-slate-300 bg-[#0B0F19] break-words font-sans">
              <div className="space-y-3">
                <div>
                  <p className={`${pspBoardFormat==='email' ? 'italic text-slate-300' : 'text-slate-300'} text-[10px]`}>{pspBoardFormat==='whatsapp' ? '_Instruksi: Copy link yang kami kirim ke web browser yang bukan bawaan HP [ dihimbau untuk tidak tap langsung ya ]_' : 'Instruksi: Copy link yang kami kirim ke web browser yang bukan bawaan HP [ dihimbau untuk tidak tap langsung ya ]'}</p>
                </div>

                <div className="border border-slate-800/60 rounded-lg p-2.5 bg-[#111827]">
                  <p className={`${pspBoardFormat==='email' ? 'font-bold' : ''} text-blue-300 mb-0.5 text-[11px]`}>{pspBoardFormat==='whatsapp' ? '*Download PPSSPP Gold*' : 'Download PPSSPP Gold'}</p>
                  <p className="text-slate-500 text-[9px] mb-1.5">Informasi: ini adalah emulator, sebuah aplikasi di Android yang berfungsi menjalankan game-game PSP</p>
                  <p className="text-slate-300 text-[10px]">Link: <a href="https://drive.google.com/file/d/1nUjdFZNjMwJMJSdNEeX-FI5kCk5HEwHG/view?usp=sharing" target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:text-indigo-300 underline break-all text-[10px]">https://drive.google.com/file/d/1nUjdFZNjMwJMJSdNEeX-FI5kCk5HEwHG/view?usp=sharing</a></p>
                </div>

                <div className="border border-slate-800/60 rounded-lg p-2.5 bg-[#111827]">
                  <p className={`${pspBoardFormat==='email' ? 'font-bold' : ''} text-emerald-300 mb-0.5 text-[11px]`}>{pspBoardFormat==='whatsapp' ? '*Download Game PSP*' : 'Download Game PSP'}</p>
                  <p className="text-slate-500 text-[9px] mb-2">Informasi: ini adalah game PSP, setelah selesai proses download, langsung buka aplikasi PPSSPP Gold yang sudah di instal sebelumnya dan buka game nya dari aplikasi tersebut</p>
                  
                  {selectedPspList.length === 0 ? (
                    <div className="py-3 text-center border border-dashed border-slate-700/60 rounded-lg">
                      <p className="text-slate-500 text-[10px] italic">Belum ada game dipilih</p>
                      <p className="text-slate-600 text-[9px] mt-0.5">Centang game di tabel bawah</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {selectedPspList.map((g) => (
                        <div key={g.no} className="bg-[#0B0F19] border border-slate-800/40 rounded-md p-2">
                          <p className="text-slate-200 font-semibold text-[10px]">Judul: <span className="text-white font-bold">{g.nama}</span></p>
                          <p className="text-slate-400 mt-0.5 break-all text-[9px]">Link: <a href={g.link} target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:text-indigo-300 underline">{g.link}</a></p>
                          <p className="text-slate-400 mt-0.5 text-[9px]">Size: <span className="text-slate-200 font-medium">{g.ukuran}</span></p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <p className={`${pspBoardFormat==='email' ? 'font-bold' : ''} text-slate-100 text-[11px]`}>{pspBoardFormat==='whatsapp' ? '*Cara Menjalankan Game nya*' : 'Cara Menjalankan Game nya'}</p>
                  <ol className="list-decimal ml-4 mt-0.5 space-y-0 text-slate-500 text-[10px]">
                    <li>Buka aplikasi PPSSPP Gold</li>
                    <li>Pilih menu Games</li>
                    <li>Pilih Browse</li>
                    <li>Cari hasil download game di tempat penyimpanan Hp</li>
                    <li>Selesai, selamat bermain</li>
                  </ol>
                </div>
              </div>
            </div>
            )}
          </div>

          {/* TABEL PSP - STYLE MIRIP ANGSURAN */}
          <div className="bg-[#111827] rounded-xl sm:rounded-2xl border border-slate-800/80 shadow-2xl flex flex-col overflow-hidden">
            <div className="px-4 sm:px-6 py-3 bg-slate-900/50 border-b border-slate-800/60 flex flex-col sm:flex-row justify-between items-center gap-2">
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <span className="text-[11px] text-slate-500 whitespace-nowrap">{filteredPsp.length} game</span>
                <div className="relative flex-1 sm:w-64">
                  <input 
                    type="text" 
                    placeholder="Cari game PSP..." 
                    value={pspSearch} 
                    onChange={(e) => setPspSearch(e.target.value)}
                    className="w-full bg-[#0B0F19] border border-slate-700 text-slate-200 text-xs rounded-lg pl-8 pr-3 py-1.5 outline-none focus:border-blue-500"
                  />
                  <svg className="w-3.5 h-3.5 absolute left-2.5 top-2 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {selectedPspList.length > 0 && (
                  <button onClick={() => setSelectedPspIds({})} className="text-[10px] px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 border border-slate-700">Clear ({selectedPspList.length})</button>
                )}
                <span className="text-[10px] text-slate-500 hidden sm:inline">Centang untuk kirim ke pembeli</span>
              </div>
            </div>

            <div className="overflow-x-auto custom-scrollbar">
              <table className="w-full text-left border-collapse min-w-[650px]">
                <thead className="bg-[#111827] sticky top-0 z-10">
                  <tr>
                    <th className="py-3 pl-4 pr-2 text-[10px] font-semibold text-slate-400 uppercase bg-[#111827]">No.</th>
                    <th className="py-3 px-2 text-[10px] font-semibold text-slate-400 uppercase bg-[#111827] text-center w-12">Pilih</th>
                    <th className="py-3 px-3 text-[10px] font-semibold text-slate-400 uppercase bg-[#111827]">Nama Game</th>
                    <th className="py-3 px-3 text-[10px] font-semibold text-slate-400 uppercase bg-[#111827] text-center">Size</th>
                    <th className="py-3 px-3 text-[10px] font-semibold text-slate-400 uppercase bg-[#111827] text-center">Link</th>
                    <th className="py-3 px-3 text-[10px] font-semibold text-slate-400 uppercase bg-[#111827] text-center">Platform</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40 bg-[#111827]">
                  {filteredPsp.map((g) => {
                    const isSelected = !!selectedPspIds[g.no];
                    return (
                      <tr key={g.no} className={`transition-colors ${isSelected ? 'bg-blue-500/10 border-l-2 border-blue-500' : 'hover:bg-slate-800/30'}`}>
                        <td className={`whitespace-nowrap py-3 pl-4 pr-2 text-[11px] font-medium ${isSelected ? 'text-blue-300' : 'text-slate-500'}`}>{String(g.no).padStart(2, '0')}</td>
                        <td className="whitespace-nowrap py-3 px-2 text-center">
                          <button 
                            onClick={() => togglePspSelection(g.no)}
                            className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${isSelected ? 'bg-blue-500 border-blue-500 text-white shadow-[0_0_10px_rgba(59,130,246,0.4)]' : 'bg-slate-800/50 border-slate-700 hover:border-slate-600 text-transparent'}`}
                          >
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                          </button>
                        </td>
                        <td className={`px-3 py-3 text-[12px] sm:text-[13px] font-medium max-w-[200px] truncate ${isSelected ? 'text-white' : 'text-slate-200'}`} title={g.nama}>{g.nama}</td>
                        <td className="px-3 py-3 text-center"><span className="text-[10px] font-mono text-slate-400 bg-slate-800/50 px-2 py-0.5 rounded border border-slate-700/50">{g.ukuran}</span></td>
                        <td className="px-3 py-3 text-center">
                          <a href={g.link} target="_blank" rel="noopener noreferrer" className="inline-flex p-1.5 rounded-lg bg-slate-800/50 hover:bg-indigo-500/20 border border-slate-700/50 hover:border-indigo-500/30 text-slate-400 hover:text-indigo-400 transition-colors" title="Buka Link">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                          </a>
                        </td>
                        <td className="px-3 py-3 text-center">
                          <span className="inline-flex px-2 py-0.5 rounded text-[9px] font-bold uppercase border bg-blue-500/10 text-blue-400 border-blue-500/20">{g.platform}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="shrink-0 bg-slate-900/50 border-t border-slate-800/60 px-4 py-3 flex justify-between items-center">
              <span className="text-[10px] text-slate-500">Total {GAME_PSP_DATA.length} game PSP • PPSSPP Gold</span>
              <span className="text-[10px] text-blue-400 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></span>
                {selectedPspList.length} terpilih siap copy
              </span>
            </div>
          </div>

        </div>
      </div>
    );
  }



  // 7. GAME APK - BARU - COPY KONSEP PS1
  if (view === 'game_apk') {
    return (
      <div className="flex flex-col h-[100dvh] bg-[#0B0F19] text-slate-300 font-sans selection:bg-emerald-500/30 overflow-hidden">
        <header className="shrink-0 py-5 sm:py-7 px-4 bg-[#0B0F19] border-b-2 border-[#05070B] flex flex-col items-center justify-center relative z-30 shadow-md">
          <button onClick={() => setView('shopee')} className="absolute left-4 top-6 sm:left-12 sm:top-1/2 sm:-translate-y-1/2 p-2 sm:p-3 rounded-full bg-slate-800/50 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition-colors border border-slate-700/50">
            <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          </button>
          <h2 className="text-lg sm:text-2xl font-bold text-slate-100 text-center mt-1 sm:mt-0">Game APK</h2>
          <p className="text-[10px] sm:text-sm text-slate-500 mt-1 text-center">{GAME_APK_DATA.length} game ready • Centang untuk masuk board</p>
        </header>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-3 sm:p-8 flex flex-col gap-4 w-full max-w-5xl mx-auto">
          
          {/* BOARD APK - KECIL + EMAIL/WA */}
          <div className="bg-[#111827] rounded-xl sm:rounded-2xl border border-slate-800/80 shadow-2xl flex flex-col overflow-hidden">
            <div className="px-3 sm:px-4 py-2.5 bg-slate-900/50 border-b border-slate-800/60 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                <span className="text-[10px] font-semibold text-slate-300 uppercase tracking-wider">Board Informasi Pembeli - APK</span>
                <span className="ml-2 px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">{selectedApkList.length} dipilih</span>
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <div className="flex items-center bg-[#0B0F19] border border-slate-700/60 rounded-lg p-0.5">
                  <button onClick={() => setApkBoardFormat('email')} className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-all ${apkBoardFormat==='email' ? 'bg-white text-slate-900 shadow' : 'text-slate-500 hover:text-slate-300'}`}>Email</button>
                  <button onClick={() => setApkBoardFormat('whatsapp')} className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-all ${apkBoardFormat==='whatsapp' ? 'bg-emerald-500 text-white shadow' : 'text-slate-500 hover:text-slate-300'}`}>WhatsApp</button>
                </div>
                <button 
                  onClick={handleCopyApkBoard}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-lg font-bold text-[10px] transition-all transform active:scale-95 shadow-md ml-auto sm:ml-0 ${apkCopySuccess ? 'bg-emerald-500 text-white' : 'bg-white text-slate-900 hover:bg-slate-100'}`}
                >
                  {apkCopySuccess ? (
                    <>
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                      Tercopy!
                    </>
                  ) : (
                    <>
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                      Copy {apkBoardFormat==='whatsapp' ? 'WA' : 'Email'}
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="p-3 sm:p-4 text-[10px] sm:text-[11px] leading-[1.5] text-slate-300 bg-[#0B0F19] break-words font-sans">
              <div className="space-y-3">
                <div>
                  <p className={`${apkBoardFormat==='email' ? 'italic text-slate-300' : 'text-slate-300'} text-[10px]`}>{apkBoardFormat==='whatsapp' ? '_Instruksi: Copy link yang kami kirim ke web browser yang bukan bawaan HP [ dihimbau untuk tidak tap langsung ya ]_' : 'Instruksi: Copy link yang kami kirim ke web browser yang bukan bawaan HP [ dihimbau untuk tidak tap langsung ya ]'}</p>
                </div>

                <div className="border border-slate-800/60 rounded-lg p-2.5 bg-[#111827]">
                  <p className={`${apkBoardFormat==='email' ? 'font-bold' : ''} text-emerald-300 mb-0.5 text-[11px]`}>{apkBoardFormat==='whatsapp' ? '*Download Game Android*' : 'Download Game Android'}</p>
                  
                  {selectedApkList.length === 0 ? (
                    <div className="py-3 text-center border border-dashed border-slate-700/60 rounded-lg mt-1.5">
                      <p className="text-slate-500 text-[10px] italic">Belum ada game dipilih</p>
                      <p className="text-slate-600 text-[9px] mt-0.5">Centang game di tabel bawah</p>
                    </div>
                  ) : (
                    <div className="space-y-2 mt-1.5">
                      {selectedApkList.map((g) => (
                        <div key={g.no} className="bg-[#0B0F19] border border-slate-800/40 rounded-md p-2">
                          <p className="text-slate-200 font-semibold text-[10px]">Judul: <span className="text-white font-bold">{g.nama}</span></p>
                          <p className="text-slate-400 mt-0.5 break-all text-[9px]">Link: <a href={g.link} target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:text-indigo-300 underline">{g.link}</a></p>
                          <p className="text-slate-400 mt-0.5 text-[9px]">Size: <span className="text-slate-200 font-medium">{g.ukuran}</span></p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <p className={`${apkBoardFormat==='email' ? 'font-bold' : ''} text-slate-100 text-[11px]`}>{apkBoardFormat==='whatsapp' ? '*Cara Instal Game Android*' : 'Cara Instal Game Android'}</p>
                  <ol className="list-decimal ml-4 mt-0.5 space-y-0 text-slate-500 text-[10px]">
                    <li>Tap file apk [ hasil download game-nya ]</li>
                    <li>Ikuti proses instal</li>
                    <li>Beres, langsung main</li>
                  </ol>
                </div>
              </div>
            </div>
          </div>

          {/* TABEL APK - STYLE MIRIP ANGSURAN */}
          <div className="bg-[#111827] rounded-xl sm:rounded-2xl border border-slate-800/80 shadow-2xl flex flex-col overflow-hidden">
            <div className="px-4 sm:px-6 py-3 bg-slate-900/50 border-b border-slate-800/60 flex flex-col sm:flex-row justify-between items-center gap-2">
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <span className="text-[11px] text-slate-500 whitespace-nowrap">{filteredApk.length} game</span>
                <div className="relative flex-1 sm:w-64">
                  <input 
                    type="text" 
                    placeholder="Cari game APK..." 
                    value={apkSearch} 
                    onChange={(e) => setApkSearch(e.target.value)}
                    className="w-full bg-[#0B0F19] border border-slate-700 text-slate-200 text-xs rounded-lg pl-8 pr-3 py-1.5 outline-none focus:border-emerald-500"
                  />
                  <svg className="w-3.5 h-3.5 absolute left-2.5 top-2 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {selectedApkList.length > 0 && (
                  <button onClick={() => setSelectedApkIds({})} className="text-[10px] px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 border border-slate-700">Clear ({selectedApkList.length})</button>
                )}
                <span className="text-[10px] text-slate-500 hidden sm:inline">Centang untuk kirim ke pembeli</span>
              </div>
            </div>

            <div className="overflow-x-auto custom-scrollbar">
              <table className="w-full text-left border-collapse min-w-[650px]">
                <thead className="bg-[#111827] sticky top-0 z-10">
                  <tr>
                    <th className="py-3 pl-4 pr-2 text-[10px] font-semibold text-slate-400 uppercase bg-[#111827]">No.</th>
                    <th className="py-3 px-2 text-[10px] font-semibold text-slate-400 uppercase bg-[#111827] text-center w-12">Pilih</th>
                    <th className="py-3 px-3 text-[10px] font-semibold text-slate-400 uppercase bg-[#111827]">Nama Game</th>
                    <th className="py-3 px-3 text-[10px] font-semibold text-slate-400 uppercase bg-[#111827] text-center">Size</th>
                    <th className="py-3 px-3 text-[10px] font-semibold text-slate-400 uppercase bg-[#111827] text-center">Link</th>
                    <th className="py-3 px-3 text-[10px] font-semibold text-slate-400 uppercase bg-[#111827] text-center">Platform</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40 bg-[#111827]">
                  {filteredApk.map((g) => {
                    const isSelected = !!selectedApkIds[g.no];
                    return (
                      <tr key={g.no} className={`transition-colors ${isSelected ? 'bg-emerald-500/10 border-l-2 border-emerald-500' : 'hover:bg-slate-800/30'}`}>
                        <td className={`whitespace-nowrap py-3 pl-4 pr-2 text-[11px] font-medium ${isSelected ? 'text-emerald-300' : 'text-slate-500'}`}>{String(g.no).padStart(2, '0')}</td>
                        <td className="whitespace-nowrap py-3 px-2 text-center">
                          <button 
                            onClick={() => toggleApkSelection(g.no)}
                            className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${isSelected ? 'bg-emerald-500 border-emerald-500 text-white shadow-[0_0_10px_rgba(16,185,129,0.4)]' : 'bg-slate-800/50 border-slate-700 hover:border-slate-600 text-transparent'}`}
                          >
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                          </button>
                        </td>
                        <td className={`px-3 py-3 text-[12px] sm:text-[13px] font-medium max-w-[200px] truncate ${isSelected ? 'text-white' : 'text-slate-200'}`} title={g.nama}>{g.nama}</td>
                        <td className="px-3 py-3 text-center"><span className="text-[10px] font-mono text-slate-400 bg-slate-800/50 px-2 py-0.5 rounded border border-slate-700/50">{g.ukuran}</span></td>
                        <td className="px-3 py-3 text-center">
                          <a href={g.link} target="_blank" rel="noopener noreferrer" className="inline-flex p-1.5 rounded-lg bg-slate-800/50 hover:bg-indigo-500/20 border border-slate-700/50 hover:border-indigo-500/30 text-slate-400 hover:text-indigo-400 transition-colors" title="Buka Link">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                          </a>
                        </td>
                        <td className="px-3 py-3 text-center">
                          <span className="inline-flex px-2 py-0.5 rounded text-[9px] font-bold uppercase border bg-emerald-500/10 text-emerald-400 border-emerald-500/20">{g.platform}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="shrink-0 bg-slate-900/50 border-t border-slate-800/60 px-4 py-3 flex justify-between items-center">
              <span className="text-[10px] text-slate-500">Total {GAME_APK_DATA.length} game APK • Mirip jadwal angsuran</span>
              <span className="text-[10px] text-emerald-400 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                {selectedApkList.length} terpilih siap copy
              </span>
            </div>
          </div>

        </div>
      </div>
    );
  }

}
