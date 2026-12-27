

const unlockedDoors = ['I'];

const flags = ["abomination", "carrotcake", "david", "durr", "fella", "hands", "jay", "mcbones", "romance", "somewhatbad", "somewhatsynergy", "stilettocreature", "turkey", "unc"];



document.getElementById("flag").setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', `/img/flags/flag_${flags[Math.floor(Math.random() * flags.length)]}.gif`);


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