/*
 * sepet-widget-2 — yalniz sunucu tarafi (render, new Function(html, json, path, fsSync)).
 * HTML oldugu gibi gecer. Tarayici kodu (sepet API'si, olaylar) index.html <script>'indedir.
 */
if (typeof html !== "undefined") {
  html = html;
}

/* 3 Ara 2026 (kırık taraması #3, g-20261203-9dd0): «Sepete Git» data-cart-url okuyordu ama render bu özniteliği hiç basmıyordu →
   istemci «/sepetim/» (dil öneksiz) adresine gidiyordu → 404. desing.cartUrl (yoksa sepetim) dil önekli tam yol olarak köke yazılır. */
if (typeof html === "string" && typeof wxLangInternalHref === "function") {
  var sw2Slug = String((json && json.desing && json.desing.cartUrl) || "sepetim").replace(/^\/+|\/+$/g, "");
  if (/^[a-zA-Z0-9_\/-]+$/.test(sw2Slug)) {
    var sw2Href = String(wxLangInternalHref(sw2Slug)).replace(/["'<>\\]/g, "");
    html = html.replace('<div id="sw2Root" class="sw2-widget"', function () { return '<div id="sw2Root" class="sw2-widget" data-cart-url="' + sw2Href + '"'; });
  }
}
