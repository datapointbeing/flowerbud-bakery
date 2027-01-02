

const unlockedDoors = ['I', 'II'];

const flags = ["abomination", "carrotcake", "david", "durr", "fella", "hands", "jay", "mcbones", "romance", "somewhatbad", "somewhatsynergy", "stilettocreature", "turkey", "unc", "newyear"];

const dayIndex = 2;
let dayRatio = (dayIndex-1) / 11;



function lerpHex(startHex, endHex, amount) {
    const start = parseInt(startHex.slice(1), 16);
    const end = parseInt(endHex.slice(1), 16);
    const mix = (shift) => Math.round(((start >> shift) & 255) + (((end >> shift) & 255) - ((start >> shift) & 255)) * amount);
    return `#${((1 << 24) + (mix(16) << 16) + (mix(8) << 8) + mix(0)).toString(16).slice(1)}`;
}

let bottomSkyColor;
let topSkyColor;

if(dayRatio > 0.5) {
    dayRatio = (dayRatio-0.5)*2;
    bottomSkyColor = lerpHex("#f58a59", "#134d74", dayRatio);
    topSkyColor = lerpHex("#5158a5", "#031d2c", dayRatio);
}
else {
    dayRatio = dayRatio*2;
    bottomSkyColor = lerpHex("#65bfcf", "#f58a59", dayRatio);
    topSkyColor = lerpHex("#0d5381", "#5158a5", dayRatio);
}

document.documentElement.style.setProperty('--sky-color', topSkyColor);
document.documentElement.style.setProperty('--sky-gradient', `linear-gradient(${topSkyColor}, ${bottomSkyColor})`);



const useFlag = flags[flags.length-1]; //Math.floor(Math.random() * flags.length)];

document.getElementById("flag").setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', `./img/flags/flag_${useFlag}.gif`);
document.getElementById("flag_still").setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', `./img/flags/flag_${useFlag}.png`);


for(door_num of unlockedDoors) {
    const elem = document.getElementById(`door_${door_num}`);
    if(elem) {
        elem.classList.add("unlocked");
        elem.setAttribute("href", `./${door_num}.html`);
        if(localStorage.getItem(`flowerbud_seen_${door_num}`)) {
            elem.classList.add("seen")
            if(localStorage.getItem(`flowerbud_seen_${door_num}`)) {
                elem.classList.add("seen")
                if(localStorage.getItem(`flowerbud_solved_${door_num}`)) {
                    elem.classList.add("solved")
                }
            }
        }
    }
}


if(!localStorage.getItem(`flowerbud_begun`)) {
    musicPlayer.disabled = true;
    const modal = document.getElementById("start_dialog");
    const modalButton = modal.querySelector("button");
    modal.showModal();

    let beginGame;

    const buttonHandler = e => {
        beginGame();
    }

    const keyHandler = e => {
        if(e.key === "a") {
            beginGame();
        }
    }

    setTimeout(() => {
        document.addEventListener('keydown', keyHandler);
        modalButton.addEventListener('click', buttonHandler);
    }, 1000);


    beginGame = () => {
        localStorage.setItem(`flowerbud_begun`, true);
        document.removeEventListener('keydown', keyHandler);
        modalButton.removeEventListener('click', buttonHandler);

        document.getElementById("startup_jingle").play();

        let transitionHandler;
        transitionHandler = (e) => {
            if (e.target === modal && e.propertyName === 'opacity') {
                modal.close();
                musicPlayer.disabled = false;
                musicPlayer.play();
                modal.removeEventListener('transitionend', transitionHandler);
            }
        }
        modal.classList.add("beginning");
        modal.addEventListener('transitionend', transitionHandler);
    }
}
else {
    setTimeout(() => {
        if(!musicPlayer.getHasBegun()) {
			window.spaceNotifActive = true;
            document.body.classList.add("indicate_starting_press");
        }
    }, 5000);
}





musicPlayer.setTrack(window.playlist[0]);