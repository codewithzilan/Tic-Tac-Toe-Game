var board = [];
var userChoice;
var computerChoice;
var currentTurn;
var game;

function minmax() {
    this.minPlayer = 1;
    this.maxPlayer = 2;
}

/*Setting the min and max values once we get the choice from the user*/
minmax.prototype.setMinMax = function (min, max) {
    this.minPlayer = min;
    this.maxPlayer = max;
}

/*Copying the current configuration of the board and returning it*/
minmax.prototype.copyBoard = function (board) {
    return board.slice(0);
}

/*This function checks if a position is free on the board and makes the move.*/
minmax.prototype.makeMove = function (position, board, player) {
    if (board[position] == 0) {
        var newBoard = this.copyBoard(board);
        newBoard[position] = player;
        return newBoard;
    } else {
        return null;
    }
}

/*The main implementation of MinMax algorithm*/
minmax.prototype.minMaxAlgo = function (board) {
    var bestValue = -Infinity;
    var bestMove = -1;
    for (var i = 0; i < board.length; i++) {
        if (board[i] === 0) {
            var newBoard = this.makeMove(i, board, this.maxPlayer);
            if (newBoard) {
                var value = this.minMove(newBoard);
                if (value > bestValue) {
                    bestValue = value;
                    bestMove = i;
                }
            }
        }
    }

    // fallback: if no move found (shouldn't happen), choose first free cell
    if (bestMove === -1) {
        for (var j = 0; j < board.length; j++) {
            if (board[j] === 0) {
                bestMove = j;
                break;
            }
        }
    }
    return bestMove;
}

/*Player moves -> calls maxMove if game not finished*/
minmax.prototype.minMove = function (board) {
    if (this.won(this.minPlayer, board)) {
        return -10;
    } else if (this.won(this.maxPlayer, board)) {
        return 10;
    } else if (this.isTie(board)) {
        return 0;
    } else {
        var leastValue = Infinity;
        for (var i = 0; i < board.length; i++) {
            if (board[i] === 0) {
                var newBoard = this.makeMove(i, board, this.minPlayer);
                if (newBoard) {
                    var value = this.maxMove(newBoard);
                    if (value < leastValue) {
                        leastValue = value;
                    }
                }
            }
        }
        return leastValue;
    }
}

/*Computer moves -> calls minMove if game not finished*/
minmax.prototype.maxMove = function (board) {
    if (this.won(this.minPlayer, board)) {
        return -10;
    } else if (this.won(this.maxPlayer, board)) {
        return 10;
    } else if (this.isTie(board)) {
        return 0;
    } else {
        var maxValue = -Infinity;
        for (var i = 0; i < board.length; i++) {
            if (board[i] === 0) {
                var newBoard = this.makeMove(i, board, this.maxPlayer);
                if (newBoard) {
                    var value = this.minMove(newBoard);
                    if (value > maxValue) {
                        maxValue = value;
                    }
                }
            }
        }
        return maxValue;
    }
}

/*Check if player has won*/
minmax.prototype.won = function (player, board) {
    if ((board[0] == player && board[1] == player && board[2] == player) ||
        (board[3] == player && board[4] == player && board[5] == player) ||
        (board[6] == player && board[7] == player && board[8] == player) ||
        (board[0] == player && board[3] == player && board[6] == player) ||
        (board[1] == player && board[4] == player && board[7] == player) ||
        (board[2] == player && board[5] == player && board[8] == player) ||
        (board[0] == player && board[4] == player && board[8] == player) ||
        (board[2] == player && board[4] == player && board[6] == player)) {
        return true;
    } else {
        return false;
    }
}

/*Check tie*/
minmax.prototype.isTie = function (board) {
    for (var i = 0; i < board.length; i++) {
        if (board[i] == 0) {
            return false;
        }
    }
    return true;
}

// ---------------- Game logic ----------------

$(function () {
    game = new minmax(); // fixed constructor call
    board = [0, 0, 0, 0, 0, 0, 0, 0, 0];
    $("#game").css("pointer-events", "none");
    console.log("init board:", board);
});

/*User clicks on cell*/
$("td").click(function (e) {
    console.log("clicked. currentTurn:", currentTurn);
    if (currentTurn !== "user") return;

    var id = $(this).attr("id");
    var valAttr = $("#" + id).attr("data-value");
    var value = parseInt(valAttr, 10);
    if (isNaN(value)) {
        console.error("ERROR: td missing data-value or not numeric:", id, valAttr);
        return;
    }
    var idx = value - 1;
    if (board[idx] !== 0) {
        console.log("cell already occupied:", idx);
        return;
    }

    // disable input while processing
    $("#game").css("pointer-events", "none");

    $(convertValueToDiv(idx) + " .center-space").html(userChoice);
    board[idx] = game.minPlayer;
    console.log("user moved:", idx, "board:", board);

    if (game.won(game.minPlayer, board)) {
        $("#result").text("You win");
        $("#anotherGame").css("display", "block");
        $("#game").css("pointer-events", "none");
        currentTurn = null;
    } else if (game.isTie(board)) {
        $("#result").text("Its a tie");
        $("#anotherGame").css("display", "block");
        $("#game").css("pointer-events", "none");
        currentTurn = null;
    } else {
        currentTurn = "computer";
        setTimeout(delayComputerMove, 600);
    }
});

