/**
 * storage.js
 * localStorage への安全なアクセスラッパー
 * file:// 環境やプライバシー設定による SecurityError を防ぐため、
 * 利用できない場合は自動でメモリフォールバックへ切り替えます。
 */
(function (global) {
  "use strict";

  var memoryFallback = new Map();

  function getBackend() {
    try {
      if (typeof global.localStorage !== "undefined" && global.localStorage !== null) {
        var probeKey = "__portfolio_storage_probe__";
        global.localStorage.setItem(probeKey, "1");
        global.localStorage.removeItem(probeKey);
        return global.localStorage;
      }
    } catch (_err) {
      return null;
    }
    return null;
  }

  function getRaw(key) {
    var backend = getBackend();
    if (backend) {
      try {
        return backend.getItem(key);
      } catch (_err) {
        // fall through to memory fallback
      }
    }
    return memoryFallback.has(key) ? memoryFallback.get(key) : null;
  }

  function setRaw(key, value) {
    var backend = getBackend();
    if (backend) {
      try {
        backend.setItem(key, value);
        return true;
      } catch (_err) {
        // fall through to memory fallback
      }
    }
    memoryFallback.set(key, value);
    return false;
  }

  function getJSON(key, fallback) {
    var raw = getRaw(key);
    if (raw === null || raw === undefined || raw === "") {
      return fallback;
    }
    try {
      return JSON.parse(raw);
    } catch (_err) {
      return fallback;
    }
  }

  function setJSON(key, value) {
    try {
      return setRaw(key, JSON.stringify(value));
    } catch (_err) {
      return false;
    }
  }

  function remove(key) {
    var backend = getBackend();
    if (backend) {
      try {
        backend.removeItem(key);
      } catch (_err) {
        // ignore
      }
    }
    memoryFallback.delete(key);
  }

  function createMemoryStorage() {
    var map = new Map();
    return {
      getJSON: function (key, fallback) {
        if (!map.has(key)) return fallback;
        try {
          return JSON.parse(map.get(key));
        } catch (_err) {
          return fallback;
        }
      },
      setJSON: function (key, value) {
        map.set(key, JSON.stringify(value));
        return true;
      },
      remove: function (key) {
        map.delete(key);
      }
    };
  }

  global.SafeStorage = {
    getJSON: getJSON,
    setJSON: setJSON,
    remove: remove,
    createMemoryStorage: createMemoryStorage
  };
})(typeof window !== "undefined" ? window : globalThis);
