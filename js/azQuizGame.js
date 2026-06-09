var AzQuizGame = {
    players: [
        {
            name: "",
            color: "grey"
        },
        {
            name: "",
            color: "grey"
        }
    ],
    settings: {
        selectedNum: 0,
        gameStarted: false,
        zoom: 1,
        lottery: {
            isRunning: false,
            left: "",
            right: "",
            shapes: ["rect", "hex", "tria", "koso", "circ"],
            interval: null,
            keyCodeLeft: ['ShiftLeft'],
            keyCodeRight: ['Backspace', 'NumpadAdd'],
        },
        endGame: {
            side: [
                [1, 2, 4, 7, 11, 16, 22],
                [1, 3, 6, 10, 15, 21, 28],
                [22, 23, 24, 25, 26, 27, 28]
            ],
            done: [false, false, false],
            visited: [],
            toVisit: [],
            blink: true,
            timerWin: null
        }
    },
    neighbors: [
        [],
        [2, 3],
        [1, 3, 4, 5],
        [1, 2, 5, 6],
        [2, 5, 7, 8],
        [2, 3, 4, 6, 8, 9],
        [3, 5, 9, 10],
        [4, 8, 11, 12],
        [4, 5, 7, 9, 12, 13],
        [5, 6, 8, 10, 13, 14],
        [6, 9, 14, 15],
        [7, 12, 16, 17],
        [7, 8, 11, 13, 17, 18],
        [8, 9, 12, 14, 18, 19],
        [9, 10, 13, 15, 19, 20],
        [10, 14, 20, 21],
        [11, 17, 22, 23],
        [11, 12, 16, 18, 23, 24],
        [12, 13, 17, 19, 24, 25],
        [13, 14, 18, 20, 25, 26],
        [14, 15, 19, 21, 26, 27],
        [15, 20, 27, 28],
        [16, 23],
        [16, 17, 22, 24],
        [17, 18, 23, 25],
        [18, 19, 24, 26],
        [19, 20, 25, 27],
        [20, 21, 26],
        [21, 27]
    ]
};

AzQuizGame.fadeIn = function (el, duration) {
    duration = duration || 400;
    el.style.transition = "opacity " + duration + "ms";
    el.style.opacity = 0;
    el.style.display = "";
    void el.offsetHeight; // force reflow so the transition runs
    el.style.opacity = 1;
};

AzQuizGame.fadeOut = function (el, duration) {
    duration = duration || 400;
    el.style.transition = "opacity " + duration + "ms";
    el.style.opacity = 1;
    void el.offsetHeight; // force reflow so the transition runs
    el.style.opacity = 0;
    setTimeout(function () {
        el.style.display = "none";
    }, duration);
};

AzQuizGame.removeClasses = function (el, classStr) {
    classStr.split(" ").forEach(function (c) {
        if (c) {
            el.classList.remove(c);
        }
    });
};

AzQuizGame.start = function () {
    //Starting animation
    ["help", "lottery", "color_select"].forEach(function (id) {
        document.getElementById(id).style.display = "none";
    });
    var uvod = document.getElementById("uvod");
    setTimeout(function () {
        AzQuizGame.fadeOut(uvod, 1000);
    }, 2000);

    this.applyColors();
    this.bind();
};

AzQuizGame.applyColors = function () {
    var rmClasses = "blue_hex yellow_hex grey_hex green_hex red_hex";
    var ids = ["img_tym_left", "img_tym_right", "tym0", "tym1"];
    var colors = [this.players[0].color, this.players[1].color, this.players[0].color, this.players[1].color];
    for (var i = 0; i < ids.length; i++) {
        var el = document.getElementById(ids[i]);
        this.removeClasses(el, rmClasses);
        el.classList.add(colors[i] + "_hex");
    }
};

