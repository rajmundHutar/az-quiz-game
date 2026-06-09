class AzQuizGame {
    constructor() {
        this.players = [
            {
                name: "",
                color: "grey"
            },
            {
                name: "",
                color: "grey"
            }
        ];
        this.settings = {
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
        };
        this.neighbors = [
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
        ];
        this.messageTimer = null;
    }

    showMessage(text, duration = 3000) {
        const msg = document.getElementById("message");
        msg.textContent = text;
        clearTimeout(this.messageTimer);
        msg.style.transition = "opacity 300ms";
        msg.style.opacity = 1;
        this.messageTimer = setTimeout(() => {
            msg.style.opacity = 0;
        }, duration);
    }

    makeAccessible(el, label, onActivate) {
        el.setAttribute("role", "button");
        el.setAttribute("tabindex", "0");
        if (label) {
            el.setAttribute("aria-label", label);
        }
        el.addEventListener("click", onActivate);
        el.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onActivate(e);
            }
        });
    }

    fadeIn(el, duration = 400) {
        el.style.transition = `opacity ${duration}ms`;
        el.style.opacity = 0;
        el.style.display = "";
        void el.offsetHeight; // force reflow so the transition runs
        el.style.opacity = 1;
    }

    fadeOut(el, duration = 400) {
        el.style.transition = `opacity ${duration}ms`;
        el.style.opacity = 1;
        void el.offsetHeight; // force reflow so the transition runs
        el.style.opacity = 0;
        setTimeout(() => {
            el.style.display = "none";
        }, duration);
    }

    removeClasses(el, classStr) {
        for (const c of classStr.split(" ")) {
            if (c) {
                el.classList.remove(c);
            }
        }
    }

    lotteryImg(shapeIndex, color) {
        const shape = this.settings.lottery.shapes[shapeIndex];
        return `<img src="./obr/${shape}/${shape}_${color}.png">`;
    }

    start() {
        //Starting animation
        for (const id of ["help", "lottery", "color_select"]) {
            document.getElementById(id).style.display = "none";
        }
        const uvod = document.getElementById("uvod");
        setTimeout(() => this.fadeOut(uvod, 1000), 2000);

        this.applyColors();
        this.bind();
    }

    applyColors() {
        const rmClasses = "blue_hex yellow_hex grey_hex green_hex red_hex";
        const targets = [
            {id: "img_tym_left", color: this.players[0].color},
            {id: "img_tym_right", color: this.players[1].color},
            {id: "tym0", color: this.players[0].color},
            {id: "tym1", color: this.players[1].color}
        ];
        for (const {id, color} of targets) {
            const el = document.getElementById(id);
            this.removeClasses(el, rmClasses);
            el.classList.add(`${color}_hex`);
        }
    }

    bind() {
        for (const number of document.getElementsByClassName("number")) {
            this.makeAccessible(number, `Pole ${number.textContent}`, (event) => this.selectHex(event));
        }

        const colorLabels = {
            tym0: "Přiřadit hráči 1",
            tym1: "Přiřadit hráči 2",
            dark: "Označit jako neuhodnuté",
            empty: "Vymazat pole",
            butt_los: "Losovat o pole"
        };
        for (const color of document.getElementsByClassName("colors")) {
            this.makeAccessible(color, colorLabels[color.id], (event) => this.selectColor(this.settings.selectedNum, event.target.id));
        }

        document.addEventListener("keydown", (e) => {
            if (!this.settings.lottery.isRunning) {
                return;
            }
            if (this.settings.lottery.keyCodeLeft.includes(e.code) || this.settings.lottery.keyCodeRight.includes(e.code)) {
                e.preventDefault();
                this.lotteryKeyboardClick(e.code);
            }
        });

        this.makeAccessible(document.getElementById("img_tym_left"), "Změnit barvu hráče 1", () => this.changePlayerColor(0));
        this.makeAccessible(document.getElementById("img_tym_right"), "Změnit barvu hráče 2", () => this.changePlayerColor(1));
        document.getElementById("name_tym_left").addEventListener("keyup", (ele) => this.changePlayerName(0, ele.target.innerText));
        document.getElementById("name_tym_right").addEventListener("keyup", (ele) => this.changePlayerName(1, ele.target.innerText));

        this.makeAccessible(document.getElementById("help_button"), null, () => this.fadeIn(document.getElementById("help"), 500));
        this.makeAccessible(document.getElementById("close_help_button"), null, () => this.fadeOut(document.getElementById("help"), 500));

        for (const event of ["resize", "load"]) {
            window.addEventListener(event, () => this.setProperGameHeight());
        }
    }

    setProperGameHeight() {
        let newHeight = window.innerHeight;
        let newWidth = (newHeight / 600) * 800;
        if (newWidth > window.innerWidth) {
            newWidth = window.innerWidth;
            newHeight = (newWidth / 800) * 600;
        }

        this.settings.zoom = newHeight / 600;
        document.getElementById("body").style.zoom = this.settings.zoom;
    }

    selectHex(event) {
        if (!this.checkSetup()) {
            return;
        }
        this.settings.selectedNum = event.target.id.split("_")[1];
        const colorSelect = document.getElementById("color_select");
        colorSelect.style.display = ""; // make it measurable before centering
        colorSelect.style.top = `${(event.pageY / this.settings.zoom) + 20}px`;
        colorSelect.style.left = `${(event.pageX / this.settings.zoom) - (colorSelect.offsetWidth / 2)}px`;
        this.fadeIn(colorSelect, 200);
    }

    checkSetup() {
        if (this.players[0].color === "grey" || this.players[1].color === "grey") {
            this.showMessage("Vyber barvu týmům / hráčům");
            return false;
        }
        if (this.players[0].color === this.players[1].color) {
            this.showMessage("Vyber rozdílnou barvu týmům / hráčům");
            return false;
        }
        if (this.players[0].name === "" || this.players[1].name === "") {
            this.showMessage("Nastav jména týmů / hráčů");
            return false;
        }
        this.settings.gameStarted = true;
        return true;
    }

    changePlayerColor(player) {
        if (!this.settings.gameStarted) {
            const currentColor = this.players[player].color;
            let newColor;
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
    }

    changePlayerName(player, name) {
        this.players[player].name = name;
    }

    selectColor(id, action) {
        if (action === "butt_los") {
            this.startLottery();
        } else {
            const div = document.getElementById(`div_${id}`);
            this.removeClasses(div, `${this.players[0].color}_hex ${this.players[1].color}_hex dark_hex`);

            if (action === "tym0") {
                div.classList.add(`${this.players[0].color}_hex`);
                this.startPrimGraph(id, this.players[0].color);
            } else if (action === "tym1") {
                div.classList.add(`${this.players[1].color}_hex`);
                this.startPrimGraph(id, this.players[1].color);
            } else if (action === "dark") {
                div.classList.add("dark_hex");
            }
        }
        this.fadeOut(document.getElementById("color_select"), 500);
    }

    startLottery() {
        this.settings.lottery.isRunning = true;
        this.fadeIn(document.getElementById("lottery"), 500);
        this.lottery();
        this.settings.lottery.interval = setInterval(() => this.lottery(), 700);
    }

    lottery() {
        const {shapes} = this.settings.lottery;
        this.settings.lottery.left = Math.floor(Math.random() * shapes.length);
        this.settings.lottery.right = Math.floor(Math.random() * shapes.length);
        document.getElementById("los_leva").innerHTML = this.lotteryImg(this.settings.lottery.left, "grey");
        document.getElementById("los_prava").innerHTML = this.lotteryImg(this.settings.lottery.right, "grey");
    }

    lotteryKeyboardClick(keyCode) {
        const lot = this.settings.lottery;
        lot.isRunning = false;
        clearInterval(lot.interval);

        if (lot.left === lot.right) {
            if (lot.keyCodeLeft.includes(keyCode)) {
                document.getElementById("los_leva").innerHTML = this.lotteryImg(lot.left, this.players[0].color);
                this.selectColor(this.settings.selectedNum, "tym0");
            } else if (lot.keyCodeRight.includes(keyCode)) {
                document.getElementById("los_prava").innerHTML = this.lotteryImg(lot.right, this.players[1].color);
                this.selectColor(this.settings.selectedNum, "tym1");
            }
        } else {
            if (lot.keyCodeLeft.includes(keyCode)) {
                document.getElementById("los_prava").innerHTML = this.lotteryImg(lot.right, this.players[1].color);
                this.selectColor(this.settings.selectedNum, "tym1");
            } else if (lot.keyCodeRight.includes(keyCode)) {
                document.getElementById("los_leva").innerHTML = this.lotteryImg(lot.left, this.players[0].color);
                this.selectColor(this.settings.selectedNum, "tym0");
            }
        }

        const lottery = document.getElementById("lottery");
        setTimeout(() => this.fadeOut(lottery, 500), 1000);
    }

    startPrimGraph(num, color) {
        this.settings.endGame.done = [false, false, false];
        this.settings.endGame.visited = [];
        this.settings.endGame.toVisit = [];
        clearInterval(this.settings.endGame.timerWin);

        this.primGraph(num, color);

        if (this.settings.endGame.done[0] && this.settings.endGame.done[1] && this.settings.endGame.done[2]) {
            this.endGame(color);
        }
    }

    endGame(winColor) {
        if (this.players[0].color === winColor) {
            this.showMessage(`Vyhrál tým ${this.players[0].name}`, 6000);
        } else if (this.players[1].color === winColor) {
            this.showMessage(`Vyhrál tým ${this.players[1].name}`, 6000);
        }
        const winningEls = [];
        for (const el of document.getElementsByClassName(`${winColor}_hex`)) {
            if (el.id.slice(0, 4) === "div_") {
                winningEls.push(el);
            }
        }

        this.settings.endGame.timerWin = setInterval(() => {
            const add = !this.settings.endGame.blink;
            for (const el of winningEls) {
                if (add) {
                    el.classList.add(`${winColor}_hex`);
                } else {
                    el.classList.remove(`${winColor}_hex`);
                }
            }
            this.settings.endGame.blink = add;
        }, 200);
    }

    primGraph(pos, color) {
        pos = parseFloat(pos);
        const endGame = this.settings.endGame;
        endGame.visited.push(pos);
        if (endGame.side[0].includes(pos)) {
            endGame.done[0] = true;
        }
        if (endGame.side[1].includes(pos)) {
            endGame.done[1] = true;
        }
        if (endGame.side[2].includes(pos)) {
            endGame.done[2] = true;
        }
        for (const newNeigh of this.neighbors[pos]) {
            if (!endGame.toVisit.includes(newNeigh) && !endGame.visited.includes(newNeigh)) {
                const src = document.getElementById(`div_${newNeigh}`).className;
                if (src.includes(color)) {
                    endGame.toVisit.push(parseFloat(newNeigh));
                }
            }
        }
        if (endGame.toVisit.length > 0) {
            const nextNeigh = endGame.toVisit.pop();
            this.primGraph(nextNeigh, color);
        }
    }
}

const game = new AzQuizGame();
game.start();
