const PLAYER_ONE_SYMBOL = 'x';
const PLAYER_TWO_SYMBOL = '0';
const EMPTY_FIELD_SYMBOL = ' ';
const GAME_STATES = {
    gameOngoing: "GAME_ONGOING",
    draw: "DRAW",
    playerOneWin: "PLAYER_ONE_WIN",
    playerTwoWin: "PLAYER_TWO_WIN"
};

const WINNING_COMBOS = [
    [[0, 0], [0, 1], [0, 2]], 
    [[1, 0], [1, 1], [1, 2]], 
    [[2, 0], [2, 1], [2, 2]], //horizontal
    [[0, 0], [1, 0], [2, 0]], 
    [[0, 1], [1, 1], [2, 1]], 
    [[0, 2], [1, 2], [2, 2]], //vertical
    [[0, 0], [1, 1], [2, 2]], 
    [[0, 2], [1, 1], [2, 0]]  //diagonal
];

// this function constructs a player object
function Player(constructorName, constructorSymbol) {
    let name = constructorName;
    let symbol = constructorSymbol;

    const changeName = (newName) => {
        name = newName;
    }

    const changeSymbol = (newSymbol) => {
        symbol = newSymbol;
    }

    const getName = () => name;
    const getSymbol = () => symbol;
    
    return {
        changeName,
        changeSymbol,
        getName,
        getSymbol
    };
}

// this function constructs a field of the game board
function gameBoardField() {
    let value = EMPTY_FIELD_SYMBOL;
    let populated = false;

    const changeValue = (newValue) => {
        value = newValue;
        populated = true;
    }

    const isPopulated = () => {
        return populated;
    }

    const getValue = () => value;
    
    return {
        changeValue,
        getValue,
        isPopulated
    };
}

// this is an IIFE which stores the game board
const gameBoard = (function() {
    const rows = 3;
    const cols = 3;
    const currentState = [];

    const init = () => {
        // constructing the board
        for (let i = 0; i < rows; i++) {
            currentState[i] = [];
            for (let j = 0; j < cols; j++) {
                currentState[i][j] = gameBoardField();
            }
        };
    };

    // function sets the provided symbol at the provided coordinates
    const setFieldValue = function(row, col, symbol) {
        currentState[row][col].changeValue(symbol);
    };

    // returns the current state of the game board
    const getCurrentState = function() {
        console.log(currentState);
        return currentState;
    };

    // returns the specific value at a pair of coordinates
    const getValueAtCoordinates = function(row, col) {
        return currentState[row][col];
    };

    const getRowCount = () => rows;
    const getColCount = () => cols;

    const prettyPrintSelf = () => {
        let returnString = '';
        for (let i = 0; i < rows; i++) {
            returnString += ('\n');
            for (let j = 0; j < cols; j++) {
                returnString += (currentState[i][j].getValue() + ' ');
            }
        }
        console.log(returnString);
    }

    return {
        setFieldValue,
        getCurrentState,
        getValueAtCoordinates,
        getRowCount,
        getColCount,
        prettyPrintSelf,
        init
    };
})();

// provides methods for playing rounds
const gameController = (function() {

    let playerOne;
    let playerTwo;

    let gameOver = false;
    let currentState = GAME_STATES.gameOngoing;

    let activePlayer;

    const reset = () => {
        activePlayer = playerOne;
        gameOver = false;
        currentState = GAME_STATES.gameOngoing;
    };

    const checkGameState = () => ({gameOver, currentState});

    const setPlayers = function (newPlayerOne, newPlayerTwo) {
        playerOne = newPlayerOne;
        playerTwo = newPlayerTwo;
        activePlayer = playerOne;
    };

    const switchActivePlayer = () => {
        if (playerOne == activePlayer) {
            activePlayer = playerTwo;
        } else {
            activePlayer = playerOne;
        }
    };

    const getActivePlayer = () => activePlayer;

    const checkForWinners = () => {

        for (const coordPair of WINNING_COMBOS) {
            const [pairOne, pairTwo, pairThree] = coordPair;
            const [a, b] = pairOne;
            const [c, d] = pairTwo;
            const [e, f] = pairThree;

            if (gameBoard.getValueAtCoordinates(a, b).getValue() == PLAYER_ONE_SYMBOL || gameBoard.getValueAtCoordinates(a, b).getValue() == PLAYER_TWO_SYMBOL) {

                if (gameBoard.getValueAtCoordinates(a, b).getValue() == gameBoard.getValueAtCoordinates(c, d).getValue() && gameBoard.getValueAtCoordinates(a, b).getValue() == gameBoard.getValueAtCoordinates(e, f).getValue()) {
                    return true;
                }
            }
        }

        return false;
    };

    const checkForDraw = () => {
        let draw = true;
        let rows = gameBoard.getRowCount();
        let cols = gameBoard.getColCount();

        for (let i = 0; i < rows; i++) {
            for (let j = 0; j < cols; j++) {
                const currentField = gameBoard.getValueAtCoordinates(i, j);
                if (!currentField.isPopulated()) {
                    draw = false;
                }
            }
        }

        return draw;
    }

    const playRound = function (selectedRow, selectedCol) {
        let currentField = gameBoard.getValueAtCoordinates(selectedRow, selectedCol);

        if (currentField.isPopulated()) {
            console.log("Field already populated");
            return;
        }

        gameBoard.setFieldValue(selectedRow, selectedCol, activePlayer.getSymbol());

        if (checkForWinners() == true) {
            console.log(activePlayer.getName() + " has won!");
            if (activePlayer == playerOne) {
                gameOver = true;
                currentState = GAME_STATES.playerOneWin;
            }
            if (activePlayer == playerTwo) {
                gameOver = true;
                currentState = GAME_STATES.playerTwoWin;
            }
        }

        if (checkForDraw() == true) {
            console.log("It's a draw");
            gameOver = true;
            currentState = GAME_STATES.draw;
        }

        switchActivePlayer();
    };

    return {
        setPlayers,
        switchActivePlayer,
        getActivePlayer,
        playRound,
        reset,
        checkGameState
    }

})();