AzQuizGame.bind = function () {
    var numbers = document.getElementsByClassName("number");
    for (var i = 0; i < numbers.length; i++) {
        numbers[i].addEventListener("click", function (event) {
            AzQuizGame.selectHex(event);
        });
    }

    var colors = document.getElementsByClassName("colors");
    for (var j = 0; j < colors.length; j++) {
        colors[j].addEventListener("click", function (event) {
            AzQuizGame.selectColor(AzQuizGame.settings.selectedNum, event.target.id);
        });
    }

    document.addEventListener("keydown", function (e) {
        if (!AzQuizGame.settings.lottery.isRunning) {
            return;
        }
        if (AzQuizGame.settings.lottery.keyCodeLeft.includes(e.code) || AzQuizGame.settings.lottery.keyCodeRight.includes(e.code)) {
            e.preventDefault();
            AzQuizGame.lotteryKeyboardClick(e.code);
        }
    });

    document.getElementById("img_tym_left").addEventListener("click", function () {
        AzQuizGame.changePlayerColor(0);
    });
    document.getElementById("img_tym_right").addEventListener("click", function () {
        AzQuizGame.changePlayerColor(1);
    });
    document.getElementById("name_tym_left").addEventListener("keyup", function (ele) {
        AzQuizGame.changePlayerName(0, ele.target.innerText);
    });
    document.getElementById("name_tym_right").addEventListener("keyup", function (ele) {
        AzQuizGame.changePlayerName(1, ele.target.innerText);
    });

    document.getElementById("help_button").addEventListener("click", function () {
        AzQuizGame.fadeIn(document.getElementById("help"), 500);
    });

    document.getElementById("close_help_button").addEventListener("click", function () {
        AzQuizGame.fadeOut(document.getElementById("help"), 500);
    });

    var events = ["resize", "load"];
    for (i in events) {
        window.addEventListener(events[i], function () {
            AzQuizGame.setProperGameHeight();
        });
    }
};

AzQuizGame.setProperGameHeight = function () {
    var newHeight = window.innerHeight;
    var newWidth = (newHeight / 600) * 800;
    if (newWidth > window.innerWidth) {
        newWidth = window.innerWidth;
        newHeight = (newWidth / 800) * 600;
    }

    this.settings.zoom = newHeight / 600;
    document.getElementById("body").style.zoom = this.settings.zoom;
};

AzQuizGame.selectHex = function (event) {
    if (!this.checkSetup()) {
        return;
    }
    this.settings.selectedNum = event.target.id.split("_")[1];
    var colorSelect = document.getElementById("color_select");
    colorSelect.style.display = ""; // make it measurable before centering
    colorSelect.style.top = ((event.pageY / this.settings.zoom) + 20) + "px";
    colorSelect.style.left = ((event.pageX / this.settings.zoom) - (colorSelect.offsetWidth / 2)) + "px";
    this.fadeIn(colorSelect, 200);
};

AzQuizGame.checkSetup = function () {
    if (this.players[0].color === "grey" || this.players[1].color === "grey") {
        alert("Vyber barvu týmům / hráčům");
        return false;
    }
    if (this.players[0].color === this.players[1].color) {
        alert("Vyber rozdílnou barvu týmům / hráčům");
        return false;
    }
    if (this.players[0].name === "" || this.players[1].name === "") {
        alert("Nastav jména týmů / hráčů");
        return false;
    }
    this.settings.gameStarted = true;
    return true;
};

AzQuizGame.changePlayerColor = function (player) {
    if (!this.settings.gameStarted) {
        var currentColor = this.players[player].color;
        var newColor;
        switch (currentColor) {
            case "blue":
                newColor = "red";
                break;
            case "red":
                newColor = "green";
                break;
            case "green":
                newColor = "yellow";
                break;
            default:
                newColor = "blue";
        }
        this.players[player].color = newColor;

        this.applyColors();
    }
};

AzQuizGame.changePlayerName = function (player, name) {
    this.players[player].name = name;
};

AzQuizGame.selectColor = function (id, action) {
    if (action === "butt_los") {
        this.startLottery();
    } else {
        var div = document.getElementById("div_" + id);
        this.removeClasses(div, this.players[0].color + "_hex " + this.players[1].color + "_hex dark_hex");

        if (action === "tym0") {
            div.classList.add(this.players[0].color + "_hex");
            this.startPrimGraph(id, this.players[0].color);
        } else if (action === "tym1") {
            div.classList.add(this.players[1].color + "_hex");
            this.startPrimGraph(id, this.players[1].color);
        } else if (action === "dark") {
            div.classList.add("dark_hex");
        }
    }
    this.fadeOut(document.getElementById("color_select"), 500);
};


AzQuizGame.startLottery = function () {
    this.settings.lottery.isRunning = true;
    this.fadeIn(document.getElementById("lottery"), 500);
    AzQuizGame.lottery();
    this.settings.lottery.interval = setInterval(function () {
        AzQuizGame.lottery();
    }, 700);
};

AzQuizGame.lottery = function () {
    var max = 4, min = 0;
    this.settings.lottery.left = Math.floor(Math.random() * (max - min + 1)) + min;
    this.settings.lottery.right = 4 - Math.floor(Math.random() * (max - min + 1)) + min;
    document.getElementById("los_leva").innerHTML = "<img src=\"./obr/" + this.settings.lottery.shapes[this.settings.lottery.left] + "/" + this.settings.lottery.shapes[this.settings.lottery.left] + "_grey.png\">";
    document.getElementById("los_prava").innerHTML = "<img src=\"./obr/" + this.settings.lottery.shapes[this.settings.lottery.right] + "/" + this.settings.lottery.shapes[this.settings.lottery.right] + "_grey.png\">";
};

