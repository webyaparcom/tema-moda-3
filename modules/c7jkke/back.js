/* eticaret-beden-tablosu v1.0.0 (25 Kas 2026, parite #7 — Ticimax beden tablosu).
   PDP (urun detayi) icin beden/olcu tablosu. Sunucuda cizilir; istemci betigi yalniz cm/inc anahtari, sekme ve «Bedenimi bul».
   Tip secimi (oncelik sirasi):
     1) page.bedenTablosu — "ust" | ["ust","alt"] (kombin: sekmeli) | ozel tablo nesnesi { ad, bul, olculer, satirlar }
        (ya da bunlarin dizisi). Urun detayinda (page/<id>/index.json) tutulur; products.json satirina yazilmaz (R15 beyaz listesi).
     2) json.data.kategoriTip[page.category] — kategori → tip eslemesi (urun alaninin yoklugunda).
     Hicbiri yoksa (aksesuar, hizmet, tek ebat) modul bos/gizli basilir: PDP sablonuna eklenmesi bedensiz urunleri bozmaz.
   Beden araligi: page.desc.beden ("XS – L", dil nesnesi de olabilir) → yalniz o araliktaki satirlar (desing.bedenAraligi).
   Olcu degerleri cm: sayi (62) ya da aralik ([62, 66]). Inc karsiligi sunucuda hesaplanir (cm / 2,54, 0,5'e yuvarlanir) ve
   hucrede data-bt-cm / data-bt-in olarak tasinir; istemci yalniz metni degistirir (hesap tek yerde).
   Deger <bdi dir="ltr"> icinde: RTL (ar) sayfada «80–84» bidi kuraliyla «84–80» gorunuyordu (rakam-tire-rakam sagdan sola dizilir). */
var btD = json.desing || {};
var btL = json.lang || "tr";
var btData = json.data && typeof json.data === "object" && !Array.isArray(json.data) ? json.data : {};
var btPg = page && typeof page === "object" ? page : {};

function btEsc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
    .replace(/\{\{/g, "&#123;&#123;");
}
function btP(v) { return wmPickLang(v, btL); }
function btTrue(v, varsayilan) {
  if (v === undefined || v === null || v === "") { return varsayilan; }
  return v === true || String(v).toLowerCase() === "true";
}

/* Beden sirasi — aralik ayrismasi ve siralama icin. 2XL/XXL, 3XL/XXXL esdeger yazimlar tek ada iner. */
var BT_SIRA = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "3XL", "4XL"];
function btBedenAd(s) {
  var t = String(s == null ? "" : s).replace(/\s+/g, "").toUpperCase();
  if (t === "2XL") { return "XXL"; }
  if (t === "XXXL") { return "3XL"; }
  if (t === "XXXXL") { return "4XL"; }
  return t;
}
/* "XS – L" / "S-XL" / "M" → { bas, son } sira indeksleri; harf bedeni degilse (ör. "Tüm bedenler", "38-44") null = suzme yok */
function btAralik(v) {
  var s = btP(v);
  if (!s) { return null; }
  var p = String(s).split(/\s*[–—-]\s*/);
  var a = BT_SIRA.indexOf(btBedenAd(p[0]));
  var b = BT_SIRA.indexOf(btBedenAd(p.length > 1 ? p[p.length - 1] : p[0]));
  if (a < 0 || b < 0) { return null; }
  return a <= b ? { bas: a, son: b, metin: s } : { bas: b, son: a, metin: s };
}

/* Sayi bicimi: tr ondalik virgul, digerleri nokta; tam sayi ondaliksiz */
function btSayi(n) {
  var x = Math.round(Number(n) * 10) / 10;
  var t = (x % 1 === 0) ? String(x) : x.toFixed(1);
  return btL === "tr" ? t.replace(".", ",") : t;
}
function btInc(cm) { return Math.round((Number(cm) / 2.54) * 2) / 2; }
/* Hucre degeri → { cm, inc, min, max } metin + sayi (Bedenimi bul icin cm sinirlari) */
function btDeger(v) {
  if (Array.isArray(v) && v.length >= 2 && isFinite(Number(v[0])) && isFinite(Number(v[1]))) {
    return { cm: btSayi(v[0]) + "–" + btSayi(v[1]), inc: btSayi(btInc(v[0])) + "–" + btSayi(btInc(v[1])), min: Number(v[0]), max: Number(v[1]) };
  }
  if (v !== null && v !== undefined && v !== "" && isFinite(Number(v))) {
    return { cm: btSayi(v), inc: btSayi(btInc(v)), min: Number(v), max: Number(v) };
  }
  return null;
}

