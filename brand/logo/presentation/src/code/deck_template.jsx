// Abziyar logo presentation: builds the native Illustrator file (one artboard and one layer per slide).
// All text is already outlined, so no fonts are needed. Run in Illustrator: File > Scripts > Other Script...,
// or via AppleScript "do javascript". Present it with View > Presentation Mode.
#target illustrator
(function () {
  var D = /*DATA*/null;
  app.userInteractionLevel = UserInteractionLevel.DONTDISPLAYALERTS;
  var doc = app.documents.add(DocumentColorSpace.RGB, D.W, D.H);
  app.coordinateSystem = CoordinateSystem.DOCUMENTCOORDINATESYSTEM;
  var r0 = doc.artboards[0].artboardRect, L0 = r0[0], T0 = r0[1];
  function X(x) { return L0 + x; }
  function Y(y) { return T0 - y; }
  // ---- colours: brand colours as global swatches, the rest as plain RGB
  var col = {};
  for (var k in D.colors) {
    var c = new RGBColor(); c.red = D.colors[k][0]; c.green = D.colors[k][1]; c.blue = D.colors[k][2];
    if (D.swatch[k]) {
      var sp = doc.spots.add(); sp.name = D.swatch[k]; sp.colorType = ColorModel.PROCESS; sp.color = c;
      var sc = new SpotColor(); sc.spot = sp; sc.tint = 100; col[k] = sc;
    } else col[k] = c;
  }
  // ---- artboards (slide order = presentation order)
  doc.artboards[0].artboardRect = [X(D.boards[0].rect[0]), Y(D.boards[0].rect[1]), X(D.boards[0].rect[2]), Y(D.boards[0].rect[3])];
  doc.artboards[0].name = D.boards[0].name;
  for (var b = 1; b < D.boards.length; b++) {
    var q = D.boards[b].rect; var ab = doc.artboards.add([X(q[0]), Y(q[1]), X(q[2]), Y(q[3])]); ab.name = D.boards[b].name;
  }
  // ---- drawing
  function setPath(pi, s) {
    var pts = [];
    for (var i = 0; i < s.n.length; i++) pts.push([X(s.n[i][0][0]), Y(s.n[i][0][1])]);
    pi.setEntirePath(pts);
    for (var j = 0; j < s.n.length; j++) {
      var pp = pi.pathPoints[j], nd = s.n[j];
      if (nd.length == 1) nd = [nd[0], nd[0], nd[0]];
      pp.leftDirection = [X(nd[1][0]), Y(nd[1][1])];
      pp.rightDirection = [X(nd[2][0]), Y(nd[2][1])];
      pp.pointType = PointType.CORNER;   // exact handles; never let Illustrator re-balance them
    }
    pi.closed = s.closed;
  }
  function style(pi, it) {
    if (it.fill) { pi.filled = true; pi.fillColor = col[it.fill]; } else pi.filled = false;
    if (it.stroke) {
      pi.stroked = true; pi.strokeColor = col[it.stroke]; pi.strokeWidth = it.sw;
      if (it.dash) pi.strokeDashes = it.dash;
      if (it.cap) { pi.strokeCap = StrokeCap.ROUNDENDCAP; pi.strokeJoin = StrokeJoin.ROUNDENDJOIN; }
    } else pi.stroked = false;
  }
  function drawPath(container, it) {
    var item;
    if (it.sub.length > 1) {
      item = container.compoundPathItems.add();
      for (var i = 0; i < it.sub.length; i++) { var p = item.pathItems.add(); setPath(p, it.sub[i]); }
      for (var j = 0; j < item.pathItems.length; j++) { style(item.pathItems[j], it); if (it.nz) item.pathItems[j].evenodd = false; if (it.eo) item.pathItems[j].evenodd = true; }
    } else { item = container.pathItems.add(); setPath(item, it.sub[0]); style(item, it); }
    if (it.op < 1) item.opacity = it.op * 100;
    if (it.name) item.name = it.name;
    if (it.lock) item.locked = true;
    return item;
  }
  function drawImage(container, it) {
    var pi = container.placedItems.add();
    pi.file = new File(it.mac);
    pi.width = it.w; pi.height = it.h; pi.position = [X(it.x), Y(it.y)];
    pi.embed();                                   // the .ai keeps its own copy of the picture
    return null;
  }
  function draw(container, it) {
    if (it.k == 'p') return drawPath(container, it);
    if (it.k == 'i') return drawImage(container, it);
    var gr = container.groupItems.add(); gr.name = it.name;
    for (var i = 0; i < it.items.length; i++) draw(gr, it.items[i]);
    if (it.k == 'c') {
      var cp = drawPath(gr, { k: 'p', sub: it.clip, fill: null, stroke: null, sw: 0, op: 1, name: 'clip', eo: false, nz: false });
      cp.move(gr, ElementPlacement.PLACEATBEGINNING);
      gr.clipped = true;
    }
    return gr;
  }
  // slide layers: the first slide ends on top of the layers panel
  var made = [];
  function addLayer(l) {
    var lay = doc.layers.add(); lay.name = l.name;
    for (var i = 0; i < l.items.length; i++) draw(lay, l.items[i]);
    return lay;
  }
  var labLayer = addLayer(D.labels);
  for (var s = D.layers.length - 1; s >= 0; s--) made.push(addLayer(D.layers[s]));
  for (var e = doc.layers.length - 1; e >= 0; e--) { var ly = doc.layers[e]; if (ly.pageItems.length == 0 && ly.layers.length == 0) ly.remove(); }
  labLayer.locked = true;
  doc.artboards.setActiveArtboardIndex(0);
  var opt = new IllustratorSaveOptions(); opt.pdfCompatible = true; opt.embedICCProfile = true; opt.compressed = true;
  doc.saveAs(new File(D.out), opt);
  return 'OK ' + D.out + ' layers=' + doc.layers.length + ' artboards=' + doc.artboards.length + ' placed=' + doc.placedItems.length + ' raster=' + doc.rasterItems.length;
})();
