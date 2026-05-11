/* Browser Fingerprint Collector
 * Thu thập tất cả thông tin có thể đọc được từ JavaScript trong trình duyệt.
 * Mỗi hàm trả về object hoặc giá trị; mọi lỗi đều được bắt và trả về `null` / 'unsupported'.
 */
(function (global) {
  const safe = (fn, fallback = null) => {
    try { const v = fn(); return v === undefined ? fallback : v; }
    catch (_) { return fallback; }
  };

  const sha256Hex = async (str) => {
    if (!global.crypto || !global.crypto.subtle) return null;
    const buf = new TextEncoder().encode(str);
    const hash = await crypto.subtle.digest('SHA-256', buf);
    return Array.from(new Uint8Array(hash))
      .map(b => b.toString(16).padStart(2, '0')).join('');
  };

  // -------- 1. Navigator / App --------
  function getNavigator() {
    const n = global.navigator || {};
    return {
      userAgent: safe(() => n.userAgent),
      appCodeName: safe(() => n.appCodeName),
      appName: safe(() => n.appName),
      appVersion: safe(() => n.appVersion),
      vendor: safe(() => n.vendor),
      vendorSub: safe(() => n.vendorSub),
      product: safe(() => n.product),
      productSub: safe(() => n.productSub),
      platform: safe(() => n.platform),
      language: safe(() => n.language),
      languages: safe(() => n.languages ? Array.from(n.languages) : []),
      onLine: safe(() => n.onLine),
      cookieEnabled: safe(() => n.cookieEnabled),
      doNotTrack: safe(() => n.doNotTrack),
      hardwareConcurrency: safe(() => n.hardwareConcurrency),
      deviceMemory: safe(() => n.deviceMemory, 'unsupported'),
      maxTouchPoints: safe(() => n.maxTouchPoints),
      pdfViewerEnabled: safe(() => n.pdfViewerEnabled),
      webdriver: safe(() => n.webdriver),
      javaEnabled: safe(() => n.javaEnabled && n.javaEnabled()),
    };
  }

  // -------- 2. UA-CH (User Agent Client Hints) --------
  async function getUaClientHints() {
    const uaData = global.navigator && global.navigator.userAgentData;
    if (!uaData) return { supported: false };
    const base = {
      supported: true,
      mobile: uaData.mobile,
      brands: uaData.brands,
      platform: uaData.platform,
    };
    try {
      const high = await uaData.getHighEntropyValues([
        'architecture', 'bitness', 'fullVersionList', 'model',
        'platformVersion', 'uaFullVersion', 'wow64', 'formFactor'
      ]);
      console.log(high);
      return { ...base, ...high };
    } catch (_) {
      return base;
    }
  }

  // -------- 3. Screen / Window --------
  function getScreen() {
    const s = global.screen || {};
    return {
      width: safe(() => s.width),
      height: safe(() => s.height),
      availWidth: safe(() => s.availWidth),
      availHeight: safe(() => s.availHeight),
      availLeft: safe(() => s.availLeft),
      availTop: safe(() => s.availTop),
      colorDepth: safe(() => s.colorDepth),
      pixelDepth: safe(() => s.pixelDepth),
      orientation: safe(() => s.orientation && s.orientation.type),
      devicePixelRatio: safe(() => global.devicePixelRatio),
      innerWidth: safe(() => global.innerWidth),
      innerHeight: safe(() => global.innerHeight),
      outerWidth: safe(() => global.outerWidth),
      outerHeight: safe(() => global.outerHeight),
    };
  }

  // -------- 4. Time / Locale --------
  function getTimeLocale() {
    const dtf = safe(() => Intl.DateTimeFormat().resolvedOptions(), {});
    const now = new Date();
    return {
      timezone: dtf.timeZone || null,
      locale: dtf.locale || null,
      timezoneOffsetMin: now.getTimezoneOffset(),
      currentTime: now.toString(),
      isoTime: now.toISOString(),
    };
  }

  // -------- 5. Network --------
  function getNetwork() {
    const c = global.navigator && (global.navigator.connection || global.navigator.mozConnection || global.navigator.webkitConnection);
    if (!c) return { supported: false };
    return {
      supported: true,
      type: safe(() => c.type),
      effectiveType: safe(() => c.effectiveType),
      downlink: safe(() => c.downlink),
      downlinkMax: safe(() => c.downlinkMax),
      rtt: safe(() => c.rtt),
      saveData: safe(() => c.saveData),
    };
  }

  // -------- 6. Battery --------
  async function getBattery() {
    if (!global.navigator || !global.navigator.getBattery) return { supported: false };
    try {
      const b = await global.navigator.getBattery();
      return {
        supported: true,
        charging: b.charging,
        chargingTime: b.chargingTime,
        dischargingTime: b.dischargingTime,
        level: b.level,
      };
    } catch (_) {
      return { supported: false };
    }
  }

  // -------- 7. Storage estimate --------
  async function getStorage() {
    if (!global.navigator || !global.navigator.storage || !global.navigator.storage.estimate) {
      return { supported: false };
    }
    try {
      const e = await global.navigator.storage.estimate();
      return {
        supported: true,
        quota: e.quota,
        usage: e.usage,
        usageDetails: e.usageDetails || null,
      };
    } catch (_) {
      return { supported: false };
    }
  }

  // -------- 8. Plugins / MimeTypes --------
  function getPlugins() {
    const list = [];
    const p = global.navigator && global.navigator.plugins;
    if (!p) return list;
    for (let i = 0; i < p.length; i++) {
      const pl = p[i];
      list.push({
        name: pl.name,
        filename: pl.filename,
        description: pl.description,
      });
    }
    return list;
  }

  // -------- 9. Canvas fingerprint --------
  async function getCanvas() {
    try {
      const canvas = document.createElement('canvas');
      console.log(canvas.value);
      canvas.width = 280; canvas.height = 60;
      const ctx = canvas.getContext('2d');
      if (!ctx) return { supported: false };
      ctx.textBaseline = 'top';
      ctx.font = "16px 'Arial'";
      ctx.fillStyle = '#f60';
      ctx.fillRect(0, 0, 100, 30);
      ctx.fillStyle = '#069';
      ctx.fillText('Fingerprint 🔍 Cwm fjordbank glyphs vext quiz, 😎', 2, 2);
      ctx.fillStyle = 'rgba(102,204,0,0.7)';
      ctx.fillText('Fingerprint 🔍 Cwm fjordbank glyphs vext quiz, 😎', 4, 17);
      const dataUrl = canvas.toDataURL();
      return {
        supported: true,
        hash: await sha256Hex(dataUrl),
        sample: dataUrl.slice(0, 64) + '…',
      };
    } catch (e) {
      return { supported: false, error: String(e) };
    }
  }

  // -------- 10. WebGL --------
  function getWebGL() {
    const sp = (gl, shader, prec) => {
      try { const f = gl.getShaderPrecisionFormat(shader, prec); return f ? { rangeMin: f.rangeMin, rangeMax: f.rangeMax, precision: f.precision } : null; }
      catch (_) { return null; }
    };
    const gp = (gl, key) => { try { const v = gl.getParameter(key); return (v && typeof v === 'object' && 'length' in v) ? Array.from(v) : v; } catch (_) { return null; } };

    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) return { supported: false };

      const dbg  = gl.getExtension('WEBGL_debug_renderer_info');
      const ani  = gl.getExtension('EXT_texture_filter_anisotropic') || gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic');
      const mdb  = gl.getExtension('WEBGL_draw_buffers');

      const gl2canvas = document.createElement('canvas');
      const gl2 = gl2canvas.getContext('webgl2');

      const webgl_param = {
        // ── colour / depth / stencil bits ──────────────────────────────────
        red_bits:                gp(gl,  gl.RED_BITS),
        green_bits:              gp(gl,  gl.GREEN_BITS),
        blue_bits:               gp(gl,  gl.BLUE_BITS),
        alpha_bits:              gp(gl,  gl.ALPHA_BITS),
        depth_bits:              gp(gl,  gl.DEPTH_BITS),
        stencil_bits:            gp(gl,  gl.STENCIL_BITS),
        subpixel_bits:           gp(gl,  gl.SUBPIXEL_BITS),

        // ── version / shading language (WebGL1) ────────────────────────────
        gl_version:              gp(gl,  gl.VERSION),
        shading_language:        gp(gl,  gl.SHADING_LANGUAGE_VERSION),
        shading_language_version: gp(gl, gl.SHADING_LANGUAGE_VERSION),

        // ── version / shading language (WebGL2) ────────────────────────────
        gl_version2:             gl2 ? gp(gl2, gl2.VERSION)                    : null,
        shading_language2:       gl2 ? gp(gl2, gl2.SHADING_LANGUAGE_VERSION)   : null,
        shading_language_version2: gl2 ? gp(gl2, gl2.SHADING_LANGUAGE_VERSION) : null,

        // ── sample / multisample ────────────────────────────────────────────
        gl_sample:               gp(gl,  gl.SAMPLES),
        sample_buffers:          gp(gl,  gl.SAMPLE_BUFFERS),
        sample_buffers2:         gl2 ? gp(gl2, gl2.SAMPLE_BUFFERS)             : null,
        max_samples:             gl2 ? gp(gl2, gl2.MAX_SAMPLES)                : null,

        // ── texture ─────────────────────────────────────────────────────────
        max_texture_size:        gp(gl,  gl.MAX_TEXTURE_SIZE),
        max_texture_size2:       gl2 ? gp(gl2, gl2.MAX_TEXTURE_SIZE)           : null,
        max_cube_map_texture_size:  gp(gl,  gl.MAX_CUBE_MAP_TEXTURE_SIZE),
        max_cube_map_texture_size2: gl2 ? gp(gl2, gl2.MAX_CUBE_MAP_TEXTURE_SIZE) : null,
        max_3d_texture_size:     gl2 ? gp(gl2, gl2.MAX_3D_TEXTURE_SIZE)        : null,
        max_array_texture_layers: gl2 ? gp(gl2, gl2.MAX_ARRAY_TEXTURE_LAYERS)  : null,
        max_texture_lod_bias:    gl2 ? gp(gl2, gl2.MAX_TEXTURE_LOD_BIAS)       : null,
        max_texture_image_units: gp(gl,  gl.MAX_TEXTURE_IMAGE_UNITS),
        max_texture_image_units2: gl2 ? gp(gl2, gl2.MAX_TEXTURE_IMAGE_UNITS)   : null,
        max_anisotropy:          ani  ? gp(gl, ani.MAX_TEXTURE_MAX_ANISOTROPY_EXT) : null,
        max_texture_max_anisotropy_ext: ani ? gp(gl, ani.MAX_TEXTURE_MAX_ANISOTROPY_EXT) : null,

        // ── viewport / renderbuffer ─────────────────────────────────────────
        max_viewport_dims:       gp(gl,  gl.MAX_VIEWPORT_DIMS),
        max_renderbuffer_size:   gp(gl,  gl.MAX_RENDERBUFFER_SIZE),
        max_render_buffer_size2: gl2 ? gp(gl2, gl2.MAX_RENDERBUFFER_SIZE)      : null,

        // ── draw buffers ────────────────────────────────────────────────────
        max_draw_buffers:        mdb  ? gp(gl, mdb.MAX_DRAW_BUFFERS_WEBGL)     : null,
        max_draw_buffers2:       gl2  ? gp(gl2, gl2.MAX_DRAW_BUFFERS)          : null,
        max_draw_buffers_webgl:  mdb  ? gp(gl, mdb.MAX_DRAW_BUFFERS_WEBGL)     : null,
        max_color_attachments:   gl2  ? gp(gl2, gl2.MAX_COLOR_ATTACHMENTS)     : null,
        max_color_attachments2:  gl2  ? gp(gl2, gl2.MAX_COLOR_ATTACHMENTS)     : null,

        // ── vertex attributes / varying ─────────────────────────────────────
        max_vertex_attribs:      gp(gl,  gl.MAX_VERTEX_ATTRIBS),
        max_vertex_attribs2:     gl2  ? gp(gl2, gl2.MAX_VERTEX_ATTRIBS)        : null,
        max_varying_vectors:     gp(gl,  gl.MAX_VARYING_VECTORS),
        max_varying_vectors2:    gl2  ? gp(gl2, gl2.MAX_VARYING_VECTORS)       : null,
        max_varying_components:  gl2  ? gp(gl2, gl2.MAX_VARYING_COMPONENTS)    : null,

        // ── vertex uniforms ─────────────────────────────────────────────────
        max_vertex_uniform_vectors:   gp(gl,  gl.MAX_VERTEX_UNIFORM_VECTORS),
        max_vertex_uniform_vectors2:  gl2 ? gp(gl2, gl2.MAX_VERTEX_UNIFORM_VECTORS)  : null,
        max_vertex_uniform_components: gl2 ? gp(gl2, gl2.MAX_VERTEX_UNIFORM_COMPONENTS) : null,
        max_vertex_uniform_blocks:    gl2 ? gp(gl2, gl2.MAX_VERTEX_UNIFORM_BLOCKS)   : null,
        max_vertex_output_components: gl2 ? gp(gl2, gl2.MAX_VERTEX_OUTPUT_COMPONENTS) : null,

        // ── vertex texture ──────────────────────────────────────────────────
        max_vertex_texture_image_units:  gp(gl,  gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS),
        max_vertext_exture_image_units2: gl2 ? gp(gl2, gl2.MAX_VERTEX_TEXTURE_IMAGE_UNITS) : null,

        // ── fragment uniforms ───────────────────────────────────────────────
        max_fragment_uniform_vectors:   gp(gl,  gl.MAX_FRAGMENT_UNIFORM_VECTORS),
        max_fragment_uniform_vectors2:  gl2 ? gp(gl2, gl2.MAX_FRAGMENT_UNIFORM_VECTORS)   : null,
        max_fragment_uniform_components: gl2 ? gp(gl2, gl2.MAX_FRAGMENT_UNIFORM_COMPONENTS) : null,
        max_fragment_uniform_blocks:    gl2 ? gp(gl2, gl2.MAX_FRAGMENT_UNIFORM_BLOCKS)    : null,
        max_fragment_input_components:  gl2 ? gp(gl2, gl2.MAX_FRAGMENT_INPUT_COMPONENTS)  : null,

        // ── combined ────────────────────────────────────────────────────────
        max_combined_texture_image_units:  gp(gl,  gl.MAX_COMBINED_TEXTURE_IMAGE_UNITS),
        max_combined_texture_image_units2: gl2 ? gp(gl2, gl2.MAX_COMBINED_TEXTURE_IMAGE_UNITS) : null,
        max_combined_uniform_blocks:       gl2 ? gp(gl2, gl2.MAX_COMBINED_UNIFORM_BLOCKS)      : null,
        max_combined_vertex_uniform_components:   gl2 ? gp(gl2, gl2.MAX_COMBINED_VERTEX_UNIFORM_COMPONENTS)   : null,
        max_combined_fragment_uniform_components: gl2 ? gp(gl2, gl2.MAX_COMBINED_FRAGMENT_UNIFORM_COMPONENTS) : null,

        // ── uniform buffer (WebGL2) ─────────────────────────────────────────
        max_uniform_block_size:        gl2 ? gp(gl2, gl2.MAX_UNIFORM_BLOCK_SIZE)         : null,
        max_uniform_buffer_bindings:   gl2 ? gp(gl2, gl2.MAX_UNIFORM_BUFFER_BINDINGS)    : null,
        uniform_buffer_offset_alignment: gl2 ? gp(gl2, gl2.UNIFORM_BUFFER_OFFSET_ALIGNMENT) : null,

        // ── elements / indices ──────────────────────────────────────────────
        max_elements_indices:  gl2 ? gp(gl2, gl2.MAX_ELEMENTS_INDICES)  : null,
        max_elements_vertices: gl2 ? gp(gl2, gl2.MAX_ELEMENTS_VERTICES) : null,
        max_element_index:     gl2 ? gp(gl2, gl2.MAX_ELEMENT_INDEX)     : null,

        // ── transform feedback (WebGL2) ─────────────────────────────────────
        max_transform_feedback_separate_attribs:      gl2 ? gp(gl2, gl2.MAX_TRANSFORM_FEEDBACK_SEPARATE_ATTRIBS)      : null,
        max_transform_feedback_separate_components:   gl2 ? gp(gl2, gl2.MAX_TRANSFORM_FEEDBACK_SEPARATE_COMPONENTS)   : null,
        max_transform_feedback_interleaved_components: gl2 ? gp(gl2, gl2.MAX_TRANSFORM_FEEDBACK_INTERLEAVED_COMPONENTS) : null,

        // ── texel offset ────────────────────────────────────────────────────
        max_program_texel_offset: gl2 ? gp(gl2, gl2.MAX_PROGRAM_TEXEL_OFFSET) : null,
        min_program_texel_offset: gl2 ? gp(gl2, gl2.MIN_PROGRAM_TEXEL_OFFSET) : null,

        // ── server wait timeout ─────────────────────────────────────────────
        max_server_wait_timeout: gl2 ? gp(gl2, gl2.MAX_SERVER_WAIT_TIMEOUT) : null,

        // ── aliased range ───────────────────────────────────────────────────
        aliased_line_width_range:  gp(gl,  gl.ALIASED_LINE_WIDTH_RANGE),
        aliased_line_width_range2: gl2 ? gp(gl2, gl2.ALIASED_LINE_WIDTH_RANGE)  : null,
        aliased_point_size_range:  gp(gl,  gl.ALIASED_POINT_SIZE_RANGE),
        aliased_point_size_range2: gl2 ? gp(gl2, gl2.ALIASED_POINT_SIZE_RANGE)  : null,

        // ── stencil masks ───────────────────────────────────────────────────
        stencil_writemask:        gp(gl,  gl.STENCIL_WRITEMASK),
        stencil_writemask2:       gl2 ? gp(gl2, gl2.STENCIL_WRITEMASK)        : null,
        stencil_value_mask:       gp(gl,  gl.STENCIL_VALUE_MASK),
        stencil_value_mask2:      gl2 ? gp(gl2, gl2.STENCIL_VALUE_MASK)       : null,
        stencil_back_writemask:   gp(gl,  gl.STENCIL_BACK_WRITEMASK),
        stencil_back_writemask2:  gl2 ? gp(gl2, gl2.STENCIL_BACK_WRITEMASK)   : null,
        stencil_back_value_mask:  gp(gl,  gl.STENCIL_BACK_VALUE_MASK),
        stencil_back_value_mask2: gl2 ? gp(gl2, gl2.STENCIL_BACK_VALUE_MASK)  : null,

        // ── shader precision ─────────────────────────────────────────────────
        vertex_shader_low_int:      sp(gl, gl.VERTEX_SHADER,   gl.LOW_INT),
        vertex_shader_medium_int:   sp(gl, gl.VERTEX_SHADER,   gl.MEDIUM_INT),
        vertex_shader_high_int:     sp(gl, gl.VERTEX_SHADER,   gl.HIGH_INT),
        vertex_shader_low_float:    sp(gl, gl.VERTEX_SHADER,   gl.LOW_FLOAT),
        vertex_shader_medium_float: sp(gl, gl.VERTEX_SHADER,   gl.MEDIUM_FLOAT),
        vertex_shader_high_float:   sp(gl, gl.VERTEX_SHADER,   gl.HIGH_FLOAT),
        fragment_shader_low_int:    sp(gl, gl.FRAGMENT_SHADER, gl.LOW_INT),
        fragment_shader_medium_int: sp(gl, gl.FRAGMENT_SHADER, gl.MEDIUM_INT),
        fragment_shader_high_int:   sp(gl, gl.FRAGMENT_SHADER, gl.HIGH_INT),
        fragment_shader_low_float:  sp(gl, gl.FRAGMENT_SHADER, gl.LOW_FLOAT),
        fragment_shader_medium_float: sp(gl, gl.FRAGMENT_SHADER, gl.MEDIUM_FLOAT),
        fragment_shader_high_float: sp(gl, gl.FRAGMENT_SHADER, gl.HIGH_FLOAT),
      };

      return {
        supported: true,
        vendor:           gp(gl, gl.VENDOR),
        renderer:         gp(gl, gl.RENDERER),
        unmaskedVendor:   dbg ? gp(gl, dbg.UNMASKED_VENDOR_WEBGL)   : null,
        unmaskedRenderer: dbg ? gp(gl, dbg.UNMASKED_RENDERER_WEBGL) : null,
        extensions:       gl.getSupportedExtensions(),
        extensions2:      gl2 ? gl2.getSupportedExtensions() : null,
        webgl_param,
      };
    } catch (e) {
      return { supported: false, error: String(e) };
    }
  }

  // -------- 11. WebGPU --------
  async function getWebGPU() {
    if (!global.navigator || !global.navigator.gpu) return { supported: false };
    try {
      const adapter = await navigator.gpu.requestAdapter();
      console.log(adapter.limits);
      if (!adapter) return { supported: false };
      const info = adapter.info || (await adapter.requestAdapterInfo && await adapter.requestAdapterInfo()) || {};
      return {
        supported: true,
        vendor: info.vendor,
        architecture: info.architecture,
        device: info.device,
        description: info.description,
        features: Array.from(adapter.features || []),
        limits: { ...adapter.limits },
      };
    } catch (e) {
      return { supported: false, error: String(e) };
    }
  }

  // -------- 12. AudioContext fingerprint --------
  async function getAudio() {
    const Ctx = global.OfflineAudioContext || global.webkitOfflineAudioContext;
    if (!Ctx) return { supported: false };
    try {
      const ctx = new Ctx(1, 44100, 44100);
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = 10000;
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -50;
      compressor.knee.value = 40;
      compressor.ratio.value = 12;
      compressor.attack.value = 0;
      compressor.release.value = 0.25;
      osc.connect(compressor);
      compressor.connect(ctx.destination);
      osc.start(0);
      const buffer = await ctx.startRendering();
      const data = buffer.getChannelData(0);
      let sum = 0;
      for (let i = 4500; i < 5000; i++) sum += Math.abs(data[i]);
      return { supported: true, hash: sum.toString() };
    } catch (e) {
      return { supported: false, error: String(e) };
    }
  }

  // -------- 13. Media devices --------
  async function getMediaDevices() {
    if (!global.navigator || !global.navigator.mediaDevices || !global.navigator.mediaDevices.enumerateDevices) {
      return { supported: false };
    }
    try {
      const devs = await navigator.mediaDevices.enumerateDevices();
      return {
        supported: true,
        devices: devs.map(d => ({
          kind: d.kind,
          label: d.label || '(cần grant permission để thấy label)',
          deviceId: d.deviceId,
          groupId: d.groupId,
        })),
      };
    } catch (e) {
      return { supported: false, error: String(e) };
    }
  }

  // -------- 14. Speech synthesis voices --------
  function getVoices() {
    if (!global.speechSynthesis) return { supported: false };
    const voices = global.speechSynthesis.getVoices();
    return {
      supported: true,
      voices: voices.map(v => ({
        name: v.name, lang: v.lang, default: v.default,
        localService: v.localService, voiceURI: v.voiceURI,
      })),
    };
  }

  // -------- 15. Public IP via STUN/WebRTC --------
  function getWebRTCIPs(timeoutMs = 2500) {
    return new Promise((resolve) => {
      const RTC = global.RTCPeerConnection || global.webkitRTCPeerConnection || global.mozRTCPeerConnection;
      if (!RTC) return resolve({ supported: false });
      const ips = new Set();
      let pc;
      try {
        pc = new RTC({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] });
        pc.createDataChannel('');
        pc.onicecandidate = (e) => {
          if (!e.candidate) return;
          const m = /([0-9]{1,3}(\.[0-9]{1,3}){3}|[a-f0-9:]+:[a-f0-9:]+)/i.exec(e.candidate.candidate);
          if (m) ips.add(m[1]);
        };
        pc.createOffer().then(o => pc.setLocalDescription(o)).catch(() => {});
      } catch (_) {
        return resolve({ supported: false });
      }
      setTimeout(() => {
        try { pc && pc.close(); } catch (_) {}
        resolve({ supported: true, ips: Array.from(ips) });
      }, timeoutMs);
    });
  }

  // -------- 16. Public IP via HTTP API --------
  async function getPublicIP() {
    try {
      const res = await fetch('https://api.ipify.org?format=json', { cache: 'no-store' });
      const json = await res.json();
      return { supported: true, ip: json.ip };
    } catch (e) {
      return { supported: false, error: String(e) };
    }
  }

  // -------- 17. Geolocation (cần permission) --------
  function getGeolocation(timeoutMs = 4000) {
    return new Promise((resolve) => {
      if (!global.navigator || !global.navigator.geolocation) return resolve({ supported: false });
      const t = setTimeout(() => resolve({ supported: true, status: 'timeout' }), timeoutMs);
      navigator.geolocation.getCurrentPosition(
        (pos) => { clearTimeout(t); resolve({
          supported: true,
          status: 'granted',
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
          altitude: pos.coords.altitude,
          heading: pos.coords.heading,
          speed: pos.coords.speed,
        }); },
        (err) => { clearTimeout(t); resolve({ supported: true, status: 'denied', error: err.message }); },
        { enableHighAccuracy: false, timeout: timeoutMs - 500, maximumAge: 0 }
      );
    });
  }

  // -------- 18. Permissions --------
  async function getPermissions() {
    if (!global.navigator || !global.navigator.permissions) return { supported: false };
    const names = ['geolocation', 'notifications', 'camera', 'microphone', 'clipboard-read', 'clipboard-write', 'midi', 'background-sync'];
    const result = {};
    for (const name of names) {
      try {
        const p = await navigator.permissions.query({ name });
        result[name] = p.state;
      } catch (_) {
        result[name] = 'unsupported';
      }
    }
    return { supported: true, ...result };
  }

  // -------- 19. Detect installed fonts --------
  function getFonts() {
    const baseFonts = ['monospace', 'sans-serif', 'serif'];
    const testString = 'mmmmmmmmmmlli';
    const testSize = '72px';
    const fontList = [
      'Arial','Arial Black','Arial Narrow','Calibri','Cambria','Cambria Math','Comic Sans MS',
      'Consolas','Courier','Courier New','Georgia','Helvetica','Impact','Lucida Console',
      'Lucida Sans Unicode','Microsoft Sans Serif','MS Gothic','MS PGothic','MS Sans Serif',
      'MS Serif','Palatino Linotype','Segoe Print','Segoe Script','Segoe UI','Segoe UI Light',
      'Segoe UI Semibold','Segoe UI Symbol','Tahoma','Times','Times New Roman','Trebuchet MS',
      'Verdana','Webdings','Wingdings','Wingdings 2','Wingdings 3','Cantarell','Ubuntu','Roboto',
      'Noto Sans','Noto Sans CJK','PingFang SC','Hiragino Sans','Yu Gothic','SimHei','SimSun',
      'Apple Color Emoji','Apple SD Gothic Neo','Menlo','Monaco','San Francisco'
    ];

    const span = document.createElement('span');
    span.style.cssText = `position:absolute;left:-9999px;top:-9999px;font-size:${testSize};line-height:normal;visibility:hidden;`;
    span.textContent = testString;
    document.body.appendChild(span);

    const baseSizes = {};
    for (const bf of baseFonts) {
      span.style.fontFamily = bf;
      baseSizes[bf] = { w: span.offsetWidth, h: span.offsetHeight };
    }

    const detected = [];
    for (const f of fontList) {
      let isInstalled = false;
      for (const bf of baseFonts) {
        span.style.fontFamily = `'${f}',${bf}`;
        if (span.offsetWidth !== baseSizes[bf].w || span.offsetHeight !== baseSizes[bf].h) {
          isInstalled = true;
          break;
        }
      }
      if (isInstalled) detected.push(f);
    }
    document.body.removeChild(span);
    return { tested: fontList.length, detected };
  }

  // -------- 20. Codecs (audio/video) --------
  function getCodecs() {
    const v = document.createElement('video');
    const a = document.createElement('audio');
    const videoTypes = [
      'video/mp4; codecs="avc1.42E01E"',
      'video/mp4; codecs="hev1.1.6.L93.B0"',
      'video/webm; codecs="vp8"',
      'video/webm; codecs="vp9"',
      'video/webm; codecs="av01.0.05M.08"',
      'video/ogg; codecs="theora"',
    ];
    const audioTypes = [
      'audio/mpeg',
      'audio/mp4; codecs="mp4a.40.2"',
      'audio/ogg; codecs="vorbis"',
      'audio/ogg; codecs="opus"',
      'audio/webm; codecs="opus"',
      'audio/wav; codecs="1"',
      'audio/flac',
    ];
    return {
      video: videoTypes.map(t => ({ type: t, level: v.canPlayType(t) })),
      audio: audioTypes.map(t => ({ type: t, level: a.canPlayType(t) })),
    };
  }

  // -------- 21. Storage flags --------
  function getStorageFlags() {
    return {
      localStorage: safe(() => !!global.localStorage),
      sessionStorage: safe(() => !!global.sessionStorage),
      indexedDB: safe(() => !!global.indexedDB),
      cookieEnabled: safe(() => global.navigator && global.navigator.cookieEnabled),
      serviceWorker: safe(() => 'serviceWorker' in global.navigator),
    };
  }

  // -------- Master collect --------
  async function collectAll(opts = {}) {
    const t0 = performance.now();
    const data = {
      collectedAt: new Date().toISOString(),
      url: location.href,
      navigator: getNavigator(),
      uaClientHints: await getUaClientHints(),
      screen: getScreen(),
      timeLocale: getTimeLocale(),
      network: getNetwork(),
      battery: await getBattery(),
      storage: await getStorage(),
      storageFlags: getStorageFlags(),
      plugins: getPlugins(),
      canvas: await getCanvas(),
      webgl: getWebGL(),
      webgpu: await getWebGPU(),
      audio: await getAudio(),
      mediaDevices: await getMediaDevices(),
      voices: getVoices(),
      webrtcIPs: await getWebRTCIPs(),
      publicIP: opts.skipPublicIP ? { skipped: true } : await getPublicIP(),
      geolocation: opts.askGeo ? await getGeolocation() : { supported: true, status: 'not_requested' },
      permissions: await getPermissions(),
      fonts: getFonts(),
      codecs: getCodecs(),
    };
    data._collectedInMs = Math.round(performance.now() - t0);
    data._fingerprintHash = await sha256Hex(JSON.stringify({
      ua: data.navigator.userAgent,
      hw: data.navigator.hardwareConcurrency,
      mem: data.navigator.deviceMemory,
      tz: data.timeLocale.timezone,
      langs: data.navigator.languages,
      screen: [data.screen.width, data.screen.height, data.screen.colorDepth],
      canvas: data.canvas.hash,
      audio: data.audio.hash,
      webgl: [data.webgl.unmaskedVendor, data.webgl.unmaskedRenderer],
      fonts: data.fonts.detected,
    }));
    return data;
  }

  global.BrowserCollector = { collectAll, getGeolocation };
})(window);
