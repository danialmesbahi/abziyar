// Abziyar mark: builds the layered native Illustrator master (.ai) from exact golden-ladder geometry.
// Run in Illustrator: File > Scripts > Other Script..., or via AppleScript "do javascript".
#target illustrator
(function () {
  var D = /*DATA*/null;
  var OUT = (typeof ABZ_OUT !== 'undefined') ? ABZ_OUT : '/Users/danial/Documents/Project/Shrimp/brand/logo/master/abziyar-mark-master.ai';
  app.userInteractionLevel = UserInteractionLevel.DONTDISPLAYALERTS;
  var doc = app.documents.add(DocumentColorSpace.RGB, D.W, D.H);
  app.coordinateSystem = CoordinateSystem.DOCUMENTCOORDINATESYSTEM;
  var r0 = doc.artboards[0].artboardRect, L0 = r0[0], T0 = r0[1];
  function X(x) { return L0 + x; }
  function Y(y) { return T0 - y; }
  // ---- brand colours as global swatches ----
  var col = {};
  for (var k in D.colors) {
    var c = new RGBColor(); c.red = D.colors[k][0]; c.green = D.colors[k][1]; c.blue = D.colors[k][2];
    if (D.swatch[k]) {
      var sp = doc.spots.add(); sp.name = D.swatch[k]; sp.colorType = ColorModel.PROCESS; sp.color = c;
      var sc = new SpotColor(); sc.spot = sp; sc.tint = 100; col[k] = sc;
    } else col[k] = c;
  }
  // ---- artboards ----
  doc.artboards[0].name = D.boards[0].name;
  for (var b = 1; b < D.boards.length; b++) {
    var q = D.boards[b].rect; var ab = doc.artboards.add([X(q[0]), Y(q[1]), X(q[2]), Y(q[3])]); ab.name = D.boards[b].name;
  }
  // ---- fonts ----
  function font(names) { for (var i = 0; i < names.length; i++) { try { return app.textFonts.getByName(names[i]); } catch (e) {} } return null; }
  var fReg = font(['Inter-Regular', 'Inter-Medium', 'HelveticaNeue', 'Helvetica', 'MyriadPro-Regular']);
  var fBold = font(['Inter-Bold', 'Inter-SemiBold', 'HelveticaNeue-Bold', 'Helvetica-Bold', 'MyriadPro-Bold']);
  // ---- drawing ----
  function setPath(pi, s) {
    var pts = [];
    for (var i = 0; i < s.n.length; i++) pts.push([X(s.n[i][0][0]), Y(s.n[i][0][1])]);
    pi.setEntirePath(pts);
    for (var j = 0; j < s.n.length; j++) {
      var pp = pi.pathPoints[j], nd = s.n[j];
      pp.leftDirection = [X(nd[1][0]), Y(nd[1][1])];
      pp.rightDirection = [X(nd[2][0]), Y(nd[2][1])];
      pp.pointType = PointType.CORNER;   // exact handles from true arcs; never let Illustrator re-balance them
    }
    pi.closed = s.closed;
  }
  function style(pi, it) {
    if (it.fill) { pi.filled = true; pi.fillColor = col[it.fill]; } else pi.filled = false;
    if (it.stroke) { pi.stroked = true; pi.strokeColor = col[it.stroke]; pi.strokeWidth = it.sw; if (it.dash) pi.strokeDashes = it.dash; } else pi.stroked = false;
  }
  function drawPath(container, it) {
    var item;
    if (it.sub.length > 1) {
      item = container.compoundPathItems.add();
      for (var i = 0; i < it.sub.length; i++) { var p = item.pathItems.add(); setPath(p, it.sub[i]); }
      for (var j = 0; j < item.pathItems.length; j++) style(item.pathItems[j], it);
    } else { item = container.pathItems.add(); setPath(item, it.sub[0]); style(item, it); }
    if (it.nz && it.sub.length > 1) for (var z = 0; z < item.pathItems.length; z++) item.pathItems[z].evenodd = false;   // outlined Persian text: non-zero fill like the font
    if (it.op < 1) item.opacity = it.op * 100;
    if (it.name) item.name = it.name;
    return item;
  }
  function drawText(container, it) {
    var tf = container.textFrames.pointText([X(it.x), Y(it.y)]);
    tf.contents = it.s;
    var a = tf.textRange.characterAttributes; a.size = it.size; a.fillColor = col[it.fill];
    var f = it.bold ? fBold : fReg; if (f) a.textFont = f;
    tf.name = it.s.substr(0, 40);
    return tf;
  }
  function build(parentLayers, l) {
    var lay = parentLayers.add(); lay.name = l.name;
    for (var i = 0; i < l.items.length; i++) { var it = l.items[i]; if (it.k == 'p') drawPath(lay, it); else drawText(lay, it); }
    // guide layers of the master sheet are clipped to artboard 01, so their big circles never spill onto artboards 2-7
    if (l.clip && l.items.length) {
      var gr = lay.groupItems.add(); gr.name = 'clipped to artboard 01';
      for (var n = lay.pageItems.length - 1; n >= 1; n--) lay.pageItems[n].move(gr, ElementPlacement.PLACEATBEGINNING);
      var cr = gr.pathItems.rectangle(Y(0), X(0), D.W, D.H); cr.move(gr, ElementPlacement.PLACEATBEGINNING);
      gr.clipped = true;
    }
    // sub-layers: add in reverse so the first one ends on top (Illustrator adds new layers at the top)
    for (var s = l.subs.length - 1; s >= 0; s--) build(lay.layers, l.subs[s]);
    return lay;
  }
  var made = [];
  for (var i = 0; i < D.layers.length; i++) made.push([build(doc.layers, D.layers[i]), D.layers[i]]);
  // remove the default empty layer
  for (var e = doc.layers.length - 1; e >= 0; e--) { var ly = doc.layers[e]; if (ly.pageItems.length == 0 && ly.layers.length == 0) ly.remove(); }
  // lock / hide after drawing
  function finish(lay, l) {
    for (var s = 0; s < l.subs.length; s++) finish(lay.layers.getByName(l.subs[s].name), l.subs[s]);
    lay.locked = l.locked; lay.visible = l.visible;
  }
  for (var m = 0; m < made.length; m++) finish(made[m][0], made[m][1]);
  doc.artboards.setActiveArtboardIndex(0);
  var opt = new IllustratorSaveOptions(); opt.pdfCompatible = true; opt.embedICCProfile = true; opt.compressed = true;
  doc.saveAs(new File(OUT), opt);
  return 'OK ' + OUT + ' layers=' + doc.layers.length + ' artboards=' + doc.artboards.length;
})();
