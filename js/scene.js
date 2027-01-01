
const sceneNo = window.viewingScene;

const mus = document.getElementById("music_core");
const play_disc = document.getElementById("player_disc_vid");


let discHovered = false;
let discFound = Boolean(localStorage.getItem(`flowerbud_solved_${sceneNo}`));

document.documentElement.style.setProperty('--scene-background', `url(../scenes/${sceneNo}/background.png)`);

function blitMovieOnce(movData) {
    movData.ctx.drawImage(movData.mov, 0, 0, movData.canv.width, movData.canv.height);
}

function newRenderLoop(loopData) {
    let oneMoreBlit = true;
    function renderLoop() {
        if (loopData.mov.readyState >= loopData.mov.HAVE_CURRENT_DATA) {
            blitMovieOnce(loopData);
        }

        if (!loopData.mov.paused) {
            requestAnimationFrame(renderLoop);
        }
        else if(oneMoreBlit) {
            oneMoreBlit = false;
            requestAnimationFrame(renderLoop);
        }

        if(loopData.also) {
            loopData.also();
        }
    }

    renderLoop();
}


const discPreviouslyFound = discFound;

if(discFound) {
    playlist.push(hiddenSong);
}


const modal = document.getElementById("notes_dialog");
const modalButton = modal.querySelector("button");

const openNotes = () => {
    modalButton.addEventListener('click', closeButtonHandler);
    modal.addEventListener('close', closeHandler);

    setTimeout(() => {
    modal.classList.add("reading");
    }, 2);
    modal.showModal();
};
window.openNotes = openNotes;

let closeButtonHandler;

let transitionHandler;
const closeHandler = () => {
    modalButton.removeEventListener('click', closeButtonHandler);
    modal.removeEventListener('close', closeHandler);
    modal.removeEventListener('transitionend', transitionHandler);
    
    modal.classList.remove("reading");
    modal.close();
}

closeButtonHandler = () => {
    modal.classList.remove("reading");

    transitionHandler = e => {
        if (e.target === modal) {
            closeHandler();
        }
    }

    modal.addEventListener('transitionend', transitionHandler);
}


document.getElementById("notes_button").onclick = openNotes;

let viewingDream = false;


function setupDreamView() {
    document.getElementById('mov_scene').pause();
    document.body.classList.add("dream");
    viewingDream = true;

    const dream_active = document.getElementById('dream_active');
    dream_active.src = `./scenes/${sceneNo}/dream.gif`;

    const dream_still = document.getElementById('dream_still');
    dream_still.src = `./scenes/${sceneNo}/dream.png`;

    document.getElementById("gif_button").onclick = async () => {
        try {
            await navigator.clipboard.writeText(`${new URL('./', window.location.href).href}/scenes/${sceneNo}/dream.gif`);
            alert('Copied GIF link to clipboard.');
        } catch (err) {
            alert('Sorry! Failed to copy.');
        }
    }

    if(window.switchNotifActive) {
        delete window.switchNotifActive;
        localStorage.setItem(`flowerbud_has_rewatched_dream`, true);
        document.body.classList.remove("indicate_track_switch");
    }
}