function delayComputerMove() {
    console.log("Computer thinking...");
    // safety: don't compute if game already finished
    if (game.won(game.minPlayer, board) || game.won(game.maxPlayer, board) || game.isTie(board)) {
        console.log("Game finished before computer move");
        $("#game").css("pointer-events", "none");
        return;
    }

    var move = game.minMaxAlgo(board);
    // fallback if algo returns invalid index
    if (move < 0 || board[move] !== 0) {
        for (var k = 0; k < board.length; k++) {
            if (board[k] === 0) { move = k; break; }
        }
    }

    board[move] = game.maxPlayer;
    $(convertValueToDiv(move) + " .center-space").html(computerChoice);
    console.log("computer moved:", move, "board:", board);

    if (game.won(game.maxPlayer, board)) {
        $("#result").text("Computer wins");
        $("#anotherGame").css("display", "block");
        $("#game").css("pointer-events", "none");
        currentTurn = null;
    } else if (game.isTie(board)) {
        $("#result").text("Its a tie");
        $("#anotherGame").css("display", "block");
        $("#game").css("pointer-events", "none");
        currentTurn = null;
    } else {
        currentTurn = "user";
        $("#game").css("pointer-events", "auto");
    }
}

// ---------------- Options ----------------

$("#x").click(function () {
    currentTurn = "user";
    $("#choiceMsg").text("You have choosen X, and X goes first !!");
    $("#options").toggle(1000);
    computerChoice = "<i class='fa fa-stop-circle animated flip'></i>";
    userChoice = "<i class='fa fa-times animated flip'></i>";
    game.setMinMax(1, 2); // user = X (1), computer = O (2)
    console.log("CHOICE X -> minPlayer:", game.minPlayer, "maxPlayer:", game.maxPlayer);
    $("#game").css("pointer-events", "auto");
});

$("#o").click(function () {
    // disable user clicks until computer plays the first move
    $("#game").css("pointer-events", "none");
    currentTurn = "computer";
    $("#choiceMsg").text("You have choosen O but X goes first ");
    $("#options").toggle(1000);
    // set choices and mapping inside delayO to keep behavior identical to original
    setTimeout(delayO, 800);
});

$("#yes").click(function () {
    board = [0, 0, 0, 0, 0, 0, 0, 0, 0];
    $("td .center-space").empty();
    $("#anotherGame").css("display", "none");
    $("#result").text("");
    $("#choiceMsg").text("");
    $("#options").toggle(1000);
    $("#game").css("pointer-events", "none");
    currentTurn = null;
    // reset mapping to defaults
    game.setMinMax(1, 2);
});

$("#no").click(function () {
    $("#game").css("pointer-events", "none");
    $("#choiceMsg").text("");
    $("#anotherGame").css("display", "none");
    $("td").empty();
    $("#result").text("Refresh page to play again");
    currentTurn = null;
});

// ---------------- Helper functions ----------------

function delayO() {
    // set the icon mapping for user=O and computer=X
    userChoice = "<i class='fa fa-stop-circle animated flip'></i>";
    computerChoice = "<i class='fa fa-times animated flip'></i>";
    game.setMinMax(2, 1); // user = O (2), computer = X (1)
    console.log("CHOICE O -> minPlayer:", game.minPlayer, "maxPlayer:", game.maxPlayer);

    // choose center if free (strong first move), otherwise random free cell
    var move = (board[4] === 0) ? 4 : Math.floor(Math.random() * 9);
    if (board[move] !== 0) {
        for (var i = 0; i < board.length; i++) {
            if (board[i] === 0) { move = i; break; }
        }
    }

    board[move] = game.maxPlayer;
    var divId = convertValueToDiv(move);
    $(divId + " .center-space").html(computerChoice);
    console.log("computer first move (O branch):", move, board);

    if (game.won(game.maxPlayer, board)) {
        $("#result").text("Computer wins");
        $("#anotherGame").css("display", "block");
        $("#game").css("pointer-events", "none");
        currentTurn = null;
        return;
    } else if (game.isTie(board)) {
        $("#result").text("Its a tie");
        $("#anotherGame").css("display", "block");
        $("#game").css("pointer-events", "none");
        currentTurn = null;
        return;
    }

    // now allow user clicks
    currentTurn = "user";
    $("#game").css("pointer-events", "auto");
}

/*Return the divisionId for a corresponding value*/
function convertValueToDiv(value) {
    var cases = { 0: "#one", 1: "#two", 2: "#three", 3: "#four", 4: "#five", 5: "#six", 6: "#seven", 7: "#eight", 8: "#nine" };
    return cases[value];
}