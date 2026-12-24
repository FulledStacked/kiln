(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.Kiln = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  function openDB(name, version) {
    return new Promise(function (resolve, reject) {
      var req = indexedDB.open(name, version || 1);
      req.onupgradeneeded = function (e) {
        var db = e.target.result;
        var stores = Array.prototype.slice.call(e.target.transaction.objectStoreNames);
        if (stores.length === 0) {
          db.createObjectStore("default", { keyPath: "id" });
        }
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error); };
    });
  }

  function Collection(db, name) {
    this._db = db;
    this._name = name;
  }

  Collection.prototype._tx = function (mode) {
    return this._db.transaction(this._name, mode).objectStore(this._name);
  };

  Collection.prototype.all = function () {
    var self = this;
    return new Promise(function (resolve, reject) {
      var req = self._tx("readonly").getAll();
      req.onsuccess = function () { resolve(req.result || []); };
      req.onerror = function () { reject(req.error); };
    });
  };

  Collection.prototype.get = function (id) {
    var self = this;
    return new Promise(function (resolve, reject) {
      var req = self._tx("readonly").get(id);
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error); };
    });
  };

  Collection.prototype.put = function (obj) {
    var self = this;
    return new Promise(function (resolve, reject) {
      var req = self._tx("readwrite").put(obj);
      req.onsuccess = function () { resolve(obj); };
      req.onerror = function () { reject(req.error); };
    });
  };

  Collection.prototype.delete = function (id) {
    var self = this;
    return new Promise(function (resolve, reject) {
      var req = self._tx("readwrite").delete(id);
      req.onsuccess = function () { resolve(); };
      req.onerror = function () { reject(req.error); };
    });
  };

  Collection.prototype.clear = function () {
    var self = this;
    return new Promise(function (resolve, reject) {
      var req = self._tx("readwrite").clear();
      req.onsuccess = function () { resolve(); };
      req.onerror = function () { reject(req.error); };
    });
  };

  Collection.prototype.where = function (fn) {
    return this.all().then(function (items) {
      return items.filter(fn);
    });
  };

  function Database(db) {
    this._db = db;
    this._collections = {};
  }

  Database.prototype.collection = function (name) {
    if (!this._collections[name]) {
      var storeName = name || "default";
      if (!this._db.objectStoreNames.contains(storeName)) {
        // If store doesn't exist, fall back to default or create via upgrade
        // For simplicity in demo: use default store for unknown collections
        if (this._db.objectStoreNames.contains("default")) {
          this._collections[name] = new Collection(this._db, "default");
        } else {
          throw new Error("Collection not found: " + name);
        }
      } else {
        this._collections[name] = new Collection(this._db, storeName);
      }
    }
    return this._collections[name];
  };

  function open(name, version) {
    return openDB(name, version).then(function (db) {
      return new Database(db);
    });
  }

  return {
    open: open
  };
});
