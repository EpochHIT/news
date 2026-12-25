"use strict";

(function () {
  /* ========================================================================
     1. GEOGRAPHIC CONSTANTS & 12-CITY CURATED MONOGRAPH DATASET
     ======================================================================== */
  var ORIGIN = {
    id: "ulanqab",
    nameCn: "乌兰察布",
    nameEn: "ULANQAB",
    lat: 41.0,
    lng: 113.13
  };

  var HOME = {
    id: "jinan",
    nameCn: "济南",
    nameEn: "JINAN",
    lat: 36.65,
    lng: 117.12
  };

  var CITIES = [
    {
      id: "hk",
      nameCn: "香港",
      nameEn: "Hong Kong",
      labelEn: "HONG KONG",
      lat: 22.32,
      lng: 114.17,
      photo: "./assets/photos/hk.jpg",
      tag: "VICTORIA HARBOUR · 22°17'N / NEON & TIDE",
      title: "太平山顶的晚风与渡轮",
      body: "山顶往下看，整片维港的灯像刚通上电的精密电路板，密集得让人提神。花几块钱坐一趟天星小轮，吹着咸湿的海风晃过对岸，会觉得这世界跑得很快，但你站得住。很适合你这种脑子转得快、又爱看大局势的人去走一遭。"
    },
    {
      id: "tokyo",
      nameCn: "东京",
      nameEn: "Tokyo",
      labelEn: "TOKYO",
      lat: 35.68,
      lng: 139.65,
      photo: "./assets/photos/tokyo.jpg",
      tag: "SHIBUYA & AOYAMA · LATE AUTUMN LIGHT",
      title: "银杏街角与零点电车",
      body: "白天的涩谷十字路口人潮像潮水，拐进表参道后面的小巷子，却静得只听见咖啡机蒸气声和踩过银杏叶的响动。这座城把极致的秩序和松弛揉在了一起，就像你平时干活讲究章法，私底下却能静得下来。真去了，记得半夜去巷口吃碗热拉面，不用看表。"
    },
    {
      id: "singapore",
      nameCn: "新加坡",
      nameEn: "Singapore",
      labelEn: "SINGAPORE",
      lat: 1.35,
      lng: 103.82,
      photo: "./assets/photos/singapore.jpg",
      tag: "MARINA BAY · 01°17'N / TROPICAL GEOMETRY",
      title: "赤道夜里的玻璃与雨林",
      body: "从济南零下的干冷一步跨进赤道，一下飞机全是热乎乎的植物味和干净得发亮的玻璃幕墙。傍晚坐在滨海湾边吹风，看巨树和摩天楼一块儿亮灯，那种高度现代又不闷人的清爽感特别带劲。去感受一下常年夏天的节奏，穿件白衬衫就够走遍全城。"
    },
    {
      id: "zurich",
      nameCn: "苏黎世",
      nameEn: "Zurich",
      labelEn: "ZURICH",
      lat: 47.37,
      lng: 8.54,
      photo: "./assets/photos/zurich.jpg",
      tag: "LIMMATQUAI · ALPINE CLARITY",
      title: "利马特河与雪山尽头",
      body: "苏黎世湖的水清得发蓝，抬头越过老城尖顶就能看见阿尔卑斯的雪线，连空气都像刚校准过一样透亮。街上的有轨电车准点得离谱，人却一点不慌，坐在河边晒一下午太阳很常见。等你把手头一轮硬仗打完，这种清冽安静的地方太配你去放空几天。"
    },
    {
      id: "london",
      nameCn: "伦敦",
      nameEn: "London",
      labelEn: "LONDON",
      lat: 51.51,
      lng: -0.13,
      photo: "./assets/photos/london.jpg",
      tag: "THAMES DUSK · RAIN ON STONE",
      title: "泰晤士河的阴天与旧砖墙",
      body: "伦敦的雾和细雨从来不讨好谁，反而把那些几百年的石头建筑衬得极有分量。沿着南岸一路走到大本钟，路过旧书店和亮着暖黄灯的小酒馆，会有种走进老电影长镜头的错觉。你 180 的个子套一件深色风衣往泰晤士河边一站，直接就是现成的封面。"
    },
    {
      id: "paris",
      nameCn: "巴黎",
      nameEn: "Paris",
      labelEn: "PARIS",
      lat: 48.86,
      lng: 2.35,
      photo: "./assets/photos/paris.jpg",
      tag: "RIVE GAUCHE · L'HEURE BLEUE",
      title: "塞纳河左岸的蓝调时刻",
      body: "太阳落下去那半小时，整座巴黎会变成一种很沉的蓝，路灯一盏接一盏亮起来，河边全是端着杯子聊天发呆的人。巴黎教人最厉害的一课，是“什么都不干也可以理直气壮”。平时对自己要求够高了，去塞纳河边学着浪费一个傍晚，挺值。"
    },
    {
      id: "iceland",
      nameCn: "冰岛",
      nameEn: "Iceland",
      labelEn: "ICELAND",
      lat: 64.15,
      lng: -21.94,
      photo: "./assets/photos/iceland.jpg",
      tag: "RING ROAD · 64°08'N / BASALT & AURORA",
      title: "黑沙滩、公路与极光尽头",
      body: "乌兰察布的风已经够辽阔了，冰岛是把这种辽阔推到了地球边上——左边是火山黑沙，右边是万年冰川，一条一号公路笔直插进云底。在这里手机信号都可以关掉，因为抬头就是翻滚的极光和根本算不进 KPI 的大荒原。趁年轻，真该找机会自驾一圈。"
    },
    {
      id: "ny",
      nameCn: "纽约",
      nameEn: "New York",
      labelEn: "NEW YORK",
      lat: 40.71,
      lng: -74.01,
      photo: "./assets/photos/ny.jpg",
      tag: "MANHATTAN · AVENUE OF AMBITIONS",
      title: "布鲁克林桥头的落日与铁锈",
      body: "曼哈顿的天际线从不掩饰野心，傍晚沿着布鲁克林大桥往回走，钢索在夕阳里发红，远处全是还没熄灯的写字楼。世界最顶尖的那批人在这儿撞出火星子，哪怕只是路过看一眼，肾上腺素也会往上顶。21 岁的男生，总该去这种把天花板抬得极高的地方站一回。"
    },
    {
      id: "sf",
      nameCn: "旧金山",
      nameEn: "San Francisco",
      labelEn: "SAN FRANCISCO",
      lat: 37.77,
      lng: -122.42,
      photo: "./assets/photos/sf.jpg",
      tag: "GOLDEN GATE · PACIFIC FOG & SILICON",
      title: "太平洋浓雾与陡坡电车",
      body: "海雾经常一口吞掉半座金门大桥，可往南开一小时，就是全世界把最疯狂的点子变成现实的地方。陡峭的街道、吹乱头发的海风，还有咖啡馆里随口聊着下一代技术的人，这座城的空气里混着自由和极客气。挺适合带着你的清醒和定力，去看看世界往前跑的最前排。"
    },
    {
      id: "vancouver",
      nameCn: "温哥华",
      nameEn: "Vancouver",
      labelEn: "VANCOUVER",
      lat: 49.28,
      lng: -123.12,
      photo: "./assets/photos/vancouver.jpg",
      tag: "STANLEY PARK · CEDAR & SEA",
      title: "雪山脚下的松林与海湾",
      body: "上午还能在山顶踩雪，下午下山就能沿着斯坦利公园的海堤骑车，右边是太平洋，左边是参天雪松。温哥华不卷也不吵，把“把日子过宽敞”这件事做到了极致。以后哪天想给人生换一种舒服的活法，这地方绝对在备选名单前排。"
    },
    {
      id: "sydney",
      nameCn: "悉尼",
      nameEn: "Sydney",
      labelEn: "SYDNEY",
      lat: -33.87,
      lng: 151.21,
      photo: "./assets/photos/sydney.jpg",
      tag: "SYDNEY COVE · SOUTHERN SUMMER",
      title: "南半球十二月的海与白帆",
      body: "你生日总在北半球最冷的冬月十七，可在悉尼的十二月，正值盛夏，阳光晒得海面发白，港湾里全是慢悠悠飘着的白帆。歌剧院的壳在海风里亮得晃眼，岸边草坪上躺着晒太阳的人。哪年冬天要是觉得北方太冷，直接买张票飞去南半球过一次穿短袖的生日。"
    },
    {
      id: "capetown",
      nameCn: "开普敦",
      nameEn: "Cape Town",
      labelEn: "CAPE TOWN",
      lat: -33.92,
      lng: 18.42,
      photo: "./assets/photos/capetown.jpg",
      tag: "CAPE OF GOOD HOPE · WHERE TWO OCEANS MEET",
      title: "桌山云海与好望角的尽头",
      body: "桌山顶上常年铺着一层云，像一块巨大的白桌布，沿着海岸线一路开到好望角，印度洋和大西洋就在你脚下撞成一片白浪。站在非洲最南端的礁石上，风大得能把所有琐碎念头全吹干净。世界到底有多大，站到这儿那一秒，就不用再问任何人了。"
    }
  ];

  var prefersReducedMotion =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ========================================================================
     2. GEODESIC MATH UTILITIES
     ======================================================================== */
  function toRad(deg) {
    return (deg * Math.PI) / 180;
  }

  function haversineKm(lat1, lng1, lat2, lng2) {
    var R = 6371;
    var dLat = toRad(lat2 - lat1);
    var dLng = toRad(lng2 - lng1);
    var a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
  }

  function initialBearing(lat1, lng1, lat2, lng2) {
    var phi1 = toRad(lat1);
    var phi2 = toRad(lat2);
    var dLam = toRad(lng2 - lng1);
    var y = Math.sin(dLam) * Math.cos(phi2);
    var x =
      Math.cos(phi1) * Math.sin(phi2) -
      Math.sin(phi1) * Math.cos(phi2) * Math.cos(dLam);
    var brng = ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
    var dirs = [
      "N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE",
      "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"
    ];
    var dir = dirs[Math.round(brng / 22.5) % 16];
    return Math.round(brng) + "° " + dir;
  }

  function formatNumber(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  function pad2(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function formatDecimalCoords(lat, lng) {
    var latStr = Math.abs(lat).toFixed(2) + "°" + (lat >= 0 ? "N" : "S");
    var lngStr = Math.abs(lng).toFixed(2) + "°" + (lng >= 0 ? "E" : "W");
    return latStr + ", " + lngStr;
  }

  function formatDMSPair(lat, lng) {
    function toDMS(val, pos, neg) {
      var abs = Math.abs(val);
      var d = Math.floor(abs);
      var m = Math.round((abs - d) * 60);
      if (m === 60) {
        d += 1;
        m = 0;
      }
      return pad2(d) + "°" + pad2(m) + "′" + (val >= 0 ? pos : neg);
    }
    return toDMS(lat, "N", "S") + " · " + toDMS(lng, "E", "W");
  }

  // Enrich city objects with precomputed spherical telemetry from Jinan
  CITIES.forEach(function (city, index) {
    city.index = index;
    city.plateNo = pad2(index + 1);
    city.distanceKm = haversineKm(HOME.lat, HOME.lng, city.lat, city.lng);
    city.distanceLabel = formatNumber(city.distanceKm) + " KM";
    city.bearingLabel = initialBearing(HOME.lat, HOME.lng, city.lat, city.lng);
    city.coordsDecimal = formatDecimalCoords(city.lat, city.lng);
    city.coordsDMS = formatDMSPair(city.lat, city.lng);
  });

  /* ========================================================================
     3. APPLICATION STATE
     ======================================================================== */
  var state = {
    activeCityIndex: 0,
    globe: null,
    globeMode: "night", // "night" | "day"
    globeAutoRotate: true,
    globeVisible: true,
    pendingCityPov: null,
    contactSheetOpen: false,
    openedFolds: 0
  };

  /* ========================================================================
     4. AUDIO CONTINUITY ENGINE (CROSS-PAGE ARMED + 1.2S FADE + ZERO ERRORS)
     ======================================================================== */
  function initAudio() {
    var audio = document.getElementById("bgm-audio");
    var toggleBtn = document.getElementById("audio-toggle");
    if (!audio || !toggleBtn) return;

    var TARGET_VOL = 0.62;
    var fadeRaf = 0;
    var isPlaying = false;
    var gestureBound = false;
    var userInteractedWithToggle = false;

    function safeSetSession(val) {
      try {
        window.sessionStorage.setItem("hb_music_armed", val);
      } catch (_) {}
    }

    function safeGetSession() {
      try {
        return window.sessionStorage.getItem("hb_music_armed");
      } catch (_) {
        return null;
      }
    }

    function setPlayingUI(playing) {
      isPlaying = playing;
      toggleBtn.classList.toggle("is-playing", playing);
      toggleBtn.setAttribute("aria-pressed", playing ? "true" : "false");
    }

    function cancelFade() {
      if (fadeRaf) {
        window.cancelAnimationFrame(fadeRaf);
        fadeRaf = 0;
      }
    }

    function fadeVolume(fromVol, toVol, durationMs, onDone) {
      cancelFade();
      var start = performance.now();
      audio.volume = Math.max(0, Math.min(1, fromVol));
      if (durationMs <= 0) {
        audio.volume = Math.max(0, Math.min(1, toVol));
        if (onDone) onDone();
        return;
      }
      function step(now) {
        var t = Math.min(1, (now - start) / durationMs);
        var eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        audio.volume = Math.max(0, Math.min(1, fromVol + (toVol - fromVol) * eased));
        if (t < 1) {
          fadeRaf = window.requestAnimationFrame(step);
        } else {
          fadeRaf = 0;
          if (onDone) onDone();
        }
      }
      fadeRaf = window.requestAnimationFrame(step);
    }

    function startPlayback(durationMs, onBlocked) {
      cancelFade();
      audio.volume = 0;
      var playPromise;
      try {
        playPromise = audio.play();
      } catch (_) {
        setPlayingUI(false);
        if (onBlocked) onBlocked();
        return;
      }

      if (playPromise && typeof playPromise.then === "function") {
        playPromise
          .then(function () {
            setPlayingUI(true);
            safeSetSession("1");
            fadeVolume(0, TARGET_VOL, durationMs);
          })
          .catch(function () {
            setPlayingUI(false);
            if (onBlocked) onBlocked();
          });
      } else {
        setPlayingUI(true);
        safeSetSession("1");
        fadeVolume(0, TARGET_VOL, durationMs);
      }
    }

    function stopPlayback() {
      if (!isPlaying && audio.paused) return;
      setPlayingUI(false);
      safeSetSession("0");
      fadeVolume(audio.volume, 0, 480, function () {
        try {
          audio.pause();
        } catch (_) {}
      });
    }

    function unbindGestureResume() {
      if (!gestureBound) return;
      gestureBound = false;
      window.removeEventListener("pointerdown", onFirstGesture);
      window.removeEventListener("keydown", onFirstGesture);
    }

    function onFirstGesture(ev) {
      unbindGestureResume();
      if (userInteractedWithToggle || isPlaying) return;
      if (ev && ev.target && toggleBtn.contains(ev.target)) return;
      startPlayback(1200);
    }

    function armGestureResume() {
      if (gestureBound || isPlaying) return;
      gestureBound = true;
      window.addEventListener("pointerdown", onFirstGesture, { passive: true, once: true });
      window.addEventListener("keydown", onFirstGesture, { passive: true, once: true });
    }

    toggleBtn.addEventListener("click", function () {
      userInteractedWithToggle = true;
      unbindGestureResume();
      if (isPlaying) {
        stopPlayback();
      } else {
        startPlayback(1200);
      }
    });

    // Cross-page continuity check (?music=1 or sessionStorage hb_music_armed === '1')
    var urlArmed = false;
    try {
      var params = new URLSearchParams(window.location.search);
      urlArmed = params.get("music") === "1";
    } catch (_) {}

    if (urlArmed || safeGetSession() === "1") {
      safeSetSession("1");
      startPlayback(1200, armGestureResume);
    }
  }

  /* ========================================================================
     5. REAL 3D NASA WEBGL GLOBE ENGINE (globe.gl + IntersectionObserver)
     ======================================================================== */
  function buildGlobeArcs(activeIndex) {
    var arcs = [
      {
        kind: "origin",
        startLat: ORIGIN.lat,
        startLng: ORIGIN.lng,
        endLat: HOME.lat,
        endLng: HOME.lng,
        stroke: 0.62,
        altitude: 0.11,
        dashLength: 1,
        dashGap: 0,
        dashTime: 0,
        color: ["rgba(230, 236, 245, 0.88)", "rgba(255, 255, 255, 0.98)"]
      }
    ];

    CITIES.forEach(function (city, idx) {
      var isActive = idx === activeIndex;
      var safeAlt = Math.min(0.56, 0.15 + (city.distanceKm / 14000) * 0.42);
      // Continuous unbroken base orbital trajectory (never looks snapped/clipped!)
      arcs.push({
        kind: "dispatch",
        cityIndex: idx,
        startLat: HOME.lat,
        startLng: HOME.lng,
        endLat: city.lat,
        endLng: city.lng,
        stroke: isActive ? 0.56 : 0.28,
        altitude: safeAlt,
        dashLength: 1,
        dashGap: 0,
        dashTime: 0,
        color: isActive
          ? ["rgba(248, 224, 174, 0.92)", "rgba(212, 163, 89, 0.88)"]
          : ["rgba(212, 163, 89, 0.34)", "rgba(212, 163, 89, 0.14)"]
      });

      // Gliding luminous comet pulse cleanly overlaid on the active unbroken arc
      if (isActive && !prefersReducedMotion) {
        arcs.push({
          kind: "pulse",
          cityIndex: idx,
          startLat: HOME.lat,
          startLng: HOME.lng,
          endLat: city.lat,
          endLng: city.lng,
          stroke: 0.88,
          altitude: safeAlt + 0.012,
          dashLength: 0.24,
          dashGap: 1.6,
          dashTime: 2600,
          color: ["rgba(255, 246, 220, 0.98)", "rgba(246, 206, 128, 0.96)"]
        });
      }
    });

    return arcs;
  }

  function buildGlobePoints(activeIndex) {
    var pts = [
      {
        kind: "origin",
        lat: ORIGIN.lat,
        lng: ORIGIN.lng,
        radius: 0.34,
        altitude: 0.015,
        color: "#DDE4EE",
        label: ORIGIN.nameCn + " · ORIGIN"
      },
      {
        kind: "home",
        lat: HOME.lat,
        lng: HOME.lng,
        radius: 0.44,
        altitude: 0.022,
        color: "#F8E5C2",
        label: HOME.nameCn + " · JINAN"
      }
    ];

    CITIES.forEach(function (city, idx) {
      var isActive = idx === activeIndex;
      pts.push({
        kind: "city",
        cityIndex: idx,
        lat: city.lat,
        lng: city.lng,
        radius: isActive ? 0.48 : 0.28,
        altitude: isActive ? 0.026 : 0.011,
        color: isActive ? "#F6D594" : "rgba(212, 163, 89, 0.78)",
        label: city.nameCn + " · " + city.nameEn
      });
    });

    return pts;
  }

  function buildGlobeRings(activeIndex) {
    var activeCity = CITIES[activeIndex] || CITIES[0];
    return [
      {
        lat: HOME.lat,
        lng: HOME.lng,
        maxR: 2.6,
        speed: 0.85,
        period: 2800,
        rgb: "242, 239, 233"
      },
      {
        lat: activeCity.lat,
        lng: activeCity.lng,
        maxR: 3.4,
        speed: 1.15,
        period: 2100,
        rgb: "212, 163, 89"
      }
    ];
  }

  function buildGlobeLabels(activeIndex) {
    var labels = [
      {
        kind: "origin",
        lat: ORIGIN.lat,
        lng: ORIGIN.lng,
        text: "ULANQAB",
        size: 0.54,
        color: "rgba(220, 228, 238, 0.78)"
      },
      {
        kind: "home",
        lat: HOME.lat,
        lng: HOME.lng,
        text: "JINAN",
        size: 0.74,
        color: "rgba(248, 230, 196, 0.96)"
      }
    ];

    CITIES.forEach(function (city, idx) {
      var isActive = idx === activeIndex;
      labels.push({
        kind: "city",
        cityIndex: idx,
        lat: city.lat,
        lng: city.lng,
        text: city.labelEn,
        size: isActive ? 0.74 : 0.48,
        color: isActive ? "rgba(248, 224, 174, 0.98)" : "rgba(214, 219, 228, 0.62)"
      });
    });

    return labels;
  }

  function updateGlobeHud(titleText, coordText) {
    var hudLabel = document.getElementById("globe-hud-label");
    var hudCoord = document.getElementById("globe-hud-coord");
    if (hudLabel) hudLabel.textContent = titleText;
    if (hudCoord) hudCoord.textContent = coordText;
  }

  function showGlobeToast(city) {
    var toast = document.getElementById("globe-dispatch-toast");
    var kicker = document.getElementById("toast-kicker");
    var cityEl = document.getElementById("toast-city");
    if (!toast || !kicker || !cityEl) return;

    kicker.textContent = "PLATE " + city.plateNo + " · 距济南 " + city.distanceLabel;
    cityEl.textContent = city.nameCn + " · " + city.title;
    toast.hidden = false;

    if (window.gsap && !prefersReducedMotion) {
      window.gsap.fromTo(
        toast,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.35, ease: "power2.out", clearProps: "transform" }
      );
    }
  }

  function syncOrbitToggleUI() {
    var btn = document.getElementById("globe-orbit-toggle");
    if (!btn) return;
    btn.classList.toggle("is-active", state.globeAutoRotate);
    btn.setAttribute("aria-pressed", state.globeAutoRotate ? "true" : "false");
  }

  function setGlobeAutoRotate(enabled) {
    state.globeAutoRotate = Boolean(enabled);
    if (state.globe && typeof state.globe.controls === "function") {
      var controls = state.globe.controls();
      if (controls) {
        controls.autoRotate = state.globeAutoRotate;
      }
    }
    syncOrbitToggleUI();
  }

  function refreshGlobeData(activeIndex) {
    if (!state.globe) return;
    state.globe
      .arcsData(buildGlobeArcs(activeIndex))
      .pointsData(buildGlobePoints(activeIndex))
      .ringsData(buildGlobeRings(activeIndex))
      .labelsData(buildGlobeLabels(activeIndex));
  }

  function focusGlobeOnCity(city, opts) {
    if (!city) return;
    var animate = !opts || opts.animate !== false;
    var altitude = (opts && opts.altitude) || (window.innerWidth <= 639 ? 2.1 : 1.75);

    updateGlobeHud(
      "ORBITAL LOCK · " + city.nameCn + " " + city.labelEn,
      city.coordsDecimal + " · " + city.distanceLabel
    );

    if (!state.globe) return;
    refreshGlobeData(city.index);

    if (opts && opts.pauseOrbit) {
      setGlobeAutoRotate(false);
    }

    var pov = { lat: city.lat, lng: city.lng, altitude: altitude };
    if (state.globeVisible) {
      state.pendingCityPov = null;
      state.globe.pointOfView(pov, animate && !prefersReducedMotion ? 1100 : 0);
    } else {
      state.pendingCityPov = pov;
    }
  }

  function initGlobe() {
    var stage = document.getElementById("hero-globe-stage");
    var host = document.getElementById("globe-canvas-host");
    var fallback = document.getElementById("globe-fallback");
    var surfaceToggle = document.getElementById("globe-surface-toggle");
    var orbitToggle = document.getElementById("globe-orbit-toggle");

    if (!stage || !host) return;

    if (typeof window.Globe !== "function") {
      if (fallback) fallback.hidden = false;
      return;
    }

    function applyPixelRatio(globeInstance) {
      try {
        var renderer = globeInstance.renderer();
        if (renderer && typeof renderer.setPixelRatio === "function") {
          var isMobile = window.innerWidth <= 960;
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
        }
      } catch (_) {}
    }

    function applyGlobeLighting(globeInstance, mode) {
      try {
        var scene = globeInstance.scene();
        if (!scene || !scene.children) return;
        scene.children.forEach(function (obj) {
          if (obj && obj.isAmbientLight) {
            obj.intensity = mode === "night" ? 2.6 : 1.55;
          } else if (obj && obj.isDirectionalLight) {
            obj.intensity = mode === "night" ? 0.55 : 0.9;
          }
        });
        var mat = typeof globeInstance.globeMaterial === "function" ? globeInstance.globeMaterial() : null;
        if (mat) {
          mat.bumpScale = mode === "night" ? 2.6 : 3.2;
          mat.shininess = mode === "night" ? 6 : 12;
        }
      } catch (_) {}
    }

    try {
      var rect = host.getBoundingClientRect();
      var initW = Math.max(260, Math.round(rect.width || stage.clientWidth || 560));
      var initH = Math.max(240, Math.round(rect.height || stage.clientHeight || 540));

      var globe = window.Globe({
        rendererConfig: {
          antialias: true,
          preserveDrawingBuffer: true,
          alpha: true,
          powerPreference: "high-performance"
        }
      })(host);

      globe
        .width(initW)
        .height(initH)
        .backgroundColor("rgba(0,0,0,0)")
        .globeImageUrl("./assets/textures/earth-night.jpg")
        .bumpImageUrl("./assets/textures/earth-topology.png")
        .showAtmosphere(true)
        .atmosphereColor("#d4a359")
        .atmosphereAltitude(0.16)
        .onGlobeReady(function () {
          applyGlobeLighting(globe, state.globeMode);
        })
        .arcsData(buildGlobeArcs(state.activeCityIndex))
        .arcColor("color")
        .arcStroke("stroke")
        .arcAltitude("altitude")
        .arcCurveResolution(96)
        .arcDashLength("dashLength")
        .arcDashGap("dashGap")
        .arcDashAnimateTime("dashTime")
        .pointsData(buildGlobePoints(state.activeCityIndex))
        .pointColor("color")
        .pointRadius("radius")
        .pointAltitude("altitude")
        .pointLabel("label")
        .onPointClick(function (pt) {
          if (pt && pt.kind === "city" && typeof pt.cityIndex === "number") {
            selectCity(pt.cityIndex, { fromGlobe: true, flyGlobe: true, pauseOrbit: true });
          } else if (pt && pt.kind === "home") {
            setGlobeAutoRotate(false);
            updateGlobeHud("ORBITAL LOCK · 济南 JINAN", "36.65°N, 117.12°E · HOME BASE");
            globe.pointOfView({ lat: HOME.lat, lng: HOME.lng, altitude: 1.9 }, 900);
          } else if (pt && pt.kind === "origin") {
            setGlobeAutoRotate(false);
            updateGlobeHud("ORBITAL LOCK · 乌兰察布 ULANQAB", "41.00°N, 113.13°E · ORIGIN");
            globe.pointOfView({ lat: ORIGIN.lat, lng: ORIGIN.lng, altitude: 1.9 }, 900);
          }
        })
        .ringsData(buildGlobeRings(state.activeCityIndex))
        .ringColor(function (r) {
          return function (t) {
            return "rgba(" + r.rgb + "," + Math.max(0, 1 - t).toFixed(3) + ")";
          };
        })
        .ringMaxRadius("maxR")
        .ringPropagationSpeed("speed")
        .ringRepeatPeriod("period")
        .labelsData(buildGlobeLabels(state.activeCityIndex))
        .labelText("text")
        .labelSize("size")
        .labelDotRadius(0.16)
        .labelColor("color")
        .labelResolution(2)
        .labelAltitude(0.018)
        .onLabelClick(function (lbl) {
          if (lbl && lbl.kind === "city" && typeof lbl.cityIndex === "number") {
            selectCity(lbl.cityIndex, { fromGlobe: true, flyGlobe: true, pauseOrbit: true });
          }
        })
        .pointOfView(
          {
            lat: HOME.lat,
            lng: HOME.lng,
            altitude: window.innerWidth <= 639 ? 2.55 : 2.12
          },
          0
        );

      applyPixelRatio(globe);
      applyGlobeLighting(globe, "night");

      var controls = globe.controls();
      if (controls) {
        // Default: never hijack vertical page scrolling! Free zoom via +/-, Wheel Lock toggle, or Ctrl+Wheel.
        controls.enableZoom = false;
        controls.enablePan = false;
        controls.minDistance = 142;
        controls.maxDistance = 460;
        controls.enableDamping = true;
        controls.dampingFactor = 0.08;
        controls.rotateSpeed = 0.62;
        controls.autoRotate = !prefersReducedMotion;
        controls.autoRotateSpeed = 0.28;
      }

      var wheelZoomLocked = false;
      var zoomInBtn = document.getElementById("globe-zoom-in");
      var zoomOutBtn = document.getElementById("globe-zoom-out");
      var wheelToggleBtn = document.getElementById("globe-wheel-toggle");

      function setWheelZoomLock(enabled) {
        wheelZoomLocked = Boolean(enabled);
        if (wheelToggleBtn) {
          wheelToggleBtn.classList.toggle("is-active", wheelZoomLocked);
          wheelToggleBtn.setAttribute("aria-pressed", wheelZoomLocked ? "true" : "false");
          var sp = wheelToggleBtn.querySelector("span");
          if (sp) sp.textContent = wheelZoomLocked ? "缩放已开" : "滚轮缩放";
        }
      }

      function stepZoom(factor) {
        if (!state.globe) return;
        var pov = state.globe.pointOfView() || { lat: HOME.lat, lng: HOME.lng, altitude: 2.1 };
        var nextAlt = Math.max(0.45, Math.min(3.5, (pov.altitude || 2.1) * factor));
        state.globe.pointOfView({ lat: pov.lat, lng: pov.lng, altitude: nextAlt }, prefersReducedMotion ? 0 : 280);
      }

      if (zoomInBtn) {
        zoomInBtn.addEventListener("click", function () {
          setGlobeAutoRotate(false);
          stepZoom(0.78);
        });
      }
      if (zoomOutBtn) {
        zoomOutBtn.addEventListener("click", function () {
          stepZoom(1.26);
        });
      }
      if (wheelToggleBtn) {
        wheelToggleBtn.addEventListener("click", function () {
          setWheelZoomLock(!wheelZoomLocked);
        });
      }

      stage.addEventListener(
        "wheel",
        function (ev) {
          if (!wheelZoomLocked && !ev.ctrlKey && !ev.metaKey) return;
          ev.preventDefault();
          if (state.globeAutoRotate) setGlobeAutoRotate(false);
          stepZoom(ev.deltaY > 0 ? 1.12 : 0.89);
        },
        { passive: false }
      );

      document.addEventListener("keydown", function (ev) {
        if (ev.key === "Escape" && wheelZoomLocked) setWheelZoomLock(false);
      });

      state.globe = globe;
      state.globeAutoRotate = !prefersReducedMotion;
      syncOrbitToggleUI();

      // Pause auto-rotation when user directly drags the globe
      host.addEventListener(
        "pointerdown",
        function () {
          if (state.globeAutoRotate) {
            setGlobeAutoRotate(false);
          }
        },
        { passive: true }
      );

      // Resize cleanly with ResizeObserver
      var resizeTimer = 0;
      function handleResize() {
        if (!state.globe) return;
        var r = host.getBoundingClientRect();
        var w = Math.round(r.width);
        var h = Math.round(r.height);
        if (w > 40 && h > 40) {
          state.globe.width(w).height(h);
          applyPixelRatio(state.globe);
        }
      }

      if (typeof window.ResizeObserver === "function") {
        var ro = new window.ResizeObserver(function () {
          window.clearTimeout(resizeTimer);
          resizeTimer = window.setTimeout(handleResize, 60);
        });
        ro.observe(stage);
      } else {
        window.addEventListener("resize", handleResize, { passive: true });
      }

      // Offscreen pause / resume for WeChat mobile thermal & frame efficiency
      if (typeof window.IntersectionObserver === "function") {
        var io = new window.IntersectionObserver(
          function (entries) {
            var entry = entries[0];
            if (!entry || !state.globe) return;
            var visible = entry.isIntersecting;
            state.globeVisible = visible;
            if (visible) {
              if (typeof state.globe.resumeAnimation === "function") {
                state.globe.resumeAnimation();
              }
              if (state.pendingCityPov) {
                var pov = state.pendingCityPov;
                state.pendingCityPov = null;
                state.globe.pointOfView(pov, prefersReducedMotion ? 0 : 900);
              }
            } else if (typeof state.globe.pauseAnimation === "function") {
              state.globe.pauseAnimation();
            }
          },
          { rootMargin: "240px 0px" }
        );
        io.observe(stage);
      }

      // Night lights <-> Blue Marble surface observation toggle
      if (surfaceToggle) {
        surfaceToggle.addEventListener("click", function () {
          if (!state.globe) return;
          if (state.globeMode === "night") {
            state.globeMode = "day";
            state.globe
              .globeImageUrl("./assets/textures/earth-blue-marble.jpg")
              .atmosphereColor("#6fa7df")
              .atmosphereAltitude(0.18);
            applyGlobeLighting(state.globe, "day");
            surfaceToggle.classList.add("is-active");
            surfaceToggle.setAttribute("aria-pressed", "true");
          } else {
            state.globeMode = "night";
            state.globe
              .globeImageUrl("./assets/textures/earth-night.jpg")
              .atmosphereColor("#d4a359")
              .atmosphereAltitude(0.16);
            applyGlobeLighting(state.globe, "night");
            surfaceToggle.classList.remove("is-active");
            surfaceToggle.setAttribute("aria-pressed", "false");
          }
        });
      }

      // Auto-orbit toggle
      if (orbitToggle) {
        orbitToggle.addEventListener("click", function () {
          setGlobeAutoRotate(!state.globeAutoRotate);
        });
      }
    } catch (_) {
      if (fallback) fallback.hidden = false;
    }
  }

  /* ========================================================================
     6. ACT 2 · LEICA MONOGRAPH 12-CITY ATLAS & FILMSTRIP
     ======================================================================== */
  var atlasEls = {};

  function preloadNeighborPhotos(index) {
    var prevIdx = (index - 1 + CITIES.length) % CITIES.length;
    var nextIdx = (index + 1) % CITIES.length;
    [prevIdx, nextIdx].forEach(function (i) {
      var img = new window.Image();
      img.src = CITIES[i].photo;
    });
  }

  function renderFilmstripAndContactSheet() {
    var strip = document.getElementById("atlas-filmstrip");
    var grid = document.getElementById("contact-sheet-grid");

    if (strip) {
      var stripFrag = document.createDocumentFragment();
      CITIES.forEach(function (city, idx) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "film-cell" + (idx === state.activeCityIndex ? " is-active" : "");
        btn.setAttribute("role", "tab");
        btn.setAttribute("aria-selected", idx === state.activeCityIndex ? "true" : "false");
        btn.setAttribute("data-city-index", String(idx));
        btn.innerHTML =
          '<div class="film-thumb"><img src="' +
          city.photo +
          '" alt="' +
          city.nameCn +
          '" width="192" height="120" loading="lazy" decoding="async" /></div>' +
          '<div class="film-caption"><span class="film-num">' +
          city.plateNo +
          '</span><span class="film-name">' +
          city.nameCn +
          "</span></div>";
        btn.addEventListener("click", function () {
          selectCity(idx, { flyGlobe: true, pauseOrbit: true });
        });
        stripFrag.appendChild(btn);
      });
      strip.innerHTML = "";
      strip.appendChild(stripFrag);
    }

    if (grid) {
      var gridFrag = document.createDocumentFragment();
      CITIES.forEach(function (city, idx) {
        var card = document.createElement("button");
        card.type = "button";
        card.className = "contact-card" + (idx === state.activeCityIndex ? " is-active" : "");
        card.setAttribute("data-city-index", String(idx));
        card.innerHTML =
          '<div class="contact-card-media">' +
          '<img src="' +
          city.photo +
          '" alt="' +
          city.nameCn +
          " · " +
          city.title +
          '" width="480" height="300" loading="lazy" decoding="async" />' +
          '<span class="contact-card-num">' +
          city.plateNo +
          "</span></div>" +
          '<div class="contact-card-meta">' +
          '<span class="contact-card-city">' +
          city.nameCn +
          "</span>" +
          '<span class="contact-card-dist">' +
          city.distanceLabel +
          "</span></div>" +
          '<span class="contact-card-sub">' +
          city.title +
          "</span>";
        card.addEventListener("click", function () {
          selectCity(idx, { flyGlobe: true, pauseOrbit: true });
          setContactSheetOpen(false);
          var stage = document.getElementById("atlas-feature-stage");
          if (stage) {
            stage.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "center" });
          }
        });
        gridFrag.appendChild(card);
      });
      grid.innerHTML = "";
      grid.appendChild(gridFrag);
    }
  }

  function centerActiveFilmCell(index) {
    var strip = document.getElementById("atlas-filmstrip");
    if (!strip || strip.scrollWidth <= strip.clientWidth + 4) return;
    var activeBtn = strip.querySelector('[data-city-index="' + index + '"]');
    if (!activeBtn) return;
    var targetLeft =
      activeBtn.offsetLeft - strip.clientWidth / 2 + activeBtn.clientWidth / 2;
    strip.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: prefersReducedMotion ? "auto" : "smooth"
    });
  }

  function selectCity(rawIndex, opts) {
    var index = ((rawIndex % CITIES.length) + CITIES.length) % CITIES.length;
    var city = CITIES[index];
    var isSame = index === state.activeCityIndex && !(opts && opts.force);
    state.activeCityIndex = index;

    if (atlasEls.photo) {
      atlasEls.photo.src = city.photo;
      atlasEls.photo.alt = city.nameCn + " · " + city.title;
    }
    if (atlasEls.plateIndex) atlasEls.plateIndex.textContent = "PLATE " + city.plateNo + " / 12";
    if (atlasEls.plateCoord) atlasEls.plateCoord.textContent = city.coordsDMS;
    if (atlasEls.dispatchId) atlasEls.dispatchId.textContent = "DISPATCH " + city.plateNo + " / 12";
    if (atlasEls.distancePill) atlasEls.distancePill.textContent = "距济南 " + city.distanceLabel;
    if (atlasEls.enTag) atlasEls.enTag.textContent = city.tag;
    if (atlasEls.nameCn) atlasEls.nameCn.textContent = city.nameCn;
    if (atlasEls.nameEn) atlasEls.nameEn.textContent = city.nameEn;
    if (atlasEls.poeticTitle) atlasEls.poeticTitle.textContent = city.title;
    if (atlasEls.commentary) atlasEls.commentary.textContent = city.body;
    if (atlasEls.exifCoords) atlasEls.exifCoords.textContent = city.coordsDecimal;
    if (atlasEls.exifDistance) atlasEls.exifDistance.textContent = city.distanceLabel;
    if (atlasEls.exifBearing) atlasEls.exifBearing.textContent = city.bearingLabel;

    // Update filmstrip & contact sheet selection classes
    var cells = document.querySelectorAll("#atlas-filmstrip .film-cell");
    cells.forEach(function (cell, idx) {
      var active = idx === index;
      cell.classList.toggle("is-active", active);
      cell.setAttribute("aria-selected", active ? "true" : "false");
    });

    var cards = document.querySelectorAll("#contact-sheet-grid .contact-card");
    cards.forEach(function (card, idx) {
      card.classList.toggle("is-active", idx === index);
    });

    centerActiveFilmCell(index);
    preloadNeighborPhotos(index);

    // Cinematic GSAP photo push-in & editorial text cadence
    if (!isSame && window.gsap && !prefersReducedMotion) {
      if (atlasEls.photo) {
        window.gsap.killTweensOf(atlasEls.photo);
        window.gsap.fromTo(
          atlasEls.photo,
          { opacity: 0.35, scale: 1.035 },
          {
            opacity: 1,
            scale: 1,
            duration: 0.72,
            ease: "power2.out",
            clearProps: "transform,opacity"
          }
        );
      }

      var textNodes = [
        atlasEls.enTag,
        atlasEls.nameCn,
        atlasEls.poeticTitle,
        atlasEls.commentary
      ].filter(Boolean);
      if (textNodes.length) {
        window.gsap.killTweensOf(textNodes);
        window.gsap.fromTo(
          textNodes,
          { opacity: 0, y: 10 },
          {
            opacity: 1,
            y: 0,
            duration: 0.5,
            stagger: 0.055,
            ease: "power2.out",
            clearProps: "transform,opacity"
          }
        );
      }
    }

    // Synchronize 3D NASA WebGL globe camera & active golden flight arc
    if (opts && opts.flyGlobe) {
      focusGlobeOnCity(city, {
        animate: true,
        pauseOrbit: Boolean(opts.pauseOrbit)
      });
    } else if (state.globe) {
      refreshGlobeData(index);
    }

    if (opts && opts.fromGlobe) {
      showGlobeToast(city);
    }
  }

  function setContactSheetOpen(open) {
    state.contactSheetOpen = Boolean(open);
    var sheet = document.getElementById("atlas-contact-sheet");
    var toggle = document.getElementById("contact-sheet-toggle");
    var label = document.getElementById("contact-toggle-label");
    if (!sheet || !toggle) return;

    sheet.hidden = !state.contactSheetOpen;
    toggle.setAttribute("aria-expanded", state.contactSheetOpen ? "true" : "false");
    if (label) {
      label.textContent = state.contactSheetOpen ? "收起接触印相总览" : "十二城接触印相总览";
    }

    if (state.contactSheetOpen && window.gsap && !prefersReducedMotion) {
      var cards = sheet.querySelectorAll(".contact-card");
      window.gsap.fromTo(
        cards,
        { opacity: 0, y: 14 },
        {
          opacity: 1,
          y: 0,
          duration: 0.45,
          stagger: 0.03,
          ease: "power2.out",
          clearProps: "transform,opacity"
        }
      );
    }
  }

  function initAtlas() {
    atlasEls = {
      photo: document.getElementById("atlas-photo"),
      plateIndex: document.getElementById("plate-index-stamp"),
      plateCoord: document.getElementById("plate-coord-stamp"),
      dispatchId: document.getElementById("city-dispatch-id"),
      distancePill: document.getElementById("city-distance-pill"),
      enTag: document.getElementById("city-en-tag"),
      nameCn: document.getElementById("city-name-cn"),
      nameEn: document.getElementById("city-name-en"),
      poeticTitle: document.getElementById("city-poetic-title"),
      commentary: document.getElementById("city-commentary"),
      exifCoords: document.getElementById("exif-coords"),
      exifDistance: document.getElementById("exif-distance"),
      exifBearing: document.getElementById("exif-bearing")
    };

    renderFilmstripAndContactSheet();
    selectCity(0, { force: true, flyGlobe: false });

    var prevBtn = document.getElementById("city-prev-btn");
    var nextBtn = document.getElementById("city-next-btn");
    var locateBtn = document.getElementById("locate-on-globe-btn");
    var contactToggle = document.getElementById("contact-sheet-toggle");
    var plateFrame = document.getElementById("atlas-plate-frame");

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        selectCity(state.activeCityIndex - 1, { flyGlobe: true, pauseOrbit: true });
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        selectCity(state.activeCityIndex + 1, { flyGlobe: true, pauseOrbit: true });
      });
    }

    if (locateBtn) {
      locateBtn.addEventListener("click", function () {
        var hero = document.getElementById("act-hero");
        var city = CITIES[state.activeCityIndex];
        if (hero) {
          hero.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
        }
        window.setTimeout(function () {
          focusGlobeOnCity(city, { animate: true, pauseOrbit: true });
          showGlobeToast(city);
        }, 280);
      });
    }

    if (contactToggle) {
      contactToggle.addEventListener("click", function () {
        setContactSheetOpen(!state.contactSheetOpen);
      });
    }

    // Keyboard arrow navigation for atlas
    window.addEventListener("keydown", function (ev) {
      var tag = ev.target && ev.target.tagName ? ev.target.tagName.toLowerCase() : "";
      if (tag === "input" || tag === "textarea" || tag === "select") return;
      if (ev.key === "ArrowLeft") {
        selectCity(state.activeCityIndex - 1, { flyGlobe: true, pauseOrbit: true });
      } else if (ev.key === "ArrowRight") {
        selectCity(state.activeCityIndex + 1, { flyGlobe: true, pauseOrbit: true });
      }
    });

    // Horizontal swipe on photo plate for mobile touch ergonomics
    if (plateFrame) {
      var touchStartX = 0;
      var touchStartY = 0;
      plateFrame.addEventListener(
        "touchstart",
        function (ev) {
          if (!ev.touches || !ev.touches.length) return;
          touchStartX = ev.touches[0].clientX;
          touchStartY = ev.touches[0].clientY;
        },
        { passive: true }
      );
      plateFrame.addEventListener(
        "touchend",
        function (ev) {
          if (!ev.changedTouches || !ev.changedTouches.length) return;
          var dx = ev.changedTouches[0].clientX - touchStartX;
          var dy = ev.changedTouches[0].clientY - touchStartY;
          if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.4) {
            if (dx < 0) {
              selectCity(state.activeCityIndex + 1, { flyGlobe: true, pauseOrbit: true });
            } else {
              selectCity(state.activeCityIndex - 1, { flyGlobe: true, pauseOrbit: true });
            }
          }
        },
        { passive: true }
      );
    }
  }

  /* ========================================================================
     7. ACT 3 · PROGRESSIVE 4-FOLD COTTON PAPER LETTER
     ======================================================================== */
  function initLetter() {
    var progressItems = document.querySelectorAll("#fold-progress li");
    var unfoldButtons = document.querySelectorAll(".btn-unfold[data-fold]");
    var backTopBtn = document.getElementById("btn-back-top");
    var refoldBtn = document.getElementById("btn-refold");

    function updateProgress(count) {
      state.openedFolds = count;
      progressItems.forEach(function (li) {
        var step = parseInt(li.getAttribute("data-step") || "0", 10);
        li.classList.toggle("is-opened", step <= count);
      });
    }

    function openFold(foldNumber) {
      var foldEl = document.getElementById("letter-fold-" + foldNumber);
      var triggerWrap = document.getElementById("fold-trigger-" + foldNumber + "-wrap");
      if (!foldEl) return;

      if (triggerWrap) {
        triggerWrap.hidden = true;
      }
      foldEl.hidden = false;
      updateProgress(Math.max(state.openedFolds, foldNumber));

      if (window.gsap && !prefersReducedMotion) {
        window.gsap.fromTo(
          foldEl,
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.62,
            ease: "power2.out",
            clearProps: "transform,opacity"
          }
        );

        var proseChildren = foldEl.querySelectorAll(
          ".fold-prose p, .letter-signature, .letter-epilogue"
        );
        if (proseChildren.length) {
          window.gsap.fromTo(
            proseChildren,
            { opacity: 0, y: 12 },
            {
              opacity: 1,
              y: 0,
              duration: 0.58,
              stagger: 0.085,
              ease: "power2.out",
              clearProps: "transform,opacity"
            }
          );
        }
      }

      window.setTimeout(function () {
        var rect = foldEl.getBoundingClientRect();
        if (rect.top > window.innerHeight * 0.52 || rect.bottom > window.innerHeight) {
          var targetY = window.scrollY + rect.top - 96;
          window.scrollTo({
            top: Math.max(0, targetY),
            behavior: prefersReducedMotion ? "auto" : "smooth"
          });
        }
      }, 120);
    }

    function resetFolds() {
      for (var i = 1; i <= 4; i++) {
        var foldEl = document.getElementById("letter-fold-" + i);
        var triggerWrap = document.getElementById("fold-trigger-" + i + "-wrap");
        if (foldEl) foldEl.hidden = true;
        if (triggerWrap) triggerWrap.hidden = false;
      }
      updateProgress(0);
      var letterSection = document.getElementById("act-letter");
      if (letterSection) {
        letterSection.scrollIntoView({
          behavior: prefersReducedMotion ? "auto" : "smooth",
          block: "start"
        });
      }
    }

    unfoldButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var foldNum = parseInt(btn.getAttribute("data-fold") || "0", 10);
        if (foldNum >= 1 && foldNum <= 4) {
          openFold(foldNum);
        }
      });
    });

    if (backTopBtn) {
      backTopBtn.addEventListener("click", function () {
        window.scrollTo({
          top: 0,
          behavior: prefersReducedMotion ? "auto" : "smooth"
        });
      });
    }

    if (refoldBtn) {
      refoldBtn.addEventListener("click", resetFolds);
    }
  }

  /* ========================================================================
     8. ADAPTIVE MASTHEAD & CINEMA COVER OPENING CHOREOGRAPHY
     ======================================================================== */
  function initMasthead() {
    var masthead = document.getElementById("masthead");
    var letterSection = document.getElementById("act-letter");
    if (!masthead) return;

    function syncMasthead() {
      var scrolled = window.scrollY > 24;
      masthead.classList.toggle("is-scrolled", scrolled);

      if (letterSection) {
        var rect = letterSection.getBoundingClientRect();
        var inPaper = rect.top <= masthead.offsetHeight + 12;
        masthead.classList.toggle("is-paper", inPaper);
      }
    }

    syncMasthead();
    window.addEventListener("scroll", syncMasthead, { passive: true });
    window.addEventListener("resize", syncMasthead, { passive: true });
  }

  function initHeroIntro() {
    if (!window.gsap || prefersReducedMotion) return;

    var reveals = document.querySelectorAll("#act-hero .hero-reveal");
    var lines = document.querySelectorAll("#act-hero .stanza-line");

    window.requestAnimationFrame(function () {
      var tl = window.gsap.timeline({ defaults: { ease: "power2.out" } });
      if (reveals.length) {
        tl.from(reveals, {
          opacity: 0,
          y: 12,
          duration: 0.52,
          stagger: 0.06,
          clearProps: "transform,opacity"
        });
      }
      if (lines.length) {
        tl.from(
          lines,
          {
            opacity: 0,
            y: 10,
            duration: 0.48,
            stagger: 0.09,
            clearProps: "transform,opacity"
          },
          "-=0.28"
        );
      }
    });
  }

  /* ========================================================================
     9. BOOTSTRAP
     ======================================================================== */
  function boot() {
    initMasthead();
    initAudio();
    initAtlas();
    initGlobe();
    initLetter();
    initHeroIntro();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();