/* Tip listesini cikar: dize · dize dizisi · ozel tablo nesnesi (veya karisik dizi) → tablo nesneleri */
var btTablolar = btData.tablolar && typeof btData.tablolar === "object" ? btData.tablolar : {};
function btTabloAl(x) {
  if (typeof x === "string") {
    var k = x.trim().toLowerCase();
    return btTablolar[k] ? { anahtar: k, t: btTablolar[k] } : null;
  }
  if (x && typeof x === "object" && Array.isArray(x.satirlar) && Array.isArray(x.olculer)) {
    return { anahtar: String(x.anahtar || "ozel"), t: x };
  }
  return null;
}
var btKaynak = btPg.bedenTablosu;
if ((btKaynak === undefined || btKaynak === null || btKaynak === "") && btData.kategoriTip && btPg.category) {
  btKaynak = btData.kategoriTip[btPg.category];
}
var btListe = [];
var btHam = Array.isArray(btKaynak) ? btKaynak : (btKaynak ? [btKaynak] : []);
for (var bi = 0; bi < btHam.length; bi++) {
  var btT = btTabloAl(btHam[bi]);
  if (btT) { btListe.push(btT); }
}

var btAr = btTrue(btD.bedenAraligi, true) ? btAralik(btPg.desc && btPg.desc.beden) : null;
var btCm = btP(btD.cmText) || "cm";
var btIn = btP(btD.inText) || "in";
var btBirim = String(btD.varsayilanBirim || "cm").toLowerCase() === "in" ? "in" : "cm";

var btTabs = "";
var btPanels = "";
var btGuide = "";
var btGuideSeen = {};
var btSayac = 0;
for (var ti = 0; ti < btListe.length; ti++) {
  var bt = btListe[ti].t;
  var btKey = btListe[ti].anahtar.replace(/[^a-z0-9-]+/gi, "-") || ("t" + ti);
  var btOl = [];
  for (var oi = 0; oi < bt.olculer.length; oi++) { if (bt.olculer[oi] && bt.olculer[oi].anahtar && btP(bt.olculer[oi].ad)) { btOl.push(bt.olculer[oi]); } }
  var btBul = String(bt.bul || "");
  var btBulAd = "";
  var btHead = '<th scope="col">' + btEsc(btP(btD.sizeCol)) + "</th>";
  for (var hi = 0; hi < btOl.length; hi++) {
    var btO = btOl[hi];
    var btMetin = btO.tip === "metin";
    if (btO.anahtar === btBul && !btMetin) { btBulAd = btP(btO.ad); }
    btHead += '<th scope="col">' + btEsc(btP(btO.ad)) + (btMetin ? "" : ' <span class="modulexBtUnit" data-bt-birim-et>(' + btEsc(btBirim === "in" ? btIn : btCm) + ")</span>") + "</th>";
    if (!btMetin && btP(btO.nasil) && !btGuideSeen[btO.anahtar]) {
      btGuideSeen[btO.anahtar] = true;
      btGuide += "<div><dt>" + btEsc(btP(btO.ad)) + "</dt><dd>" + btEsc(btP(btO.nasil)) + "</dd></div>";
    }
  }
  var btRows = "";
  var btSatir = Array.isArray(bt.satirlar) ? bt.satirlar : [];
  for (var ri = 0; ri < btSatir.length; ri++) {
    var btS = btSatir[ri] || {};
    var btBed = btBedenAd(btS.beden);
    if (!btBed) { continue; }
    var btIdx = BT_SIRA.indexOf(btBed);
    if (btAr && btIdx > -1 && (btIdx < btAr.bas || btIdx > btAr.son)) { continue; }
    var btBulDeger = btBul ? btDeger(btS[btBul]) : null;
    btRows += '<tr data-bt-beden="' + btEsc(btBed) + '"' +
      (btBulDeger ? ' data-bt-min="' + btBulDeger.min + '" data-bt-max="' + btBulDeger.max + '"' : "") +
      '><th scope="row">' + btEsc(btS.beden) + "</th>";
    for (var ci = 0; ci < btOl.length; ci++) {
      var btA = btOl[ci].anahtar;
      if (btOl[ci].tip === "metin") { btRows += "<td>" + btEsc(btP(btS[btA]) || "–") + "</td>"; continue; }
      var btV = btDeger(btS[btA]);
      btRows += btV
        ? '<td data-bt-cm="' + btEsc(btV.cm) + '" data-bt-in="' + btEsc(btV.inc) + '"><bdi dir="ltr">' + btEsc(btBirim === "in" ? btV.inc : btV.cm) + "</bdi></td>"
        : "<td>–</td>";
    }
    btRows += "</tr>";
  }
  if (!btRows) { continue; }
  var btPid = "modulex-bt-{{id}}-p-" + btKey;
  var btAd = btP(bt.ad) || btP(btD.title);
  var btIlk = btSayac === 0;
  btTabs += '<button type="button" role="tab" class="modulexBtTab" id="' + btPid + '-tab" aria-controls="' + btPid + '" aria-selected="' + (btIlk ? "true" : "false") + '"' + (btIlk ? "" : ' tabindex="-1"') + ">" + btEsc(btAd) + "</button>";
  btPanels += '<div class="modulexBtPanel" role="tabpanel" id="' + btPid + '" aria-labelledby="' + btPid + '-tab"' + (btIlk ? "" : " hidden") +
    ' data-bt-bul-ad="' + btEsc(btBulAd) + '">' +
    '<div class="modulexBtScroll" tabindex="0" role="region" aria-label="' + btEsc(btAd + " — " + btP(btD.scrollLabel)) + '">' +
    '<table class="modulexBtTbl"><caption>' + btEsc(btAd) + "</caption><thead><tr>" + btHead + "</tr></thead><tbody>" + btRows + "</tbody></table></div></div>";
  btSayac++;
}

