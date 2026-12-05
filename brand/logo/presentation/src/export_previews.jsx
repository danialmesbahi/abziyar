// Exports every slide of the open Abziyar logo presentation as a PNG preview and the whole deck as one PDF, then closes it.
#target illustrator
(function () {
  var base = '/Users/danial/Documents/Project/Shrimp/brand/logo/presentation/';
  var doc = app.activeDocument, dir = new Folder(base + 'preview');
  if (!dir.exists) dir.create();
  var out = [];
  for (var i = 0; i < doc.artboards.length; i++) {
    doc.artboards.setActiveArtboardIndex(i);
    var o = new ExportOptionsPNG24(); o.artBoardClipping = true; o.antiAliasing = true; o.transparency = false;
    o.horizontalScale = o.verticalScale = 50;
    var n = (i < 9 ? '0' : '') + (i + 1);
    var f = new File(dir + '/slide-' + n + '.png'); doc.exportFile(f, ExportType.PNG24, o); out.push(f.name);
  }
  var names = []; for (var j = 0; j < doc.layers.length; j++) names.push(doc.layers[j].name);
  var boards = []; for (var b = 0; b < doc.artboards.length; b++) boards.push(doc.artboards[b].name);
  var p = new PDFSaveOptions(); p.compatibility = PDFCompatibility.ACROBAT7; p.preserveEditability = false; p.viewAfterSaving = false;
  doc.saveAs(new File(base + 'abziyar-logo-presentation.pdf'), p);
  var r = 'exported ' + out.join(',') + ' | pdf saved | artboards: ' + boards.join(' / ') + ' | layers: ' + names.length;
  doc.close(SaveOptions.DONOTSAVECHANGES);
  return r;
})();