const displayController = (function(){
    const rows = 3;
    const cols = 3;

    let playerOne;
    let playerTwo;

    let isGameOver = false;
    let gameResult;

    const playerOneNamePara = document.getElementById("player-one-name");
    const playerTwoNamePara = document.getElementById("player-two-name");

    const playerOneNameInput = document.getElementById("player-one-name-input");
    const playerTwoNameInput = document.getElementById("player-two-name-input");

    const gameResultDiv = document.getElementById("game-result-container");

    const submitButton = document.getElementById("submit-player-names-button");
    const resetButton = document.getElementById("reset-button");

    const playerNameModal = document.getElementById("initial-modal");
    const container = document.getElementById("positioning-container");
    const colorFillModal = document.getElementById("color-fill-modal");

    const grid = [
        [
            document.getElementById("grid-cell-one"),
            document.getElementById("grid-cell-two"),
            document.getElementById("grid-cell-three") 
        ], 
        [
            document.getElementById("grid-cell-four"),
            document.getElementById("grid-cell-five"),
            document.getElementById("grid-cell-six")
        ], 
        [
            document.getElementById("grid-cell-seven"),
            document.getElementById("grid-cell-eight"),
            document.getElementById("grid-cell-nine")
        ]
    ];

    const resetGame = () => {
        gameBoard.init();
        gameController.reset();
        gameResultDiv.classList.add("not-visible");
        refresh();
    };

    const init = () => {
        bindResetButtonListener();
        bindEventListeners();
        bindSubmitButtonListener();
    }

    const refresh = () => {
        for (let i = 0; i < rows; i++) {
            for (let j = 0; j < cols; j++) {
                grid[i][j].innerHTML = gameBoard.getValueAtCoordinates(i, j).getValue();
            }
        }
        finishGame();
    };

    const bindSubmitButtonListener = () => {
        submitButton.addEventListener("click", () => {
            playerNameModal.classList.add("not-visible");
            colorFillModal.classList.add("not-visible");
            container.classList.remove("not-visible");
            playerOneNamePara.textContent = (playerOneNameInput.value || "player one");
            playerTwoNamePara.textContent = (playerTwoNameInput.value || "player two");
            playerOne = Player(playerOneNameInput.value || "player one", 'x');
            playerTwo = Player(playerTwoNameInput.value || "player two", '0');
            gameController.setPlayers(
                playerOne, playerTwo
            );
            playerOneNameInput.value = '';
            playerTwoNameInput.value = '';
        });
    };

    const gridCellClickHandler = function(i, j) {
        let gameState = gameController.checkGameState();
        isGameOver = gameState[Object.keys(gameState)[0]];
        gameResult = gameState[Object.keys(gameState)[1]];
        if (isGameOver) {
            return;
        };
        gameController.playRound(i, j);
        refresh();
    };

    const bindResetButtonListener = () => {
        resetButton.addEventListener("click", resetGame);
    };

    const bindEventListeners = () => {
        for (let i = 0; i < rows; i++) {
            for (let j = 0; j < cols; j++) {
                grid[i][j].addEventListener("click", () => gridCellClickHandler(i, j));
            }
        }
    };

    const finishGame = () => {
        let gameState = gameController.checkGameState();
        isGameOver = gameState[Object.keys(gameState)[0]];
        gameResult = gameState[Object.keys(gameState)[1]];

        if (!isGameOver) {
            return;
        }

        if (gameResult == GAME_STATES.draw) {
            gameResultDiv.textContent = "It's a draw!";
        } else if (gameResult == GAME_STATES.playerOneWin) {
            gameResultDiv.textContent = playerOne.getName() + " has won!";
        } else if (gameResult == GAME_STATES.playerTwoWin) {
            gameResultDiv.textContent = playerTwo.getName() + " has won!";
        }

        gameResultDiv.classList.remove("not-visible");
    };

    return {
        refresh,
        bindEventListeners,
        init,
        finishGame
    };
})();

displayController.init();
gameBoard.init();