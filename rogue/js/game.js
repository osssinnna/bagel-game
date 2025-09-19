(function (global, $) {
  "use strict";

  function Game() {
    this.W = 40;
    this.H = 24;
    this.TILE = 25;
    this._loop = null;

    this.grid = null;
    this.hero = null;
    this.enemies = [];
    this.potions = [];
    this.swords = [];
  }

  Game.prototype._inBounds = function (x, y) {
    return x >= 0 && y >= 0 && x < this.W && y < this.H;
  };
  Game.prototype._isFloor = function (x, y) {
    return this.grid[y][x] === ".";
  };

  Game.prototype._isBusy = function (x, y) {
    if (this.hero && this.hero.x === x && this.hero.y === y) return true;
    for (var i = 0; i < this.enemies.length; i++)
      if (this.enemies[i].x === x && this.enemies[i].y === y) return true;
    for (i = 0; i < this.potions.length; i++)
      if (this.potions[i].x === x && this.potions[i].y === y) return true;
    for (i = 0; i < this.swords.length; i++)
      if (this.swords[i].x === x && this.swords[i].y === y) return true;
    return false;
  };

  Game.prototype._randomEmpty = function () {
    var x,
      y,
      guard = 0;
    do {
      x = Utils.randInt(0, this.W - 1);
      y = Utils.randInt(0, this.H - 1);
      guard++;
      if (guard > 10000) break;
    } while (!this._isFloor(x, y) || this._isBusy(x, y));
    return { x: x, y: y };
  };

  Game.prototype._placeEntities = function () {
    this.enemies = [];
    this.potions = [];
    this.swords = [];
    var p = this._randomEmpty();
    this.hero = { x: p.x, y: p.y, hp: 100, dmg: 1 };

    for (var i = 0; i < 10; i++) {
      p = this._randomEmpty();
      this.enemies.push({ x: p.x, y: p.y, hp: 30, dmg: 1 });
    }

    for (i = 0; i < 10; i++) {
      p = this._randomEmpty();
      this.potions.push({ x: p.x, y: p.y });
    }

    for (i = 0; i < 2; i++) {
      p = this._randomEmpty();
      this.swords.push({ x: p.x, y: p.y });
    }
  };

  Game.prototype._render = function () {
    var $f = $(".field")
      .empty()
      .css({
        width: this.W * this.TILE + "px",
        height: this.H * this.TILE + "px",
      });

    for (var y = 0; y < this.H; y++) {
      for (var x = 0; x < this.W; x++) {
        var $t = $('<div class="tile"></div>').css({
          left: x * this.TILE + "px",
          top: y * this.TILE + "px",
        });

        var placed = false;
        if (!this._isFloor(x, y)) {
          $t.addClass("tileW");
          placed = true;
        } else {
          if (this.hero.x === x && this.hero.y === y) {
            $t.addClass("tileP").append(
              $('<div class="health">').attr(
                "style",
                "width:" + Math.max(0, Math.min(100, this.hero.hp)) + "%"
              )
            );
            placed = true;
          } else {
            for (var i = 0; i < this.enemies.length; i++) {
              var e = this.enemies[i];
              if (e.x === x && e.y === y) {
                $t.addClass("tileE").append(
                  $('<div class="health">').attr(
                    "style",
                    "width:" + Math.max(0, Math.min(100, e.hp)) + "%"
                  )
                );
                placed = true;
                break;
              }
            }
            if (!placed) {
              for (i = 0; i < this.potions.length; i++)
                if (this.potions[i].x === x && this.potions[i].y === y) {
                  $t.addClass("tileHP");
                  placed = true;
                  break;
                }
            }
            if (!placed) {
              for (i = 0; i < this.swords.length; i++)
                if (this.swords[i].x === x && this.swords[i].y === y) {
                  $t.addClass("tileSW");
                  placed = true;
                  break;
                }
            }
          }
        }
        $f.append($t);
      }
    }
  };

  Game.prototype._applyContactDamage = function () {
    for (var i = 0; i < this.enemies.length; i++) {
      var e = this.enemies[i];
      if (Math.abs(e.x - this.hero.x) + Math.abs(e.y - this.hero.y) === 1) {
        this.hero.hp -= e.dmg;
      }
    }
  };

  Game.prototype._moveHero = function (dx, dy) {
    var nx = this.hero.x + dx,
      ny = this.hero.y + dy;
    if (!this._inBounds(nx, ny) || !this._isFloor(nx, ny)) return;

    for (var i = this.potions.length - 1; i >= 0; i--)
      if (this.potions[i].x === nx && this.potions[i].y === ny) {
        this.hero.hp = Math.min(100, this.hero.hp + 25);
        this.potions.splice(i, 1);
      }
    for (i = this.swords.length - 1; i >= 0; i--)
      if (this.swords[i].x === nx && this.swords[i].y === ny) {
        this.hero.dmg += 1;
        this.swords.splice(i, 1);
      }

    this.hero.x = nx;
    this.hero.y = ny;
  };

  Game.prototype._attack = function () {
    var dirs = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];
    for (var i = this.enemies.length - 1; i >= 0; i--) {
      var e = this.enemies[i];
      for (var d = 0; d < 4; d++)
        if (
          e.x === this.hero.x + dirs[d][0] &&
          e.y === this.hero.y + dirs[d][1]
        )
          e.hp -= this.hero.dmg;
      if (e.hp <= 0) this.enemies.splice(i, 1);
    }
  };

  Game.prototype._enemyTurn = function () {
    for (var i = 0; i < this.enemies.length; i++) {
      var e = this.enemies[i];

      if (Math.abs(e.x - this.hero.x) + Math.abs(e.y - this.hero.y) === 1) {
        continue;
      }

      var dirs = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ];
      var r = dirs[Utils.randInt(0, dirs.length - 1)];
      var nx = e.x + r[0],
        ny = e.y + r[1];
      if (!this._inBounds(nx, ny) || !this._isFloor(nx, ny)) continue;

      var blocked = this.hero.x === nx && this.hero.y === ny;
      if (!blocked)
        for (var j = 0; j < this.enemies.length; j++)
          if (j !== i && this.enemies[j].x === nx && this.enemies[j].y === ny) {
            blocked = true;
            break;
          }
      if (!blocked) {
        e.x = nx;
        e.y = ny;
      }
    }
  };

  Game.prototype._onKey = function (e) {
    var k = e.which || e.keyCode,
      acted = false;

    if (k === 65) {
      // A
      this._moveHero(-1, 0);
      acted = true;
    } else if (k === 68) {
      // D
      this._moveHero(1, 0);
      acted = true;
    } else if (k === 87) {
      // W
      this._moveHero(0, -1);
      acted = true;
    } else if (k === 83) {
      // S
      this._moveHero(0, 1);
      acted = true;
    } else if (k === 32) {
      // Space
      this._attack();
      acted = true;
    }

    if (!acted) return;

    if (this.enemies.length === 0) {
      this._render();
      clearInterval(this._loop);
      $(document).off("keydown", this._boundKey);
      alert("You win!");
      return;
    }
    if (this.hero.hp <= 0) {
      this._render();
      clearInterval(this._loop);
      $(document).off("keydown", this._boundKey);
      alert("Game Over");
      return;
    }
    this._render();
  };

  Game.prototype._tick = function () {
    this._enemyTurn();

    this._applyContactDamage();

    if (this.hero.hp <= 0) {
      this._render();
      clearInterval(this._loop);
      $(document).off("keydown", this._boundKey);
      alert("Game Over");
      return;
    }
    if (this.enemies.length === 0) {
      this._render();
      clearInterval(this._loop);
      $(document).off("keydown", this._boundKey);
      alert("You win!");
      return;
    }

    this._render();
  };

  Game.prototype.init = function () {
    this.grid = MapGen.generate();
    this._placeEntities();
    this._render();
    this._loop = setInterval(this._tick.bind(this), 300);

    this._boundKey = this._onKey.bind(this);
    $(document).on("keydown", this._boundKey);
  };

  global.Game = Game;
})(this, jQuery);
