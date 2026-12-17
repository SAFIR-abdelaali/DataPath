export const MOTION_KEY = "datapath:motion";

/** Inlined in <head> so a visitor who switched animations off never sees them start. */
export const motionInitScript = `try{if(localStorage.getItem("${MOTION_KEY}")==="off")document.documentElement.dataset.motion="off"}catch(e){}`;
