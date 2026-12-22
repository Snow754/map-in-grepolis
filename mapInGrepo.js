(async () => {

    // =====================================================
    // PARAMÈTRES
    // =====================================================
    const paramDefaults = Object.freeze({
        AllTowns: false,
        ViewVF: false,
        TownsSize: 1.15,
        showLegend: true
    });
    const param = { ...paramDefaults };
    const colorMap = Object.freeze({
        yellow: "#FFBB00",
        blue: "#0099FF",
        red: "#FF0000",
        green: "#00FF00",
        orange: "#BB5511",
        purple: "#9b62d3",
        pink: "#FF00FF",
        cyan: "#55bfc8",
        white: "#f4f1df",
        black: "#343434",
        grey: "#8c9297",
        gray: "#8c9297"
    });

    const decodeName = (value) => {
        const text = String(value || "").replace(/\+/g, " ");
        try {
            return decodeURIComponent(text);
        } catch {
            return text;
        }
    };

    const normalizeName = (value) =>
        decodeName(value)
            .replace(/&nbsp;/gi, " ")
            .replace(/\u00a0/g, " ")
            .replace(/\s+/g, " ")
            .trim()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase();

    const readTextFile = async (path) => {
        const response = await fetch(path, {
            credentials: "same-origin",
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error(
                `${path} : erreur HTTP ${response.status}`
            );
        }

        return response.text();
    };

    const createTextFileReader = () => {
        const requests = new Map();
        return async (path) => {
            if (requests.has(path)) return requests.get(path);

            const request = readTextFile(path);
            requests.set(path, request);
            try {
                return await request;
            } catch (error) {
                requests.delete(path);
                throw error;
            }
        };
    };

    const lines = (text) =>
        text
            .replace(/^\uFEFF/, "")
            .split(/\r?\n/)
            .filter(Boolean);

    const launchPlayerMap = async () => {
        // =====================================================
        // CARTE DES VILLES GREPOLIS
        // =====================================================

        const PLAYER_ID = "4281786";

        // Fermeture d'une ancienne version
        if (window.__GP_PLAYER_MAP_CLOSE__) {
            window.__GP_PLAYER_MAP_CLOSE__();
        }

        const windowManager = window.GPWindowMgr;
        const defaultWindowHandler = window.WndHandlerDefault;
        if (
            !windowManager ||
            typeof windowManager.Create !== "function" ||
            typeof windowManager.addWndType !== "function" ||
            typeof defaultWindowHandler !== "function" ||
            typeof Function.prototype.inherits !== "function"
        ) {
            throw new Error(
                "Le gestionnaire natif de fenêtres Grepolis n'est pas disponible."
            );
        }

        const initialTitle = `Carte des villes - Joueur ${PLAYER_ID}`;
        const windowTypeName = "GP_PLAYER_MAP_OVERLAY";
        const windowTypeKey = `TYPE_${windowTypeName}`;

        if (windowManager[windowTypeKey] === undefined) {
            function PlayerMapWindowHandler(wndhandle) {
                this.wnd = wndhandle;
            }

            Function.prototype.inherits.call(
                PlayerMapWindowHandler,
                defaultWindowHandler
            );
            PlayerMapWindowHandler.prototype.getDefaultWindowOptions = () => ({
                hidden: false,
                left: Math.max(0, Math.round((window.innerWidth - 800) / 2)),
                top: 100,
                width: 800,
                height: 600,
                minimizable: true,
                title: initialTitle
            });

            windowManager.addWndType(
                windowTypeName,
                "",
                PlayerMapWindowHandler,
                1
            );
        }

        const windowType = windowManager[windowTypeKey];
        if (windowType === undefined) {
            throw new Error(
                "Impossible d'enregistrer le type de fenêtre Grepolis pour la carte."
            );
        }

        const wnd = windowManager.Create(windowType);
        if (
            !wnd ||
            typeof wnd.setTitle !== "function" ||
            typeof wnd.setContent !== "function"
        ) {
            throw new Error(
                "Grepolis n'a pas renvoyé l'instance de fenêtre native attendue."
            );
        }
        wnd.setTitle(initialTitle);
        wnd.setContent("");

        const titleElement = Array.from(
            document.querySelectorAll(".ui-dialog-title")
        ).find((element) => element.textContent.trim() === initialTitle);
        const nativeWindow =
            titleElement?.closest(".ui-dialog, .classic_window") ||
            titleElement?.parentElement?.parentElement;
        const nativeContent = nativeWindow?.querySelector(".gpwindow_content");

        if (!titleElement || !nativeWindow || !nativeContent) {
            throw new Error(
                "La fenêtre Grepolis a été créée, mais son contenu natif est introuvable."
            );
        }

        nativeContent.id = "gpwnd_player_map";
        nativeContent.innerHTML = `
          <div id="player_map_container" class="game_inner_box">
            <div class="game_border">
              <div class="game_border_top"></div>
              <div class="game_border_bottom"></div>
              <div class="game_border_left"></div>
              <div class="game_border_right"></div>
              <div class="game_border_corner corner1"></div>
              <div class="game_border_corner corner2"></div>
              <div class="game_border_corner corner3"></div>
              <div class="game_border_corner corner4"></div>

              <div class="game_header bold">
                Carte des villes
                <span id="count" style="float:right">Chargement...</span>
              </div>

              <div class="game_body" style="padding:7px;display:flex;gap:10px;align-items:flex-start">
                <div class="mapwrap" id="mapwrap" style="position:relative;flex:0 0 auto">
                  <div id="map-zoom-controls" role="group" aria-label="Contrôles du zoom" style="
                    position:absolute;
                    top:8px;
                    right:8px;
                    z-index:2;
                    display:flex;
                    gap:4px;
                    padding:4px;
                    border:1px solid #4f3a20;
                    background:#fff1c2;
                  ">
                    <button type="button" id="map-zoom-out" title="Dézoomer" aria-label="Dézoomer">−</button>
                    <button type="button" id="map-zoom-reset" title="Réinitialiser le zoom">100%</button>
                    <button type="button" id="map-zoom-in" title="Zoomer" aria-label="Zoomer">+</button>
                  </div>
                  <svg id="map" viewBox="0 0 700 700"
                       preserveAspectRatio="none"></svg>
                  <div class="tooltip" id="tooltip" style="
                    position:absolute;
                    z-index:2147483647;
                    display:none;
                    pointer-events:none;
                    max-width:280px;
                    padding:6px 9px;
                    border:1px solid #4f3a20;
                    border-radius:2px;
                    background:#fff1c2;
                    color:#1d1b16;
                    box-shadow:2px 2px 5px rgba(0,0,0,.45);
                    font-size:12px;
                    font-weight:700;
                    box-sizing:border-box;
                    white-space:normal;
                    overflow-wrap:anywhere;
                    line-height:1.35;
                  "></div>
                </div>
                <div id="map-legend" style="
                  width:170px;
                  min-width:170px;
                  max-height:620px;
                  overflow-y:auto;
                  border:1px solid #8b7446;
                  background:#fff1c2;
                  padding:6px;
                  box-sizing:border-box;
                "></div>
              </div>

              <div class="game_list_footer" id="footer">
                Chargement des données du monde...
              </div>
            </div>
          </div>
        `;

        const $ = (selector) => nativeContent.querySelector(selector);

        const closeButton = nativeWindow.querySelector(
            ".ui-dialog-titlebar-close"
        );
        const close = () => {
            if (closeButton?.isConnected) {
                closeButton.click();
            }
            if (window.__GP_PLAYER_MAP_CLOSE__ === close) {
                delete window.__GP_PLAYER_MAP_CLOSE__;
            }
        };
        window.__GP_PLAYER_MAP_CLOSE__ = close;
        window.__GP_PLAYER_MAP_CONTENT__ = nativeContent;

        // =====================================================
        // LECTURE DES FICHIERS GREPOLIS
        // =====================================================

        const toNumber = (value) => Number.parseInt(value, 10);
        const readMapFile = createTextFileReader();

        try {

            // =================================================
            // 1. RÉCUPÉRATION DES VILLES
            // =================================================

            const [townsText, mapConfig] = await Promise.all([
                readMapFile("/data/towns.txt"),
                parseMapConfig(readMapFile)
            ]);

            if (!mapConfig.length) {
                mapConfig.push({
                    type: "player",
                    color: "yellow",
                    name: "Joueur actuel",
                    id: PLAYER_ID
                });
            }

            const configuredTowns = mapConfig.filter(
                (entry) => entry.type === "town"
            );
            const temples = mapConfig.filter(
                (entry) => entry.type === "temple"
            );
            const configuredTownById = new Map(
                configuredTowns.map((town) => [town.id, town])
            );
            const configuredPlayers = mapConfig.filter(
                (entry) =>
                    entry.type !== "town" &&
                    entry.type !== "temple"
            );

            const allianceNames = Array.from(new Set(
                configuredPlayers
                    .map((player) => player.allianceName)
                    .filter(Boolean)
            ));

            if (allianceNames.length === 1) {
                wnd.setTitle(
                    `Carte des villes - Alliance ${allianceNames[0]}`
                );
            } else if (allianceNames.length > 1) {
                wnd.setTitle(
                    `Carte des villes - ${allianceNames.length} alliances`
                );
            }

            const playerById = new Map(
                configuredPlayers.map((player) => [player.id, player])
            );

            const playerNameById = new Map(
                configuredPlayers.map((player) => [
                    String(player.id).trim(),
                    player.name
                ])
            );

            if (param.AllTowns) {
                try {
                    const playersText = await readMapFile("/data/players.txt");
                    lines(playersText).forEach((line) => {
                        const [id, encodedName] = line.split(",");
                        if (id && encodedName) {
                            playerNameById.set(
                                id.trim(),
                                decodeName(encodedName)
                            );
                        }
                    });
                } catch (error) {
                    console.warn(
                        "Impossible de charger players.txt; " +
                        "les pseudos manquants seront indiqués comme inconnus.",
                        error
                    );
                }
            }

            const towns = lines(townsText)
                .map((line) => line.split(","))

                .filter((c) => {
                    if (c.length < 7) return false;
                    const playerId = (c[1] || "").trim();
                    const isGhostTown = playerId.length === 0;
                    return configuredTownById.has((c[0] || "").trim()) ||
                        playerById.has(playerId) ||
                        param.AllTowns ||
                        (param.ViewVF && isGhostTown);
                })

                .map((c) => {
                    const playerId = (c[1] || "").trim();
                    const player = playerById.get(playerId);
                    const townSelection = configuredTownById.get(
                        (c[0] || "").trim()
                    );
                    const isVf = playerId.length === 0;

                    return {
                        id: (c[0] || "").trim(),
                        playerId,
                        playerName: isVf
                            ? "Ville fantôme"
                            : playerNameById.get(playerId) || "Joueur inconnu",
                        color: isVf
                            ? "grey"
                            : townSelection?.color ||
                                player?.color ||
                                "grey",
                        isVf,
                        name: decodeName(c[2] || "Ville sans nom"),
                        x: toNumber(c[3]),
                        y: toNumber(c[4]),
                        slot: toNumber(c[5]),
                        points: toNumber(c[6])
                    };
                })

                .filter((town) =>
                    Number.isFinite(town.x) &&
                    Number.isFinite(town.y)
                );

            if (!towns.length && !temples.length) {
                throw new Error(
                    "Aucune ville trouvée pour la sélection. " +
                    "Vérifie l'alliance, les membres et le monde."
                );
            }

            // =================================================
            // 2. RÉCUPÉRATION DES ÎLES
            // =================================================

            let islands = [];

            try {
                const islandsText = await readMapFile("/data/islands.txt");

                islands = lines(islandsText)
                    .map((line) => line.split(","))

                    .filter((c) => c.length >= 5)

                    .map((c) => ({
                        id: c[0],
                        x: toNumber(c[1]),
                        y: toNumber(c[2]),
                        type: c[3],
                        availableTowns: c[4]
                    }))

                    .filter((island) =>
                        Number.isFinite(island.x) &&
                        Number.isFinite(island.y)
                    );

            } catch (error) {
                console.warn(
                    "Impossible de charger islands.txt. " +
                    "La carte affichera uniquement les villes.",
                    error
                );
            }

            /*
             * Town-slot coordinate data adapted from Turun/GrepolisMap:
             * https://github.com/Turun/GrepolisMap/blob/master/src/model/offset_data.rs
             *
             * MIT License
             * Copyright (c) 2023 Turun
             *
             * Permission is hereby granted, free of charge, to any person obtaining a copy
             * of this software and associated documentation files (the "Software"), to deal
             * in the Software without restriction, including without limitation the rights
             * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
             * copies of the Software, and to permit persons to whom the Software is
             * furnished to do so, subject to the following conditions:
             *
             * The above copyright notice and this permission notice shall be included in all
             * copies or substantial portions of the Software.
             *
             * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
             * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
             * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
             * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
             * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
             * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
             * SOFTWARE.
             */
            const townSlotOffsetData = {
                "1": "451,130;351,168;261,230;193,268;201,317;220,396;290,393;364,401;453,459;519,498;601,463;682,462;752,441;827,410;886,347;857,289;812,202;728,226;780,283;751,319",
                "2": "321,183;326,103;407,98;510,68;619,75;687,100;750,130;794,165;774,229;740,297;734,366;681,387;550,410;480,408;314,393;216,387;195,323;122,300;115,216;190,178",
                "3": "485,79;400,63;340,88;283,108;238,144;152,208;141,310;214,353;298,391;359,408;403,432;481,454;568,435;607,377;737,385;709,342;858,247;847,185;776,145;693,96",
                "4": "527,114;584,131;690,150;738,185;780,207;682,244;623,273;525,282;488,240;406,202;324,203;238,230;262,277;273,318;204,351;111,336;100,262;140,200;244,163;332,130",
                "5": "214,204;235,127;325,79;404,54;518,70;536,122;638,125;731,125;746,176;838,200;848,252;789,326;739,363;650,393;559,418;434,465;320,417;275,373;625,308;620,240",
                "6": "467,373;551,424;676,457;770,463;826,434;826,354;770,320;708,299;640,208;589,181;504,143;416,145;343,163;271,175;174,231;95,293;149,327;188,365;167,417;267,442",
                "7": "153,237;128,214;112,160;119,114;173,93;226,115;323,148;380,171;508,187;447,213;475,265;507,310;502,359;438,389;433,456;370,446;291,427;220,450;174,419;124,394",
                "8": "578,245;638,270;700,290;735,335;693,363;648,390;584,412;469,440;402,440;284,417;224,389;176,332;134,306;134,261;100,213;127,166;176,143;234,124;303,123;338,159",
                "9": "178,321;106,282;131,220;182,163;358,72;416,46;513,59;587,116;820,189;857,230;833,319;713,390;652,425;613,362;527,397;524,449;423,447;362,442;348,395;327,366",
                "10": "553,137;606,103;700,110;748,153;814,221;799,319;747,357;676,391;492,421;411,440;314,415;249,378;194,355;128,288;155,179;233,118;332,106;369,145;348,192;259,200",
                "11": "119,119;190,76;273,79;395,145;425,233;312,172;259,126",
                "12": "185,67;274,89;321,192;263,207;192,226;119,205;153,146",
                "13": "383,0;374,146;550,289;466,299;420,277;336,300;231,264;184,235;206,138;206,46;292,31",
                "14": "210,69;301,81;303,138;259,159;248,240;146,238;75,203",
                "15": "119,87;244,95;265,129;377,132;431,163;490,206;397,260;325,273",
                "16": "123,111;209,106;301,118;348,171;446,203;552,218;606,244;593,306;503,321;343,297;227,270;175,212;119,184",
                "37": "485,120;400,130;432,190;585,292;550,350;370,220;288,193;192,240;141,300;175,353;243,411;375,445;530,490;640,500;690,470;775,450;858,367;847,245;776,200;693,159",
                "38": "350,75;250,50;170,84;108,142;81,189;89,238;105,288;217,313;301,365;375,378;445,380;525,376;588,375;663,344;757,305;679,218;798,195;740,105;636,65;530,45",
                "39": "517,53;430,80;266,115;187,185;111,248;107,310;189,363;253,405;344,419;424,387;502,387;650,411;711,380;816,343;874,256;691,240;636,211;701,194;652,102;585,62",
                "40": "389,94;344,151;339,210;163,235;94,284;133,339;191,364;264,395;325,428;430,406;648,433;727,394;792,350;863,303;866,263;741,244;681,222;656,142;544,127;484,84",
                "41": "444,95;357,110;248,150;166,199;148,233;143,276;158,327;194,375;264,413;315,433;448,462;584,453;738,380;798,348;867,323;881,260;772,244;657,309;623,128;525,95",
                "42": "457,85;391,95;321,130;244,154;172,210;117,302;105,338;167,367;210,471;313,486;319,375;489,407;491,453;608,446;661,413;769,367;849,265;700,156;637,123;552,96",
                "43": "305,1;250,20;191,75;85,104;91,163;121,217;101,259;180,156;656,197;303,305;361,331;442,316;551,317;646,298;706,267;768,233;741,91;689,39;528,46;448,46",
                "44": "536,11;508,53;419,42;310,36;342,101;172,129;181,204;238,277;352,301;408,354;467,257;551,249;600,364;695,331;780,299;789,218;865,175;811,116;678,85;696,29",
                "45": "352,132;301,186;169,199;191,243;270,314;188,327;115,355;101,393;163,428;276,428;421,388;458,443;603,441;675,390;736,341;750,246;650,135;583,139;499,150;431,113",
                "46": "496,78;339,109;287,158;215,173;161,201;95,252;41,307;96,329;151,424;264,414;305,468;529,462;585,431;674,413;733,379;733,303;732,236;708,202;650,166;568,90",
                "47": "155,135;248,106;341,148;438,150;516,280;488,309;260,214;82,188;480,227",
                "48": "145,205;200,232;266,215;325,185;396,133;445,95;395,78;365,1",
                "49": "98,100;234,106;331,95;484,115;705,78;665,128;463,253;290,270;220,246",
                "50": "153,111;213,95;285,118;348,133;415,170;472,358;412,400;332,425;255,445;170,435",
                "51": "155,91;229,85;331,106;398,228;375,253;220,251;240,180;170,148",
                "52": "123,111;209,68;690,193;610,232;510,253;430,248;310,222;322,188;252,170;150,170",
                "53": "33,6;98,3;232,39;572,169;400,182;310,212;210,216;140,180;60,160;78,110;59,56",
                "54": "387,69;322,66;275,104;123,152;114,223;121,260;199,304;296,306;370,272;215,233",
                "55": "177,60;115,109;50,109;200,197;221,230;346,254;399,273;461,252;453,124",
                "56": "476,75;422,103;329,149;240,173;169,195;124,233;178,279;169,330;183,370;575,294",
                "57": "206,58;234,93;140,165;112,212;209,248;218,309;293,322;347,285",
                "58": "147,279;170,334;231,365;402,364;431,322;557,320",
                "59": "187,62;274,78;353,123;312,176;426,203;432,264;314,304;218,383",
                "60": "91,312;295,247;407,355;429,289;523,285;560,228;586,154;561,98;510,67"
            };

            const townSlotOffsets = new Map(
                Object.entries(townSlotOffsetData).map(([type, offsets]) => [
                    Number(type),
                    offsets
                        .split(";")
                        .map((offset) => offset.split(",").map(Number))
                ])
            );

            const islandTypeByCoordinates = new Map();
            islands.forEach((island) => {
                const typeMatch = String(island.type)
                    .trim()
                    .match(/^(?:island)?(\d+)$/i);
                islandTypeByCoordinates.set(
                    `${island.x},${island.y}`,
                    typeMatch ? Number(typeMatch[1]) : null
                );
            });

            const missingTownOffsets = new Map();
            const positionedTowns = towns.map((town) => {
                const islandType = islandTypeByCoordinates.get(
                    `${town.x},${town.y}`
                );
                const offset = townSlotOffsets.get(islandType)?.[town.slot];

                if (!offset) {
                    const typeLabel = Number.isInteger(islandType)
                        ? islandType
                        : "inconnu";
                    const missingKey = `${typeLabel}:${town.slot}`;
                    const missing = missingTownOffsets.get(missingKey) || {
                        islandType: typeLabel,
                        slot: town.slot,
                        towns: 0
                    };
                    missing.towns++;
                    missingTownOffsets.set(missingKey, missing);
                    return {
                        ...town,
                        mapX: town.x,
                        mapY: town.y
                    };
                }

                return {
                    ...town,
                    mapX: town.x + offset[0] / 125,
                    mapY: town.y + offset[1] / 125
                };
            });

            if (missingTownOffsets.size) {
                const orderedMissingOffsets = Array.from(
                    missingTownOffsets.values()
                ).sort((a, b) =>
                    String(a.islandType).localeCompare(String(b.islandType)) ||
                    a.slot - b.slot
                );
                console.warn(
                    "Coordonnées manquantes pour certains emplacements : " +
                    "les villes concernées restent au centre de leur île."
                );
                console.table(orderedMissingOffsets);
            }

            // =================================================
            // 3. CALCUL DES LIMITES DE LA CARTE
            // =================================================

            // Grille fixe : secteur 22 en haut à gauche, secteur 77 en bas à droite.
            const firstSectorX = 2;
            const lastSectorX = 7;
            const firstSectorY = 2;
            const lastSectorY = 7;

            const gridMinX = firstSectorX * 100;
            const gridMaxX = (lastSectorX + 1) * 100;

            const gridMinY = firstSectorY * 100;
            const gridMaxY = (lastSectorY + 1) * 100;

            const spanX = gridMaxX - gridMinX;
            const spanY = gridMaxY - gridMinY;

            // Taille de la fenêtre basée sur la grille fixe
            // Réserve l'espace du panneau de légende uniquement s'il est visible.
            const chromeWidth = param.showLegend ? 194 : 14;
            const chromeHeight = 142;

            const desiredWindowWidth = spanX + chromeWidth;
            const desiredWindowHeight = spanY + chromeHeight;

            const windowWidth = Math.max(
                320,
                Math.min(
                    desiredWindowWidth,
                    window.innerWidth - 24
                )
            );

            const windowHeight = Math.max(
                340,
                Math.min(
                    desiredWindowHeight,
                    window.innerHeight - 80
                )
            );

            wnd.setWidth(String(windowWidth));
            wnd.setHeight(String(windowHeight));

            const gameBody = $("#player_map_container .game_body");
            if (gameBody) {
                gameBody.style.justifyContent = param.showLegend
                    ? "flex-start"
                    : "center";
                gameBody.style.alignItems = param.showLegend
                    ? "flex-start"
                    : "center";
            }

            const availableMapWidth = windowWidth - chromeWidth;
            const availableMapHeight = windowHeight - chromeHeight;
            const displayScale = Math.min(
                availableMapWidth / spanX,
                availableMapHeight / spanY
            );
            const mapWidth = Math.floor(spanX * displayScale);
            const mapHeight = Math.floor(spanY * displayScale);

            const mapContainer = $("#mapwrap");
            mapContainer.style.width = mapWidth + "px";
            mapContainer.style.height = mapHeight + "px";
            mapContainer.style.background = "#12457C";
            mapContainer.style.border = "1px solid #a4b6c2";

            const svg = $("#map");
            svg.style.background = "#12457C";
            svg.style.display = "block";
            svg.style.width = "100%";
            svg.style.height = "100%";
            svg.setAttribute(
                "viewBox",
                `0 0 ${spanX} ${spanY}`
            );

            const zoomResetButton = $("#map-zoom-reset");
            const mapPointCircles = [];
            const sectorNumberLabels = [];
            let zoomLevel = 1;
            let viewBox = {
                x: 0,
                y: 0,
                width: spanX,
                height: spanY
            };
            const getPointRadius = (sizeMultiplier, zoom = zoomLevel) =>
                ((1 + 0.15 * zoom) *
                    (param.TownsSize / 1.15) *
                    sizeMultiplier) /
                (displayScale * zoom);

            const updateZoom = (nextZoom, anchorRatioX = 0.5, anchorRatioY = 0.5) => {
                const clampedZoom = Math.max(1, Math.min(40, nextZoom));
                const anchorX = viewBox.x + viewBox.width * anchorRatioX;
                const anchorY = viewBox.y + viewBox.height * anchorRatioY;
                const width = spanX / clampedZoom;
                const height = spanY / clampedZoom;

                viewBox = {
                    x: Math.max(0, Math.min(spanX - width, anchorX - width * anchorRatioX)),
                    y: Math.max(0, Math.min(spanY - height, anchorY - height * anchorRatioY)),
                    width,
                    height
                };
                zoomLevel = clampedZoom;

                svg.setAttribute(
                    "viewBox",
                    `${viewBox.x} ${viewBox.y} ${viewBox.width} ${viewBox.height}`
                );
                zoomResetButton.textContent = `${Math.round(zoomLevel * 100)}%`;
                mapPointCircles.forEach(({ circle, sizeMultiplier }) => {
                    const scaledRadius = getPointRadius(
                        sizeMultiplier,
                        zoomLevel
                    );
                    circle.setAttribute("r", String(scaledRadius));
                    circle.style.setProperty("r", `${scaledRadius}px`, "important");
                });
                sectorNumberLabels.forEach(({ group, x, y }) => {
                    group.setAttribute(
                        "transform",
                        `translate(${x} ${y}) scale(${1 / zoomLevel})`
                    );
                });
            };

            $("#map-zoom-in").addEventListener("click", () => {
                updateZoom(zoomLevel * 1.25);
            });

            $("#map-zoom-out").addEventListener("click", () => {
                updateZoom(zoomLevel / 1.25);
            });

            zoomResetButton.addEventListener("click", () => {
                updateZoom(1);
            });

            svg.addEventListener("wheel", (event) => {
                event.preventDefault();

                const rect = svg.getBoundingClientRect();
                const anchorRatioX = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
                const anchorRatioY = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
                const zoomFactor = event.deltaY < 0 ? 1.2 : 1 / 1.2;

                updateZoom(zoomLevel * zoomFactor, anchorRatioX, anchorRatioY);
            }, { passive: false });

            svg.style.cursor = "grab";
            svg.style.touchAction = "none";
            svg.style.userSelect = "none";

            let panState = null;
            let suppressMapPointClick = false;
            let suppressMapPointClickTimer;

            const moveMap = (event) => {
                if (!panState || event.pointerId !== panState.pointerId) return;

                const deltaX = event.clientX - panState.startX;
                const deltaY = event.clientY - panState.startY;
                if (!panState.moved && Math.hypot(deltaX, deltaY) < 3) return;

                panState.moved = true;
                event.preventDefault();
                svg.style.cursor = "grabbing";

                const rect = svg.getBoundingClientRect();
                if (!rect.width || !rect.height) return;

                viewBox = {
                    ...viewBox,
                    x: Math.max(
                        0,
                        Math.min(
                            spanX - viewBox.width,
                            panState.startViewX -
                                deltaX * panState.startViewWidth / rect.width
                        )
                    ),
                    y: Math.max(
                        0,
                        Math.min(
                            spanY - viewBox.height,
                            panState.startViewY -
                                deltaY * panState.startViewHeight / rect.height
                        )
                    )
                };
                svg.setAttribute(
                    "viewBox",
                    `${viewBox.x} ${viewBox.y} ${viewBox.width} ${viewBox.height}`
                );
            };

            const endMapPan = (event) => {
                if (!panState || event.pointerId !== panState.pointerId) return;

                const completedPan = panState;
                panState = null;
                svg.style.cursor = "grab";
                window.removeEventListener("pointermove", moveMap);
                window.removeEventListener("pointerup", endMapPan);
                window.removeEventListener("pointercancel", endMapPan);

                if (event.type === "pointerup" && completedPan.moved &&
                    completedPan.startedOnMapPoint) {
                    suppressMapPointClick = true;
                    window.clearTimeout(suppressMapPointClickTimer);
                    suppressMapPointClickTimer = window.setTimeout(() => {
                        suppressMapPointClick = false;
                    }, 300);
                }
            };

            svg.addEventListener("pointerdown", (event) => {
                if (event.button !== 0 || panState) return;

                panState = {
                    pointerId: event.pointerId,
                    startX: event.clientX,
                    startY: event.clientY,
                    startViewX: viewBox.x,
                    startViewY: viewBox.y,
                    startViewWidth: viewBox.width,
                    startViewHeight: viewBox.height,
                    startedOnMapPoint: Boolean(
                        event.target.closest?.(
                            "[data-town-index], [data-temple-index]"
                        )
                    ),
                    moved: false
                };
                window.addEventListener("pointermove", moveMap, {
                    passive: false
                });
                window.addEventListener("pointerup", endMapPan);
                window.addEventListener("pointercancel", endMapPan);
            });

            // Projection directe : chaque unité Grepolis devient 1 pixel SVG
            const project = (x, y) => ({
                x: x - gridMinX,
                y: y - gridMinY
            });

            // =================================================
            // 4. CRÉATION DE LA CARTE SVG
            // =================================================

            const ns = "http://www.w3.org/2000/svg";

            const make = (tag, attrs = {}) => {
                const el = document.createElementNS(ns, tag);

                Object.entries(attrs).forEach(([key, value]) => {
                    el.setAttribute(key, String(value));
                });

                return el;
            };

            const add = (tag, attrs, parent = svg) => {
                const el = make(tag, attrs);
                parent.appendChild(el);
                return el;
            };

            // =================================================
            // 5. GRILLE DES OCÉANS 100 x 100
            // =================================================

            const gridGroup = add("g", {
                id: "ocean-grid"
            });

            for (
                let sectorX = firstSectorX;
                sectorX <= lastSectorX;
                sectorX++
            ) {

                for (
                    let sectorY = firstSectorY;
                    sectorY <= lastSectorY;
                    sectorY++
                ) {

                    const gx = sectorX * 100;
                    const gy = sectorY * 100;

                    const topLeft = project(gx, gy);
                    const bottomRight = project(gx + 100, gy + 100);

                    const width = bottomRight.x - topLeft.x;
                    const height = bottomRight.y - topLeft.y;

                    // Numéro de l'océan
                    // X puis Y : 500 / 700 = 57
                    const sectorNumber =
                        String(sectorX) + String(sectorY);

                    // Rectangle du secteur
                    add("rect", {
                        x: topLeft.x,
                        y: topLeft.y,
                        width: width,
                        height: height,

                        fill: "#7892a8",
                        "fill-opacity": "0.025",

                        stroke: "#9ab5c9",
                        "stroke-opacity": "0.55",
                        "stroke-width": "1.2"
                    }, gridGroup);

                    // Fond du numéro dans l'angle supérieur gauche
                    const labelWidth = Math.max(
                        30,
                        sectorNumber.length * 10 + 12
                    );

                    const labelGroup = add("g", {
                        transform:
                            `translate(${topLeft.x} ${topLeft.y}) ` +
                            `scale(${1 / zoomLevel})`
                    }, gridGroup);
                    sectorNumberLabels.push({
                        group: labelGroup,
                        x: topLeft.x,
                        y: topLeft.y
                    });

                    add("rect", {
                        x: 5,
                        y: 5,

                        width: labelWidth,
                        height: 23,

                        rx: 4,

                        fill: "#10283b",
                        "fill-opacity": "0.92",

                        stroke: "#a9c5d8",
                        "stroke-opacity": "0.75",
                        "stroke-width": "0.8"
                    }, labelGroup);

                    // Texte du numéro
                    const label = add("text", {
                        x: 11,
                        y: 21,

                        fill: "#ffe0a0",

                        "font-size": "15",
                        "font-weight": "bold",
                        "letter-spacing": "0.5",

                        "pointer-events": "none"
                    }, labelGroup);

                    label.textContent = sectorNumber;
                }
            }

            // =================================================
            // 6. PLACEMENT DES VILLES SUR LEURS ÎLES
            // =================================================

            const townsGroup = add("g", {
                id: "player-towns"
            });
            const remainingTownsGroup = add("g", {
                id: "remaining-towns"
            });
            const templesGroup = add("g", {
                id: "map-temples"
            });
            const townByIndex = [];
            const templeByIndex = [];
            const townById = new Map(towns.map((town) => [town.id, town]));
            const templeById = new Map(
                temples.map((temple) => [temple.id, temple])
            );
            const townCountByPlayerId = new Map();
            towns.forEach((town) => {
                townCountByPlayerId.set(
                    town.playerId,
                    (townCountByPlayerId.get(town.playerId) || 0) + 1
                );
            });

            const initialTownRadius = getPointRadius(1);

            const createTownLinkHref = (town) => {
                const payload = {
                    id: Number(town.id),
                    ix: town.x,
                    iy: town.y,
                    tp: "town",
                    name: String(town.name)
                };
                const bytes = new TextEncoder().encode(
                    JSON.stringify(payload)
                );
                let binary = "";
                bytes.forEach((byte) => {
                    binary += String.fromCharCode(byte);
                });

                return `#${btoa(binary)}`;
            };

            const openMapLocation = (href, name, x = 0, y = 0) => {
                const link = document.createElement("a");
                link.href = href;
                link.className = "gp_town_link";
                link.textContent = name;
                Object.assign(link.style, {
                    position: "fixed",
                    left: `${x}px`,
                    top: `${y}px`,
                    opacity: "0",
                    width: "1px",
                    height: "1px",
                    zIndex: "2147483647"
                });
                document.body.appendChild(link);

                try {
                    link.dispatchEvent(new MouseEvent("click", {
                        view: window,
                        bubbles: true,
                        cancelable: true,
                        clientX: x,
                        clientY: y,
                        button: 0
                    }));
                } finally {
                    link.remove();
                }
            };

            const openTownProfile = (town, x = 0, y = 0) => {
                openMapLocation(
                    createTownLinkHref(town),
                    town.name,
                    x,
                    y
                );
            };

            positionedTowns.forEach((town) => {
                const position = project(town.mapX, town.mapY);
                const markerColor = colorMap[town.color] || town.color;
                const isRemainingTown = param.AllTowns &&
                    !town.isVf &&
                    !configuredTownById.has(town.id) &&
                    !playerById.has(town.playerId);
                const townMarkerGroup = isRemainingTown
                    ? remainingTownsGroup
                    : townsGroup;

                const townLink = add("a", {
                    href: createTownLinkHref(town),
                    class: "gp_town_link"
                }, townMarkerGroup);

                const marker = add("g", {
                    class: "town",
                    "data-town-index": townByIndex.length,
                    "aria-label": town.isVf
                        ? `${town.name} (VF)`
                        : town.name
                }, townLink);

                const circle = add("circle", {
                    cx: position.x,
                    cy: position.y,
                    r: initialTownRadius,
                    fill: markerColor,
                    stroke: town.isVf && param.ViewVF ? "#e60000" : "none",
                    "stroke-width": "1.5",
                    "vector-effect": "non-scaling-stroke"
                }, marker);
                circle.style.setProperty("r", `${initialTownRadius}px`, "important");
                mapPointCircles.push({
                    circle,
                    sizeMultiplier: 1
                });
                townByIndex.push(town);
            });

            temples.forEach((temple) => {
                const position = project(temple.x, temple.y);
                const markerColor = colorMap[temple.color] || temple.color;
                const markerRadius = initialTownRadius * 2;

                const templeLink = add("a", {
                    href: "#",
                    class: "gp_town_link"
                }, templesGroup);

                const marker = add("g", {
                    class: "temple",
                    "data-temple-index": templeByIndex.length,
                    "aria-label": temple.name
                }, templeLink);

                const circle = add("circle", {
                    cx: position.x,
                    cy: position.y,
                    r: markerRadius,
                    fill: markerColor,
                    stroke: "none",
                    "vector-effect": "non-scaling-stroke"
                }, marker);
                circle.style.setProperty("r", `${markerRadius}px`, "important");
                mapPointCircles.push({
                    circle,
                    sizeMultiplier: 2
                });
                templeByIndex.push(temple);
            });

            svg.addEventListener("click", (event) => {
                if (suppressMapPointClick) {
                    event.preventDefault();
                    event.stopPropagation();
                    suppressMapPointClick = false;
                    window.clearTimeout(suppressMapPointClickTimer);
                    return;
                }

                const townMarker = event.target.closest?.("[data-town-index]");
                const templeMarker = event.target.closest?.(
                    "[data-temple-index]"
                );
                if (!townMarker && !templeMarker) return;

                event.preventDefault();
                event.stopPropagation();

                if (townMarker) {
                    const town = townByIndex[
                        Number(townMarker.getAttribute("data-town-index"))
                    ];
                    if (town) {
                        openTownProfile(town, event.clientX, event.clientY);
                    }
                    return;
                }

                const temple = templeByIndex[
                    Number(templeMarker.getAttribute("data-temple-index"))
                ];
                if (temple) {
                    openMapLocation(
                        temple.href,
                        temple.name,
                        event.clientX,
                        event.clientY
                    );
                }
            });

            // =================================================
            // 8. INFORMATIONS AU SURVOL DES VILLES ET DES TEMPLES
            // =================================================

            const tooltip = $("#tooltip");
            const mapwrap = $("#mapwrap");
            const mapMarkerSelector =
                "[data-town-index], [data-temple-index]";
            const findMapMarker = (target) =>
                target.closest?.(mapMarkerSelector);

            const showTooltip = (marker) => {
                const townIndex = marker.getAttribute("data-town-index");
                const templeIndex = marker.getAttribute("data-temple-index");
                const town = townIndex === null
                    ? null
                    : townByIndex[Number(townIndex)];
                const temple = templeIndex === null
                    ? null
                    : templeByIndex[Number(templeIndex)];

                if (!town && !temple) return;

                tooltip.textContent = town
                    ? `${town.playerName} · ${town.name} · ` +
                        `${town.points.toLocaleString("fr-FR")} pts`
                    : `${temple.name} · Temple`;

                tooltip.style.display = "block";

                const markerRect = marker.getBoundingClientRect();
                const mapRect = mapwrap.getBoundingClientRect();
                const margin = 6;

                tooltip.style.maxWidth =
                    `${Math.max(0, Math.min(280, mapRect.width - margin * 2))}px`;
                tooltip.style.maxHeight =
                    `${Math.max(0, mapRect.height - margin * 2)}px`;
                tooltip.style.overflowY = "auto";

                const markerCenterX =
                    markerRect.left - mapRect.left + markerRect.width / 2;

                const markerTop = markerRect.top - mapRect.top;

                const tooltipWidth = tooltip.offsetWidth;
                const tooltipHeight = tooltip.offsetHeight;

                let left = markerCenterX - tooltipWidth / 2;
                let top = markerTop - tooltipHeight - 10;

                left = Math.max(
                    margin,
                    Math.min(left, mapRect.width - tooltipWidth - margin)
                );

                if (top < margin) {
                    top = markerRect.bottom - mapRect.top + 10;
                }

                top = Math.max(
                    margin,
                    Math.min(top, mapRect.height - tooltipHeight - margin)
                );

                tooltip.style.left = left + "px";
                tooltip.style.top = top + "px";
            };

            svg.addEventListener("pointermove", (event) => {
                const marker = findMapMarker(event.target);
                if (marker) {
                    showTooltip(marker);
                } else {
                    tooltip.style.display = "none";
                }
            });

            svg.addEventListener("pointerleave", () => {
                tooltip.style.display = "none";
            });

            // Affichage au clavier
            svg.addEventListener("focusin", (event) => {
                const marker = findMapMarker(event.target);
                if (!marker) return;
                showTooltip(marker);
            });

            svg.addEventListener("focusout", () => {
                tooltip.style.display = "none";
            });

            // =================================================
            // 9. STATISTIQUES ET INFORMATIONS
            // =================================================

            const islandCount = new Set(
                towns.map((town) => `${town.x},${town.y}`)
            ).size;

            const totalPoints = towns.reduce(
                (sum, town) => sum + (town.points || 0),
                0
            );
            const templeCountLabel = temples.length
                ? ` · ${temples.length} ${
                    temples.length === 1 ? "temple" : "temples"
                }`
                : "";

            $("#count").textContent =
                `${towns.length} villes${templeCountLabel} · ${islandCount} îles`;

            $("#footer").textContent =
                `${towns.length} villes${templeCountLabel} | ` +
                `${totalPoints.toLocaleString("fr-FR")} points | ` +
                `${configuredPlayers.length} joueurs affichés | ` +
                "Taille des secteurs : 100 × 100.";

            // =================================================
            // 10. CONSTRUCTION DE LA LÉGENDE DES COULEURS
            // =================================================

            const legend = $("#map-legend");

            if (legend) {
                legend.hidden = !param.showLegend;
                legend.innerHTML = "";

                const legendEntries = new Map();

                mapConfig.forEach((player) => {
                    const legendName = (player.legendName || "").trim();
                    if (legendName) {
                        const key = `legend:${player.color}`;
                        if (!legendEntries.has(key)) {
                            legendEntries.set(key, {
                                name: legendName,
                                color: player.color,
                                isCustom: true
                            });
                        }
                        return;
                    }

                    const isTown = player.type === "town";
                    const isTemple = player.type === "temple";
                    const isAlliance =
                        !isTown && !isTemple && Boolean(player.allianceId);
                    const key = isTown
                        ? `town:${player.id}`
                        : isTemple
                        ? `temple:${player.id}`
                        : isAlliance
                        ? `alliance:${player.allianceId}`
                        : `player:${player.id}`;

                    if (!legendEntries.has(key)) {
                        legendEntries.set(key, {
                            name: isTown || isTemple
                                ? player.name
                                : isAlliance
                                ? player.allianceName
                                : player.name,
                            color: player.color,
                            townId: isTown ? player.id : null,
                            templeId: isTemple ? player.id : null,
                            playerId: isAlliance || isTown || isTemple
                                ? null
                                : player.id,
                            profileType: isTown
                                ? "town"
                                : isTemple
                                ? "temple"
                                : isAlliance
                                ? "alliance"
                                : "player",
                            profileName: isAlliance
                                ? player.allianceName
                                : player.name,
                            profileId: isTown || isTemple
                                ? player.id
                                : isAlliance
                                ? player.allianceId
                                : player.id,
                            isAlliance,
                            isTown,
                            isTemple
                        });
                    }
                });

                if (param.AllTowns && param.ViewVF) {
                    legendEntries.set("special:ghost-towns", {
                        name: "VF",
                        color: "grey",
                        isCustom: true,
                        isGhostTown: true
                    });
                    legendEntries.set("special:other-towns", {
                        name: "Reste des villes",
                        color: "grey",
                        isCustom: true,
                        isRemainingTowns: true
                    });
                }

                legendEntries.forEach((entry) => {
                    const entryColor = colorMap[entry.color] || entry.color;
                    const playerTownCount =
                        townCountByPlayerId.get(entry.playerId) || 0;

                    const row = document.createElement("div");
                    row.style.cssText =
                        "display:flex;align-items:center;gap:7px;margin:3px 0;font-size:12px;font-weight:700;";

                    const dot = document.createElement("span");
                    dot.style.cssText =
                        `display:inline-block;width:12px;height:12px;border-radius:50%;` +
                        `background:${entryColor};border:1px solid #4f3a20;box-shadow:0 0 3px ${entryColor};`;
                    if (entry.isGhostTown) {
                        dot.style.borderColor = "#e60000";
                        dot.style.borderWidth = "2px";
                    }

                    let label;
                    if (entry.isRemainingTowns) {
                        label = document.createElement("label");
                        label.style.cssText =
                            "display:inline-flex;align-items:center;gap:6px;";
                        const labelText = document.createElement("span");
                        labelText.textContent = entry.name;
                        const checkbox = document.createElement("input");
                        checkbox.type = "checkbox";
                        checkbox.checked = true;
                        checkbox.setAttribute(
                            "aria-label",
                            "Afficher le reste des villes"
                        );
                        checkbox.addEventListener("change", () => {
                            remainingTownsGroup.style.display =
                                checkbox.checked ? "" : "none";
                        });
                        label.appendChild(labelText);
                        label.appendChild(checkbox);
                    } else if (entry.isCustom) {
                        label = document.createElement("span");
                        label.textContent = entry.name;
                    } else {
                        const profileLink = document.createElement("a");
                        profileLink.href = "#";
                        profileLink.textContent = entry.name;

                        label = profileLink;
                        if (entry.profileType === "alliance") {
                            label = document.createElement("span");
                            label.className = "bbcodes bbcodes_ally";
                            label.appendChild(profileLink);
                        } else if (entry.profileType === "town") {
                            label = document.createElement("span");
                            label.className = "bbcodes bbcodes_town";
                            profileLink.className = "gp_town_link";
                            const town = townById.get(entry.townId);
                            if (town) {
                                profileLink.href = createTownLinkHref(town);
                            }
                            label.appendChild(profileLink);
                        } else if (entry.profileType === "temple") {
                            label = document.createElement("span");
                            label.className = "bbcodes bbcodes_temple";
                            profileLink.className = "gp_town_link";
                            const temple = templeById.get(entry.templeId);
                            if (temple) {
                                profileLink.href = temple.href;
                            }
                            label.appendChild(profileLink);
                        } else {
                            profileLink.className = "bbcodes bbcodes_player";
                            label = document.createElement("span");
                            label.appendChild(profileLink);
                            label.appendChild(
                                document.createTextNode(
                                    ` (${playerTownCount})`
                                )
                            );
                        }

                        profileLink.addEventListener("click", (event) => {
                            event.preventDefault();
                            event.stopPropagation();

                            if (entry.profileType === "town") {
                                const town = townById.get(entry.townId);
                                if (town) {
                                    openTownProfile(
                                        town,
                                        event.clientX,
                                        event.clientY
                                    );
                                }
                                return;
                            }

                            if (entry.profileType === "temple") {
                                const temple = templeById.get(entry.templeId);
                                if (temple) {
                                    openMapLocation(
                                        temple.href,
                                        temple.name,
                                        event.clientX,
                                        event.clientY
                                    );
                                }
                                return;
                            }

                            if (entry.profileType === "alliance") {
                                Layout.allianceProfile.open(
                                    entry.profileName,
                                    Number(entry.profileId)
                                );
                                return;
                            }

                            Layout.playerProfile.open(
                                entry.profileName,
                                Number(entry.profileId)
                            );
                        });
                    }

                    row.appendChild(dot);
                    row.appendChild(label);
                    legend.appendChild(row);
                });
            }

        } catch (error) {

            console.error(
                "Erreur de la carte Grepolis :",
                error
            );

            const message = error?.message || String(error);

            $("#count").textContent = "Erreur";
            $("#footer").textContent = message;

            alert(
                "Impossible de créer la carte Grepolis :\n" +
                message
            );
        }

    };

    const isMapNoteName = (name) =>
        String(name || "").trim().toLowerCase().startsWith("map");

    // Détection des changements d'onglet
    const syncMapButton = () => {
        document.querySelectorAll(".js-window-main-container.notes").forEach((notesWindow) => {
            const selectedTab = notesWindow.querySelector(".tabs_container .tab.selected .middle");
            const isMapTab = isMapNoteName(selectedTab?.textContent || "");
            const buttonsBox = notesWindow.querySelector(".window_content .buttons_box");

            if (!buttonsBox) return;

            const existingButton = buttonsBox.querySelector(".gp-create-map-button");

            if (!isMapTab) {
                existingButton?.remove();
                return;
            }

            if (existingButton) return;

            const button = document.createElement("div");
            button.className = "btn_new button_new gp-create-map-button";
            button.title = "Créer la carte des villes";
            button.style.cursor = "pointer";
            button.innerHTML = `
                <div class="left"></div>
                <div class="right"></div>
                <div class="caption js-caption">
                    <span>Créer la carte</span>
                    <div class="effect js-effect"></div>
                </div>
            `;

            button.addEventListener("click", () => {
                launchPlayerMap().catch((error) => {
                    console.error(
                        "[mapInGrepo] Impossible d'ouvrir la fenêtre native :",
                        error
                    );
                    alert(
                        "Impossible d'ouvrir la carte Grepolis :\n" +
                        (error?.message || String(error))
                    );
                });
            });

            buttonsBox.appendChild(button);
        });
    };

    syncMapButton();

    let mapButtonSyncScheduled = false;
    const observer = new MutationObserver(() => {
        if (mapButtonSyncScheduled) return;

        mapButtonSyncScheduled = true;
        requestAnimationFrame(() => {
            mapButtonSyncScheduled = false;
            syncMapButton();
        });
    });

    observer.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["class"]
    });

    const parseMapConfig = async (readFile) => {
        Object.assign(param, paramDefaults);

        const selectedMapWindow = Array.from(document.querySelectorAll(
            ".js-window-main-container.notes"
        )).find((notesWindow) => {
            const selectedTab = notesWindow.querySelector(
                ".tabs_container .tab.selected .middle"
            );
            return isMapNoteName(selectedTab?.textContent || "");
        });

        if (!selectedMapWindow) return [];

        const preview = selectedMapWindow.querySelector(".preview_box");
        if (!preview) return [];

        const decodeLocationLinks = (selector, kind) => {
            const links = new Map();
            preview.querySelectorAll(selector).forEach((link) => {
                const name = (link.textContent || "")
                    .replace(/\u00a0/g, " ")
                    .trim();
                const href = link.getAttribute("href") || "";

                try {
                    const encodedPayload = href.replace(/^#/, "")
                        .replace(/-/g, "+")
                        .replace(/_/g, "/");
                    const paddedPayload = encodedPayload.padEnd(
                        Math.ceil(encodedPayload.length / 4) * 4,
                        "="
                    );
                    const binaryPayload = atob(paddedPayload);
                    const payloadBytes = Uint8Array.from(
                        binaryPayload,
                        (character) => character.charCodeAt(0)
                    );
                    const payload = JSON.parse(
                        new TextDecoder().decode(payloadBytes)
                    );
                    const id = String(payload.id);
                    const x = Number(payload.ix);
                    const y = Number(payload.iy);
                    const hasCoordinates =
                        Number.isFinite(x) && Number.isFinite(y);

                    if (
                        name &&
                        Number.isSafeInteger(Number(id)) &&
                        (kind !== "temple" || hasCoordinates)
                    ) {
                        links.set(normalizeName(name), {
                            name,
                            id,
                            x,
                            y,
                            href
                        });
                    } else {
                        console.warn(
                            `[mapInGrepo] Lien BBCode de ${kind} invalide :`,
                            name
                        );
                    }
                } catch (error) {
                    console.warn(
                        `[mapInGrepo] Impossible de décoder le lien BBCode de ${kind} :`,
                        name,
                        error
                    );
                }
            });
            return links;
        };

        const townLinks = decodeLocationLinks(
            ".bbcodes_town a[href]",
            "ville"
        );
        const templeLinks = decodeLocationLinks(
            ".bbcodes_temple a[href]",
            "temple"
        );

        const configPreview = preview.cloneNode(true);
        configPreview.querySelectorAll(".customTag").forEach((tag) => {
            tag.remove();
        });

        const normalizedHtml = configPreview.innerHTML
            .replace(/<br\s*\/?>/gi, "\n")
            .replace(/&nbsp;/gi, " ")
            .replace(/&amp;/gi, "&")
            .replace(/&lt;/gi, "<")
            .replace(/&gt;/gi, ">");

        const temp = document.createElement("div");
        temp.innerHTML = normalizedHtml;
        const text = temp.textContent || "";
        const parameterBlock = text.match(/\bparam\s*\{([^{}]*)\}/i);

        if (parameterBlock) {
            Object.keys(paramDefaults).forEach((name) => {
                const isBoolean = typeof paramDefaults[name] === "boolean";
                const valuePattern = isBoolean
                    ? "(true|false)"
                    : "([^\\s,}]+)";
                const assignment = parameterBlock[1].match(
                    new RegExp(
                        `\\b${name}\\s*=\\s*${valuePattern}`,
                        "i"
                    )
                );
                if (assignment && isBoolean) {
                    param[name] = assignment[1].toLowerCase() === "true";
                } else if (assignment) {
                    const value = Number(assignment[1].replace(/;$/, ""));
                    if (Number.isFinite(value) && value > 0) {
                        param[name] = value;
                    } else {
                        console.warn(
                            `[mapInGrepo] Valeur invalide pour ${name} :`,
                            assignment[1],
                            `; valeur par défaut conservée (${paramDefaults[name]}).`
                        );
                    }
                }
            });

            const canonicalLegendSetting = parameterBlock[1].match(
                /\bshowLegend\s*=/i
            );
            const legacyLegendSetting = parameterBlock[1].match(
                /\bshowLegende\s*=\s*(true|false)\b/i
            );
            if (!canonicalLegendSetting && legacyLegendSetting) {
                param.showLegend =
                    legacyLegendSetting[1].toLowerCase() === "true";
            }
        } else {
            console.warn(
                "[mapInGrepo] Bloc de paramètres introuvable dans .preview_box; " +
                "les valeurs par défaut sont utilisées."
            );
        }

        const playerLinks = new Map();
        preview.querySelectorAll(".bbcodes_player").forEach((link) => {
            const name = (link.textContent || "")
                .replace(/\u00a0/g, " ")
                .trim();
            const match = link.outerHTML.match(
                /Layout\.playerProfile\.open\([\s\S]*,\s*(\d+)\s*\)/
            );
            if (name && match) {
                playerLinks.set(normalizeName(name), {
                    name,
                    id: match[1]
                });
            }
        });

        const allianceLinks = new Map();
        preview.querySelectorAll(".bbcodes_ally").forEach((link) => {
            const name = (link.textContent || "")
                .replace(/\u00a0/g, " ")
                .trim();
            const match = link.outerHTML.match(
                /Layout\.allianceProfile\.open\([\s\S]*,\s*(\d+)\s*\)/
            );
            if (name && match) {
                allianceLinks.set(normalizeName(name), {
                    name,
                    id: match[1]
                });
            }
        });

        const playerEntries = [];
        const allianceEntries = [];
        const townEntries = [];
        const templeEntries = [];

        const colorBlocks = /([a-zA-ZÀ-ÿ0-9_-]+)\s*\{([^{}]*)\}/g;
        for (const [, colorName, body] of text.matchAll(colorBlocks)) {
            const color = colorName.trim().toLowerCase();
            if (color === "param") continue;

            const legendNameMatch = body.match(
                /\bLegendName\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\n,]+))/i
            );
            const legendName = (
                legendNameMatch?.[1] ||
                legendNameMatch?.[2] ||
                legendNameMatch?.[3] ||
                ""
            ).trim();
            const namesBody = legendNameMatch
                ? body.replace(legendNameMatch[0], "")
                : body;

            for (const rawName of namesBody.split(/\n|,/)) {
                const name = rawName.trim();
                if (!name) continue;

                const normalizedName = normalizeName(name);
                const temple = templeLinks.get(normalizedName);
                if (temple) {
                    templeEntries.push({
                        type: "temple",
                        color,
                        legendName,
                        name: temple.name,
                        id: temple.id,
                        x: temple.x,
                        y: temple.y,
                        href: temple.href
                    });
                    continue;
                }

                const town = townLinks.get(normalizedName);
                if (town) {
                    townEntries.push({
                        type: "town",
                        color,
                        legendName,
                        name: town.name,
                        id: town.id
                    });
                    continue;
                }

                const player = playerLinks.get(normalizedName);
                if (player) {
                    playerEntries.push({
                        type: "player",
                        color,
                        legendName,
                        name: player.name,
                        id: player.id
                    });
                    continue;
                }

                const alliance = allianceLinks.get(normalizedName);
                if (alliance) {
                    allianceEntries.push({
                        type: "alliance",
                        color,
                        legendName,
                        name: alliance.name,
                        id: alliance.id
                    });
                }
            }
        }

        if (!allianceEntries.length) {
            return [...playerEntries, ...townEntries, ...templeEntries];
        }

        const [alliancesText, playersText] = await Promise.all([
            readFile("/data/alliances.txt"),
            readFile("/data/players.txt")
        ]);

        const alliances = lines(alliancesText).map((line) => {
            const [id, encodedName] = line.split(",");
            return { id, name: decodeName(encodedName) };
        });
        const players = lines(playersText).map((line) => line.split(","));
        const allianceById = new Map();
        const allianceByName = new Map();
        alliances.forEach((alliance) => {
            if (!allianceById.has(alliance.id)) {
                allianceById.set(alliance.id, alliance);
            }
            const normalizedName = normalizeName(alliance.name);
            if (!allianceByName.has(normalizedName)) {
                allianceByName.set(normalizedName, alliance);
            }
        });
        const playersByAllianceId = new Map();
        players.forEach((player) => {
            const allianceId = player[2];
            if (!allianceId) return;
            const alliancePlayers = playersByAllianceId.get(allianceId) || [];
            alliancePlayers.push(player);
            playersByAllianceId.set(allianceId, alliancePlayers);
        });

        const resolvedEntries = [
            ...playerEntries,
            ...townEntries,
            ...templeEntries
        ];

        allianceEntries.forEach((allianceEntry) => {
            const alliance =
                allianceById.get(allianceEntry.id) ||
                allianceByName.get(normalizeName(allianceEntry.name));

            if (!alliance) {
                throw new Error(
                    `Alliance introuvable dans alliances.txt : ${allianceEntry.name}`
                );
            }

            const alliancePlayers =
                playersByAllianceId.get(alliance.id) || [];

            if (!alliancePlayers.length) {
                throw new Error(
                    `Aucun membre trouvé pour l'alliance ${alliance.name}.`
                );
            }

            alliancePlayers.forEach((player) => {
                const playerName = decodeName(player[1]);
                resolvedEntries.push({
                    type: "alliance",
                    color: allianceEntry.color,
                    name: playerName,
                    id: player[0],
                    allianceName: alliance.name,
                    allianceId: alliance.id,
                    legendName: allianceEntry.legendName
                });
            });
        });

        const seenEntryKeys = new Set();
        return resolvedEntries.filter((entry) => {
            const isLocation =
                entry.type === "town" || entry.type === "temple";
            const key = isLocation
                ? `${entry.type}:${entry.id}`
                : `player:${entry.id}`;
            if (seenEntryKeys.has(key)) return false;
            seenEntryKeys.add(key);
            return true;
        });
    };

})();
