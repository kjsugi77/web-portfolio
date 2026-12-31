/**
 * rotator.js
 * 未閲覧の要素を優先してランダムに1件選出する共通ローテーター
 * - 全件を一通り見終わるまでは同じ要素を重複表示しません。
 * - 全件閲覧後に新しい1周へリセットする際、直前に表示した要素は連続しないようにします。
 * - ブラウザと Node.js（単体テスト）のどちらからも利用できます。
 */
(function (root, factory) {
  "use strict";
  var api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.UnseenRotator = api;
  }
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  function normalizeState(raw, validIds) {
    var validSet = new Set(validIds);
    var seenIds = [];
    if (raw && Array.isArray(raw.seenIds)) {
      for (var i = 0; i < raw.seenIds.length; i++) {
        var id = raw.seenIds[i];
        if (validSet.has(id) && seenIds.indexOf(id) === -1) {
          seenIds.push(id);
        }
      }
    }
    var lastId = raw && typeof raw.lastId === "string" && validSet.has(raw.lastId)
      ? raw.lastId
      : null;
    return { seenIds: seenIds, lastId: lastId };
  }

  function safeRead(storage, key) {
    try {
      if (storage && typeof storage.getJSON === "function") {
        return storage.getJSON(key, null);
      }
      if (storage && typeof storage.getItem === "function") {
        var raw = storage.getItem(key);
        return raw ? JSON.parse(raw) : null;
      }
    } catch (_err) {
      return null;
    }
    return null;
  }

  function safeWrite(storage, key, value) {
    try {
      if (storage && typeof storage.setJSON === "function") {
        storage.setJSON(key, value);
        return;
      }
      if (storage && typeof storage.setItem === "function") {
        storage.setItem(key, JSON.stringify(value));
      }
    } catch (_err) {
      // Ignore storage write failures cleanly
    }
  }

  function pickNext(items, storageKey, storage, rng) {
    if (!Array.isArray(items) || items.length === 0) {
      return { item: null, seenCount: 0, totalCount: 0, resetOccurred: false };
    }

    var randomFn = typeof rng === "function" ? rng : Math.random;
    var validIds = items.map(function (item) {
      return item.id;
    });
    var state = normalizeState(safeRead(storage, storageKey), validIds);
    var unseen = items.filter(function (item) {
      return state.seenIds.indexOf(item.id) === -1;
    });

    var resetOccurred = false;
    var candidates = unseen;

    if (candidates.length === 0) {
      resetOccurred = true;
      state.seenIds = [];
      candidates = items.length > 1 && state.lastId
        ? items.filter(function (item) {
            return item.id !== state.lastId;
          })
        : items.slice();
    }

    var idx = Math.floor(randomFn() * candidates.length);
    if (idx < 0) idx = 0;
    if (idx >= candidates.length) idx = candidates.length - 1;

    var picked = candidates[idx];
    state.seenIds.push(picked.id);
    state.lastId = picked.id;
    safeWrite(storage, storageKey, state);

    return {
      item: picked,
      seenCount: state.seenIds.length,
      totalCount: items.length,
      resetOccurred: resetOccurred
    };
  }

  function markSeen(id, items, storageKey, storage) {
    if (!Array.isArray(items) || items.length === 0) {
      return { seenCount: 0, totalCount: 0 };
    }
    var validIds = items.map(function (item) {
      return item.id;
    });
    if (validIds.indexOf(id) === -1) {
      return { seenCount: 0, totalCount: items.length };
    }
    var state = normalizeState(safeRead(storage, storageKey), validIds);
    if (state.seenIds.indexOf(id) === -1) {
      state.seenIds.push(id);
    }
    state.lastId = id;
    safeWrite(storage, storageKey, state);
    return {
      seenCount: state.seenIds.length,
      totalCount: items.length
    };
  }

  return {
    pickNext: pickNext,
    markSeen: markSeen
  };
});