AzQuizGame.lotteryKeyboardClick = function (keyCode) {
    this.settings.lottery.isRunning = false;
    clearInterval(this.settings.lottery.interval);

    if (this.settings.lottery.left === this.settings.lottery.right) {
        if (this.settings.lottery.keyCodeLeft.includes(keyCode)) {
            document.getElementById("los_leva").innerHTML = "<img src=\"./obr/" + this.settings.lottery.shapes[this.settings.lottery.left] + "/" + this.settings.lottery.shapes[this.settings.lottery.left] + "_" + this.players[0].color + ".png\">";
            this.selectColor(this.settings.selectedNum, "tym0");
        } else if (this.settings.lottery.keyCodeRight.includes(keyCode)) {
            document.getElementById("los_prava").innerHTML = "<img src=\"./obr/" + this.settings.lottery.shapes[this.settings.lottery.right] + "/" + this.settings.lottery.shapes[this.settings.lottery.right] + "_" + this.players[1].color + ".png\">";
            this.selectColor(this.settings.selectedNum, "tym1");
        }
    } else {
        if (this.settings.lottery.keyCodeLeft.includes(keyCode)) {
            document.getElementById("los_prava").innerHTML = "<img src=\"./obr/" + this.settings.lottery.shapes[this.settings.lottery.right] + "/" + this.settings.lottery.shapes[this.settings.lottery.right] + "_" + this.players[1].color + ".png\">";
            this.selectColor(this.settings.selectedNum, "tym1");
        } else if (this.settings.lottery.keyCodeRight.includes(keyCode)) {
            document.getElementById("los_leva").innerHTML = "<img src=\"./obr/" + this.settings.lottery.shapes[this.settings.lottery.left] + "/" + this.settings.lottery.shapes[this.settings.lottery.left] + "_" + this.players[0].color + ".png\">";
            this.selectColor(this.settings.selectedNum, "tym0");
        }
    }

    var lottery = document.getElementById("lottery");
    setTimeout(function () {
        AzQuizGame.fadeOut(lottery, 500);
    }, 1000);
};

AzQuizGame.startPrimGraph = function (num, color) {
    this.settings.endGame.done = [false, false, false];
    this.settings.endGame.visited = [];
    this.settings.endGame.toVisit = [];
    clearInterval(this.settings.endGame.timerWin);

    this.primGraph(num, color);

    if (this.settings.endGame.done[0] && this.settings.endGame.done[1] && this.settings.endGame.done[2]) {
        this.endGame(color);
    }
};

AzQuizGame.endGame = function (winColor) {
    if (this.players[0].color === winColor) {
        alert("Vyhrál tým " + this.players[0].name);
    } else if (this.players[1].color === winColor) {
        alert("Vyhrál tým " + this.players[1].name);
    }
    var list = document.getElementsByClassName(winColor + "_hex");
    var winningEls = [];
    for (var i = 0; i < list.length; i++) {
        if (list[i].id.slice(0, 4) === "div_") {
            winningEls.push(list[i]);
        }
    }

    this.settings.endGame.timerWin = setInterval(function () {
        var add = !AzQuizGame.settings.endGame.blink;
        winningEls.forEach(function (el) {
            if (add) {
                el.classList.add(winColor + "_hex");
            } else {
                el.classList.remove(winColor + "_hex");
            }
        });
        AzQuizGame.settings.endGame.blink = add;
    }, 200);
};


AzQuizGame.primGraph = function (pos, color) {
    pos = parseFloat(pos);
    this.settings.endGame.visited.push(pos);
    if (this.settings.endGame.side[0].indexOf(pos) !== -1) {
        this.settings.endGame.done[0] = true;
    }
    if (this.settings.endGame.side[1].indexOf(pos) !== -1) {
        this.settings.endGame.done[1] = true;
    }
    if (this.settings.endGame.side[2].indexOf(pos) !== -1) {
        this.settings.endGame.done[2] = true;
    }
    for (var i = 0; i < this.neighbors[pos].length; i++) {
        var new_neigh = this.neighbors[pos][i];
        if (this.settings.endGame.toVisit.indexOf(new_neigh) === -1 && this.settings.endGame.visited.indexOf(new_neigh) < 0) {
            var src = document.getElementById("div_" + new_neigh).className;
            if (src.indexOf(color) !== -1) {
                this.settings.endGame.toVisit.push(parseFloat(new_neigh));
            }
        }
    }
    if (this.settings.endGame.toVisit.length > 0) {
        var next_neigh = this.settings.endGame.toVisit.pop();
        this.primGraph(next_neigh, color);
    }
};

AzQuizGame.start();