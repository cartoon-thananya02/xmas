/**
 * Christmas Pixel World — Pixel Art SVG Sprite Engine
 * ---------------------------------------------------------------------------
 * Renders authentic crisp-edge pixel art using SVG <rect> matrices.
 * Zero external image URLs — every illustration is self-contained and sharp.
 */
(function (global) {
  "use strict";

  function renderPixelGrid(rows, palette, className, label) {
    var height = rows.length;
    var width = rows[0] ? rows[0].length : 16;

    // Group horizontal consecutive identical pixels into single rects for compact DOM
    var rects = [];
    for (var y = 0; y < height; y++) {
      var row = rows[y];
      var x = 0;
      while (x < row.length) {
        var ch = row[x];
        if (ch === "." || !palette[ch]) {
          x++;
          continue;
        }
        var span = 1;
        while (x + span < row.length && row[x + span] === ch) {
          span++;
        }
        rects.push(
          '<rect x="' + x + '" y="' + y + '" width="' + span + '" height="1" fill="' + palette[ch] + '"/>'
        );
        x += span;
      }
    }

    var cls = className ? ' class="' + className + '"' : "";
    var aria = label ? ' role="img" aria-label="' + label.replace(/"/g, "&quot;") + '"' : ' aria-hidden="true"';

    return (
      '<svg' + cls + aria +
      ' viewBox="0 0 ' + width + ' ' + height + '"' +
      ' shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg">' +
      rects.join("") +
      "</svg>"
    );
  }

  var OBJECT_SPRITES = {
    christmas_tree: {
      palette: {
        o: "#13221A",
        g: "#315B46",
        l: "#4A8B68",
        d: "#214031",
        y: "#F4D58D",
        r: "#D95D5D",
        p: "#F5C8D5",
        b: "#B9DDF5",
        t: "#6E4730",
        k: "#4A2E1D"
      },
      rows: [
        ".......yy.......",
        "......yyyy......",
        ".......yy.......",
        "......oggo......",
        ".....oglggo.....",
        "....ogrgbgdo....",
        ".....oggggo.....",
        "....oglggylo....",
        "...ogpgggggdo...",
        "..oggrgggggldo..",
        "....ogggggdo....",
        "...ogblggrggo...",
        "..ogggggpyggdo..",
        ".oggggygggggddo.",
        "......tkkt......",
        "......tkkt......"
      ]
    },

    christmas_present: {
      palette: {
        o: "#4A1C24",
        r: "#D95D5D",
        s: "#B34040",
        h: "#EE7D7D",
        y: "#F4D58D",
        g: "#FFEBB5",
        p: "#F5C8D5"
      },
      rows: [
        "................",
        "....ooo..ooo....",
        "...oyyyooyyyo...",
        "...oygyooygyo...",
        "....oooooooo....",
        "..ooooyyyooooo..",
        ".ohhhhyyyrrrrro.",
        ".ohhhhyggrrrrro.",
        "..ooooyyyooooo..",
        "..orrrryyssssso.",
        "..oryyyyyyyyssso",
        "..orrrryyssssso.",
        "..orrrryyssssso.",
        "..orrrryyssssso.",
        "..ooooooooooooo.",
        "................"
      ]
    },

    golden_star: {
      palette: {
        o: "#7B561B",
        y: "#F4D58D",
        l: "#FFF5CC",
        d: "#D9A94E",
        s: "#FFFDF7"
      },
      rows: [
        ".......oo.......",
        "..s...oyyo......",
        "......oylo......",
        ".....oyyyyo.....",
        ".oooooylllooooo.",
        "oyyyyylllllyyyyo",
        ".oyyylllllllydo.",
        "..oyyylsslyddo..",
        "...oyylllyddo...",
        "...oyyylddddo...",
        "..oyyyyooydddo..",
        "..oyyyo..odddo..",
        ".oyyyo....odddo.",
        ".oooo......oooo.",
        "........s.......",
        "................"
      ]
    },

    snowflake: {
      palette: {
        w: "#FFFDF7",
        b: "#B9DDF5",
        d: "#7FB6DC",
        o: "#3C6E91"
      },
      rows: [
        ".......ww.......",
        "...b..bwwb..b...",
        "..bwb..bb..bwb..",
        "...bwb.ww.bwb...",
        ".bb.bwbwwbwb.bb.",
        "..bwb.bwwb.bwb..",
        "...dwwwbbwwwd...",
        "wwbbwwbwwbwwbbww",
        "wwbbwwbwwbwwbbww",
        "...dwwwbbwwwd...",
        "..bwb.bwwb.bwb..",
        ".bb.bwbwwbwb.bb.",
        "...bwb.ww.bwb...",
        "..bwb..bb..bwb..",
        "...b..bwwb..b...",
        ".......ww......."
      ]
    },

    candy_cane: {
      palette: {
        o: "#4A1C24",
        r: "#D95D5D",
        w: "#FFFDF7",
        p: "#F5C8D5",
        s: "#E5D8D2"
      },
      rows: [
        ".....oooooo.....",
        "...oorrwwrroo...",
        "..orrwwwwwwrro..",
        "..orwwrroorrwo..",
        "..owrroo..orwo..",
        "..owwo....orro..",
        "..orro....owwo..",
        "..oooo....owwo..",
        "..........orro..",
        "..........orro..",
        "..........owwo..",
        "..........owwo..",
        "..........orro..",
        "..........owwo..",
        "..........osso..",
        "...........oo..."
      ]
    },

    teddy_bear: {
      palette: {
        o: "#3B2316",
        b: "#A96E47",
        l: "#C78A5F",
        c: "#F5DFC6",
        r: "#D95D5D",
        p: "#F5C8D5",
        w: "#FFFDF7"
      },
      rows: [
        "......oooo......",
        "....oorrrroo....",
        "...orrrrrrrro...",
        "..ooowwwwwwooo..",
        ".obboooooooobbo.",
        ".oblbbbbbbbblbo.",
        "..obobbbbbobbo..",
        "..obbccccccbbo..",
        "..obpccoccocbo..",
        "...obccccccbo...",
        "...oorrrrrroo...",
        "..oobrrrrrrboo..",
        ".obbbccccccbbbo.",
        ".oobbccccccbboo.",
        "..obboooooobbo..",
        "...oo......oo..."
      ]
    },

    christmas_bell: {
      palette: {
        o: "#5C3D12",
        y: "#F4D58D",
        l: "#FFF5CC",
        d: "#C9963B",
        r: "#D95D5D",
        h: "#EE7D7D"
      },
      rows: [
        "......oooo......",
        ".....orrrro.....",
        "....orhrrrho....",
        "....oroooooo....",
        ".....oyyyyo.....",
        "....oyllllyo....",
        "...oylllyyyyo...",
        "...oylllyyydo...",
        "...oyyyyyyddo...",
        "..oyyyyyyydddo..",
        "..oyyyyyyddddo..",
        ".oyyyyyyddddddo.",
        ".oooooooooooooo.",
        "......oddo......",
        ".......oo.......",
        "................"
      ]
    },

    christmas_candle: {
      palette: {
        o: "#3D2218",
        y: "#F4D58D",
        f: "#FF9F43",
        w: "#FFFDF7",
        c: "#FFE9C9",
        r: "#D95D5D",
        s: "#B34040",
        g: "#315B46"
      },
      rows: [
        ".......yy.......",
        "......yffy......",
        "......yfwy......",
        ".......ff.......",
        ".......oo.......",
        ".....oowwoo.....",
        ".....owccwo.....",
        ".....orrrro.....",
        ".....orrrso.....",
        ".....orrrso.....",
        ".....orrrso.....",
        "....oorrrsoo....",
        "...oggggggggo...",
        "..oyyyyyyyyyyo..",
        "...oooooooooo...",
        "................"
      ]
    },

    christmas_stocking: {
      palette: {
        o: "#4A1C24",
        w: "#FFFDF7",
        s: "#D9E4EC",
        r: "#D95D5D",
        d: "#B34040",
        y: "#F4D58D"
      },
      rows: [
        "....oooooooo....",
        "...owwwwwwwwo...",
        "...owwwwwwwso...",
        "...oooooooooo...",
        "....orrrrrrro...",
        "....orryyrrdo...",
        "....orryyrrdo...",
        "....orrrrrrdo...",
        "....orrrrrddo...",
        "...oorrrrrddo...",
        "..orrrrrrrddo...",
        ".orrrrrrrrddo...",
        ".orrrddddddd0...".replace("0", "o"),
        "..oorrddddoo....",
        "....ooooooo.....",
        "................"
      ]
    },

    reindeer: {
      palette: {
        o: "#382114",
        a: "#D6B07B",
        b: "#9C623E",
        l: "#BA7D54",
        c: "#EAD0B3",
        r: "#D95D5D",
        g: "#315B46",
        y: "#F4D58D"
      },
      rows: [
        "..ao........oa..",
        "..aao..oo..oaa..",
        "...oaoooooao....",
        "...oobbbbbboo...",
        "..obbllllllbbo..",
        "..obobbbbbobbo..",
        "...obccccccbo...",
        "...occrrrrcco...",
        "....ocoooooco...",
        "....ogggggggo...",
        "....oggyygggo...",
        "...oobbbbbbbbo..",
        "...obbbllbbbbo..",
        "...obbo..obbo...",
        "...obbo..obbo...",
        "....oo....oo...."
      ]
    }
  };

  var SNOWMAN_SPRITE = {
    palette: {
      o: "#182A43",
      w: "#FFFDF7",
      s: "#B9DDF5",
      r: "#D95D5D",
      y: "#F4D58D",
      n: "#FF8C42",
      h: "#315B46",
      b: "#5D4037"
    },
    rows: [
      "......oooooo......",
      ".....orrrrrro.....",
      "....ohhhhhhhho....",
      "...oooooooooooo...",
      ".....owwwwwwo.....",
      "....owowwwowwo....",
      "....owwwnnwwwo....",
      ".....owwwwwso.....",
      "....oorrrrrroo....",
      "...orrrrrryrroo...",
      "..bowwwwwwwwwoob..",
      ".b.owwwowwwwwo..b.",
      "...owwwwwwwwso....",
      "...owwwowwwwso....",
      "....owwwwwsso.....",
      ".....ooooooo......"
    ]
  };

  var COZY_HOUSE_SPRITE = {
    palette: {
      o: "#101B2D",
      w: "#FFFDF7",
      s: "#B9DDF5",
      r: "#D95D5D",
      d: "#9D3B3B",
      b: "#6E4730",
      k: "#4E3020",
      y: "#F4D58D",
      l: "#FFF5CC",
      g: "#315B46"
    },
    rows: [
      "................rr......",
      "...............rrrr.....",
      "........wwwww..rddr.....",
      "......wwwwwwwwwrddr.....",
      "....wwwwwwwwwwwwwdr.....",
      "..wwwwwwwwwwwwwwwww.....",
      ".wsssssssssssssssssw....",
      ".ooooooooooooooooooo....",
      "..obbbbbbbbbbbbbbbo.....",
      "..obyylyyobboyylybo.....",
      "..oblllllggggllllbo.....",
      "..obyylyyobboyylybo.....",
      "..obbbbbbodddbbbbbo.....",
      "..obbbbbboddydbbbbo.....",
      "..obbbbbboddobbbbbo.....",
      "..ooooooooooooooooo....."
    ]
  };

  var GIANT_GIFT_CLOSED = {
    palette: {
      o: "#3B1522",
      r: "#D95D5D",
      d: "#AD3C3C",
      p: "#F5C8D5",
      y: "#F4D58D",
      l: "#FFF5CC",
      g: "#D4A346"
    },
    rows: [
      "........oooo....oooo........",
      "......ooylloo..oollyoo......",
      ".....oyllyyyoooooyyyllyo....",
      ".....oyyygllllllllgyyyyo....",
      "......ooooyyyyyyyyooooo.....",
      "..ooooooooyllggllyoooooooo..",
      ".oppppppppyllggllyrrrrrrrrro",
      ".oppppppppyllggllyrrrrrrrrro",
      ".oooooooooyyyyyyyyoooooooooo",
      "..orrrrrrryllggllyddddddddo.",
      "..orrrrrrryllggllyddddddddo.",
      "..orppppppylygglyyddddddddo.",
      "..orppppppylygglyyddddddddo.",
      "..oyyyyyyyyyyyyyyyyyyyyyyyo.",
      "..oyllllllllllllllllllllggo.",
      "..orrrrrrryllggllyddddddddo.",
      "..orrrrrrryllggllyddddddddo.",
      "..orrrrrrryllggllyddddddddo.",
      "..orrrrrrryllggllyddddddddo.",
      "..ooooooooooooooooooooooooo."
    ]
  };

  var GIANT_GIFT_OPEN = {
    palette: {
      o: "#3B1522",
      r: "#D95D5D",
      d: "#AD3C3C",
      p: "#F5C8D5",
      y: "#F4D58D",
      l: "#FFF5CC",
      g: "#D4A346",
      k: "#5E2323"
    },
    rows: [
      ".....yy....ll......ll....yy.",
      "..ll....oo............oo....",
      ".......oyyoo........ooyyo...",
      "......oylllyoo....ooylllyo..",
      ".......oooyyyoooooooyyyoo...",
      ".........l............l.....",
      "..oooooooooooooooooooooooo..",
      ".okkkkkkkkkkkkkkkkkkkkkkkko.",
      ".okkkkkllkkkkkllkkkkllkkkko.",
      "..orrrrrrryllggllyddddddddo.",
      "..orrrrrrryllggllyddddddddo.",
      "..oyyyyyyyyyyyyyyyyyyyyyyyo.",
      "..oyllllllllllllllllllllggo.",
      "..orrrrrrryllggllyddddddddo.",
      "..orrrrrrryllggllyddddddddo.",
      "..orrrrrrryllggllyddddddddo.",
      "..orrrrrrryllggllyddddddddo.",
      "..ooooooooooooooooooooooooo."
    ]
  };

  /**
   * Pixel-Art Character: CARTOON
   * - Young girl, black hair, cute glasses, cheerful smile, rosy cheeks
   * - Blue Chelsea football jersey (#034694 / #1D63C6) with white collar & trim
   * - Dark navy/charcoal bottoms & sneakers
   * - Holding a wrapped Christmas present
   */
  var CARTOON_SPRITE = {
    palette: {
      o: "#131722", // crisp pixel outline
      h: "#1B1E2B", // black hair
      H: "#30364C", // black hair highlight
      s: "#FFE0C8", // warm fair skin
      S: "#F2C4A7", // skin shadow
      c: "#F59EA8", // rosy cheeks
      f: "#283044", // glasses frame
      g: "#DDF3FF", // glasses lens glint
      e: "#1A1E2B", // eyes
      m: "#C95B6B", // cheerful smile
      j: "#034694", // Chelsea royal blue jersey
      J: "#1E66C2", // Chelsea jersey highlight
      k: "#022D61", // Chelsea jersey shadow
      w: "#FFFDF7", // white collar / trim / socks
      y: "#F4D58D", // crest / gold ribbon
      b: "#1F2433", // dark bottoms
      B: "#343B52", // bottoms highlight
      r: "#D95D5D", // wrapped gift box red
      R: "#B34040", // gift box shadow
      p: "#F5C8D5"  // gift bow / accent
    },
    rows: [
      "........oooooooooo........",
      "......oohhhhhhhhhhoo......",
      ".....ohhHHhhhhhhhHHho.....",
      "....ohhhhhhhhhhhhhhhho....",
      "....ohhhsssssssssshhho....",
      "...ohhhsSssssssssSshhho...",
      "...ohhhsfffffffffsshho....",
      "...ohhhsfgefsfgefsfhho....",
      "...ohhhsffffsffffsshho....",
      "...ohhhssccssssccsshho....",
      "....ohhhssssmmsssshhho....",
      "....ohhhhsSssssSshhhho....",
      ".....ooohhhsssshhhooo.....",
      ".......oojwwwwwjjoo.......",
      "......ojjjwwywwjjjjo......",
      ".....ojJJjjjjjjjJjjjo.....",
      "....owjJJjjwyjjjJjjjwo....",
      "....owjjjjjjjjjjjjjjwo....",
      "....ossjjjyyyyyyjjjsso....",
      "....ossjjryyppyyrrjsso....",
      ".....ooorryyyyyyrrooo.....",
      "......oorrryyyyrRroo......",
      "......oorrryyyyrRroo......",
      "......oorrryyyyrRroo......",
      ".......ooorrrrrrooo.......",
      ".......obbbbbbbbbbbo......",
      ".......obBBbbbbbbBbo......",
      ".......obbbbbbbbbbo.......",
      "........obbboobbbo........",
      "........owwwoowwwo........",
      "........owwwoowwwo........",
      ".......ojjjwoojjjwo.......",
      ".......owwwwoowwwwo.......",
      ".......oooooooooooo......."
    ]
  };

  function getObjectSpriteSvg(objectId, label) {
    var spec = OBJECT_SPRITES[objectId];
    if (!spec) return "";
    return renderPixelGrid(spec.rows, spec.palette, "pixel-svg pixel-object-svg", label);
  }

  function getSceneSpriteSvg(name, label) {
    var map = {
      snowman: SNOWMAN_SPRITE,
      house: COZY_HOUSE_SPRITE,
      gift_closed: GIANT_GIFT_CLOSED,
      gift_open: GIANT_GIFT_OPEN,
      cartoon: CARTOON_SPRITE
    };
    var spec = map[name];
    if (!spec) return "";
    return renderPixelGrid(spec.rows, spec.palette, "pixel-svg pixel-scene-svg pixel-" + name, label);
  }

  global.ChristmasArt = {
    getObjectSpriteSvg: getObjectSpriteSvg,
    getSceneSpriteSvg: getSceneSpriteSvg
  };
})(window);
