/* RameshVerse centre watermark
   (c) 2026 Ramesh. All rights reserved.
   Put in /libraries/ and add before </body> on any page:
   <script src="/libraries/watermark-center.js"></script> */
(function () {
  var TEXT = 'rameshverse.com';
  var OPACITY = 0.02;      // 0.03 = 3 percent
  var SIZE = 5;           // font size, px
  var SPACING = 1;         // letter spacing, px

  function add() {
    if (document.getElementById('rv-mark')) return;

    // hide the page's old bottom watermark, so it does not show twice
    ['watermark', 'credit'].forEach(function (id) {
      var old = document.getElementById(id);
      if (old && old.textContent.trim().toLowerCase() === TEXT) {
        old.style.setProperty('display', 'none', 'important');
      }
    });

    var el = document.createElement('div');
    el.id = 'rv-mark';
    el.textContent = TEXT;
    el.setAttribute('aria-hidden', 'true');
    el.style.cssText =
      'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);' +
      'z-index:2147483000;pointer-events:none;user-select:none;white-space:nowrap;' +
      'margin:0;padding:0;color:#fff;font-family:"Space Mono",monospace;line-height:1.4;' +
      'font-size:' + SIZE + 'px;letter-spacing:' + SPACING + 'px;opacity:' + OPACITY + ';';
    document.body.appendChild(el);
  }

  if (document.body) add();
  else document.addEventListener('DOMContentLoaded', add);
})();
