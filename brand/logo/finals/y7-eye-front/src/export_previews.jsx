// Exports every artboard of the open Abziyar y7 eye-high master as PNG previews, then closes it.
#target illustrator
(function () {
  var doc = app.activeDocument, dir = new Folder('/Users/danial/Documents/Project/Shrimp/brand/logo/finals/y7-eye-front/ai-preview');
  if (!dir.exists) dir.create();
  var out = [];
  for (var i = 0; i < doc.artboards.length; i++) {
    doc.artboards.setActiveArtboardIndex(i);
    var o = new ExportOptionsPNG24(); o.artBoardClipping = true; o.antiAliasing = true; o.transparency = false;
    o.horizontalScale = o.verticalScale = (i == 0 ? 150 : 50);
    var f = new File(dir + '/artboard-' + (i + 1) + '.png'); doc.exportFile(f, ExportType.PNG24, o); out.push(f.name);
  }
  var names = []; for (var j = 0; j < doc.layers.length; j++) names.push(doc.layers[j].name);
  var r = 'exported ' + out.join(',') + ' | layers: ' + names.join(' / ') + ' | file ' + doc.fullName;
  doc.close(SaveOptions.DONOTSAVECHANGES);
  return r;
})();
