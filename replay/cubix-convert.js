// CubiX web replay viewer: turns a game replay (.cubixreplay = gzip JSON, 100+ MB unpacked) into the compact .cxw
// container inside the browser, so a player can drop the file from the game straight onto the page.
// Same format as tools/cubix2web.js (keep both in sync). Runs in a Web Worker so the page stays alive.
//
//   window.cubixConvert(arrayBuffer, onStatus) -> Promise<ArrayBuffer>   (.cxw passes through unchanged)
//   window.cubixInstallConverter()  wraps window.cubixDeliver (set later by Unity) so every opened file goes through it.
(function () {
  'use strict';

  // ---- worker body: everything inside is self-contained (it is stringified into a Blob) -----------------------
  function workerMain() {
    var F_VISIBLE = 1, F_COLOR = 2, F_LOOP = 4, F_WORLD = 8, F_LINE = 16, F_MATERIAL = 32, F_WIDTH = 64, F_HASCOLORFLAG = 128;

    function Writer() { this.buf = new Uint8Array(1 << 20); this.view = new DataView(this.buf.buffer); this.pos = 0; }
    Writer.prototype.ensure = function (n) {
      if (this.pos + n <= this.buf.length) return;
      var nb = new Uint8Array(Math.max(this.buf.length * 2, this.pos + n));
      nb.set(this.buf.subarray(0, this.pos)); this.buf = nb; this.view = new DataView(nb.buffer);
    };
    Writer.prototype.u8 = function (v) { this.ensure(1); this.buf[this.pos++] = v; };
    Writer.prototype.u32 = function (v) { this.ensure(4); this.view.setUint32(this.pos, v >>> 0, true); this.pos += 4; };
    Writer.prototype.f32 = function (v) { this.ensure(4); this.view.setFloat32(this.pos, v, true); this.pos += 4; };
    Writer.prototype.varint = function (v) { this.ensure(5); while (v >= 0x80) { this.buf[this.pos++] = (v & 0x7f) | 0x80; v = Math.floor(v / 128); } this.buf[this.pos++] = v; };
    Writer.prototype.bytes = function (b) { this.ensure(b.length); this.buf.set(b, this.pos); this.pos += b.length; };
    Writer.prototype.result = function () { return this.buf.subarray(0, this.pos); };

    function encode(d) {
      var strings = [], index = new Map();
      function sid(s) { s = s || ''; var i = index.get(s); if (i === undefined) { i = strings.length; strings.push(s); index.set(s, i); } return i; }
      var tf = d.transformFrames || [], vis = d.visuals || [];
      var body = new Writer(), i, f;
      body.u32(tf.length);
      for (i = 0; i < tf.length; i++) {
        f = tf[i];
        body.f32(f.time); body.varint(sid(f.objectId));
        body.f32(f.position.x); body.f32(f.position.y); body.f32(f.position.z);
        body.f32(f.eulerRotation.x); body.f32(f.eulerRotation.y); body.f32(f.eulerRotation.z);
      }
      body.u32(vis.length);
      for (i = 0; i < vis.length; i++) {
        f = vis[i];
        body.f32(f.time); body.varint(sid(f.objectId)); body.varint(sid(f.path));
        body.f32(f.position.x); body.f32(f.position.y); body.f32(f.position.z);
        body.f32(f.rotation.x); body.f32(f.rotation.y); body.f32(f.rotation.z);
        body.f32(f.scale.x); body.f32(f.scale.y); body.f32(f.scale.z);
        var line = f.line && f.line.length ? f.line : null;
        var flags = 0;
        if (f.visible) flags |= F_VISIBLE;
        if (f.hasColor) flags |= F_HASCOLORFLAG;
        if (f.color && (f.color.r || f.color.g || f.color.b || f.color.a)) flags |= F_COLOR;
        if (f.lineLoop) flags |= F_LOOP;
        if (f.worldPose) flags |= F_WORLD;
        if (line) flags |= F_LINE;
        if (f.material) flags |= F_MATERIAL;
        if (f.lineWidth) flags |= F_WIDTH;
        body.u8(flags);
        if (flags & F_COLOR) { body.f32(f.color.r); body.f32(f.color.g); body.f32(f.color.b); body.f32(f.color.a); }
        if (flags & F_WIDTH) body.f32(f.lineWidth);
        if (line) { body.u8(line.length); for (var k = 0; k < line.length; k++) { body.f32(line[k].x); body.f32(line[k].y); body.f32(line[k].z); } }
        if (flags & F_MATERIAL) body.varint(sid(f.material));
      }
      var meta = {}; for (var key in d) if (key !== 'transformFrames' && key !== 'visuals') meta[key] = d[key];
      var enc = new TextEncoder();
      var metaBytes = enc.encode(JSON.stringify(meta));
      var head = new Writer();
      head.bytes(enc.encode('CXW1'));
      head.u32(metaBytes.length); head.bytes(metaBytes);
      head.u32(strings.length);
      for (i = 0; i < strings.length; i++) { var b = enc.encode(strings[i]); head.varint(b.length); head.bytes(b); }
      var h = head.result(), bd = body.result(), out = new Uint8Array(h.length + bd.length);
      out.set(h, 0); out.set(bd, h.length);
      return out;
    }

    async function gunzip(bytes) {
      var stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
      return new Uint8Array(await new Response(stream).arrayBuffer());
    }

    function isCxw(b) { return b.length > 4 && b[0] === 0x43 && b[1] === 0x58 && b[2] === 0x57 && b[3] === 0x31; }

    self.onmessage = async function (e) {
      try {
        var bytes = new Uint8Array(e.data);
        self.postMessage({ status: 'Распаковываю реплей…' });
        if (bytes.length > 2 && bytes[0] === 0x1f && bytes[1] === 0x8b) bytes = await gunzip(bytes);
        if (isCxw(bytes)) { var same = bytes.slice().buffer; self.postMessage({ done: same }, [same]); return; }
        var first = 0; while (first < bytes.length && bytes[first] <= 32) first++;
        if (bytes[first] !== 0x7b) throw new Error('Это не файл реплея CubiX.');
        self.postMessage({ status: 'Читаю реплей (' + Math.round(bytes.length / 1048576) + ' МБ)…' });
        var d = JSON.parse(new TextDecoder('utf-8').decode(bytes));
        bytes = null;
        self.postMessage({ status: 'Сжимаю для просмотра…' });
        var out = encode(d);
        var buf = out.buffer.slice(out.byteOffset, out.byteOffset + out.byteLength);
        self.postMessage({ done: buf }, [buf]);
      } catch (err) {
        self.postMessage({ error: (err && err.message) || String(err) });
      }
    };
  }

  // ---- page side --------------------------------------------------------------------------------------------
  var workerUrl = null;

  function cubixConvert(arrayBuffer, onStatus) {
    return new Promise(function (resolve, reject) {
      if (!window.Worker || typeof DecompressionStream === 'undefined') {
        reject(new Error('Браузер слишком старый для открытия .cubixreplay. Обнови браузер или открой готовый .cxw.'));
        return;
      }
      if (!workerUrl) workerUrl = URL.createObjectURL(new Blob(['(' + workerMain.toString() + ')();'], { type: 'text/javascript' }));
      var worker = new Worker(workerUrl);
      worker.onmessage = function (e) {
        if (e.data.status) { if (onStatus) onStatus(e.data.status); return; }
        worker.terminate();
        if (e.data.error) reject(new Error(e.data.error)); else resolve(e.data.done);
      };
      worker.onerror = function (e) { worker.terminate(); reject(new Error(e.message || 'Ошибка конвертации')); };
      worker.postMessage(arrayBuffer, [arrayBuffer]);
    });
  }

  // Unity's jslib assigns window.cubixDeliver when the scene starts; this setter wraps whatever it assigns.
  function cubixInstallConverter(showStatus, showError) {
    var inner = null;
    var wrapped = function (arrayBuffer) {
      if (!inner) return;
      var busyHint = showStatus || function () {};
      cubixConvert(arrayBuffer, busyHint).then(function (converted) { busyHint(''); inner(converted); })
        .catch(function (err) { busyHint(''); (showError || alert)(err.message || String(err)); });
    };
    Object.defineProperty(window, 'cubixDeliver', { configurable: true, get: function () { return wrapped; }, set: function (fn) { inner = fn; } });
  }

  window.cubixConvert = cubixConvert;
  window.cubixInstallConverter = cubixInstallConverter;
  if (typeof module !== 'undefined') module.exports = { workerSource: workerMain.toString() };
})();
