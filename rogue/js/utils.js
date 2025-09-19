(function (global) {
  "use strict";

  var Utils = {
    randInt: function (a, b) {
      return Math.floor(Math.random() * (b - a + 1)) + a;
    },

    shuffle: function (arr) {
      for (var i = arr.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var t = arr[i];
        arr[i] = arr[j];
        arr[j] = t;
      }
      return arr;
    },

    findAnyFloor: function (grid, W, H) {
      for (var y = 0; y < H; y++)
        for (var x = 0; x < W; x++)
          if (grid[y][x] === ".") return { x: x, y: y };
      return null;
    },

    bfsReachable: function (grid, W, H, sx, sy) {
      var seen = {};
      if (!grid || sx < 0 || sy < 0 || sx >= W || sy >= H) return seen;
      if (grid[sy][sx] !== ".") return seen;

      var q = [{ x: sx, y: sy }];
      seen[sx + "_" + sy] = true;
      var dirs = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ];

      while (q.length) {
        var c = q.shift();
        for (var i = 0; i < 4; i++) {
          var nx = c.x + dirs[i][0],
            ny = c.y + dirs[i][1];
          if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
          if (grid[ny][nx] !== ".") continue;
          var k = nx + "_" + ny;
          if (seen[k]) continue;
          seen[k] = true;
          q.push({ x: nx, y: ny });
        }
      }
      return seen;
    },
  };

  global.Utils = Utils;
})(this);
