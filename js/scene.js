

localStorage.setItem(`flowerbud_seen_${window.viewingScene}`, true);


let discHovered = false;
let discFound = Boolean(localStorage.getItem(`flowerbud_solved_${window.viewingScene}`));

function newRenderLoop(loopData) {
    function renderLoop() {
        //loopData.ctx.clearRect(0, 0, loopData.canv.width, loopData.canv.height);

        if (loopData.mov.readyState >= loopData.mov.HAVE_CURRENT_DATA) {
            loopData.ctx.drawImage(loopData.mov, 0, 0, loopData.canv.width, loopData.canv.height);
        }

        if (!loopData.mov.paused) {
            requestAnimationFrame(renderLoop);
        }

        if(loopData.also) {
            loopData.also();
        }
    }

    renderLoop();
}


const scene_mov = document.getElementById('mov_scene');
scene_mov.src = `./scenes/${window.viewingScene}/scene.webm`;
scene_mov.play();

const main_canvas = document.getElementById('scene_canvas');
const main_ctx = main_canvas.getContext('2d');
const mainLoopData = {canv:main_canvas, mov:scene_mov, ctx:main_ctx};
newRenderLoop(mainLoopData);



document.getElementById("gif_button").onclick = async () => {
  try {
    await navigator.clipboard.writeText(`${new URL('./', window.location.href).href}/scenes/${window.viewingScene}/scene.gif`);
    alert('Copied GIF link to clipboard.');
  } catch (err) {
    alert('Sorry! Failed to copy.');
  }
}




if (!discFound) {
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


    const mask_mov = document.getElementById('mov_discmask');
    mask_mov.src = `./scenes/${window.viewingScene}/discmask.webm`;
    mask_mov.play();

    const mask_canvas = document.createElement("canvas");
    mask_canvas.width = 800;
    mask_canvas.height = 800;
    const mask_ctx = mask_canvas.getContext('2d');

    const maskLoopData = {canv:mask_canvas, mov:mask_mov, ctx:mask_ctx};
    newRenderLoop(maskLoopData);


    const disc_mov = document.getElementById('mov_scenedisk');
    disc_mov.src = `./scenes/${window.viewingScene}/scenedisk.webm`;
    disc_mov.play();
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
        localStorage.setItem(`flowerbud_solved_${window.viewingScene}`, true)
        discFound = true;
        mainLoopData.mov = scene_mov;
        delete mainLoopData.also;
        main_canvas.classList.remove("disc_hovered");
        mask_mov.pause();


        main_canvas.removeEventListener("click", clickHandler);
        window.removeEventListener("resize", resizeHandler);
        document.removeEventListener("mousemove", moveHandler);
    }
    main_canvas.addEventListener("click", clickHandler)
}