function setupMainView() {
    document.body.classList.remove("dream");
    const scene_mov = document.getElementById('mov_scene');
    scene_mov.src = `./scenes/${sceneNo}/scene.webm`;

    const main_canvas = document.getElementById('scene_canvas');
    const main_ctx = main_canvas.getContext('2d');
    const mainLoopData = {canv:main_canvas, mov:scene_mov, ctx:main_ctx};

    let mask_mov, disc_mov, maskLoopData;

    document.getElementById("gif_button").onclick = async () => {
        try {
            await navigator.clipboard.writeText(`${new URL('./', window.location.href).href}/scenes/${sceneNo}/scene.gif`);
            alert('Copied GIF link to clipboard.');
        } catch (err) {
            alert('Sorry! Failed to copy.');
        }
    }

    if (!discFound) {
        const pcent_formatter = new Intl.NumberFormat('en-US', {style: 'percent'});

        const found_disc_elem = document.createElement("div");
        document.querySelector("body").prepend(found_disc_elem);
        found_disc_elem.classList.add("found_disc");

        const bite = document.createElement("audio");
        bite.id = "soundbite";
        bite.src = `./music/${hiddenSong.loc ?? hiddenSong.title}/soundbite.wav`;
        document.body.appendChild(bite);

        let mousePos = {x:-1, y:-1};
        let canvRect = {l:0, t:0, sX:0, sY:0};

        function checkHover() {
            const sampX = Math.floor((mousePos.x - canvRect.l) * canvRect.sX);
            const sampY = Math.floor((mousePos.y - canvRect.t) * canvRect.sY);

            if(mask_ctx.getImageData(sampX, sampY, 1, 1).data[0] > 0) {
                main_canvas.classList.add("disc_hovered");
            }
            else {
                main_canvas.classList.remove("disc_hovered");
            }
        }

        function recalcRect() {
            const rect = main_canvas.getBoundingClientRect();
            canvRect.l = rect.left;
            canvRect.t = rect.top;
            canvRect.sX = main_canvas.width / rect.width;
            canvRect.sY = main_canvas.height / rect.height;
        }
        recalcRect();


        mask_mov = document.getElementById('mov_discmask');
        mask_mov.src = `./scenes/${sceneNo}/discmask.webm`;

        const mask_canvas = document.createElement("canvas");
        mask_canvas.width = 800;
        mask_canvas.height = 800;
        const mask_ctx = mask_canvas.getContext('2d', {willReadFrequently: true});

        maskLoopData = {canv:mask_canvas, mov:mask_mov, ctx:mask_ctx};


        disc_mov = document.getElementById('mov_scenedisc');
        disc_mov.src = `./scenes/${sceneNo}/scenedisc.webm`;
        mainLoopData.mov = disc_mov;
        mainLoopData.also = checkHover;


        let clickHandler;

        const moveHandler = (event) => {
            mousePos.x = event.clientX;
            mousePos.y = event.clientY;
            checkHover();
        }
        document.addEventListener('mousemove', moveHandler);

        const resizeHandler = (event) => {
            recalcRect();
            checkHover();
        }
        window.addEventListener('resize', resizeHandler);

        clickHandler = () => {
            localStorage.setItem(`flowerbud_solved_${sceneNo}`, true)
            discFound = true;
            mainLoopData.mov = scene_mov;
            delete mainLoopData.also;
            main_canvas.classList.remove("disc_hovered");

            setupDreamView();
            mask_mov.pause();
            disc_mov.pause();

            mask_mov = undefined;
            disc_mov = undefined;

            blitMovieOnce(mainLoopData);

            musicPlayer.disabled = true;

            modal.classList.add("solved_disc");
            document.body.classList.add("first_time_dream");

            main_canvas.removeEventListener("click", clickHandler);
            window.removeEventListener("resize", resizeHandler);
            document.removeEventListener("mousemove", moveHandler);
            
            const found_disc_img = document.createElement("img");
            found_disc_img.src = `./scenes/${sceneNo}/founddisc.gif`;
            found_disc_img.onload = () => found_disc_img.style.setProperty('width', pcent_formatter.format(found_disc_img.naturalWidth/800));

            found_disc_elem.append(found_disc_img);
            found_disc_elem.classList.add("collected");
            found_disc_elem.style.setProperty('left', mousePos.x+"px");
            found_disc_elem.style.setProperty('top', mousePos.y+"px");

            bite.volume = musicPlayer.getMusicVolume();
            bite.play();

            setTimeout(() => {
                document.body.classList.remove("first_time_dream");
                setTimeout(() => {
                    musicPlayer.disabled = false;
                    musicPlayer.play();
                }, 1000);
            }, 5000);
            
            setTimeout(() => {
                found_disc_elem.remove();
                playlist.push(hiddenSong);
                musicPlayer.setTrack(hiddenSong);
            }, 4500);
        }
        main_canvas.addEventListener("click", clickHandler)
    }

    mainLoopData.mov.addEventListener("loadeddata", () => {
        mainLoopData.mov.addEventListener("seeked", () =>  {
            blitMovieOnce(mainLoopData)
            mainLoopData.mov.currentTime = 0;
        }, {once: true});
        mainLoopData.mov.currentTime = 0.01
    })

    mus.addEventListener("pause", (event) => {
        scene_mov.pause();
        mask_mov?.pause();
        disc_mov?.pause();

        // TODO handle non-equal lengths
        scene_mov.currentTime = mainLoopData.mov.currentTime;
        if(mask_mov) mask_mov.currentTime = mainLoopData.mov.currentTime;
        if(disc_mov) disc_mov.currentTime = mainLoopData.mov.currentTime;


        if(window.mechanicNotifActive) {
            window.mechanicNotifActive = false;
            document.body.classList.remove("indicate_how_to_pause");
            localStorage.setItem(`flowerbud_has_paused_scene`, true);
        }
    });


    mus.addEventListener("play", (event) => {
        scene_mov.play();
        mask_mov?.play();
        disc_mov?.play();

        newRenderLoop(mainLoopData);
        if(maskLoopData) {
            newRenderLoop(maskLoopData);
        }

        document.body.classList.remove("ready_to_start");
        document.body.classList.remove("awaiting_start");

        if(!viewingDream && !localStorage.getItem(`flowerbud_has_paused_scene`)) {
            window.mechanicNotifActive = true;
            document.body.classList.add("indicate_how_to_pause");
        }

        if(discPreviouslyFound && !window.switchNotifActive && !localStorage.getItem(`flowerbud_has_rewatched_dream`)) {
            window.switchNotifActive = true;
            document.body.classList.add("indicate_track_switch");
        }
    });

    viewingDream = false;
}

if(discFound) {
    modal.classList.add("solved_disc");
}

setupMainView();


window.toScene = () => {
    if(viewingDream) {
        setupMainView();
    }
}

window.toDream = () => {
    if(!viewingDream) {
        setupDreamView();
    }
}

musicPlayer.setTrack(window.playlist[0]);

if(!localStorage.getItem(`flowerbud_seen_${window.viewingScene}`)) {
    musicPlayer.disabled = true;
}

document.getElementById('scene_wrap').addEventListener("click", () => { if(!musicPlayer.getHasBegun()) musicPlayer.play() }, {once: true});