var btGoster = btSayac > 0;
/* Tek tip: sekme cubugu basilmaz (role=tablist tek sekmeyle anlamsiz); panel yine role=tabpanel degil duz bolum olur */
if (btSayac === 1) {
  btTabs = "";
  btPanels = btPanels.replace(' role="tabpanel"', "").replace(/ aria-labelledby="[^"]*"/, "");
} else if (btSayac > 1) {
  btTabs = '<div class="modulexBtTabs" role="tablist" aria-label="' + btEsc(btP(btD.tabsLabel)) + '">' + btTabs + "</div>";
}
var btUnitSw = "";
if (btGoster && btTrue(btD.birimAnahtari, true)) {
  btUnitSw = '<div class="modulexBtUnits" role="group" aria-label="' + btEsc(btP(btD.unitLabel)) + '">' +
    '<button type="button" class="modulexBtU" data-bt-birim="cm" aria-pressed="' + (btBirim === "cm") + '">' + btEsc(btCm) + "</button>" +
    '<button type="button" class="modulexBtU" data-bt-birim="in" aria-pressed="' + (btBirim === "in") + '">' + btEsc(btIn) + "</button></div>";
}
var btRange = btAr ? '<p class="modulexBtRange">' + btEsc(btP(btD.rangeText)) + " <strong>" + btEsc(btAr.metin) + "</strong></p>" : "";
var btFinder = "";
if (btGoster && btTrue(btD.bedenBul, true)) {
  btFinder = '<form class="modulexBtFind" data-bt-bul novalidate><span class="modulexBtFindT">' + btEsc(btP(btD.finderTitle)) + "</span>" +
    '<label class="modulexBtFindL"><span data-bt-bul-et>' + btEsc(btP(btD.finderLabel)) + "</span> " +
    '<span class="modulexBtFindIn"><input type="number" inputmode="decimal" min="1" max="300" step="0.5" data-bt-bul-deger> <span data-bt-birim-et>' + btEsc(btBirim === "in" ? btIn : btCm) + "</span></span></label>" +
    '<button type="submit" class="modulexBtFindB">' + btEsc(btP(btD.finderBtn)) + "</button>" +
    '<p class="modulexBtFindR" role="status" aria-live="polite" data-bt-bul-sonuc></p></form>';
}
if (btGuide) {
  btGuide = '<details class="modulexBtGuide"><summary>' + btEsc(btP(btD.measureTitle)) + "</summary><dl>" + btGuide + "</dl></details>";
}
var btAcilir = String(btD.gorunum || "bolum").toLowerCase() === "acilir";

var btRoot = ' id="modulex-bt-{{id}}" data-bt-kok="1" data-bt-varsayilan="' + btBirim + '"' +
  ' data-bt-cm-et="' + btEsc(btCm) + '" data-bt-in-et="' + btEsc(btIn) + '"' +
  ' data-bt-t-sonuc="' + btEsc(btP(btD.finderResult)) + '" data-bt-t-yok="' + btEsc(btP(btD.finderNone)) + '" data-bt-t-bos="' + btEsc(btP(btD.finderEmpty)) + '"' +
  (btGoster ? "" : " hidden");
var btIc = btGoster ? (btRange + btTabs + btUnitSw + btPanels + btFinder + btGuide) : "";
html = html.replace(/\{\{btRoot\}\}/g, function () { return btRoot; });
html = html.replace(/\{\{btBody\}\}/g, function () { return btIc; });
html = html.replace(/\{\{btAcOn\}\}/g, function () { return btAcilir ? '<details class="modulexBtAc"><summary class="modulexBtAcS">' + btEsc(btP(btD.openText)) + "</summary>" : ""; });
html = html.replace(/\{\{btAcSon\}\}/g, function () { return btAcilir ? "</details>" : ""; });
