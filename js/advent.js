

const unlockedDoors = ['I'];

const flags = ["abomination", "carrotcake", "david", "durr", "fella", "hands", "jay", "mcbones", "romance", "somewhatbad", "somewhatsynergy", "stilettocreature", "turkey", "unc", "newyear"];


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
            localStorage.setItem(`flowerbud_begun`, true)
        }
    }

    setTimeout(() => {
        document.addEventListener('keydown', keyHandler);
        modalButton.addEventListener('click', buttonHandler);
    }, 1000);


    beginGame = () => {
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