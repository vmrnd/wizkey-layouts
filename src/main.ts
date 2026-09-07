import "./style.css";
import layoutUrl from "../keyboard-layout.svg";

const img = document.createElement("img");
img.src = layoutUrl;
img.alt = "Keyboard layout";
img.className = "layout";

document.querySelector<HTMLDivElement>("#app")!.append(img);
