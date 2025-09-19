(function (global) {
  "use strict";

  var MapGen = {
    W: 40,
    H: 24,
    WALL: "#",
    FLOOR: ".",
    grid: null,
  };

  function createGrid(W, H, fill) {
    var g = [];
    for (var y = 0; y < H; y++) {
      g[y] = [];
      for (var x = 0; x < W; x++) g[y][x] = fill;
    }
    return g;
  }

  function carveRoom(grid, x0, y0, w, h, W, H) {
    for (var y = y0; y < y0 + h; y++)
      for (var x = x0; x < x0 + w; x++)
        if (x >= 0 && x < W && y >= 0 && y < H) grid[y][x] = MapGen.FLOOR;
  }

  function addHSpine(grid, y, W) {
    for (var x = 0; x < W; x++) grid[y][x] = MapGen.FLOOR;
  }
  function addVSpine(grid, x, H) {
    for (var y = 0; y < H; y++) grid[y][x] = MapGen.FLOOR;
  }

  function ensureConnectivity(grid, W, H) {
    var start = global.Utils.findAnyFloor(grid, W, H);
    if (!start) return;
    var seen = global.Utils.bfsReachable(grid, W, H, start.x, start.y);
    var changed = true;

    while (changed) {
      changed = false;
      for (var y = 0; y < H; y++) {
        for (var x = 0; x < W; x++) {
          if (grid[y][x] !== MapGen.FLOOR) continue;
          var k = x + "_" + y;
          if (seen[k]) continue;

          var best = null,
            bestD = 1e9;
          for (var yy = 0; yy < H; yy++)
            for (var xx = 0; xx < W; xx++) {
              var kk = xx + "_" + yy;
              if (!seen[kk]) continue;
              var d = Math.abs(xx - x) + Math.abs(yy - y);
              if (d < bestD) {
                bestD = d;
                best = { x: xx, y: yy };
              }
            }

          var cx = x,
            cy = y;
          while (cx !== best.x) {
            grid[cy][cx] = MapGen.FLOOR;
            cx += best.x > cx ? 1 : -1;
          }
          while (cy !== best.y) {
            grid[cy][cx] = MapGen.FLOOR;
            cy += best.y > cy ? 1 : -1;
          }

          seen = global.Utils.bfsReachable(grid, W, H, start.x, start.y);
          changed = true;
        }
      }
    }
  }

  MapGen.generate = function () {
    var W = MapGen.W,
      H = MapGen.H;
    var grid = createGrid(W, H, MapGen.WALL);

    var rc = global.Utils.randInt(5, 10);
    for (var i = 0; i < rc; i++) {
      var rw = global.Utils.randInt(3, 8),
        rh = global.Utils.randInt(3, 8);
      var rx = global.Utils.randInt(1, W - rw - 2),
        ry = global.Utils.randInt(1, H - rh - 2);
      carveRoom(grid, rx, ry, rw, rh, W, H);
    }

    var usedRows = {},
      hc = global.Utils.randInt(3, 5);
    for (i = 0; i < hc; i++) {
      var y = global.Utils.randInt(1, H - 2);
      if (usedRows[y]) {
        i--;
        continue;
      }
      usedRows[y] = true;
      addHSpine(grid, y, W);
    }

    var usedCols = {},
      vc = global.Utils.randInt(3, 5);
    for (i = 0; i < vc; i++) {
      var x = global.Utils.randInt(1, W - 2);
      if (usedCols[x]) {
        i--;
        continue;
      }
      usedCols[x] = true;
      addVSpine(grid, x, H);
    }

    ensureConnectivity(grid, W, H);

    MapGen.grid = grid;
    return grid;
  };

  global.MapGen = MapGen;
})(this);
